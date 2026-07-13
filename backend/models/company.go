package models

type Company struct {
	ID             int64   `json:"id"`
	Name           string  `json:"name"`
	Website        *string `json:"website"`
	Industry       *string `json:"industry"`
	TargetPriority *int    `json:"target_priority"`
	Notes          *string `json:"notes"`
	CreatedAt      string  `json:"created_at"`
	UpdatedAt      string  `json:"updated_at"`
}

type CompanyInput struct {
	Name           string  `json:"name"`
	Website        *string `json:"website"`
	Industry       *string `json:"industry"`
	TargetPriority *int    `json:"target_priority"`
	Notes          *string `json:"notes"`
}
