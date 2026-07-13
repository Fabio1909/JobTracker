package handlers

import (
	"net/http"
	"strconv"
	"time"
)

func nowISO() string {
	return time.Now().UTC().Format("2006-01-02T15:04:05")
}

func parseIDParam(r *http.Request, name string) (int64, error) {
	return strconv.ParseInt(r.PathValue(name), 10, 64)
}
