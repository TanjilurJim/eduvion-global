# 2026-12-31 — Site Settings CMS, nested navigation, media uploads, and archive history
Branch `feature/auth-rbac` → `develop`

## Before and why
Public website navigation, branding (logo, favicon, optional loader GIF), hero banners, and page sections were hardcoded in React components with no database persistence or version history. Admins needed a Site Settings module matching the existing `.eg-ui` backpanel design to edit all website content, nest navigation items arbitrarily (parent → child → grandchild), hide/show items, register pages (including future pages like Events or Blogs), upload country-linked hero images with responsive dimension guidance, archive every previous version automatically before updates or deletions, restore archived versions, and permanently delete archives when authorized.

## Change and scope
- Added CMS module (`src/modules/cms/`): `schema.ts`, `types.ts`, `defaults.ts`, `validators.ts`, `tree.ts`, `public.ts`, and `service.ts`.
- Added 7 PostgreSQL tables aggregated in `src/infrastructure/database/schema.ts`: `cms_pages`, `navigation_items` (self-referencing tree), `site_settings`, `hero_slides`, `site_sections`, `cms_media` (PostgreSQL `bytea` storage for container-durable uploads), and `cms_archives` (automatic version snapshots).
- Added 3 system permissions in `src/modules/users/constants.ts`: `cms.read`, `cms.manage`, and `cms.delete_forever`.
- Extended `scripts/seed.mjs` to idempotently seed current website pages (including hidden `/events` and `/blogs` placeholders), global settings, nested header navigation, 4 country hero slides, and 6 editable home sections without overwriting existing admin edits.
- Added protected CMS API routes under `src/app/api/admin/cms/` (settings, pages, navigation, hero, sections, media upload, archives + restore + delete forever) and public `GET /api/media/[id]` (with `nosniff`, immutable caching, and SVG sandboxing).
- Connected public website components (`src/app/layout.tsx`, `src/app/(website)/layout.tsx`, `site-nav.tsx`, `destination-menu.tsx`, `dropdown.css`, `hero.tsx`, `study-options.tsx`, `application-process.tsx`, `faq.tsx`, `footer.tsx`, plus `site-data-context.tsx` and `site-loader.tsx`) to live DB content with automatic fallback to original defaults.
- Added Site Settings screens in the `.eg-ui` admin shell (`src/frontend/modules/admin/cms/**` and `src/app/(admin)/admin/site-settings/**`) reusing the shared `admin-ui.tsx` primitives and Sonner toast feedback.
- Added unit and route integration tests under `tests/unit/cms-*.test.ts` and `tests/integration/cms-routes.test.ts`.

## Trade-offs
- Storing validated media assets (max 5 MB, favicon max 512 KB, loader max 2 MB) in PostgreSQL `bytea` avoids adding a separate Docker upload volume and keeps assets included in `pg_dump` backups. High-traffic media workloads may move to object storage later.
- Public reads gracefully fall back to `defaults.ts` when `DATABASE_URL` is absent or unavailable so static builds and offline error-path tests continue working cleanly.
- Section editing currently exposes structured JSON inside the Sheet editor alongside visibility/metadata controls so all section shapes remain editable without restricting future fields; dedicated field-by-field editors can be added iteratively per section.

## Verification and recovery
- Dev Container (`eduvion-dev-app-1`) + PostgreSQL 18 (`eduvion-dev-db-1`) checks on `feature/auth-rbac`:
  - `npm run db:generate`: generated `drizzle/0002_curvy_gideon.sql` (7 new CMS tables, 13 tables total).
  - `npm run db:migrate`: applied cleanly to local PostgreSQL 18.
  - `npm run db:seed` (executed twice for idempotency): verified 12 permissions, 4 roles, Super Admin, 14 pages, 17 navigation items, 4 settings, 4 hero slides, and 6 home sections.
  - `npm run verify:quick`: `PASS lint`, `PASS typecheck`, `PASS test` (49 passed).
  - `npm run build`: passed cleanly (all 43 routes generated with Next.js 16.5.3 Turbopack, Cache Components enabled via `"use cache"` + `cacheTag("cms-site")`).
- Not run yet: full Playwright E2E suite (`npm run test:e2e` / `npm run verify`) including new CMS browser specs.
- Rollback: revert the CMS files and keep additive tables/migration history intact for safe backward compatibility.
