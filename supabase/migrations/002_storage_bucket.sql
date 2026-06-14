-- Create bucket for company assets (logos)
insert into storage.buckets (id, name, public)
values ('company-assets', 'company-assets', true)
on conflict (id) do nothing;

-- Allow authenticated users to upload their own logo
create policy "authenticated users can upload company assets"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'company-assets');

-- Allow authenticated users to update/replace their logo
create policy "authenticated users can update company assets"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'company-assets');

-- Public read for logos (needed for /w/[token] view)
create policy "public can read company assets"
  on storage.objects for select
  using (bucket_id = 'company-assets');
