# Eduvion Global — Product requirements and incremental scope

Status: initial working requirements, 18 December 2026. This is a planning baseline, not a finalized client specification. Read ARCHITECTURE.md and AGENTS.md before implementing.

## 1. Confirmed owner requirements

- Build a new Eduvion Global application from scratch, beginning locally, with Next.js, Docker, PostgreSQL and Drizzle.
- Develop gradually. Phase 1 is the public education consultancy website and a private administrative backpanel (CMS).
- Authorized client staff must be able to customize page options and content, navbar, footer, banners and logo without changing application source code.
- Maintain a loosely coupled modular architecture.
- Later modules such as live chat and student portal are not part of the initial build. No production deployment until explicitly authorized.
- The final page list, Figma designs, business workflows, user roles and content have not yet been finalized in the available project context.

## 2. Phase 1 requirements

The following detail proposes how to implement the confirmed scope. Confirm with Jim/client before final schema/UI decisions; do not treat every proposed item as mandatory.

| Area | Confirmed goal / proposed behavior |
| --- | --- |
| Public website | Render managed content with shared navigation, logo, banners and footer. Responsive, accessible and consistent with approved design. |
| Page management | Edit page-specific text, imagery, links and supported options. Proposed: title, unique slug, publication state, SEO fields, reusable typed sections, section order and visibility. |
| Navigation | Admin can edit navbar links and labels. Proposed: group/reorder items, menus and optional nesting; validate internal/external targets. |
| Footer | Admin can update footer text, contact details, links and other agreed options. Proposed: grouped links and social URLs. |
| Branding | Admin can replace logo and edit approved brand and site-wide values. Full theme editing not yet confirmed. |
| Banners | Admin can manage banner text, images, CTA links and placement within agreed templates. Scheduling, carousel and targeting are not confirmed. |
| Media | Proposed upload/select/reuse images with alt text, file validation, durable storage and safe handling of references. Confirm allowed formats and limits. |
| Admin access | Private, authorized backpanel. Proposed account management, least-privilege roles, sign-in/out and server-side authorization. Role matrix/auth provider not yet chosen. |
| Editorial workflow | Proposed draft, protected preview, publish and unpublish, clear validation and status feedback. Revision history/rollback and approval workflow require confirmation. |
| SEO | Proposed unique page metadata, canonical URLs, sitemap/robots behavior for public pages; no indexing or public exposure of drafts/admin. |
| Audit | Proposed record of important admin changes including actor and time; scope/retention to be agreed. |

Footer and navigation can have shared global defaults; per-page overrides should be introduced only if needed. Use constrained editor controls, not unrestricted executable content or a requirement to edit any arbitrary layout. The final degree of editor flexibility should follow Figma and client needs.

## 3. Phase 1 example acceptance scenarios (proposed)

- Authorized admin changes logo and footer through the backpanel; published website reflects the intended update without source edits, rebuild or redeployment.
- Admin edits page text and banner image/CTA, changes supported section order/visibility and publishes; the public page renders the expected saved content on desktop and mobile.
- Admin reorders menu items and edits a valid destination; published navigation reflects that change. Invalid input receives a useful error.
- If drafts are implemented, their contents remain private until publishing; unauthorized preview requests fail.
- Unauthenticated or unauthorized users cannot read sensitive admin data or mutate content, including by calling the API/server action directly.
- Invalid uploads and unsafe editor input are rejected or processed safely according to chosen validation policy.
- Content and uploads survive app/container recreation. No production credentials or public DB ports appear in local configuration.
- Build, lint, type checks and relevant tests pass; local Compose stack starts and app and DB are healthy. Report anything not run.

## 4. Later capabilities (not authorized in Phase 1)

- CRM: lead management, consultant assignment, follow-up, duplicate detection.
- Lead integrations: Facebook Lead Ads, website enquiries and future integrations.
- Student portal: account/profile, application progress, document submission.
- Application management: university applications, statuses and processing workflows.
- Live chat: real-time communication between students and consultants.
- Reporting and analytics: lead conversion, consultant performance, application statistics.
- Expanded administration: roles, permissions and audit features as required by each new domain.

These are potential capabilities from prior discussion, not finalized requirements or a delivery commitment. Reconfirm ordering and scope when Phase 1 is stable. No Redis, queue, PostgreSQL extensions, chat infrastructure, CRM tables or future module stubs unless justified by the current task.

## 5. Proposed implementation order

1. Foundation only: initialize private Git repository and Next.js/TypeScript project; configure Docker development and production builds, local PostgreSQL, Drizzle connection and migration tooling, environment templates, health endpoint, tests/checks, README. Confirm local operation before feature work.
2. Review designs and finalize Phase 1 page list, editable sections, content models and admin auth/permissions.
3. Implement protected admin shell and authentication; test authorization.
4. Implement agreed CMS primitives and publication behavior; implement media storage, settings and navigation as required for a vertical end-to-end slice.
5. Build public website against published data, including agreed banners/navbar/footer/branding; incrementally implement other page types.
6. Verify editor-to-public-site scenarios, accessibility, responsive layouts, security, persistence and backups.
7. With explicit permission, prepare production deployment, review migration/rollback, and replace Coming Soon only after verification.

Steps 2–5 are iterative, not rigid waterfall stages. Do not implement the complete CMS during the initial scaffold unless Jim explicitly authorizes that scope.

## 6. Open decisions

- Actual page list, approved Figma and responsive design, copy, assets, languages and SEO goals.
- Which page sections, options, templates and global settings must be editable? Can admins create entirely new pages?
- Admin domain/path (recommended initially /admin), auth provider, role/permission matrix and account invitation/reset flows.
- Draft/preview/publish semantics, revision history and approval requirements.
- Storage choice: durable local volume vs external object store, uploaded media formats/limits and backup.
- Which enquiries/forms, email notifications or analytics belong in Phase 1, if any.
- Design system, rich-text editor and exact database schema, dependency versions and testing tools.
- Confirm Coolify integration with host Nginx, backup and rollback procedures, and certificate renewal before rollout. Dev uses automatic signed GitHub webhook deployments from `develop`. Production uses manual deployments from `main` as specified in [BRANCH_STRATEGY.md](BRANCH_STRATEGY.md).

Resolve only the decisions needed for the current milestone. Record approved choices before expanding scope. Never invent business rules or use real student/client data in fixtures.
