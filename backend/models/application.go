package models

type Application struct {
	ID                int64    `json:"id"`
	CompanyID         int64    `json:"company_id"`
	RoleTitle         string   `json:"role_title"`
	JobDescriptionURL *string  `json:"job_description_url"`
	ContractType      *string  `json:"contract_type"`
	SalaryMin         *float64 `json:"salary_min"`
	SalaryMax         *float64 `json:"salary_max"`
	Currency          string   `json:"currency"`
	NetIncomeEstimate *float64 `json:"net_income_estimate"`
	Location          *string  `json:"location"`
	Status            string   `json:"status"`
	CreatedAt         string   `json:"created_at"`
	UpdatedAt         string   `json:"updated_at"`
	Events            []Event  `json:"events,omitempty"`
}

type ApplicationInput struct {
	CompanyID         int64    `json:"company_id"`
	RoleTitle         string   `json:"role_title"`
	JobDescriptionURL *string  `json:"job_description_url"`
	ContractType      *string  `json:"contract_type"`
	SalaryMin         *float64 `json:"salary_min"`
	SalaryMax         *float64 `json:"salary_max"`
	Currency          *string  `json:"currency"`
	NetIncomeEstimate *float64 `json:"net_income_estimate"`
	Location          *string  `json:"location"`
	Status            *string  `json:"status"`
}
