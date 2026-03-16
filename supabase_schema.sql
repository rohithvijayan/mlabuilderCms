-- Database Schema for MLA Website Builder Platform --

-- 1. MLA Table: Profiles and branding
CREATE TABLE IF NOT EXISTS public.mla (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    constituency TEXT NOT NULL,
    profile_photo_url TEXT,
    bio TEXT,
    tagline TEXT,
    theme_config JSONB DEFAULT '{"accent_color": "#ff0000", "is_dark": true}'::jsonb,
    is_active BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. MLA Staff Table: RBAC links users to MLAs
CREATE TABLE IF NOT EXISTS public.mla_staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    mla_id UUID NOT NULL REFERENCES public.mla(id) ON DELETE CASCADE,
    role TEXT CHECK (role IN ('MLA', 'ADMIN', 'STAFF')) DEFAULT 'STAFF',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, mla_id)
);

-- 3. Projects Table: Achievements and works
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mla_id UUID NOT NULL REFERENCES public.mla(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    budget NUMERIC,
    completion_date DATE,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Gallery Items Table: Media for the site
CREATE TABLE IF NOT EXISTS public.gallery_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mla_id UUID NOT NULL REFERENCES public.mla(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    type TEXT CHECK (type IN ('IMAGE', 'VIDEO')) DEFAULT 'IMAGE',
    caption TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Contact Info Table: Reachability
CREATE TABLE IF NOT EXISTS public.contact_info (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mla_id UUID NOT NULL REFERENCES public.mla(id) ON DELETE CASCADE,
    address TEXT,
    phone TEXT,
    email TEXT,
    social_links JSONB DEFAULT '{}'::jsonb, -- { "facebook": "...", "twitter": "..." }
    map_embed_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. User Profiles: System-wide metadata
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    is_super_admin BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS (Row Level Security) Configuration --

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mla ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mla_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_info ENABLE ROW LEVEL SECURITY;

-- 0. Profiles Access
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Super Admins can do everything on profiles" ON public.profiles FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_super_admin = true));

-- 1. Admins/Staff can read/write if they are linked to the MLA
CREATE POLICY "Super Admins can manage all MLAs" ON public.mla FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_super_admin = true));
CREATE POLICY "Staff can view their MLA profile" ON public.mla
    FOR SELECT USING (EXISTS (SELECT 1 FROM public.mla_staff WHERE user_id = auth.uid() AND mla_id = public.mla.id));

CREATE POLICY "Only MLA/ADMIN can update profile" ON public.mla
    FOR UPDATE USING (EXISTS (SELECT 1 FROM public.mla_staff WHERE user_id = auth.uid() AND mla_id = public.mla.id AND role IN ('MLA', 'ADMIN')));

-- 2. Projects & Gallery: All linked staff can manage
CREATE POLICY "Staff can manage projects" ON public.projects
    FOR ALL USING (EXISTS (SELECT 1 FROM public.mla_staff WHERE user_id = auth.uid() AND mla_id = public.projects.mla_id));

CREATE POLICY "Staff can manage gallery" ON public.gallery_items
    FOR ALL USING (EXISTS (SELECT 1 FROM public.mla_staff WHERE user_id = auth.uid() AND mla_id = public.gallery_items.mla_id));

-- 3. Contact Access: MLA/ADMIN only
CREATE POLICY "Only ADMINs manage contact" ON public.contact_info
    FOR ALL USING (EXISTS (SELECT 1 FROM public.mla_staff WHERE user_id = auth.uid() AND mla_id = public.contact_info.mla_id AND role IN ('MLA', 'ADMIN')));

-- 4. Storage Policies: Refined
-- Run these for the 'media' bucket in the Storage tab...
-- insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do nothing;
-- Policy for uploads: bucket_id = 'media' and auth.role() = 'authenticated'
