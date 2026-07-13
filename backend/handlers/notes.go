package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"jobtracker/backend/models"
)

func RegisterNoteRoutes(mux *http.ServeMux, database *sql.DB) {
	mux.HandleFunc("GET /api/notes", ListNotes(database))
	mux.HandleFunc("POST /api/notes", CreateNote(database))
	mux.HandleFunc("GET /api/notes/{id}", GetNote(database))
	mux.HandleFunc("PUT /api/notes/{id}", UpdateNote(database))
	mux.HandleFunc("DELETE /api/notes/{id}", DeleteNote(database))
}

const noteColumns = `id, title, content, tags, created_at, updated_at`

func scanNote(row interface{ Scan(...any) error }) (models.Note, error) {
	var n models.Note
	err := row.Scan(&n.ID, &n.Title, &n.Content, &n.Tags, &n.CreatedAt, &n.UpdatedAt)
	return n, err
}

func scanNoteSummary(row interface{ Scan(...any) error }) (models.NoteSummary, error) {
	var n models.NoteSummary
	err := row.Scan(&n.ID, &n.Title, &n.Tags, &n.UpdatedAt)
	return n, err
}

func ListNotes(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		rows, err := database.Query("SELECT id, title, tags, updated_at FROM notes ORDER BY updated_at DESC")
		if err != nil {
			internalError(w, err)
			return
		}
		defer rows.Close()

		notes := make([]models.NoteSummary, 0)
		for rows.Next() {
			n, err := scanNoteSummary(rows)
			if err != nil {
				internalError(w, err)
				return
			}
			notes = append(notes, n)
		}

		writeJSON(w, http.StatusOK, notes)
	}
}

func CreateNote(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var input models.NoteInput
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON body")
			return
		}
		if input.Title == "" {
			writeFieldError(w, "title", "title is required")
			return
		}
		if input.Content == "" {
			writeFieldError(w, "content", "content is required")
			return
		}

		now := nowISO()
		res, err := database.Exec(
			`INSERT INTO notes (title, content, tags, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
			input.Title, input.Content, input.Tags, now, now,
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

		writeJSON(w, http.StatusCreated, models.Note{
			ID: id, Title: input.Title, Content: input.Content, Tags: input.Tags, CreatedAt: now, UpdatedAt: now,
		})
	}
}

func GetNote(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, err := parseIDParam(r, "id")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid id")
			return
		}

		row := database.QueryRow("SELECT "+noteColumns+" FROM notes WHERE id = ?", id)
		n, err := scanNote(row)
		if err == sql.ErrNoRows {
			notFound(w, "note")
			return
		}
		if err != nil {
			internalError(w, err)
			return
		}

		writeJSON(w, http.StatusOK, n)
	}
}

func UpdateNote(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, err := parseIDParam(r, "id")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid id")
			return
		}

		var input models.NoteInput
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON body")
			return
		}
		if input.Title == "" {
			writeFieldError(w, "title", "title is required")
			return
		}
		if input.Content == "" {
			writeFieldError(w, "content", "content is required")
			return
		}

		now := nowISO()
		res, err := database.Exec(
			`UPDATE notes SET title = ?, content = ?, tags = ?, updated_at = ? WHERE id = ?`,
			input.Title, input.Content, input.Tags, now, id,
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
			notFound(w, "note")
			return
		}

		row := database.QueryRow("SELECT "+noteColumns+" FROM notes WHERE id = ?", id)
		n, err := scanNote(row)
		if err != nil {
			internalError(w, err)
			return
		}

		writeJSON(w, http.StatusOK, n)
	}
}

func DeleteNote(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, err := parseIDParam(r, "id")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid id")
			return
		}

		res, err := database.Exec("DELETE FROM notes WHERE id = ?", id)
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
			notFound(w, "note")
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}
