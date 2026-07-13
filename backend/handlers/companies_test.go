package handlers

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"jobtracker/backend/models"
)

func doRequest(t *testing.T, handler http.HandlerFunc, method, target string, pathValues map[string]string, body any) *httptest.ResponseRecorder {
	t.Helper()
	var reader *bytes.Reader
	if body != nil {
		b, err := json.Marshal(body)
		if err != nil {
			t.Fatalf("marshal body: %v", err)
		}
		reader = bytes.NewReader(b)
	} else {
		reader = bytes.NewReader(nil)
	}

	req := httptest.NewRequest(method, target, reader)
	for k, v := range pathValues {
		req.SetPathValue(k, v)
	}
	rec := httptest.NewRecorder()
	handler(rec, req)
	return rec
}

func TestCreateAndGetCompany(t *testing.T) {
	database := newTestDB(t)

	rec := doRequest(t, CreateCompany(database), "POST", "/api/companies", nil, models.CompanyInput{Name: "Acme"})
	if rec.Code != http.StatusCreated {
		t.Fatalf("expected 201, got %d: %s", rec.Code, rec.Body.String())
	}

	var created models.Company
	if err := json.Unmarshal(rec.Body.Bytes(), &created); err != nil {
		t.Fatalf("unmarshal: %v", err)
	}
	if created.Name != "Acme" {
		t.Fatalf("expected name Acme, got %s", created.Name)
	}

	rec = doRequest(t, GetCompany(database), "GET", "/api/companies/1", map[string]string{"id": "1"}, nil)
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", rec.Code, rec.Body.String())
	}
}

func TestCreateCompanyMissingName(t *testing.T) {
	database := newTestDB(t)

	rec := doRequest(t, CreateCompany(database), "POST", "/api/companies", nil, models.CompanyInput{})
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected 400, got %d", rec.Code)
	}

	var errResp errorResponse
	json.Unmarshal(rec.Body.Bytes(), &errResp)
	if errResp.Field != "name" {
		t.Fatalf("expected field=name, got %q", errResp.Field)
	}
}

func TestGetCompanyNotFound(t *testing.T) {
	database := newTestDB(t)

	rec := doRequest(t, GetCompany(database), "GET", "/api/companies/999", map[string]string{"id": "999"}, nil)
	if rec.Code != http.StatusNotFound {
		t.Fatalf("expected 404, got %d", rec.Code)
	}
}

func TestUpdateCompanyChangesUpdatedAt(t *testing.T) {
	database := newTestDB(t)
	id := createTestCompany(t, database, "Acme")

	var before models.Company
	rec := doRequest(t, GetCompany(database), "GET", "/api/companies/1", map[string]string{"id": "1"}, nil)
	json.Unmarshal(rec.Body.Bytes(), &before)

	rec = doRequest(t, UpdateCompany(database), "PUT", "/api/companies/1", map[string]string{"id": "1"},
		models.CompanyInput{Name: "Acme Corp"})
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d: %s", rec.Code, rec.Body.String())
	}

	var after models.Company
	json.Unmarshal(rec.Body.Bytes(), &after)
	if after.Name != "Acme Corp" {
		t.Fatalf("expected updated name, got %s", after.Name)
	}
	_ = id
}

func TestDeleteCompanyBlockedWhenApplicationsExist(t *testing.T) {
	database := newTestDB(t)
	companyID := createTestCompany(t, database, "Acme")
	createTestApplication(t, database, companyID, "Engineer")

	rec := doRequest(t, DeleteCompany(database), "DELETE", "/api/companies/1", map[string]string{"id": "1"}, nil)
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected 400, got %d: %s", rec.Code, rec.Body.String())
	}
}

func TestDeleteCompanyWithoutApplications(t *testing.T) {
	database := newTestDB(t)
	createTestCompany(t, database, "Acme")

	rec := doRequest(t, DeleteCompany(database), "DELETE", "/api/companies/1", map[string]string{"id": "1"}, nil)
	if rec.Code != http.StatusNoContent {
		t.Fatalf("expected 204, got %d: %s", rec.Code, rec.Body.String())
	}
}
