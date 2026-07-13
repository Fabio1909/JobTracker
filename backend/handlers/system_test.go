package handlers

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestHealthRoute(t *testing.T) {
	mux := http.NewServeMux()
	RegisterHealthRoute(mux)

	rec := doRequest(t, mux.ServeHTTP, "GET", "/api/health", nil, nil)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", rec.Code)
	}
	if body := rec.Body.String(); body == "" {
		t.Fatalf("expected non-empty body")
	}
}

func TestShutdownRouteStopsServer(t *testing.T) {
	mux := http.NewServeMux()
	RegisterHealthRoute(mux)

	server := httptest.NewUnstartedServer(mux)
	RegisterShutdownRoute(mux, server.Config)
	server.Start()

	resp, err := http.Post(server.URL+"/api/shutdown", "application/json", nil)
	if err != nil {
		t.Fatalf("post shutdown: %v", err)
	}
	resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("expected 200, got %d", resp.StatusCode)
	}

	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		ctx, cancel := context.WithTimeout(context.Background(), 50*time.Millisecond)
		req, _ := http.NewRequestWithContext(ctx, "GET", server.URL+"/api/health", nil)
		_, err := http.DefaultClient.Do(req)
		cancel()
		if err != nil {
			return
		}
		time.Sleep(20 * time.Millisecond)
	}
	t.Fatal("expected server to stop accepting connections after shutdown")
}
