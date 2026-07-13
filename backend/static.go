package main

import (
	"encoding/json"
	"io/fs"
	"net/http"
)

func registerFrontendRoutes(mux *http.ServeMux) {
	mux.HandleFunc("/api/", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusNotFound)
		json.NewEncoder(w).Encode(map[string]string{"error": "not found"})
	})

	distFS, ok := embeddedFrontendFS()
	if !ok {
		mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
			http.Error(w, "frontend not embedded in this build - run the Vite dev server on :5173 instead", http.StatusNotImplemented)
		})
		return
	}

	mux.Handle("/", spaHandler(distFS))
}

// spaHandler serves the embedded frontend, falling back to index.html for
// any path that isn't a real file so React Router's client-side routes
// resolve correctly on a hard refresh.
func spaHandler(distFS fs.FS) http.HandlerFunc {
	fileServer := http.FileServer(http.FS(distFS))
	return func(w http.ResponseWriter, r *http.Request) {
		path := r.URL.Path
		if len(path) > 0 && path[0] == '/' {
			path = path[1:]
		}
		if path == "" {
			path = "index.html"
		}
		if _, err := fs.Stat(distFS, path); err != nil {
			r = r.Clone(r.Context())
			r.URL.Path = "/"
		}
		fileServer.ServeHTTP(w, r)
	}
}
