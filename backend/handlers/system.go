package handlers

import (
	"context"
	"net/http"
)

func RegisterHealthRoute(mux *http.ServeMux) {
	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
}

func RegisterShutdownRoute(mux *http.ServeMux, server *http.Server) {
	mux.HandleFunc("POST /api/shutdown", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "shutting down"})
		go server.Shutdown(context.Background())
	})
}
