package handlers

import (
	"encoding/json"
	"net/http"
	"testing"

	"jobtracker/backend/models"
)

func TestCreateApplicationRequiresCompanyAndRole(t *testing.T) {
	database := newTestDB(t)

	rec := doRequest(t, CreateApplication(database), "POST", "/api/applications", nil, models.ApplicationInput{})
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected 400, got %d", rec.Code)
	}
	var errResp errorResponse
	json.Unmarshal(rec.Body.Bytes(), &errResp)
	if errResp.Field != "company_id" {
		t.Fatalf("expected field=company_id, got %q", errResp.Field)
	}

	rec = doRequest(t, CreateApplication(database), "POST", "/api/applications", nil,
		models.ApplicationInput{CompanyID: 1})
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected 400, got %d", rec.Code)
	}
}

func TestCreateApplicationUnknownCompany(t *testing.T) {
	database := newTestDB(t)

	rec := doRequest(t, CreateApplication(database), "POST", "/api/applications", nil,
		models.ApplicationInput{CompanyID: 999, RoleTitle: "Engineer"})
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected 400, got %d: %s", rec.Code, rec.Body.String())
	}
}

func TestGetApplicationIncludesNestedEvents(t *testing.T) {
	database := newTestDB(t)
	companyID := createTestCompany(t, database, "Acme")
	applicationID := createTestApplication(t, database, companyID, "Engineer")

	doRequest(t, CreateEvent(database), "POST", "/api/applications/1/events", map[string]string{"id": "1"},
		models.EventInput{EventType: "applied", EventDate: "2026-07-01"})
	doRequest(t, CreateEvent(database), "POST", "/api/applications/1/events", map[string]string{"id": "1"},
		models.EventInput{EventType: "phone_screen", EventDate: "2026-07-05"})

	rec := doRequest(t, GetApplication(database), "GET", "/api/applications/1", map[string]string{"id": "1"}, nil)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", rec.Code, rec.Body.String())
	}

	var app models.Application
	json.Unmarshal(rec.Body.Bytes(), &app)
	if len(app.Events) != 2 {
		t.Fatalf("expected 2 events, got %d", len(app.Events))
	}
	if app.Events[0].EventType != "applied" || app.Events[1].EventType != "phone_screen" {
		t.Fatalf("expected events ordered by date, got %+v", app.Events)
	}
	_ = applicationID
}

func TestDeleteApplicationCascadesEvents(t *testing.T) {
	database := newTestDB(t)
	companyID := createTestCompany(t, database, "Acme")
	createTestApplication(t, database, companyID, "Engineer")

	doRequest(t, CreateEvent(database), "POST", "/api/applications/1/events", map[string]string{"id": "1"},
		models.EventInput{EventType: "applied", EventDate: "2026-07-01"})
	doRequest(t, CreateEvent(database), "POST", "/api/applications/1/events", map[string]string{"id": "1"},
		models.EventInput{EventType: "phone_screen", EventDate: "2026-07-05"})

	rec := doRequest(t, DeleteApplication(database), "DELETE", "/api/applications/1", map[string]string{"id": "1"}, nil)
	if rec.Code != http.StatusNoContent {
		t.Fatalf("expected 204, got %d: %s", rec.Code, rec.Body.String())
	}

	var count int
	database.QueryRow("SELECT COUNT(*) FROM events WHERE application_id = 1").Scan(&count)
	if count != 0 {
		t.Fatalf("expected events cascade-deleted, found %d", count)
	}

	var appCount int
	database.QueryRow("SELECT COUNT(*) FROM applications WHERE id = 1").Scan(&appCount)
	if appCount != 0 {
		t.Fatalf("expected application deleted, found %d", appCount)
	}
}

func TestListApplicationsFilterByStatus(t *testing.T) {
	database := newTestDB(t)
	companyID := createTestCompany(t, database, "Acme")
	createTestApplication(t, database, companyID, "Engineer")

	rec := doRequest(t, ListApplications(database), "GET", "/api/applications?status=active", nil, nil)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", rec.Code)
	}
	var apps []models.Application
	json.Unmarshal(rec.Body.Bytes(), &apps)
	if len(apps) != 1 {
		t.Fatalf("expected 1 application, got %d", len(apps))
	}

	rec = doRequest(t, ListApplications(database), "GET", "/api/applications?status=offer", nil, nil)
	json.Unmarshal(rec.Body.Bytes(), &apps)
	if len(apps) != 0 {
		t.Fatalf("expected 0 applications with status=offer, got %d", len(apps))
	}
}
