package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"jobtracker/backend/models"
)

func RegisterEventRoutes(mux *http.ServeMux, database *sql.DB) {
	mux.HandleFunc("POST /api/applications/{id}/events", CreateEvent(database))
	mux.HandleFunc("PUT /api/events/{id}", UpdateEvent(database))
	mux.HandleFunc("DELETE /api/events/{id}", DeleteEvent(database))
}

const eventColumns = `id, application_id, event_type, event_date, interviewer_name, comments, sort_order, created_at`

func scanEvent(row interface{ Scan(...any) error }) (models.Event, error) {
	var e models.Event
	err := row.Scan(&e.ID, &e.ApplicationID, &e.EventType, &e.EventDate, &e.InterviewerName, &e.Comments, &e.SortOrder, &e.CreatedAt)
	return e, err
}

func fetchEventsForApplication(database *sql.DB, applicationID int64) ([]models.Event, error) {
	rows, err := database.Query(
		"SELECT "+eventColumns+" FROM events WHERE application_id = ? ORDER BY event_date, sort_order", applicationID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	events := make([]models.Event, 0)
	for rows.Next() {
		e, err := scanEvent(rows)
		if err != nil {
			return nil, err
		}
		events = append(events, e)
	}
	return events, nil
}

func CreateEvent(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		applicationID, err := parseIDParam(r, "id")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid id")
			return
		}

		var applicationExists int
		if err := database.QueryRow("SELECT COUNT(*) FROM applications WHERE id = ?", applicationID).Scan(&applicationExists); err != nil {
			internalError(w, err)
			return
		}
		if applicationExists == 0 {
			notFound(w, "application")
			return
		}

		var input models.EventInput
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON body")
			return
		}
		if input.EventType == "" {
			writeFieldError(w, "event_type", "event_type is required")
			return
		}
		if input.EventDate == "" {
			writeFieldError(w, "event_date", "event_date is required")
			return
		}

		now := nowISO()
		res, err := database.Exec(
			`INSERT INTO events (application_id, event_type, event_date, interviewer_name, comments, sort_order, created_at)
			 VALUES (?, ?, ?, ?, ?, ?, ?)`,
			applicationID, input.EventType, input.EventDate, input.InterviewerName, input.Comments, input.SortOrder, now,
		)
		if err != nil {
			internalError(w, err)
			return
		}
		id, err := res.LastInsertId()
		if err != nil {
			internalError(w, err)
			return
		}

		writeJSON(w, http.StatusCreated, models.Event{
			ID: id, ApplicationID: applicationID, EventType: input.EventType, EventDate: input.EventDate,
			InterviewerName: input.InterviewerName, Comments: input.Comments, SortOrder: input.SortOrder, CreatedAt: now,
		})
	}
}

func UpdateEvent(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, err := parseIDParam(r, "id")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid id")
			return
		}

		var input models.EventInput
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON body")
			return
		}
		if input.EventType == "" {
			writeFieldError(w, "event_type", "event_type is required")
			return
		}
		if input.EventDate == "" {
			writeFieldError(w, "event_date", "event_date is required")
			return
		}

		res, err := database.Exec(
			`UPDATE events SET event_type = ?, event_date = ?, interviewer_name = ?, comments = ?, sort_order = ?
			 WHERE id = ?`,
			input.EventType, input.EventDate, input.InterviewerName, input.Comments, input.SortOrder, id,
		)
		if err != nil {
			internalError(w, err)
			return
		}
		affected, err := res.RowsAffected()
		if err != nil {
			internalError(w, err)
			return
		}
		if affected == 0 {
			notFound(w, "event")
			return
		}

		row := database.QueryRow("SELECT "+eventColumns+" FROM events WHERE id = ?", id)
		e, err := scanEvent(row)
		if err != nil {
			internalError(w, err)
			return
		}

		writeJSON(w, http.StatusOK, e)
	}
}

func DeleteEvent(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, err := parseIDParam(r, "id")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid id")
			return
		}

		res, err := database.Exec("DELETE FROM events WHERE id = ?", id)
		if err != nil {
			internalError(w, err)
			return
		}
		affected, err := res.RowsAffected()
		if err != nil {
			internalError(w, err)
			return
		}
		if affected == 0 {
			notFound(w, "event")
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}
