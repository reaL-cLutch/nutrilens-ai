
# NutriLens AI — Restart with Minimalist Monochrome

Rebuild NutriLens AI from a clean slate, applying the **Minimalist Monochrome** design system (pure B/W, serif display, sharp corners, line-based, editorial). Keep the v1 MVP scope: **label scan → AI rating → personalized analysis**.

## 1. Reset & cleanup

Remove the previous emerald/dark-themed implementation:
- Delete `src/routes/_authenticated.tsx`, `src/routes/_authenticated/*`, `src/routes/login.tsx`, `src/components/scan-card.tsx`, `src/hooks/use-auth.ts`, `src/lib/scan.functions.ts`, `src/integrations/supabase/client.server.ts`
- Reset `src/routes/index.tsx` and `src/routes/__root.tsx` to clean shells
- Keep DB migrations, `supabase/config.toml`, `src/integrations/supabase/{client,types,auth-middleware}.ts`, and `src/integrations/lovable/index.ts` (still valid)

## 2. Design system in `src/styles.css`

Replace dark emerald tokens with strict monochrome:

```text
--background: #FFFFFF
--foreground: #000000
--muted: #F5F5F5
--muted-foreground: #525252
--border: #000000
--border-light: #E5E5E5
--accent: #000000
--accent-foreground: #FFFFFF
--radius: 0  (everywhere, no exceptions)
```

Fonts via Google Fonts in `__root.tsx` head:
- **Display**: Playfair Display (headlines, hero)
- **Body**: Source Serif 4 (paragraphs, UI text)
- **Mono**: JetBrains Mono (labels, dates, nutrition numbers, kbd-like tags)

Add utilities:
- `.texture-lines` (horizontal hairline pattern, opacity 0.015)
- `.texture-grid` (40px grid for editorial sections)
- `.texture-diagonal` (process/timeline)
- `.texture-noise` (SVG fractal, paper feel)
- `.texture-vertical-light` (white vertical lines on black sections)
- `.rule-thick` (4px black hr), `.rule-ultra` (8px)
- Drop-cap `.dropcap` for boxed first letter
- `.invert-hover` for color-flip transitions (100ms)

Override shadcn Button & Input variants — uppercase tracking-widest sm buttons, 2px black borders, no shadows, no radius, instant inversions.

## 3. Routes & file structure

```text
src/routes/
  __root.tsx                       # B/W shell, fonts, skip-link, global texture
  index.tsx                        # Marketing landing
  about.tsx                        # Editorial about / philosophy
  how-it-works.tsx                 # Process (diagonal texture)
  login.tsx                        # Auth (email + Google)
  _authenticated.tsx               # Auth gate + monochrome sidebar
  _authenticated/
    dashboard.tsx                  # Stats (inverted black) + recent scans
    scan.new.tsx                   # Upload 1–3 images, instant analyze
    scan.$id.tsx                   # Editorial result page
    history.tsx                    # List of past scans
    profile.tsx                    # Health profile form
src/lib/
  scan.functions.ts                # createServerFn + requireSupabaseAuth
src/components/
  ui/...                           # restyled shadcn primitives
  rule.tsx                         # <Rule weight="thick|ultra" />
  stat-block.tsx                   # inverted stat tiles
  scan-card.tsx                    # editorial bordered card
  star-rating.tsx                  # filled vs outline serif numerals
  ingredient-row.tsx               # row with hairline divider + flag glyph
  texture.tsx                      # decorative texture wrappers
```

## 4. Page designs

**Landing (`/`)** — hero with one word at 9xl Playfair italic ("Eat. Decoded."), thick rule + bordered square accent, lead paragraph in Source Serif 4. Sections divided by 4px black rules: Features (3-col cards that invert on hover), How It Works (numbered serif H2s, diagonal texture), Stats (full-width inverted black with vertical-line texture), Testimonials/Editorial pull quote (oversized italic with giant `"` mark), Final CTA (radial-light texture on black).

**Auth (`/login`)** — split layout: left = oversized serif welcome word, right = stacked inputs with bottom-only borders, primary black button "Continue →", ghost Google button.

**Dashboard** — top: 3 inverted stat blocks (scans, avg rating, weekly streak) with mono numerals. Below: editorial recent scans list with hairline dividers, full date in JetBrains Mono.

**New scan** — 3 large square upload tiles (front / ingredients / nutrition table), thick black borders, drag-and-drop, mono labels. Single primary "ANALYZE →" button.

**Result page** — editorial article layout:
- Header: brand mono caps, product in Playfair 7xl
- Boxed drop cap intro paragraph
- Star rating + tier label (mono caps)
- Two-column: Nutrition table (mono, hairline rows) | Ingredients with red strikethrough flags (still monochrome, using bold + line-through, no color)
- Personalized verdict in inverted black card
- Pull quote with overall summary

**Profile** — editorial form: section headings as serif H3 with thick rules above; inputs with bottom-borders only.

## 5. Backend (unchanged from prior plan)

- Tables `profiles` + `scans` already migrated; reuse them.
- Storage bucket `scan-images` with per-user RLS.
- `analyzeScan` server fn: signed URLs → Lovable AI Gateway `google/gemini-2.5-pro` two-step (Extractor JSON → Analyzer JSON with rating, tier, general_analysis, personalized verdict). Uses `requireSupabaseAuth` middleware.
- Forward Supabase bearer token via a TanStack Start request middleware so `useServerFn` calls authenticate correctly (the missing piece from last attempt).

## 6. Build order

1. Reset files + tokens + fonts + global textures
2. Restyled shadcn primitives (Button, Input, Card, Textarea, Label, Tabs)
3. Landing page (proves the language)
4. Login + auth wiring + auth header forwarding middleware
5. `_authenticated` layout (monochrome sidebar)
6. Profile page
7. Scan upload + `analyzeScan` server fn
8. Result page (editorial)
9. Dashboard + History
10. Polish: focus rings, skip-link, mobile scaling of oversized type

## Technical notes

- Set `--radius: 0` and override every shadcn `rounded-*` to `rounded-none`.
- All transitions ≤100ms; no shadow utilities anywhere.
- Mobile: scale 9xl→5xl, keep thick rules, stack columns, preserve drama.
- Accessibility: `focus-visible:outline outline-3 outline-offset-3 outline-black`; bottom-border thicken on inputs.
- Ingredient "flags" stay monochrome via weight + line-through + small bordered tag (no red).

After approval I'll execute steps 1–10 and verify the scan flow end-to-end.
