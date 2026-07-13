package main

import (
	"errors"
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"

	"jobtracker/backend/db"
	"jobtracker/backend/handlers"
)

func resolveDataDir(goos, homeDir, appData string) (string, error) {
	switch goos {
	case "darwin":
		if homeDir == "" {
			return "", errors.New("home directory is required on darwin")
		}
		return filepath.Join(homeDir, "Library", "Application Support", "JobTracker"), nil
	case "windows":
		if appData == "" {
			return "", errors.New("APPDATA is required on windows")
		}
		return filepath.Join(appData, "JobTracker"), nil
	default:
		if homeDir == "" {
			return "", errors.New("home directory is required on " + goos)
		}
		return filepath.Join(homeDir, ".local", "share", "JobTracker"), nil
	}
}

func browserOpenCommand(goos, url string) (string, []string) {
	switch goos {
	case "darwin":
		return "open", []string{url}
	case "windows":
		return "rundll32", []string{"url.dll,FileProtocolHandler", url}
	default:
		return "xdg-open", []string{url}
	}
}

func openBrowser(url string) error {
	name, args := browserOpenCommand(runtime.GOOS, url)
	return exec.Command(name, args...).Start()
}

func listenWithFallback(preferred string) (net.Listener, int, error) {
	listener, err := net.Listen("tcp", "localhost:"+preferred)
	if err != nil {
		listener, err = net.Listen("tcp", "localhost:0")
		if err != nil {
			return nil, 0, err
		}
	}
	return listener, listener.Addr().(*net.TCPAddr).Port, nil
}

func main() {
	homeDir, _ := os.UserHomeDir()
	dataDir, err := resolveDataDir(runtime.GOOS, homeDir, os.Getenv("APPDATA"))
	if err != nil {
		log.Fatal(err)
	}
	if err := os.MkdirAll(dataDir, 0755); err != nil {
		log.Fatal(err)
	}

	database, err := db.Open(filepath.Join(dataDir, "tracker.db"))
	if err != nil {
		log.Fatal(err)
	}
	defer database.Close()

	mux := http.NewServeMux()
	handlers.RegisterCompanyRoutes(mux, database)
	handlers.RegisterApplicationRoutes(mux, database)
	handlers.RegisterEventRoutes(mux, database)
	handlers.RegisterNoteRoutes(mux, database)
	handlers.RegisterHealthRoute(mux)
	registerFrontendRoutes(mux)

	listener, port, err := listenWithFallback("8090")
	if err != nil {
		log.Fatal(err)
	}

	server := &http.Server{Handler: mux}
	handlers.RegisterShutdownRoute(mux, server)

	url := fmt.Sprintf("http://localhost:%d", port)
	go func() {
		if err := openBrowser(url); err != nil {
			log.Printf("warning: failed to open browser: %v", err)
		}
	}()

	log.Printf("data dir: %s", dataDir)
	log.Printf("listening on %s", url)
	if err := server.Serve(listener); err != nil && err != http.ErrServerClosed {
		log.Fatal(err)
	}
	log.Println("shut down cleanly")
}
