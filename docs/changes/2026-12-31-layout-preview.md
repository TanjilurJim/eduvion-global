# 2026-12-31 — Preview unpublished layouts and arrange custom sections

Branch feature/auth-rbac targeting develop. Local changes only.

Previously only saved public URLs could be previewed and FAQs could immediately expose sample answers. The directory now previews hidden custom pages too. In the editor choose Preview full page to see an unsaved block, including a hidden one. Other hidden blocks are excluded. Saving a visible section still updates the public page immediately. Drag a grip onto the desired position or use the arrows. Duplicating text creates a hidden independent record at the end. FAQs remain limited to one per page.

## Files and helpers

- src/app/(website)/[slug]/page.tsx and src/modules/cms/custom-page.ts now share the CustomLayout renderer in src/frontend/modules/cms/custom-layout.tsx and the publicBlock projection in src/modules/cms/page-block.ts.
- src/app/(website)/cms/preview/page.tsx provides the Preview shell. src/frontend/modules/admin/cms/layout-preview.tsx adds LayoutPreview. Data travels via same-origin window messages checked against the parent and frame. The shell fetches no draft from the database. The inherited footer and navigation use public settings.
- src/frontend/modules/admin/cms/sections-manager.tsx and faqs-manager.tsx keep new FAQs hidden until enabled. SectionDirectory also handles preview scope, drag targets and independent text copies through addText.
- src/app/api/admin/cms/sections/route.ts and src/modules/cms/service.ts extend movePageSection to move by a bounded distance in one archived transaction. The UI limits ordering to unfiltered custom layouts. Existing built-in templates still own their order.
- tests/browser/admin.spec.ts covers an unsaved heading on a hidden page, a three-row drag and a hidden copy using synthetic data.

## Scope and recovery

No schema, packages, credentials or deployment changes. No files restored or reverted. Roll back these edits together while preserving the preceding custom routing work. Existing saved sections and positions persist. Use archive history for position changes. This is a live preview of one edited block within a saved layout. Multi-block draft publishing, deletion, and built-in template migration remain outstanding.

## Verification

Docker npm run verify with isolated database settings passed lint, type checking, 49 unit tests and build. Browser tests passed 54 of 69 including all 11 admin workflows. The 15 failures covered contact layout, landing disclosures, footer navigation, responsive layouts, hero screenshots, spacing, About navigation and Services navigation. Contact passed on retry, both Services checks failed again. No baselines replaced. Admin browser tests used synthetic API fixtures. Live data persistence for multi-row drag and text duplication was not retested.
