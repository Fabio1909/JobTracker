package models

type Event struct {
	ID              int64   `json:"id"`
	ApplicationID   int64   `json:"application_id"`
	EventType       string  `json:"event_type"`
	EventDate       string  `json:"event_date"`
	InterviewerName *string `json:"interviewer_name"`
	Comments        *string `json:"comments"`
	SortOrder       *int    `json:"sort_order"`
	CreatedAt       string  `json:"created_at"`
}

type EventInput struct {
	EventType       string  `json:"event_type"`
	EventDate       string  `json:"event_date"`
	InterviewerName *string `json:"interviewer_name"`
	Comments        *string `json:"comments"`
	SortOrder       *int    `json:"sort_order"`
}
