create table if not exists public.assessments (
  id text primary key,
  assessed_at timestamptz not null,
  patient_name text,
  age int,
  gender text,
  height_cm numeric,
  weight_kg numeric,
  bmi numeric,
  exercise_days int,
  pcd_probability numeric,
  asthma_probability numeric,
  risk_level text,
  bmi_category text,
  recommendation text,
  key_factors text[],
  payload jsonb
);

alter table public.assessments enable row level security;

drop policy if exists "anon_read_assessments" on public.assessments;
create policy "anon_read_assessments"
on public.assessments
for select
to anon
using (true);

drop policy if exists "anon_insert_assessments" on public.assessments;
create policy "anon_insert_assessments"
on public.assessments
for insert
to anon
with check (true);

drop policy if exists "anon_update_assessments" on public.assessments;
create policy "anon_update_assessments"
on public.assessments
for update
to anon
using (true)
with check (true);

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'patient-personal-details',
  'patient-personal-details',
  false,
  5242880,
  array['application/pdf', 'image/png', 'image/jpeg', 'text/plain']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
