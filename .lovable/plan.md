# NutriLens AI — MVP Plan

A dark, emerald, premium health-tech web app that turns a packaged food label into a clear health rating and personalized "can I eat this?" verdict.

## Scope (v1)

In:
- Email + Google auth
- Health profile (age, sex, height, weight, goal, activity, conditions, allergies, diet)
- Upload food label image(s) → AI vision extracts ingredients + nutrition
- AI Rating Engine: 0–5 stars + tier (Excellent → Dangerous)
- Plain-language analysis: good things, bad things, hidden concerns, marketing traps
- Personalized verdict tailored to the user's profile (compatibility %)
- Saved scans history + scan detail page

Out (deferred to later iterations):
- Barcode camera scan, voice search, Open Food Facts product search
- AI chatbot coach, alternatives, grocery assistant, trends dashboard, comparison
- PWA, regional brand intelligence

## User Flow

1. Land on marketing page → Sign up
2. Onboarding: build health profile (skippable, editable later)
3. Dashboard: "New scan" CTA + recent scans
4. New scan: upload 1–3 label photos (front, ingredients, nutrition) → loading animation
5. Result page: star rating, tier badge, plain-language summary, ingredient highlights (red/green), personalized "Can YOU eat this?" card
6. Save → appears in history

## Architecture

Stack (already in template):
- TanStack Start + React + Tailwind v4 + shadcn/ui
- Lovable Cloud (Supabase) — Postgres, Auth, Storage
- Lovable AI Gateway — `google/gemini-2.5-pro` for vision + reasoning (multimodal, strong at structured output)

### Data model

```text
profiles (1:1 auth.users)
  id, full_name, age, sex, height_cm, weight_kg,
  goal, activity_level, diet, conditions[], allergies[]

scans
  id, user_id, created_at,
  product_name, brand,
  image_paths[], 
  parsed_nutrition jsonb,    -- per 100g + per serving
  parsed_ingredients jsonb,  -- ordered list w/ flags
  rating_stars numeric,      -- 0..5
  rating_tier text,          -- excellent|good|moderate|poor|dangerous
  general_analysis jsonb,    -- {good[], bad[], hidden[], traps[], summary}
  personalized jsonb         -- {compatibility_pct, verdict, reasons[]}

storage bucket: scan-images (private, RLS by user_id)
```

RLS: every table user-scoped via `auth.uid() = user_id`. `has_role` pattern not needed in v1 (no admin).

### Server functions (TanStack `createServerFn`)

- `analyzeScan({ imagePaths })` — auth-protected
  1. Signed-URL fetch the uploaded images
  2. Call Lovable AI vision with a structured tool-call schema → returns `{product, nutrition, ingredients}`
  3. Call Lovable AI reasoning with that JSON + the user's profile → returns `{rating, tiers, analysis, personalized}` via tool calling
  4. Insert into `scans`, return id
- `getScan(id)` / `listScans()` / `upsertProfile(...)`

All AI calls go through `https://ai.gateway.lovable.dev/v1/chat/completions` from the server, never the client. Errors 402/429 surfaced as toasts.

### Pages / routes

```text
/                       Landing (hero, how it works, CTA)
/login, /signup
/_authenticated/dashboard
/_authenticated/profile
/_authenticated/scan/new
/_authenticated/scan/$id
/_authenticated/history
```

Auth gating via `_authenticated` layout (`beforeLoad` redirects to /login).

## Design

- Dark base (`oklch` near-black), emerald primary, subtle glass cards, generous spacing
- Typography: display = "Space Grotesk", body = "Inter"
- Tier color system: emerald (excellent/good) → amber (moderate) → orange (poor) → red (dangerous)
- Framer Motion for scan-loading and result-reveal; ingredient chips animate in red/green
- All colors as semantic tokens in `src/styles.css` — no hardcoded colors in components

## AI Prompting

Two-step pipeline keeps each call focused:
1. **Extractor** (vision, JSON schema tool): pulls product name, brand, full nutrition table, ordered ingredient list. If image quality too low → returns `needs_retake: true` with reason.
2. **Analyzer** (text, JSON schema tool): given extracted data + user profile, returns rating, tier, plain-language sections, ingredient flags, personalized verdict + compatibility %. Reference WHO/FDA/Nutri-Score logic in the system prompt.

## Build order

1. Enable Lovable Cloud, create schema + storage bucket + RLS
2. Auth (email + Google) + `_authenticated` layout
3. Design tokens + landing page
4. Profile page + onboarding
5. Scan upload UI + storage
6. `analyzeScan` server fn (extractor + analyzer)
7. Scan result page + history + dashboard
8. Polish: motion, empty states, error toasts, mobile pass

After v1 ships we can layer barcode scanning, Open Food Facts search, and the AI coach.

