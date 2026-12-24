-- Up Migration
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE project_kind AS ENUM
('product', 'experiment', 'case_study', 'research');
CREATE TYPE project_status AS ENUM
('idea', 'in_development', 'live', 'archived');
CREATE TYPE publish_state AS ENUM ('draft', 'published');
CREATE TYPE service_status AS ENUM ('proposed', 'offered');
CREATE TYPE enquiry_type AS ENUM
('project', 'partnership', 'research', 'opportunity', 'general');
CREATE TYPE enquiry_status AS ENUM
('new', 'read', 'replied', 'archived', 'spam');

CREATE TABLE profile (
 id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
 headline text NOT NULL, bio_md text NOT NULL, 
 location text, 
 cv_url text,
 updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE principles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL, 
 sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE process_steps (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL, 
 description text NOT NULL, 
 sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE tools (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL UNIQUE, 
 role text, 
 sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE projects (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 title text NOT NULL, 
 summary text NOT NULL,
 kind project_kind NOT NULL, 
 status project_status NOT NULL DEFAULT 'in_development',
 problem text, 
 research text, 
 tool_rationale text, 
 build text, 
 outcome text,
 lessons text,
 repo_url text, 
 live_url text, 
 year smallint,
 featured boolean NOT NULL DEFAULT false, 
 sort_order int NOT NULL DEFAULT 0,
 state publish_state NOT NULL DEFAULT 'draft', 
 published_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), 
 updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE project_media (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
 kind text NOT NULL DEFAULT 'screenshot' CHECK (kind IN
('screenshot','diagram','demo')),
 url text NOT NULL, 
 alt text NOT NULL, 
 caption text,
 is_cover boolean NOT NULL DEFAULT false, 
 sort_order int NOT NULL DEFAULT 0
);

CREATE UNIQUE INDEX one_cover_per_project ON project_media(project_id) WHERE
is_cover;

CREATE TABLE project_tools (
 project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
 tool_id uuid REFERENCES tools(id) ON DELETE CASCADE,
 PRIMARY KEY (project_id, tool_id)
);

CREATE TABLE categories (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 slug text NOT NULL UNIQUE, 
 name text NOT NULL
);

CREATE TABLE articles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 slug text NOT NULL UNIQUE, 
 title text NOT NULL, 
 excerpt text NOT NULL,
 body_md text NOT NULL,
 category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
 cover_url text, 
 reading_minutes smallint, 
 external_links jsonb NOT NULL DEFAULT '[]',
 state publish_state NOT NULL DEFAULT 'draft', 
 published_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), 
 updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE article_projects (
 article_id uuid REFERENCES articles(id) ON DELETE CASCADE,
 project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
 PRIMARY KEY (article_id, project_id)
);

CREATE TABLE services (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 slug text NOT NULL UNIQUE, name text NOT NULL, 
 summary text NOT NULL,
 how_we_start text,
 example_project_id uuid REFERENCES projects(id) ON DELETE SET NULL,
 status service_status NOT NULL DEFAULT 'proposed', 
 sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE faqs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 question text NOT NULL, answer text NOT NULL,
 sort_order int NOT NULL DEFAULT 0, 
 is_published boolean NOT NULL DEFAULT true
);

CREATE TABLE enquiries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
 email text NOT NULL CHECK (char_length(email) <= 254),
 type enquiry_type NOT NULL,
 message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 5000),
 consent boolean NOT NULL, 
 status enquiry_status NOT NULL DEFAULT 'new',
 ip_hash text, 
 created_at timestamptz NOT NULL DEFAULT now(), 
 handled_at timestamptz
);

CREATE TABLE subscribers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 email text NOT NULL, 
 token text NOT NULL UNIQUE,
 confirmed_at timestamptz, 
 unsubscribed_at timestamptz, 
 created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX subscribers_email_idx ON subscribers (lower(email));

CREATE TABLE admin_users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 email text NOT NULL UNIQUE, 
 password_hash text NOT NULL,
 last_login_at timestamptz, 
 created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX projects_listing_idx ON projects (state, kind, featured DESC,
sort_order);
CREATE INDEX articles_listing_idx ON articles (state, published_at DESC);
CREATE INDEX enquiries_inbox_idx ON enquiries (status, created_at DESC);


-- Down Migration
DROP TABLE admin_users, subscribers, enquiries, faqs, services,
article_projects, articles,
 categories, project_tools, project_media, projects, tools, process_steps,
principles, profile;
DROP TYPE enquiry_status, enquiry_type, service_status, publish_state,
project_status, project_kind;