package handlers

import (
	"database/sql"
	"testing"

	jtdb "jobtracker/backend/db"
)

func newTestDB(t *testing.T) *sql.DB {
	t.Helper()
	database, err := jtdb.Open(":memory:")
	if err != nil {
		t.Fatalf("open test db: %v", err)
	}
	t.Cleanup(func() { database.Close() })
	return database
}

func createTestCompany(t *testing.T, database *sql.DB, name string) int64 {
	t.Helper()
	res, err := database.Exec(
		"INSERT INTO companies (name, created_at, updated_at) VALUES (?, ?, ?)", name, nowISO(), nowISO())
	if err != nil {
		t.Fatalf("create test company: %v", err)
	}
	id, _ := res.LastInsertId()
	return id
}

func createTestApplication(t *testing.T, database *sql.DB, companyID int64, roleTitle string) int64 {
	t.Helper()
	res, err := database.Exec(
		`INSERT INTO applications (company_id, role_title, currency, status, created_at, updated_at)
		 VALUES (?, ?, 'EUR', 'active', ?, ?)`,
		companyID, roleTitle, nowISO(), nowISO())
	if err != nil {
		t.Fatalf("create test application: %v", err)
	}
	id, _ := res.LastInsertId()
	return id
}
