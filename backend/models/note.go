package models

type Note struct {
	ID        int64   `json:"id"`
	Title     string  `json:"title"`
	Content   string  `json:"content"`
	Tags      *string `json:"tags"`
	CreatedAt string  `json:"created_at"`
	UpdatedAt string  `json:"updated_at"`
}

type NoteSummary struct {
	ID        int64   `json:"id"`
	Title     string  `json:"title"`
	Tags      *string `json:"tags"`
	UpdatedAt string  `json:"updated_at"`
}

type NoteInput struct {
	Title   string  `json:"title"`
	Content string  `json:"content"`
	Tags    *string `json:"tags"`
}
