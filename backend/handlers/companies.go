package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"jobtracker/backend/models"
)

func RegisterCompanyRoutes(mux *http.ServeMux, database *sql.DB) {
	mux.HandleFunc("GET /api/companies", ListCompanies(database))
	mux.HandleFunc("POST /api/companies", CreateCompany(database))
	mux.HandleFunc("GET /api/companies/{id}", GetCompany(database))
	mux.HandleFunc("PUT /api/companies/{id}", UpdateCompany(database))
	mux.HandleFunc("DELETE /api/companies/{id}", DeleteCompany(database))
}

func scanCompany(row interface{ Scan(...any) error }) (models.Company, error) {
	var c models.Company
	err := row.Scan(&c.ID, &c.Name, &c.Website, &c.Industry, &c.TargetPriority, &c.Notes, &c.CreatedAt, &c.UpdatedAt)
	return c, err
}

func ListCompanies(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		query := "SELECT id, name, website, industry, target_priority, notes, created_at, updated_at FROM companies"
		if r.URL.Query().Get("sort") == "priority" {
			query += " ORDER BY target_priority ASC"
		} else {
			query += " ORDER BY id"
		}

		rows, err := database.Query(query)
		if err != nil {
			internalError(w, err)
			return
		}
		defer rows.Close()

		companies := make([]models.Company, 0)
		for rows.Next() {
			c, err := scanCompany(rows)
			if err != nil {
				internalError(w, err)
				return
			}
			companies = append(companies, c)
		}

		writeJSON(w, http.StatusOK, companies)
	}
}

func CreateCompany(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var input models.CompanyInput
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON body")
			return
		}
		if input.Name == "" {
			writeFieldError(w, "name", "name is required")
			return
		}

		now := nowISO()
		res, err := database.Exec(
			`INSERT INTO companies (name, website, industry, target_priority, notes, created_at, updated_at)
			 VALUES (?, ?, ?, ?, ?, ?, ?)`,
			input.Name, input.Website, input.Industry, input.TargetPriority, input.Notes, now, now,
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

		writeJSON(w, http.StatusCreated, models.Company{
			ID: id, Name: input.Name, Website: input.Website, Industry: input.Industry,
			TargetPriority: input.TargetPriority, Notes: input.Notes, CreatedAt: now, UpdatedAt: now,
		})
	}
}

func GetCompany(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, err := parseIDParam(r, "id")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid id")
			return
		}

		row := database.QueryRow(
			"SELECT id, name, website, industry, target_priority, notes, created_at, updated_at FROM companies WHERE id = ?", id)
		c, err := scanCompany(row)
		if err == sql.ErrNoRows {
			notFound(w, "company")
			return
		}
		if err != nil {
			internalError(w, err)
			return
		}

		writeJSON(w, http.StatusOK, c)
	}
}

func UpdateCompany(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, err := parseIDParam(r, "id")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid id")
			return
		}

		var input models.CompanyInput
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON body")
			return
		}
		if input.Name == "" {
			writeFieldError(w, "name", "name is required")
			return
		}

		now := nowISO()
		res, err := database.Exec(
			`UPDATE companies SET name = ?, website = ?, industry = ?, target_priority = ?, notes = ?, updated_at = ?
			 WHERE id = ?`,
			input.Name, input.Website, input.Industry, input.TargetPriority, input.Notes, now, id,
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
			notFound(w, "company")
			return
		}

		row := database.QueryRow(
			"SELECT id, name, website, industry, target_priority, notes, created_at, updated_at FROM companies WHERE id = ?", id)
		c, err := scanCompany(row)
		if err != nil {
			internalError(w, err)
			return
		}

		writeJSON(w, http.StatusOK, c)
	}
}

func DeleteCompany(database *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, err := parseIDParam(r, "id")
		if err != nil {
			writeError(w, http.StatusBadRequest, "invalid id")
			return
		}

		var hasApplications int
		if err := database.QueryRow("SELECT COUNT(*) FROM applications WHERE company_id = ?", id).Scan(&hasApplications); err != nil {
			internalError(w, err)
			return
		}
		if hasApplications > 0 {
			writeError(w, http.StatusBadRequest, "company has existing applications")
			return
		}

		res, err := database.Exec("DELETE FROM companies WHERE id = ?", id)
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
			notFound(w, "company")
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}
