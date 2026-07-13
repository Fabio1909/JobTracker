package db

import (
	"database/sql"
	"testing"

	_ "modernc.org/sqlite"
)

func openTestDB(t *testing.T) *sql.DB {
	t.Helper()
	database, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatalf("open: %v", err)
	}
	t.Cleanup(func() { database.Close() })
	return database
}

func TestRunMigrationsCreatesTables(t *testing.T) {
	database := openTestDB(t)

	if err := RunMigrations(database, migrationsFS); err != nil {
		t.Fatalf("RunMigrations: %v", err)
	}

	for _, table := range []string{"companies", "applications", "events", "notes", "schema_migrations"} {
		var name string
		err := database.QueryRow("SELECT name FROM sqlite_master WHERE type='table' AND name=?", table).Scan(&name)
		if err != nil {
			t.Fatalf("expected table %s to exist: %v", table, err)
		}
	}

	var count int
	if err := database.QueryRow("SELECT COUNT(*) FROM schema_migrations").Scan(&count); err != nil {
		t.Fatalf("count schema_migrations: %v", err)
	}
	if count != 2 {
		t.Fatalf("expected 2 applied migrations, got %d", count)
	}
}

func TestRunMigrationsIsIdempotent(t *testing.T) {
	database := openTestDB(t)

	if err := RunMigrations(database, migrationsFS); err != nil {
		t.Fatalf("first run: %v", err)
	}
	if err := RunMigrations(database, migrationsFS); err != nil {
		t.Fatalf("second run: %v", err)
	}

	var count int
	if err := database.QueryRow("SELECT COUNT(*) FROM schema_migrations").Scan(&count); err != nil {
		t.Fatalf("count schema_migrations: %v", err)
	}
	if count != 2 {
		t.Fatalf("expected 2 applied migrations after rerun, got %d", count)
	}
}
