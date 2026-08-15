-- IO Project OS Database Schema
-- Designed for Supabase / PostgreSQL

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create auth schema and placeholder users table for standard PostgreSQL compatibility
create schema if not exists auth;
create table if not exists auth.users (
    id uuid default uuid_generate_v4() primary key,
    email text unique,
    raw_user_meta_data jsonb default '{}'::jsonb,
    created_at timestamp with time zone default now()
);

-- Mock auth.uid() function for standard PostgreSQL compatibility
create or replace function auth.uid()
returns uuid
language sql stable
as $$
  select null::uuid;
$$;

-- 1. Profiles Table (Extends Supabase Auth)
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    updated_at timestamp with time zone,
    full_name text,
    avatar_url text,
    github_username text,
    role text default 'user'
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile" on public.profiles
    for select using (auth.uid() = id);

create policy "Users can update their own profile" on public.profiles
    for update using (auth.uid() = id);

-- Trigger to automatically create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
    insert into public.profiles (id, full_name, avatar_url)
    values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
    return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();


-- 2. Projects Table
create table public.projects (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    name text not null,
    description text,
    idea text not null,
    current_phase text not null default 'THINKING' check (current_phase in ('THINKING', 'CREATING', 'DOCUMENTING', 'PUBLISHING', 'GROWING')),
    current_state text not null default 'DRAFT' check (current_state in (
        'DRAFT', 'THINKING', 'THINKING_REVIEW', 'THINKING_APPROVED',
        'CREATING', 'CREATING_REVIEW', 'CREATING_APPROVED',
        'DOCUMENTING', 'DOCUMENTING_REVIEW', 'DOCUMENTING_APPROVED',
        'PUBLISHING', 'PUBLISHING_REVIEW', 'PUBLISHED',
        'GROWING', 'COMPLETED',
        'BLOCKED', 'FAILED', 'WAITING_FOR_USER', 'WAITING_FOR_EXTERNAL_SERVICE'
    )),
    repo_url text,
    project_context jsonb default '{}'::jsonb,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.projects enable row level security;
create policy "Users can manage their own projects" on public.projects
    for all using (auth.uid() = user_id);


-- 3. Project Phases Table
create table public.project_phases (
    id uuid default uuid_generate_v4() primary key,
    project_id uuid references public.projects(id) on delete cascade not null,
    phase_name text not null check (phase_name in ('THINKING', 'CREATING', 'DOCUMENTING', 'PUBLISHING', 'GROWING')),
    progress numeric default 0 check (progress >= 0 and progress <= 100),
    status text not null default 'NOT_STARTED' check (status in ('NOT_STARTED', 'IN_PROGRESS', 'REVIEW', 'COMPLETED', 'FAILED')),
    start_date timestamp with time zone,
    end_date timestamp with time zone,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);


-- 4. Gates & Approvals Tables
create table public.gates (
    id uuid default uuid_generate_v4() primary key,
    project_id uuid references public.projects(id) on delete cascade not null,
    phase_name text not null check (phase_name in ('THINKING', 'CREATING', 'DOCUMENTING', 'PUBLISHING', 'GROWING')),
    is_passed boolean default false not null,
    criteria jsonb default '{}'::jsonb not null, -- Stores checklist criteria with completion states
    passed_at timestamp with time zone,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.approvals (
    id uuid default uuid_generate_v4() primary key,
    gate_id uuid references public.gates(id) on delete cascade not null,
    project_id uuid references public.projects(id) on delete cascade not null,
    user_id uuid references public.profiles(id) on delete cascade not null,
    status text not null default 'PENDING' check (status in ('PENDING', 'APPROVED', 'REJECTED')),
    comments text,
    approved_at timestamp with time zone,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);


-- 5. Providers & Integrations Configurations
create table public.providers (
    id uuid default uuid_generate_v4() primary key,
    name text not null unique, -- e.g. 'Anthropic', 'Gemini', 'Ollama', 'Coolify', 'GitHub'
    type text not null check (type in ('AI', 'MODEL', 'AGENT', 'RESEARCH', 'DEPLOYMENT', 'REPOSITORY', 'MONITORING', 'ANALYTICS')),
    is_active boolean default true not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.integrations (
    id uuid default uuid_generate_v4() primary key,
    project_id uuid references public.projects(id) on delete cascade not null,
    provider_id uuid references public.providers(id) on delete cascade not null,
    is_enabled boolean default true not null,
    encrypted_credentials text, -- Encrypted secrets/tokens needed for connection
    config jsonb default '{}'::jsonb, -- Integration-specific configuration
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);


-- 6. Tasks and Executions
create table public.tasks (
    id uuid default uuid_generate_v4() primary key,
    project_id uuid references public.projects(id) on delete cascade not null,
    title text not null,
    description text,
    status text not null default 'TODO' check (status in ('TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'BLOCKED', 'FAILED')),
    requirements jsonb default '[]'::jsonb,
    acceptance_criteria jsonb default '[]'::jsonb,
    target_files jsonb default '[]'::jsonb,
    dependencies jsonb default '[]'::jsonb,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.task_runs (
    id uuid default uuid_generate_v4() primary key,
    task_id uuid references public.tasks(id) on delete cascade not null,
    executor_type text not null check (executor_type in ('CLAUDE_CODE', 'OPENHANDS', 'ANTIGRAVITY', 'MANUAL')),
    execution_policy text not null default 'BALANCED' check (execution_policy in ('CHEAP', 'BALANCED', 'QUALITY', 'LOCAL_ONLY')),
    status text not null check (status in ('RUNNING', 'COMPLETED', 'FAILED')),
    logs_path text,
    code_diff text,
    started_at timestamp with time zone default timezone('utc'::text, now()) not null,
    finished_at timestamp with time zone
);


-- 7. Artifacts, Decisions & Research Sources
create table public.artifacts (
    id uuid default uuid_generate_v4() primary key,
    project_id uuid references public.projects(id) on delete cascade not null,
    name text not null,
    file_path text not null,
    type text not null check (type in ('BRIEF', 'SPEC', 'CODE', 'DOCUMENTATION', 'RESEARCH_REPORT', 'PORTFOLIO_CASE')),
    content text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.decisions (
    id uuid default uuid_generate_v4() primary key,
    project_id uuid references public.projects(id) on delete cascade not null,
    title text not null,
    context text not null,
    options jsonb default '[]'::jsonb not null,
    selected_option text,
    rationale text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.research_sources (
    id uuid default uuid_generate_v4() primary key,
    project_id uuid references public.projects(id) on delete cascade not null,
    title text not null,
    url text,
    snippet text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);


-- 8. Deployments Table
create table public.deployments (
    id uuid default uuid_generate_v4() primary key,
    project_id uuid references public.projects(id) on delete cascade not null,
    provider_name text not null check (provider_name in ('COOLIFY', 'VERCEL')),
    status text not null default 'PENDING' check (status in ('PENDING', 'BUILDING', 'READY', 'FAILED')),
    deployment_url text,
    environment_variables jsonb default '{}'::jsonb,
    build_logs text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    finished_at timestamp with time zone
);


-- 9. Career Tracking & Growth
create table public.portfolio_cases (
    id uuid default uuid_generate_v4() primary key,
    project_id uuid references public.projects(id) on delete cascade not null,
    title text not null,
    summary text,
    markdown_content text,
    github_url text,
    live_url text,
    social_posts jsonb default '{}'::jsonb, -- Templates for LinkedIn, Twitter, dev.to
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.career_applications (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    portfolio_case_id uuid references public.portfolio_cases(id) on delete set null,
    company text not null,
    position text not null,
    job_url text,
    status text not null default 'APPLIED' check (status in ('APPLIED', 'INTERVIEWING', 'OFFER', 'REJECTED', 'ARCHIVED')),
    applied_date date not null default current_date,
    notes text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
