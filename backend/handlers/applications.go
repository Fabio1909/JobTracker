package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"jobtracker/backend/models"
)

func RegisterApplicationRoutes(mux *http.ServeMux, database *sql.DB) {
	mux.HandleFunc("GET /api/applications", ListApplications(database))
	mux.HandleFunc("POST /api/applications", CreateApplication(database))
	mux.HandleFunc("GET /api/applications/{id}", GetApplication(database))
	mux.HandleFunc("PUT /api/applications/{id}", UpdateApplication(database))
	mux.HandleFunc("DELETE /api/applications/{id}", DeleteApplication(database))
}

const applicationColumns = `id, company_id, role_title, job_description_url, contract_type, salary_min, salary_max,
	currency, net_income_estimate, location, status, created_at, updated_at`

func scanApplication(row interface{ Scan(...any) error }) (models.Application, error) {
	var a models.Application
	err := row.Scan(&a.ID, &a.CompanyID, &a.RoleTitle, &a.JobDescriptionURL, &a.ContractType, &a.SalaryMin, &a.SalaryMax,
		&a.Currency, &a.NetIncomeEstimate, &a.Location, &a.Status, &a.CreatedAt, &a.UpdatedAt)
	return a, err
}

func ListApplications(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		query := "SELECT " + applicationColumns + " FROM applications"
		args := []any{}
		if status := r.URL.Query().Get("status"); status != "" {
			query += " WHERE status = ?"
			args = append(args, status)
		}
		query += " ORDER BY id DESC"

		rows, err := database.Query(query, args...)
		if err != nil {
			internalError(w, err)
			return
		}
		defer rows.Close()

		applications := make([]models.Application, 0)
		for rows.Next() {
			a, err := scanApplication(rows)
			if err != nil {
				internalError(w, err)
				return
			}
			applications = append(applications, a)
		}

		writeJSON(w, http.StatusOK, applications)
	}
}

func CreateApplication(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var input models.ApplicationInput
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON body")
			return
		}
		if input.CompanyID == 0 {
			writeFieldError(w, "company_id", "company_id is required")
			return
		}
		if input.RoleTitle == "" {
			writeFieldError(w, "role_title", "role_title is required")
			return
		}

		var companyExists int
		if err := database.QueryRow("SELECT COUNT(*) FROM companies WHERE id = ?", input.CompanyID).Scan(&companyExists); err != nil {
			internalError(w, err)
			return
		}
		if companyExists == 0 {
			writeFieldError(w, "company_id", "company does not exist")
			return
		}

		currency := "EUR"
		if input.Currency != nil && *input.Currency != "" {
			currency = *input.Currency
		}
		status := "active"
		if input.Status != nil && *input.Status != "" {
			status = *input.Status
		}

		now := nowISO()
		res, err := database.Exec(
			`INSERT INTO applications (company_id, role_title, job_description_url, contract_type, salary_min,
				salary_max, currency, net_income_estimate, location, status, created_at, updated_at)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
			input.CompanyID, input.RoleTitle, input.JobDescriptionURL, input.ContractType, input.SalaryMin,
			input.SalaryMax, currency, input.NetIncomeEstimate, input.Location, status, now, now,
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

		writeJSON(w, http.StatusCreated, models.Application{
			ID: id, CompanyID: input.CompanyID, RoleTitle: input.RoleTitle, JobDescriptionURL: input.JobDescriptionURL,
			ContractType: input.ContractType, SalaryMin: input.SalaryMin, SalaryMax: input.SalaryMax, Currency: currency,
			NetIncomeEstimate: input.NetIncomeEstimate, Location: input.Location, Status: status,
			CreatedAt: now, UpdatedAt: now,
		})
	}
}

func GetApplication(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, err := parseIDParam(r, "id")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid id")
			return
		}

		row := database.QueryRow("SELECT "+applicationColumns+" FROM applications WHERE id = ?", id)
		a, err := scanApplication(row)
		if err == sql.ErrNoRows {
			notFound(w, "application")
			return
		}
		if err != nil {
			internalError(w, err)
			return
		}

		events, err := fetchEventsForApplication(database, id)
		if err != nil {
			internalError(w, err)
			return
		}
		a.Events = events

		writeJSON(w, http.StatusOK, a)
	}
}

func UpdateApplication(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, err := parseIDParam(r, "id")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid id")
			return
		}

		var input models.ApplicationInput
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON body")
			return
		}
		if input.CompanyID == 0 {
			writeFieldError(w, "company_id", "company_id is required")
			return
		}
		if input.RoleTitle == "" {
			writeFieldError(w, "role_title", "role_title is required")
			return
		}

		var companyExists int
		if err := database.QueryRow("SELECT COUNT(*) FROM companies WHERE id = ?", input.CompanyID).Scan(&companyExists); err != nil {
			internalError(w, err)
			return
		}
		if companyExists == 0 {
			writeFieldError(w, "company_id", "company does not exist")
			return
		}

		currency := "EUR"
		if input.Currency != nil && *input.Currency != "" {
			currency = *input.Currency
		}
		status := "active"
		if input.Status != nil && *input.Status != "" {
			status = *input.Status
		}

		now := nowISO()
		res, err := database.Exec(
			`UPDATE applications SET company_id = ?, role_title = ?, job_description_url = ?, contract_type = ?,
				salary_min = ?, salary_max = ?, currency = ?, net_income_estimate = ?, location = ?, status = ?,
				updated_at = ?
			 WHERE id = ?`,
			input.CompanyID, input.RoleTitle, input.JobDescriptionURL, input.ContractType, input.SalaryMin,
			input.SalaryMax, currency, input.NetIncomeEstimate, input.Location, status, now, id,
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
			notFound(w, "application")
			return
		}

		row := database.QueryRow("SELECT "+applicationColumns+" FROM applications WHERE id = ?", id)
		a, err := scanApplication(row)
		if err != nil {
			internalError(w, err)
			return
		}

		writeJSON(w, http.StatusOK, a)
	}
}

func DeleteApplication(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, err := parseIDParam(r, "id")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid id")
			return
		}

		tx, err := database.Begin()
		if err != nil {
			internalError(w, err)
			return
		}

		if _, err := tx.Exec("DELETE FROM events WHERE application_id = ?", id); err != nil {
			tx.Rollback()
			internalError(w, err)
			return
		}

		res, err := tx.Exec("DELETE FROM applications WHERE id = ?", id)
		if err != nil {
			tx.Rollback()
			internalError(w, err)
			return
		}
		affected, err := res.RowsAffected()
		if err != nil {
			tx.Rollback()
			internalError(w, err)
			return
		}
		if affected == 0 {
			tx.Rollback()
			notFound(w, "application")
			return
		}

		if err := tx.Commit(); err != nil {
			internalError(w, err)
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}
