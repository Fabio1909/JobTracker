package handlers

import (
	"encoding/json"
	"net/http"
	"testing"

	"jobtracker/backend/models"
)

func TestCreateEventValidation(t *testing.T) {
	database := newTestDB(t)
	companyID := createTestCompany(t, database, "Acme")
	createTestApplication(t, database, companyID, "Engineer")

	rec := doRequest(t, CreateEvent(database), "POST", "/api/applications/1/events", map[string]string{"id": "1"},
		models.EventInput{})
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected 400, got %d", rec.Code)
	}
	var errResp errorResponse
	json.Unmarshal(rec.Body.Bytes(), &errResp)
	if errResp.Field != "event_type" {
		t.Fatalf("expected field=event_type, got %q", errResp.Field)
	}

	rec = doRequest(t, CreateEvent(database), "POST", "/api/applications/1/events", map[string]string{"id": "1"},
		models.EventInput{EventType: "applied"})
	json.Unmarshal(rec.Body.Bytes(), &errResp)
	if errResp.Field != "event_date" {
		t.Fatalf("expected field=event_date, got %q", errResp.Field)
	}
}

func TestCreateEventUnknownApplication(t *testing.T) {
	database := newTestDB(t)

	rec := doRequest(t, CreateEvent(database), "POST", "/api/applications/999/events", map[string]string{"id": "999"},
		models.EventInput{EventType: "applied", EventDate: "2026-07-01"})
	if rec.Code != http.StatusNotFound {
		t.Fatalf("expected 404, got %d", rec.Code)
	}
}

func TestUpdateAndDeleteEvent(t *testing.T) {
	database := newTestDB(t)
	companyID := createTestCompany(t, database, "Acme")
	createTestApplication(t, database, companyID, "Engineer")

	rec := doRequest(t, CreateEvent(database), "POST", "/api/applications/1/events", map[string]string{"id": "1"},
		models.EventInput{EventType: "applied", EventDate: "2026-07-01"})
	var created models.Event
	json.Unmarshal(rec.Body.Bytes(), &created)

	rec = doRequest(t, UpdateEvent(database), "PUT", "/api/events/1", map[string]string{"id": "1"},
		models.EventInput{EventType: "phone_screen", EventDate: "2026-07-10"})
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", rec.Code, rec.Body.String())
	}
	var updated models.Event
	json.Unmarshal(rec.Body.Bytes(), &updated)
	if updated.EventType != "phone_screen" {
		t.Fatalf("expected updated event_type, got %s", updated.EventType)
	}

	rec = doRequest(t, DeleteEvent(database), "DELETE", "/api/events/1", map[string]string{"id": "1"}, nil)
	if rec.Code != http.StatusNoContent {
		t.Fatalf("expected 204, got %d", rec.Code)
	}

	rec = doRequest(t, DeleteEvent(database), "DELETE", "/api/events/1", map[string]string{"id": "1"}, nil)
	if rec.Code != http.StatusNotFound {
		t.Fatalf("expected 404 on second delete, got %d", rec.Code)
	}
}
