package main

import (
	"net"
	"path/filepath"
	"strconv"
	"testing"
)

func TestResolveDataDir(t *testing.T) {
	cases := []struct {
		name     string
		goos     string
		homeDir  string
		appData  string
		expected string
		wantErr  bool
	}{
		{"darwin", "darwin", "/Users/fabio", "", filepath.Join("/Users/fabio", "Library", "Application Support", "JobTracker"), false},
		{"linux", "linux", "/home/fabio", "", filepath.Join("/home/fabio", ".local", "share", "JobTracker"), false},
		{"windows", "windows", "", `C:\Users\fabio\AppData\Roaming`, filepath.Join(`C:\Users\fabio\AppData\Roaming`, "JobTracker"), false},
		{"windows missing appdata", "windows", "", "", "", true},
		{"darwin missing home", "darwin", "", "", "", true},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			got, err := resolveDataDir(tc.goos, tc.homeDir, tc.appData)
			if tc.wantErr {
				if err == nil {
					t.Fatalf("expected error, got dir %q", got)
				}
				return
			}
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if got != tc.expected {
				t.Fatalf("expected %q, got %q", tc.expected, got)
			}
		})
	}
}

func TestBrowserOpenCommand(t *testing.T) {
	cases := []struct {
		goos     string
		wantName string
		wantArgs []string
	}{
		{"darwin", "open", []string{"http://localhost:8090"}},
		{"linux", "xdg-open", []string{"http://localhost:8090"}},
		{"windows", "rundll32", []string{"url.dll,FileProtocolHandler", "http://localhost:8090"}},
	}

	for _, tc := range cases {
		t.Run(tc.goos, func(t *testing.T) {
			name, args := browserOpenCommand(tc.goos, "http://localhost:8090")
			if name != tc.wantName {
				t.Fatalf("expected command %q, got %q", tc.wantName, name)
			}
			if len(args) != len(tc.wantArgs) {
				t.Fatalf("expected args %v, got %v", tc.wantArgs, args)
			}
			for i := range args {
				if args[i] != tc.wantArgs[i] {
					t.Fatalf("expected args %v, got %v", tc.wantArgs, args)
				}
			}
		})
	}
}

func TestListenWithFallback(t *testing.T) {
	occupied, err := net.Listen("tcp", "localhost:0")
	if err != nil {
		t.Fatalf("occupy port: %v", err)
	}
	defer occupied.Close()

	occupiedPort := occupied.Addr().(*net.TCPAddr).Port

	listener, port, err := listenWithFallback(strconv.Itoa(occupiedPort))
	if err != nil {
		t.Fatalf("listenWithFallback: %v", err)
	}
	defer listener.Close()

	if port == occupiedPort {
		t.Fatalf("expected fallback to a different port than %d", occupiedPort)
	}
}
