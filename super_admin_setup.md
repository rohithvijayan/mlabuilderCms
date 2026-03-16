# Super Admin Elevation Guide

Since you are the platform owner, you need to manually elevate your Supabase user account to have **Platform Admin** (Super Admin) privileges.

### 1. Get your User ID
Go to your [Supabase Auth Users](https://supabase.com/dashboard/project/_/auth/users) tab and copy your **User ID** (UUID).

### 2. Run the Elevation SQL
Paste the following command into your [Supabase SQL Editor](https://supabase.com/dashboard/project/_/sql), replacing `YOUR_USER_ID_HERE` with the ID you copied.

```sql
-- 1. Create the system profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    is_super_admin BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable RLS on it
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3. Add policy so users can read their own role
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

-- 4. Elevate your specific account to Super Admin
insert into public.profiles (id, is_super_admin)
values ('YOUR_USER_ID_HERE', true)
on conflict (id) do update set is_super_admin = true;
```

### 3. Verify
Once you run this, refresh your browser at `http://localhost:3000/admin`. You should see a new **"System Admin"** link at the bottom of the sidebar.

---

### Understanding the Roles
| Role | Site Access | Control Level |
| :--- | :--- | :--- |
| **STAFF** | Specific MLA | Projects & Gallery only. |
| **MLA/ADMIN** | Specific MLA | Full control over bio, branding, and staff. |
| **SUPER_ADMIN** | **GLOBAL** | System-wide management of all MLAs and sites. |
