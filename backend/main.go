package main

import (
	"log"
	"net/http"

	"jobtracker/backend/db"
	"jobtracker/backend/handlers"
)

func main() {
	database, err := db.Open("./tracker.db")
	if err != nil {
		log.Fatal(err)
	}
	defer database.Close()

	mux := http.NewServeMux()
	handlers.RegisterCompanyRoutes(mux, database)
	handlers.RegisterApplicationRoutes(mux, database)
	handlers.RegisterEventRoutes(mux, database)
	handlers.RegisterNoteRoutes(mux, database)

	log.Println("listening on :8090")
	log.Fatal(http.ListenAndServe(":8090", mux))
}
