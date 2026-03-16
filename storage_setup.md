# Supabase Storage Setup

Run the following SQL queries in your [Supabase SQL Editor](https://supabase.com/dashboard/project/_/sql) to enable the binary image upload functionality.

### 1. Create Media Bucket
```sql
-- Create the 'media' bucket if it doesn't exist
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;
```

### 2. Set Security Policies (RLS)
```sql
-- Allow public access to view media
create policy "Public Access"
on storage.objects for select
using ( bucket_id = 'media' );

-- Allow authenticated users to manage files (Insert, Update, Delete)
create policy "Authenticated Manage"
on storage.objects for all
using ( bucket_id = 'media' and auth.role() = 'authenticated' )
with check ( bucket_id = 'media' and auth.role() = 'authenticated' );
```

### 3. Usage Notes
- The bucket name in the application code is set to `media`.
- Files will be stored in a flat structure or folders by user ID.
- The `public` flag ensures anyone with the URL can view the images (required for the cinematic site).
