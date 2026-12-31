# 2026-12-31 — Custom page routing and layout controls
Branch `feature/auth-rbac` → `develop`

## Before and why
The active Ahmed page had a banner and FAQ but no public route. Client navigation could restore the last editor instead of opening the directory. Only pages that already had content appeared in the filters. The previous reorder control submitted two independent updates.

## Change and scope
- Add `src/app/(website)/[slug]/page.tsx` and `src/modules/cms/custom-page.ts`. PublishedPage uses getPublishedPage and publicBlock to render the current single-segment custom page, visible FAQ and text blocks in saved order, a default or customized banner and the template footer. Existing static routes keep precedence.
- Update `src/app/(website)/layout.tsx` to avoid rendering duplicate children during loading. Update `src/modules/cms/public.ts` to honor registered publication state for linked navigation and CMS FAQ and banner rows.
- Update `src/app/(admin)/admin/site-settings/sections/page.tsx` and `src/frontend/modules/admin/cms/{site-settings-hub,pages-manager,sections-manager,section-form-fields,section-preview}.tsx`. SectionDirectory uses URL selection, addText creates hidden independent blocks, and Move up/down submits a page-specific order change. Preview saved page displays the public page in a sandboxed frame. Returning after saving now clears the draft.
- Add PATCH to `src/app/api/admin/cms/sections/route.ts` and movePageSection to `src/modules/cms/service.ts`. Check page membership under row locks and archive changed positions transactionally. Update `tests/browser/admin.spec.ts` for cached editor re-entry and empty pages. Touched the timestamp of next.config.ts for dev route discovery. No config contents changed.

## Trade-offs
This first implementation keeps the existing schema and uses text-UUID keys plus a single faq key. It supports published custom page previews and local block previews. Hidden and unsaved whole-page previews, repeated types beyond text, slug lifecycle, nested routes and fully data-driven built-in templates remain follow-up work. Toasts can temporarily overlap the top editor actions. Avoid renaming a slug with attached sections until stable ownership is added.

## Verification and recovery
The existing local Ahmed record was read only. Chromium confirmed direct and navbar access, three FAQ questions and one footer. The temporary PostgreSQL database covered synthetic page creation, adding text via the UI, visibility, saving, returning, frame preview, ordering, stale move rejection and hidden-page not-found UI. It was removed after verification. No hosted actions or schema changes.

To roll back, revert this pass's route, CMS projection, editor and ordering changes together while preserving earlier uncommitted work. Keep stored text rows and archives for recovery. Older code cannot display these custom pages.

## Final verification and remaining issues

Lint, type checking, 49 unit tests and production build passed. Browser suite with isolated database settings passed 56 of 68, including all 10 admin checks. Investigate 12 failures covering destination motion, landing disclosures, responsive layout, hero snapshots, Why Eduvion spacing and About navigation. No snapshots replaced. A hovered success toast can obstruct Back to sections until dismissed or the pointer moves away. Check toast placement in the editor during follow-up.
