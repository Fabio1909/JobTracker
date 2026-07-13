package handlers

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"

	"jobtracker/backend/models"
)

func TestCreateAndGetNote(t *testing.T) {
	database := newTestDB(t)

	tags := "philosophy,prep"
	rec := doRequest(t, CreateNote(database), "POST", "/api/notes", nil,
		models.NoteInput{Title: "Application Philosophy", Content: "# Notes", Tags: &tags})
	if rec.Code != http.StatusCreated {
		t.Fatalf("expected 201, got %d: %s", rec.Code, rec.Body.String())
	}

	var created models.Note
	json.Unmarshal(rec.Body.Bytes(), &created)
	if created.Title != "Application Philosophy" || created.Content != "# Notes" {
		t.Fatalf("unexpected created note: %+v", created)
	}

	rec = doRequest(t, GetNote(database), "GET", "/api/notes/1", map[string]string{"id": "1"}, nil)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", rec.Code, rec.Body.String())
	}
	var fetched models.Note
	json.Unmarshal(rec.Body.Bytes(), &fetched)
	if fetched.Content != "# Notes" {
		t.Fatalf("expected full content on GET :id, got %+v", fetched)
	}
}

func TestCreateNoteValidation(t *testing.T) {
	database := newTestDB(t)

	rec := doRequest(t, CreateNote(database), "POST", "/api/notes", nil, models.NoteInput{})
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected 400, got %d", rec.Code)
	}
	var errResp errorResponse
	json.Unmarshal(rec.Body.Bytes(), &errResp)
	if errResp.Field != "title" {
		t.Fatalf("expected field=title, got %q", errResp.Field)
	}

	rec = doRequest(t, CreateNote(database), "POST", "/api/notes", nil, models.NoteInput{Title: "Title only"})
	json.Unmarshal(rec.Body.Bytes(), &errResp)
	if errResp.Field != "content" {
		t.Fatalf("expected field=content, got %q", errResp.Field)
	}
}

func TestListNotesReturnsSummaryWithoutContent(t *testing.T) {
	database := newTestDB(t)
	doRequest(t, CreateNote(database), "POST", "/api/notes", nil,
		models.NoteInput{Title: "Note One", Content: "secret body"})

	rec := doRequest(t, ListNotes(database), "GET", "/api/notes", nil, nil)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", rec.Code)
	}
	if strings.Contains(rec.Body.String(), "secret body") {
		t.Fatalf("expected list response to omit content, got: %s", rec.Body.String())
	}

	var summaries []models.NoteSummary
	json.Unmarshal(rec.Body.Bytes(), &summaries)
	if len(summaries) != 1 || summaries[0].Title != "Note One" {
		t.Fatalf("unexpected summaries: %+v", summaries)
	}
}

func TestGetNoteNotFound(t *testing.T) {
	database := newTestDB(t)

	rec := doRequest(t, GetNote(database), "GET", "/api/notes/999", map[string]string{"id": "999"}, nil)
	if rec.Code != http.StatusNotFound {
		t.Fatalf("expected 404, got %d", rec.Code)
	}
}

func TestUpdateNoteChangesUpdatedAt(t *testing.T) {
	database := newTestDB(t)
	doRequest(t, CreateNote(database), "POST", "/api/notes", nil,
		models.NoteInput{Title: "Draft", Content: "v1"})

	rec := doRequest(t, UpdateNote(database), "PUT", "/api/notes/1", map[string]string{"id": "1"},
		models.NoteInput{Title: "Final", Content: "v2"})
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", rec.Code, rec.Body.String())
	}
	var updated models.Note
	json.Unmarshal(rec.Body.Bytes(), &updated)
	if updated.Title != "Final" || updated.Content != "v2" {
		t.Fatalf("expected updated note, got %+v", updated)
	}
}

func TestDeleteNote(t *testing.T) {
	database := newTestDB(t)
	doRequest(t, CreateNote(database), "POST", "/api/notes", nil,
		models.NoteInput{Title: "Temp", Content: "delete me"})

	rec := doRequest(t, DeleteNote(database), "DELETE", "/api/notes/1", map[string]string{"id": "1"}, nil)
	if rec.Code != http.StatusNoContent {
		t.Fatalf("expected 204, got %d", rec.Code)
	}

	rec = doRequest(t, GetNote(database), "GET", "/api/notes/1", map[string]string{"id": "1"}, nil)
	if rec.Code != http.StatusNotFound {
		t.Fatalf("expected 404 after delete, got %d", rec.Code)
	}
}
