-- Do not edit after this has been applied to any tracker.db - add a new numbered migration instead.

CREATE TABLE companies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  website TEXT,
  industry TEXT,
  target_priority INTEGER,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_id INTEGER NOT NULL REFERENCES companies(id),
  role_title TEXT NOT NULL,
  job_description_url TEXT,
  contract_type TEXT,
  salary_min REAL,
  salary_max REAL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  net_income_estimate REAL,
  location TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_applications_company_id ON applications(company_id);
CREATE INDEX idx_applications_status ON applications(status);

CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id INTEGER NOT NULL REFERENCES applications(id),
  event_type TEXT NOT NULL,
  event_date TEXT NOT NULL,
  interviewer_name TEXT,
  comments TEXT,
  sort_order INTEGER,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_events_application_id ON events(application_id);
