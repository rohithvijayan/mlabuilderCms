# Product Requirements Document
## MLA Constituency Website Builder Platform
**Version:** 1.1  
**Date:** March 2026  
**Status:** Draft  
**Prepared for:** Claude Code Implementation  
**Design Reference:** keralastory.online (screenshots reviewed March 2026)

---

## Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Goals & Success Metrics](#3-goals--success-metrics)
4. [Users & Personas](#4-users--personas)
5. [System Architecture Overview](#5-system-architecture-overview)
6. [Functional Requirements](#6-functional-requirements)
7. [Non-Functional Requirements](#7-non-functional-requirements)
8. [Data Models](#8-data-models)
9. [API Specification](#9-api-specification)
10. [UI/UX Requirements](#10-uiux-requirements)
11. [MLA Site Template Spec](#11-mla-site-template-spec)
12. [Export & Deployment Engine](#12-export--deployment-engine)
13. [Tech Stack](#13-tech-stack)
14. [File & Folder Structure](#14-file--folder-structure)
15. [Phased Delivery Plan](#15-phased-delivery-plan)
16. [Open Questions](#16-open-questions)

---

## 1. Executive Summary

The **MLA Constituency Website Builder** is a centralized web platform that allows staff from any MLA's (Member of Legislative Assembly) office to log in, enter content (text, images, videos), and publish a professional constituency website — without writing a single line of code.

Each MLA gets their own isolated workspace. Staff can manage projects & achievements, a photo/video gallery, and contact/constituency information. On clicking "Publish", the platform generates a fully deployable website that can be:

- Downloaded as a static ZIP (host on any provider)
- Deployed directly to Vercel/Netlify via OAuth
- Pushed to a GitHub repository

The platform is built as a white-label boilerplate, meaning any technically capable team can fork and self-host it for their own political or government use.

---

## 2. Problem Statement

### Current Situation
Most MLA offices lack dedicated IT staff. When they want a constituency website, they must:
- Hire freelance web developers for each MLA separately
- Pay recurring costs for bespoke maintenance
- Wait days/weeks for small content updates
- Produce inconsistent quality across different MLAs in the same party

### Core Pain Points
| Pain Point | Impact |
|---|---|
| No unified platform for party-wide digital presence | Inconsistent branding across constituencies |
| Non-technical staff cannot update websites independently | Content becomes stale quickly |
| High cost per MLA for bespoke development | Scales poorly across 140 constituencies |
| No structured way to showcase projects/achievements | Difficult to communicate development work to voters |

### Opportunity
One centralized builder platform can serve all MLA offices, enforce brand consistency, reduce costs to near-zero per MLA, and empower non-technical staff to maintain fresh content independently.

---

## 3. Goals & Success Metrics

### Primary Goals
1. Allow any MLA office staff member (with basic computer literacy) to create and publish a constituency website in under 2 hours
2. Ensure all published sites are mobile-responsive, fast-loading, and SEO-friendly by default
3. Support all three output formats: ZIP export, subdomain hosting, GitHub/Vercel deploy

### Success Metrics

| Metric | Target |
|---|---|
| Time to publish first site (new user) | < 2 hours |
| Content update time (existing site) | < 15 minutes |
| Lighthouse performance score on generated sites | > 90 |
| Lighthouse accessibility score | > 90 |
| Mobile responsiveness | 100% |
| Platform uptime | 99.5% |
| Staff onboarding (no prior training) | Self-serve with in-app guidance |

---

## 4. Users & Personas

### 4.1 Primary User — MLA Office Staff
**"Meera" — PA to MLA, Thrissur constituency**
- Age: 28, degree educated, comfortable with WhatsApp and basic office tools
- Uses a smartphone more than a laptop
- Has never used a CMS or website builder before
- Needs to add news updates, project photos, and event announcements regularly
- Pain point: Waiting for an IT person to update the website

**Needs:**
- Simple, guided interface (no jargon)
- Mobile-friendly admin dashboard
- Drag-and-drop image upload
- "Does it look right?" preview before publishing

### 4.2 Secondary User — Platform Administrator
**"Arun" — Party IT/Digital Team**
- Technical background, manages the platform itself
- Creates new MLA accounts, assigns credentials
- Monitors all MLA sites from a super-admin view
- Needs to push template updates to all sites at once

**Needs:**
- Super-admin panel to manage all MLA workspaces
- Bulk actions (update template, reset passwords)
- Usage analytics per MLA

### 4.3 Consumer — Constituency Voter
**"Rajan" — Voter, 45, looking up local development work**
- Searches Google for MLA name or constituency name
- Wants to know what projects are happening near him
- May share a project or gallery image on WhatsApp

**Needs:**
- Fast-loading site on mobile with slow data connection
- Easy-to-find project list filtered by location/type
- Shareable links and WhatsApp-optimized Open Graph metadata

---

## 5. System Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│                    PLATFORM (Central SaaS)                    │
│                                                               │
│  ┌──────────────┐   ┌─────────────────┐  ┌────────────────┐  │
│  │  Auth Layer   │   │  Admin CMS UI   │  │ Super Admin UI │  │
│  │ Supabase Auth │   │  (Next.js App)  │  │ (Party-wide)   │  │
│  └──────────────┘   └────────┬────────┘  └───────┬────────┘  │
│                              │                    │            │
│  ┌───────────────────────────▼────────────────────▼─────────┐ │
│  │                    Content Store                          │ │
│  │   Supabase Postgres (structured data)                     │ │
│  │   Supabase Storage  (images / videos)                     │ │
│  └───────────────────────────────────┬───────────────────── ┘ │
│                                       │ "Publish" triggered    │
└───────────────────────────────────────┼────────────────────── ┘
                                        │
              ┌─────────────────────────┼─────────────────────┐
              ▼                         ▼                      ▼
     ┌─────────────────┐    ┌─────────────────────┐  ┌────────────────┐
     │  Static ZIP      │    │  Subdomain Hosting   │  │  GitHub Push   │
     │  Download        │    │  mla.platform.com    │  │  + Vercel CLI  │
     │  (host anywhere) │    │  (platform serves)   │  │  deploy        │
     └─────────────────┘    └─────────────────────┘  └────────────────┘
```

### Component Breakdown

| Component | Responsibility |
|---|---|
| **Auth Layer** | Per-MLA login, role-based access (staff vs admin vs super-admin) |
| **Admin CMS UI** | The dashboard where staff enter and manage content |
| **Content Store** | Postgres tables + object storage for all MLA data and media |
| **Site Generator** | Reads content store, renders Astro/Next template, outputs static HTML |
| **Export Engine** | Packages generated site as ZIP, pushes to GitHub, or deploys to Vercel |
| **Super Admin UI** | Party-level overview: all MLAs, usage, template versioning |

---

## 6. Functional Requirements

### 6.1 Authentication & Access Control

| ID | Requirement | Priority |
|---|---|---|
| AUTH-01 | Staff can log in with email + password | P0 |
| AUTH-02 | Each MLA workspace is fully isolated (staff of MLA-A cannot see MLA-B data) | P0 |
| AUTH-03 | Super-admin can access all workspaces | P0 |
| AUTH-04 | Password reset via email | P0 |
| AUTH-05 | Session expires after 8 hours of inactivity | P1 |
| AUTH-06 | Multiple staff members can share one MLA workspace | P1 |
| AUTH-07 | Activity log: who changed what and when | P2 |

### 6.2 MLA Profile Management

| ID | Requirement | Priority |
|---|---|---|
| PROF-01 | Enter MLA name, photo, party affiliation, constituency name | P0 |
| PROF-02 | Write a short bio/about text (rich text editor, max 500 words) | P0 |
| PROF-03 | Upload MLA profile photo (auto-resize to 400x400px) | P0 |
| PROF-04 | Set tagline/headline (max 120 characters) | P0 |
| PROF-05 | Choose color theme from preset options (4 themes minimum) | P1 |
| PROF-06 | Preview profile section before saving | P1 |

### 6.3 Projects & Achievements Module

| ID | Requirement | Priority |
|---|---|---|
| PROJ-01 | Add new project with: title, description, category, status, year, budget | P0 |
| PROJ-02 | Upload up to 5 images per project | P0 |
| PROJ-03 | Set project status: Planned / Ongoing / Completed | P0 |
| PROJ-04 | Assign category tag: Road / Health / Education / Water / Housing / Other | P0 |
| PROJ-05 | Edit and delete existing projects | P0 |
| PROJ-06 | Reorder projects via drag-and-drop | P1 |
| PROJ-07 | Mark up to 4 projects as "Featured" (shown on homepage) | P1 |
| PROJ-08 | Bulk import projects via CSV upload | P2 |
| PROJ-09 | Project-level view counter (how many site visitors viewed it) | P2 |

### 6.4 Gallery Module

| ID | Requirement | Priority |
|---|---|---|
| GAL-01 | Upload images (JPG, PNG, WEBP — max 10MB each, auto-compressed on upload) | P0 |
| GAL-02 | Upload videos (MP4 — max 200MB, or embed YouTube/Vimeo URL) | P0 |
| GAL-03 | Add caption and date to each gallery item | P0 |
| GAL-04 | Add tags to items (e.g., "inauguration", "flood relief", "road work") | P1 |
| GAL-05 | Drag-and-drop bulk upload (multiple files at once) | P1 |
| GAL-06 | Delete individual items | P0 |
| GAL-07 | Gallery items filterable by type (image/video) and tag on published site | P1 |

### 6.5 Contact & Constituency Info

| ID | Requirement | Priority |
|---|---|---|
| CON-01 | Enter office address (multi-line text) | P0 |
| CON-02 | Enter office phone number(s) | P0 |
| CON-03 | Enter email address | P0 |
| CON-04 | Enter social media links: Facebook, Instagram, X/Twitter, YouTube | P0 |
| CON-05 | Embed Google Maps via iframe embed code (paste and save) | P1 |
| CON-06 | Set office hours (open/close time, days of week) | P1 |
| CON-07 | Optional WhatsApp contact number (generates click-to-chat link) | P1 |

### 6.6 Publish & Export

| ID | Requirement | Priority |
|---|---|---|
| PUB-01 | "Preview" button opens live preview of the site in a new tab before publishing | P0 |
| PUB-02 | "Download ZIP" generates and downloads a fully self-contained static site | P0 |
| PUB-03 | ZIP site works by opening index.html directly in a browser (no server needed) | P0 |
| PUB-04 | "Deploy to Vercel" — OAuth flow, one-click deploy to staff's Vercel account | P1 |
| PUB-05 | "Push to GitHub" — OAuth flow, creates/updates a repo with generated site files | P1 |
| PUB-06 | Generated site pages: Home, Projects, Gallery, Contact | P0 |
| PUB-07 | All generated sites include: favicon, Open Graph meta tags, sitemap.xml, robots.txt | P1 |
| PUB-08 | Last published timestamp shown on dashboard | P0 |

### 6.7 Super Admin Panel

| ID | Requirement | Priority |
|---|---|---|
| SA-01 | View all MLA workspaces with last-active timestamp | P0 |
| SA-02 | Create new MLA workspace (sets up DB entries + credentials) | P0 |
| SA-03 | Reset any staff member's password | P0 |
| SA-04 | Deactivate/reactivate an MLA workspace | P1 |
| SA-05 | View aggregate stats: total projects, total gallery items, publish count | P1 |
| SA-06 | Push template update to all sites (new template version propagates on next publish) | P2 |

---

## 7. Non-Functional Requirements

### 7.1 Performance
- Admin dashboard initial load: < 2 seconds on 4G
- Image upload: auto-compress to < 300KB before storage
- Generated static site Lighthouse score: > 90 Performance, > 90 Accessibility
- Generated site fully loads on 3G in < 4 seconds

### 7.2 Security
- All API routes authenticated — no public write endpoints
- File upload validation: mime-type check server-side, not just extension
- Image/video stored in private Supabase bucket, served via signed URLs in admin
- Public generated sites serve media from public CDN URLs only
- RLS (Row-Level Security) enforced at Supabase layer — each MLA's data is isolated at the database level
- No raw SQL inputs exposed — all queries via Supabase SDK/typed client

### 7.3 Scalability
- Platform should support up to 500 concurrent MLA workspaces without architecture change
- Supabase free tier sufficient up to ~50 MLAs; upgrade path clear

### 7.4 Accessibility
- Generated sites must meet WCAG 2.1 AA standards
- All images in generated sites must have alt text (enforced at upload — caption = alt text)
- Admin dashboard keyboard-navigable

### 7.5 Browser Support
- Admin dashboard: Chrome 100+, Firefox 100+, Safari 15+, Edge 100+
- Generated sites: All modern browsers + IE11 fallback graceful degradation

### 7.6 Malayalam Language Support
- Admin dashboard UI: English (Phase 1), Malayalam toggle (Phase 2)
- Generated MLA sites: Support Malayalam text input and display (UTF-8, proper font loading)

---

## 8. Data Models

### 8.1 `mla` table
```sql
CREATE TABLE mla (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  name_ml       TEXT,                          -- Malayalam name
  photo_url     TEXT,
  tagline       TEXT,
  about         TEXT,
  constituency  TEXT NOT NULL,
  party         TEXT,
  theme         TEXT DEFAULT 'green',          -- 'green' | 'blue' | 'red' | 'orange'
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),
  last_published_at TIMESTAMPTZ,
  is_active     BOOLEAN DEFAULT TRUE
);
```

### 8.2 `mla_staff` table
```sql
CREATE TABLE mla_staff (
  id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mla_id   UUID REFERENCES mla(id) ON DELETE CASCADE,
  user_id  UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role     TEXT DEFAULT 'editor',             -- 'editor' | 'admin'
  UNIQUE(mla_id, user_id)
);
```

### 8.3 `project` table
```sql
CREATE TABLE project (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mla_id      UUID REFERENCES mla(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT,
  category    TEXT,                           -- 'road'|'health'|'education'|'water'|'housing'|'other'
  status      TEXT DEFAULT 'ongoing',         -- 'planned'|'ongoing'|'completed'
  year        INT,
  budget_inr  BIGINT,                         -- in rupees
  is_featured BOOLEAN DEFAULT FALSE,
  sort_order  INT DEFAULT 0,
  images      TEXT[],                         -- array of storage URLs
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
```

### 8.4 `gallery_item` table
```sql
CREATE TABLE gallery_item (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mla_id     UUID REFERENCES mla(id) ON DELETE CASCADE,
  type       TEXT NOT NULL,                   -- 'image' | 'video'
  url        TEXT NOT NULL,                   -- storage URL or YouTube/Vimeo embed URL
  caption    TEXT,
  tags       TEXT[],
  item_date  DATE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 8.5 `contact_info` table
```sql
CREATE TABLE contact_info (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mla_id         UUID REFERENCES mla(id) ON DELETE CASCADE UNIQUE,
  address        TEXT,
  phone_numbers  TEXT[],
  email          TEXT,
  whatsapp       TEXT,
  office_hours   JSONB,                       -- { mon: {open: "09:00", close: "17:00"}, ... }
  map_embed      TEXT,                        -- raw iframe embed code from Google Maps
  social_links   JSONB                        -- { facebook: url, instagram: url, x: url, youtube: url }
);
```

### 8.6 Supabase Storage Buckets

| Bucket | Access | Contents |
|---|---|---|
| `mla-media` | Private (signed URLs for admin) | Raw uploaded images/videos |
| `mla-media-public` | Public | Auto-optimized images served on generated sites |

---

## 9. API Specification

All API routes are Next.js App Router API routes (`/app/api/...`). Authentication is enforced via Supabase session middleware on every route.

### 9.1 MLA Routes
```
GET    /api/mla/:id          — Fetch MLA profile
PUT    /api/mla/:id          — Update MLA profile
```

### 9.2 Projects Routes
```
GET    /api/mla/:id/projects           — List all projects (sorted by sort_order)
POST   /api/mla/:id/projects           — Create new project
PUT    /api/mla/:id/projects/:pid      — Update project
DELETE /api/mla/:id/projects/:pid      — Delete project
PUT    /api/mla/:id/projects/reorder   — Update sort_order for multiple projects
```

### 9.3 Gallery Routes
```
GET    /api/mla/:id/gallery            — List all gallery items
POST   /api/mla/:id/gallery            — Upload new item (multipart/form-data)
PUT    /api/mla/:id/gallery/:gid       — Update caption/tags
DELETE /api/mla/:id/gallery/:gid       — Delete item + remove from storage
```

### 9.4 Contact Routes
```
GET    /api/mla/:id/contact            — Fetch contact info
PUT    /api/mla/:id/contact            — Create or update contact info (upsert)
```

### 9.5 Publish Routes
```
POST   /api/mla/:id/publish/preview    — Generate temp preview URL (expires in 1 hour)
POST   /api/mla/:id/publish/export     — Generate and return ZIP download
POST   /api/mla/:id/publish/vercel     — Trigger Vercel deploy (requires OAuth token)
POST   /api/mla/:id/publish/github     — Push to GitHub repo (requires OAuth token)
```

### 9.6 Super Admin Routes
```
GET    /api/admin/mlas                 — List all MLA workspaces
POST   /api/admin/mlas                 — Create new MLA workspace + staff account
PUT    /api/admin/mlas/:id/status      — Activate/deactivate workspace
GET    /api/admin/stats                — Aggregate platform statistics
```

---

## 10. UI/UX Requirements

### 10.1 Admin Dashboard — Layout

The admin dashboard is a **standard, functional CMS interface** — clean and efficient. It does not need to match the MLA site's cinematic aesthetic. Its job is to make data entry fast and error-free.

```
┌─────────────────────────────────────────────────────────────┐
│  [Party Logo]   MLA Name — Constituency     [Preview] [⚙️]  │
├──────────┬──────────────────────────────────────────────────┤
│          │                                                    │
│  SIDEBAR │             CONTENT AREA                          │
│          │                                                    │
│  Profile │                                                    │
│  ──────  │                                                    │
│  Projects│                                                    │
│  Gallery │                                                    │
│  Contact │                                                    │
│  ──────  │                                                    │
│  Publish │                                                    │
│          │                                                    │
└──────────┴──────────────────────────────────────────────────┘
```

**Dashboard design principles:**
- White/light grey background (`#f8fafc`), standard shadcn/ui components
- shadcn/ui Card, Table, Input, Button, Badge primitives throughout
- No custom animations or heavy visual effects — speed and clarity over aesthetics
- Sidebar uses Tailwind neutral palette; active state highlighted in party accent color

### 10.2 Key UX Principles
- **Progressive disclosure**: Show simple fields first, advanced options (budget, year) collapsed by default
- **Auto-save**: All form changes auto-save after 3 seconds of inactivity (no explicit "Save" button needed for most fields)
- **Image upload feedback**: Show upload progress bar, preview thumbnail immediately on success
- **Inline validation**: Show error messages inline (not alerts), in real-time
- **Empty states**: Every section has a helpful empty state with a clear CTA ("Add your first project →")
- **Mobile-first admin**: Sidebar collapses to bottom nav on mobile; image upload works with phone camera

### 10.3 Publish Flow UX

```
Staff clicks "Publish"
       │
       ▼
┌─────────────────────────┐
│  PUBLISH MODAL           │
│                          │
│  ✅ Preview (opens tab)  │
│                          │
│  📦 Download ZIP         │
│  → Instant download      │
│                          │
│  🚀 Deploy to Vercel     │
│  → Connect Vercel →      │
│     Select project →     │
│     Deploying... ✅      │
│                          │
│  🐙 Push to GitHub       │
│  → Connect GitHub →      │
│     Select/create repo → │
│     Pushed ✅            │
└─────────────────────────┘
```

### 10.4 Theme Picker (Admin)
Staff pick an accent color that drives the MLA site's highlight color. The dark base stays constant — only the accent changes per MLA/party.

| Theme Name | Accent Color | Use Case |
|---|---|---|
| **LDF Red-Gold** | #FFD700 (Yellow) | Default — mirrors KeralaStory palette |
| **Congress Blue** | #1565C0 | UDF / INC aligned |
| **Tricolor Saffron** | #FF6F00 | BJP / NDA aligned |
| **Custom** | Hex picker | Any party or independent |

The accent color is injected as a single CSS variable (`--accent`) into the generated site — no other color changes are needed.

---

## 11. MLA Site Template Spec

> **Design Reference:** The MLA microsite must visually mirror the KeralaStory website (keralastory.online) in layout language, typography weight, color treatment, and scroll storytelling approach. Screenshots of KeralaStory are the canonical design reference. Every section below is written against that reference.

---

### 11.1 Global Visual Design Language

#### Color Palette
```
Background (base):     #0a0a0a  (near-black — used for all page backgrounds)
Background (section):  #111111  (slightly lighter for alternating sections)
Background (card):     #1a1a1a  (card surfaces)
Accent (default):      #FFD700  (golden yellow — headlines, highlights, labels)
Text (primary):        #FFFFFF  (all body and headline text)
Text (secondary):      rgba(255, 255, 255, 0.65)  (subtext, captions)
Text (muted):          rgba(255, 255, 255, 0.35)  (meta labels, dates)
Border:                rgba(255, 255, 255, 0.08)  (subtle card borders)
Overlay (on photos):   linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)
```

The accent color (`#FFD700` by default) is stored as a CSS variable `--accent` and is the **only color that changes per theme**. All other tokens remain constant.

#### Typography
```
Display font (headings):  "Vesper Libre" or "Tiro Devanagari" for Malayalam support
                          Fallback: Georgia, serif
                          Weight: 700–900
                          Letter-spacing: -0.02em to -0.04em (tight, editorial)
                          Size scale: 72px → 52px → 36px → 24px → 18px

Body / UI font:           "DM Sans" or "Plus Jakarta Sans"
                          Fallback: system-ui, sans-serif
                          Weight: 400 (body), 600 (labels)

Category labels:          ALL CAPS, letter-spacing: 0.15em, font-size: 11–12px, DM Sans 700
                          Color: var(--accent) or rgba(white, 0.5)
```

**Critical rule:** Malayalam text must render correctly at all sizes. Use Google Fonts `Noto Sans Malayalam` loaded via `<link>` in the generated site's `<head>` for any Malayalam content.

#### Spacing & Layout
- All sections: `min-height: 100vh`, centered max-width container `1100px`, side padding `24px` (mobile) / `48px` (desktop)
- Section padding: `100px 0` vertical (desktop), `72px 0` (mobile)
- Card border-radius: `20px` (large rounded corners — matches KeralaStory illustrated cards)
- No sharp 90° corners anywhere on cards, buttons, or image frames

#### Motion & Scroll Animations
Every section and its key elements animate on scroll entry using `IntersectionObserver`:

| Element | Animation | Duration | Delay |
|---|---|---|---|
| Section headline | Fade up from 50px | 700ms | 0ms |
| Category label | Fade in | 500ms | 100ms |
| Project cards | Fade up, staggered | 600ms | 80ms per card |
| Timeline items | Slide in from left | 600ms | 100ms per item |
| Stat counters | Count up from 0 | 1800ms | triggers on viewport entry |
| Gallery items | Fade in, staggered | 500ms | 50ms per item |

All transitions use `cubic-bezier(0.16, 1, 0.3, 1)` (ease-out-expo) — snappy entry, no bounce.

---

### 11.2 Navigation

**Desktop nav (sticky, top of page):**
```
[MLA Name · Constituency]          [Projects] [Timeline] [Gallery] [Contact]
```
- Background: `rgba(10, 10, 10, 0.85)` + `backdrop-filter: blur(16px)`
- Border-bottom: `1px solid rgba(255,255,255,0.06)`
- Nav links: DM Sans 500, 14px, white; active link gets `color: var(--accent)` + subtle underline
- Height: 64px

**Mobile nav:**
- Hamburger icon (top right) opens a full-screen dark drawer
- Links displayed as large stacked items (48px touch targets)
- Same backdrop blur treatment

---

### 11.3 Hero Section

**Layout:** Full-viewport (`100vh`) section. MLA full-bleed photo as background with a dark gradient overlay. All text sits on top of the overlay.

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│  [CONSTITUENCY NAME]                      ← small-caps label │
│                                                              │
│  MLA's Name                               ← 72px bold serif │
│  in large display type                                       │
│                                                              │
│  Tagline text here, one impactful line    ← 20px DM Sans    │
│                                                              │
│  [View Projects ↗]  [Contact Office]      ← pill buttons     │
│                                                              │
│                                                              │
│  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐                    │
│  │  84+ │  │ 320Cr│  │12K+  │  │ 47km │  ← stat counters   │
│  │Proj. │  │Invest│  │Famil.│  │Roads │                     │
│  └──────┘  └──────┘  └──────┘  └──────┘                    │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

**Detailed spec:**
- Background: MLA photo uploaded by staff, `object-fit: cover`, `object-position: top center`
- Gradient overlay: `linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 50%, rgba(0,0,0,0.2) 100%)`
- Constituency label: `var(--accent)` color, all-caps, 11px, letter-spaced — positioned top of text block
- MLA name: 64–80px (responsive), Georgia serif bold, white, tight letter-spacing `-0.03em`
- Tagline: 18–20px, DM Sans, `rgba(255,255,255,0.8)`, max-width 520px
- CTA buttons: Pill-shaped (`border-radius: 100px`); primary filled `background: var(--accent)` with black text; secondary outlined white border
- Stats row: 4-column grid anchored to the bottom of the hero, separated by `1px solid rgba(255,255,255,0.1)` dividers; numbers in Georgia serif 36px, labels in DM Sans 11px small-caps

---

### 11.4 Projects Section

**Visual treatment mirrors KeralaStory's "Munnettam" section:** dark background, illustrated cards with large rounded corners, category labels in small-caps yellow.

**Section header:**
```
DEVELOPMENT WORK          ← var(--accent), small-caps, 11px, letter-spacing 0.15em
Projects &                ← 52px serif bold, white
Achievements
```

**Filter bar:**
Horizontally scrollable pill buttons (important for mobile). Pills use `border: 1px solid rgba(255,255,255,0.15)` default; active state: `background: var(--accent)`, `color: #000`, `border-color: var(--accent)`.

**Project card spec:**
```
┌─────────────────────────────────────────┐  border-radius: 20px
│                                         │  overflow: hidden
│  [Project Photo — 240px tall]           │  background: #1a1a1a
│                                         │  border: 1px solid rgba(255,255,255,0.06)
├─────────────────────────────────────────┤
│  [CATEGORY]  [● STATUS]                 │  ← badge row, 11px all-caps
│                                         │
│  Project Title in Bold Serif            │  ← 22px Georgia, white
│                                         │
│  Short description text, 2 lines max    │  ← 14px DM Sans, rgba(white,0.65)
│                                         │
│  ₹48 Crore                    2023 →   │  ← budget + year, bottom row
└─────────────────────────────────────────┘
```

- Grid: 1 column (mobile) → 2 columns (tablet+) with `gap: 24px`
- Card hover: `transform: translateY(-6px)`, `box-shadow: 0 24px 60px rgba(0,0,0,0.5)`, transition 300ms
- Category badge: `background: rgba(var(--accent-rgb), 0.12)`, `color: var(--accent)`, `border: 1px solid rgba(var(--accent-rgb), 0.25)`
- Status badges: Completed → green tint; Ongoing → yellow tint; Planned → grey tint
- Project images: Staff-uploaded photos displayed as-is. If no image uploaded, a **auto-generated sketch-style placeholder** (CSS-drawn geometric shape with category icon) fills the slot — matching KeralaStory's pencil-sketch card aesthetic

**Project detail:** Clicking a card opens a **full-screen dark modal** (not a new page):
- Scrollable modal, `max-width: 720px`, centered
- Image carousel at top (if multiple images)
- Full description, budget, status, year, category
- Close via ESC or click outside

---

### 11.5 Timeline Section

**Visual treatment mirrors KeralaStory's scroll-narrative approach:** full-viewport dark section, each milestone is a standalone moment, vertical thread connecting events.

**Section header (full-width, cinematic):**
- Small-caps section label: `JOURNEY` in `var(--accent)`
- Large heading: "Milestones & Key Achievements" in 52px serif
- Optional: Full-bleed faded background image (constituency landscape) at 8% opacity

**Timeline item layout:**
```
  2021  ●────────────────────────────────────────
        │
        │  ┌──────────────────────────────────┐
        │  │ Elected MLA with historic margin  │ ← card, bg: #1a1a1a, rounded-2xl
        │  │ of 18,420 votes                   │   border: 1px solid rgba(white,0.06)
        │  └──────────────────────────────────┘   padding: 20px 24px
        │
  2022  ●────────────────────────────────────────
        ...
```

- Year: 28px Georgia bold, `var(--accent)` color
- Thread line: `1px` dashed, `rgba(255,255,255,0.12)`, runs vertically between dots
- Dot: 12px circle, `border: 2px solid var(--accent)`, `background: #0a0a0a`
- Each item animates in from the left on scroll entry
- On mobile: year sits above the card (stacked layout, no side-by-side)

---

### 11.6 Gallery Section

**Treatment:** The gallery section uses a **dark background** (same `#0a0a0a`) to make photos pop. No white backgrounds or borders around images — photos float on dark.

**Section header:**
```
VISUAL RECORD             ← rgba(white, 0.4), small-caps
Gallery                   ← 52px serif bold, white
```

**Grid layout:**
- Desktop: 3-column grid, `gap: 12px`
- Mobile: 2-column grid
- Each item: `border-radius: 16px`, `overflow: hidden`, `aspect-ratio: 4/3` (images) or `16/9` (videos)

**Image hover state:**
- Dark overlay slides up from bottom: `background: linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 50%)`
- Caption text appears on hover, 13px DM Sans white
- Subtle scale: `transform: scale(1.02)`, `transition: 400ms`

**Video items:**
- Display as thumbnail with a YouTube play button overlay (red circle, white triangle)
- Clicking opens YouTube embed in a centered lightbox modal
- Caption shown below the thumbnail

**Lightbox:**
- Full-screen dark overlay (`background: rgba(0,0,0,0.95)`)
- Image or video centered, `max-width: 90vw`, `max-height: 85vh`
- Caption in white below
- Close button top-right corner; swipe left/right on mobile to navigate

---

### 11.7 Contact Section

**Treatment:** Two-panel layout on desktop. Left panel is editorial/typographic. Right panel is the contact form card.

**Left panel:**
```
GET IN TOUCH              ← var(--accent), small-caps label

Contact the               ← 52px serif, white
MLA Office

Office hours text         ← 16px DM Sans, rgba(white, 0.65)

📍 Address block
📞 Phone numbers (tap-to-call links)
✉️ Email address
💬 WhatsApp button        ← pill button, green background
```

Contact info items: icon in a `var(--accent)` tinted circle (`40x40px`, `border-radius: 10px`, `background: rgba(var(--accent-rgb), 0.1)`), label in 11px small-caps muted text, value in 15px white.

**Right panel (form card):**
- Background: `#1a1a1a`
- Border: `1px solid rgba(255,255,255,0.08)`
- Border-radius: `20px`
- Padding: `40px`
- Input fields: `background: #0a0a0a`, `border: 1px solid rgba(255,255,255,0.1)`, `color: white`, `border-radius: 8px`, focus state `border-color: var(--accent)`
- Submit button: full-width, `background: var(--accent)`, `color: #000`, `font-weight: 700`, `border-radius: 8px`
- Google Maps embed (if provided): displayed below the form as a rounded card, `border-radius: 16px`, `height: 220px`

**Social media links row:**
Displayed as icon-only circular buttons, `background: rgba(255,255,255,0.05)`, `border: 1px solid rgba(255,255,255,0.1)`, `border-radius: 50%`, size `44x44px`. Hover: `background: var(--accent)`, icon turns black.

---

### 11.8 Footer

Minimal. Dark background (`#050505`), single horizontal rule at top `rgba(255,255,255,0.06)`.

```
[MLA Name · Constituency]         Built with Prathinidhi · © 2024
[Party affiliation text]
```

- Left: MLA name in 18px Georgia white, constituency + party in 13px muted
- Right: "Built with Prathinidhi" in 12px muted — links back to platform (configurable: can be hidden)
- No excessive link columns or sitemap — keep footer lightweight

---

### 11.9 Mobile-Specific Behavior

| Element | Desktop | Mobile |
|---|---|---|
| Hero MLA photo | Full-bleed background | Cropped to top, face visible, gradient heavier |
| Stats row | 4 columns in a row | 2×2 grid |
| Project cards | 2-column grid | 1-column full-width scroll |
| Timeline | Year left, card right | Year above card, stacked |
| Gallery | 3-column grid | 2-column grid |
| Contact | 2-panel split | Stacked, form below contact info |
| Navigation | Horizontal sticky top bar | Hamburger → full-screen drawer |
| Category filters | Wrap to multiple rows | Horizontal scroll (no wrap) |

---

### 11.10 SEO & Meta (auto-generated per site)

```html
<title>{MLA Name} — {Constituency} Constituency</title>
<meta name="description" content="{MLA Name}, MLA for {Constituency}. {Tagline}">

<!-- Open Graph — optimized for WhatsApp & Facebook sharing -->
<meta property="og:title" content="{MLA Name} — {Constituency}">
<meta property="og:description" content="{Tagline}">
<meta property="og:image" content="{MLA photo URL}">  <!-- min 1200×630px -->
<meta property="og:type" content="website">

<!-- Malayalam language declaration -->
<html lang="ml">

<!-- Font preload for Malayalam -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@400;700&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
```

---

### 11.11 Performance Requirements for Generated Site

- **No JavaScript frameworks** — plain HTML/CSS + ~8KB vanilla JS (scroll animations + gallery lightbox)
- All images served in **WEBP** format with `<picture>` + JPEG fallback
- CSS delivered as a **single inlined stylesheet** in `<head>` (target < 25KB gzipped)
- Google Fonts loaded with `display=swap` — no render blocking
- `<img>` tags use `loading="lazy"` on all below-fold images
- Total page weight (Home, no images): < 60KB HTML+CSS+JS
- Total page weight (Home, with optimized images): < 600KB
- Lighthouse Performance score target: **> 88** on mobile

---

## 12. Export & Deployment Engine

### 12.1 Static Site Generator Flow

```
Trigger: POST /api/mla/:id/publish/export
         │
         ▼
1. Fetch all MLA data from Supabase (profile, projects, gallery, contact)
         │
         ▼
2. Download all media from Supabase Storage → local temp directory
         │
         ▼
3. Compress images → WEBP (sharp library)
         │
         ▼
4. Render HTML templates with data (Handlebars or EJS)
         │  templates in: /lib/site-template/
         ▼
5. Write HTML files: index.html, projects.html, gallery.html, contact.html
         │
         ▼
6. Copy static assets: CSS, JS, images
         │
         ▼
7. Generate: sitemap.xml, robots.txt, og-image.jpg
         │
         ▼
8. ZIP entire folder → stream to client as download
         │
         ▼
9. Update mla.last_published_at in DB
```

### 12.2 ZIP Output Structure
```
{constituency-name}-website/
├── index.html
├── projects.html
├── gallery.html
├── contact.html
├── assets/
│   ├── style.css
│   ├── gallery.js        (lightbox, ~5KB vanilla JS)
│   └── images/
│       ├── mla-photo.webp
│       ├── project-1-img-1.webp
│       └── gallery-*.webp
├── sitemap.xml
└── robots.txt
```

### 12.3 Vercel Deploy Flow
1. Staff clicks "Deploy to Vercel" in Publish modal
2. Platform redirects to Vercel OAuth → staff authorizes
3. Platform receives Vercel OAuth token (stored encrypted, per MLA)
4. On each publish: Platform calls Vercel API to create/update deployment
5. Platform stores deployment URL, shows it on dashboard

### 12.4 GitHub Push Flow
1. Staff clicks "Push to GitHub" in Publish modal
2. Platform redirects to GitHub OAuth → staff authorizes
3. Staff selects existing repo or names a new one
4. Platform generates site files and pushes via GitHub API (octokit)
5. Platform shows repo URL on dashboard
6. Note: If repo has GitHub Pages enabled, site auto-deploys

---

## 13. Tech Stack

| Layer | Technology | Version | Rationale |
|---|---|---|---|
| Framework | Next.js | 14 (App Router) | SSR + API routes + static export in one repo |
| Language | TypeScript | 5.x | Type safety across full stack |
| Styling | Tailwind CSS | 3.x | Utility-first, fast to build admin UI |
| Component Library | shadcn/ui | latest | Accessible, unstyled, customizable |
| Database | Supabase (Postgres) | latest | Managed Postgres + built-in auth + RLS |
| Auth | Supabase Auth | — | JWT sessions, email/password, OAuth |
| File Storage | Supabase Storage | — | S3-compatible, generous free tier |
| Image Processing | sharp | latest | Server-side WEBP conversion, resizing |
| Site Templating | Handlebars (hbs) | latest | Logic-less templates for HTML generation |
| ZIP Generation | archiver | latest | Stream ZIP to client |
| GitHub Integration | octokit | latest | GitHub API for repo push |
| Drag & Drop | @dnd-kit/core | latest | Accessible drag-and-drop for project reorder |
| Rich Text Editor | Tiptap | latest | For MLA bio/about text |
| Deployment (platform) | Vercel | — | CI/CD + edge functions |

---

## 14. File & Folder Structure

```
mla-website-builder/
│
├── app/                          # Next.js App Router
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── reset-password/page.tsx
│   │
│   ├── dashboard/
│   │   ├── layout.tsx            # Sidebar + top nav
│   │   ├── page.tsx              # Dashboard home
│   │   ├── profile/page.tsx
│   │   ├── projects/page.tsx
│   │   ├── gallery/page.tsx
│   │   ├── contact/page.tsx
│   │   └── publish/page.tsx
│   │
│   ├── admin/                    # Super admin (role-gated)
│   │   ├── page.tsx
│   │   └── mlas/[id]/page.tsx
│   │
│   └── api/
│       ├── mla/[id]/
│       │   ├── route.ts
│       │   ├── projects/route.ts
│       │   ├── gallery/route.ts
│       │   ├── contact/route.ts
│       │   └── publish/
│       │       ├── export/route.ts
│       │       ├── preview/route.ts
│       │       ├── vercel/route.ts
│       │       └── github/route.ts
│       └── admin/
│           ├── mlas/route.ts
│           └── stats/route.ts
│
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── dashboard/                # Dashboard-specific components
│   │   ├── ProjectCard.tsx
│   │   ├── ProjectForm.tsx
│   │   ├── GalleryUploader.tsx
│   │   ├── ThemePicker.tsx
│   │   └── PublishModal.tsx
│   └── shared/
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── types.ts              # Generated from Supabase schema
│   ├── site-generator/
│   │   ├── index.ts              # Main generator entry
│   │   ├── templates/
│   │   │   ├── index.hbs
│   │   │   ├── projects.hbs
│   │   │   ├── gallery.hbs
│   │   │   └── contact.hbs
│   │   ├── partials/
│   │   │   ├── header.hbs
│   │   │   ├── footer.hbs
│   │   │   └── project-card.hbs
│   │   └── assets/
│   │       ├── style.css
│   │       └── gallery.js
│   └── deploy/
│       ├── vercel.ts
│       └── github.ts
│
├── supabase/
│   ├── migrations/               # SQL migration files
│   └── seed.sql
│
└── public/
    └── themes/                   # Theme CSS variables
        ├── emerald.css
        ├── royal-blue.css
        ├── crimson.css
        └── amber.css
```

---

## 15. Phased Delivery Plan

### Phase 1 — Core MVP (Weeks 1–6)
**Goal: A staff member can create and download a working website**

- [ ] Supabase project setup (DB schema, auth, storage, RLS policies)
- [ ] Next.js project scaffold with TypeScript + Tailwind + shadcn/ui
- [ ] Auth: login, logout, session management, route protection
- [ ] Dashboard layout (sidebar nav, responsive)
- [ ] Profile section: CRUD + photo upload
- [ ] Projects section: full CRUD + image upload + status/category
- [ ] Contact section: all fields
- [ ] Site generator: Handlebars templates for all 4 pages
- [ ] Export engine: ZIP generation + download
- [ ] Basic theme picker (4 color themes)
- [ ] Live preview (renders template in iframe or new tab)

**Deliverable:** A single staff member can log in, fill all sections, and download a working static ZIP site.

---

### Phase 2 — Gallery + Polish (Weeks 7–9)
**Goal: Gallery works, admin is mobile-friendly, sites are SEO-ready**

- [ ] Gallery module: image upload, video embed, captions, tags
- [ ] Gallery filtering on generated site
- [ ] Image auto-compression to WEBP on upload (sharp)
- [ ] Drag-and-drop project reorder (@dnd-kit)
- [ ] Featured projects selection
- [ ] Mobile-optimized admin dashboard
- [ ] SEO meta tags + Open Graph in generated sites
- [ ] sitemap.xml + robots.txt generation
- [ ] Auto-save on forms (3-second debounce)
- [ ] Empty state designs for all sections

**Deliverable:** Feature-complete MVP ready for pilot with 5 MLA offices.

---

### Phase 3 — Deploy Integrations + Super Admin (Weeks 10–12)
**Goal: One-click deploy, party-wide oversight**

- [ ] Vercel OAuth integration + deploy API
- [ ] GitHub OAuth integration + repo push
- [ ] Super admin panel (list all MLAs, create workspace, deactivate)
- [ ] Activity log (who changed what)
- [ ] Aggregate stats dashboard
- [ ] Malayalam language toggle (admin UI)
- [ ] In-app onboarding walkthrough (first-time user guide)

**Deliverable:** Platform ready for full rollout across all constituencies.

---

### Phase 4 — Analytics & Scale (Post-launch)
- [ ] Per-site page view analytics (privacy-preserving, no third-party cookies)
- [ ] Bulk CSV import for projects
- [ ] Template versioning (push updated template to all sites on next publish)
- [ ] WhatsApp-shareable per-project cards (generate OG image per project)
- [ ] PWA support for generated sites (offline capability)

---

## 16. Open Questions

| # | Question | Owner | Resolution Needed By |
|---|---|---|---|
| 1 | Will the platform be self-hosted by the party IT team, or hosted on a shared cloud account? | Party IT | Phase 1 start |
| 2 | Should the platform support custom domains per MLA (e.g., rajankumar.mla.in), or subdomain only? | Product | Phase 1 start |
| 3 | Video storage: Supabase Storage has 1GB limit on free tier. Do we require YouTube embed only, or support direct video upload? | Product | Phase 2 start |
| 4 | Should the Vercel/GitHub deploy use a single platform account (managed deploys), or each staff member connects their own account? | Product | Phase 3 start |
| 5 | Is multilingual (English + Malayalam) required for generated sites, or English only for Phase 1? | Product | Phase 1 start |
| 6 | What is the data retention policy? If an MLA workspace is deactivated, how long is data kept? | Legal | Phase 1 start |

---

*Document last updated: March 2026*  
*Next review: Before Phase 1 kickoff*
