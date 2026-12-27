# Eduvion Global — Architecture

Status: working architecture, 18 December 2026. Read alongside AGENTS.md and REQUIREMENTS.md.

## 1. Decisions and scope

Owner-approved: incremental development, loosely coupled modular monolith, Next.js, TypeScript, Docker/Compose, PostgreSQL, Drizzle ORM, existing host Nginx. First deliver the public website and its administrative content-management backpanel; later introduce CRM, integrations, student portal, applications, chat and reporting only when authorized.

Recommended baseline: Next.js App Router, one repository, one application deployment, one PostgreSQL database with logical module ownership. Use supported stable dependency versions and a compatible active Node.js LTS, chosen during scaffolding. No separate backend, microservices, caching service, queue or event broker initially. No final decision on auth library, rich-text editor, media storage provider, exact schema or URL structure beyond the existing canonical website.

A modular monolith is a single deployable application with internally distinct business domains. It is not a single unstructured codebase, nor does every module need its own package or process.

## 2. System topology

```text
Browser (public website / authorized admin)
    |
Existing Hostinger firewall -> host Nginx (HTTPS)
    |
127.0.0.1:3000 -> Next.js app container:3000
    |
    +-- Presentation / routing / server entry points
    +-- Business modules via public contracts
    +-- Module data access via Drizzle
    |
Private Compose network -> PostgreSQL:5432
                           persistent named volume
```

Local development uses Compose with a local app port and dev credentials. PostgreSQL is reachable by the app using the Compose service hostname, not localhost. No public DB, Redis or Docker API. Nginx remains on the VPS host, not part of this Compose stack. See [operations](OPERATIONS.md) for operational constraints, wildcard TLS, certificate renewal, firewall and tested server versions.

### VS Code development environment

Use `.devcontainer/devcontainer.json` to attach VS Code to the local Compose `app` service. Reuse `compose.yaml`, `compose.dev.yaml` and the Dockerfile development stage so the editor and terminal share one stack. Mount the workspace at `/app`, preserve the Ubuntu user's file ownership and isolate container dependencies and build output from host files. Keep PostgreSQL in the separate `db` service with persistent storage.

Keep Git, ESLint and Tailwind CSS IntelliSense available for development. Keep editor setup independent of hosted Dev and Production builds.

### Readiness probe

`GET /api/health` uses the shared server-only Drizzle pool to execute `SELECT 1` at request time. The uncached status reports database readiness. It does not verify migrations or CMS behavior. Avoid using a database outage alone to trigger repeated application restarts.

### Optional local database inspection

The [pgAdmin helper](../scripts/pgadmin-rehearsal.sh) connects only local pgAdmin and rehearsal PostgreSQL through a dedicated internal Docker network. The `rehearsal-db` alias keeps the development `db` name unambiguous. No PostgreSQL host port is required. This network is local only.

### Hosted environments and deployment

The [production Compose stack](deployment.md) uses a standalone Next.js runner and a separate one-shot Drizzle migration job. Both use non-root processes and distinct database roles. PostgreSQL persists in a project-scoped volume. Use the same build process for hosted Dev and Production.

Plan one self-hosted Coolify project on the existing VPS with two isolated environments. Dev serves developer testing and client acceptance at `dev.eduvion-global.com`. Production serves `www.eduvion-global.com`. The topology above describes Production. Give Dev a separate loopback port and restrict access. Each site owns a PostgreSQL 18 instance, private network, credentials, persistent data and uploads.

Keep host Nginx responsible for TLS and routing on ports 80 and 443. Coolify uses Custom (None) proxy mode. Keep the dashboard private via SSH tunnelling. Only the signed GitHub webhook route may be forwarded publicly to Coolify. Dev follows pushes to `develop` automatically. Production requires a manual release from `main`. Both use [the hosted Compose entry point](../compose.coolify.yaml). Check VPS capacity before enabling automatic builds. See [the release workflow](BRANCH_STRATEGY.md) for branch mapping, approval and verification.

## 3. Module boundaries

| Module | Owns | Public responsibilities |
| --- | --- | --- |
| cms | Pages, page sections and publication lifecycle | Resolve a published page, validate/edit draft content, preview and publish |
| navigation | Menus, ordered menu items and link validation | Fetch published navigation, manage menu structure |
| media | Asset metadata, asset references and storage adapter | Upload/resolve approved files, validate and manage asset lifecycle |
| site-settings | Global brand identity, logo references, footer configuration, contact/social settings | Read public settings and update authorized settings |
| auth | Identity verification and session lifecycle | Current authenticated actor, sign-in/out, session verification |
| users | User profile, account management and permissions | Check authorization, manage authorized accounts |
| audit (when required) | Administrative change records | Record and retrieve authorized audit events |

Banners are initially reusable CMS section types or global settings, depending on placement. Do not automatically create a separate banners module just to match a table name. Exact responsibilities for footer/menu editing and identity provider tables should be refined before implementation.

Modules share a DB instance, not unrestricted table access. Only the owning module writes its tables. Other modules use a public service or typed contract. Cross-module foreign keys are permitted when a genuine invariant requires them; document lifecycle and deletion semantics. For cross-domain workflows that need atomicity, expose transaction-aware operations or provide an explicit orchestration service; do not bypass module ownership. Avoid cross-module imports of repository internals, circular dependencies and shared mutable global state. Read-optimized projections or deliberate joins may be used later with documented ownership rather than needless N+1 queries.

## 4. Directory conventions (proposed)

```text
eduvion-global/
  AGENTS.md
  docs/                         # project guides and dated change notes
  README.md
  Dockerfile
  .dockerignore
  compose.yaml
  compose.dev.yaml
  compose.prod.yaml
  .env.example
  drizzle.config.ts
  drizzle/                      # generated, reviewed SQL migrations
  src/
    app/
      (website)/                # public route group
      (admin)/admin/            # protected backpanel
      api/                      # only when HTTP endpoints are needed
    frontend/
      modules/                  # website pages, sections and presentation content
        home/
        about/
        services/
      shared/                   # UI, styles, hooks and presentation helpers
      globals.css
    modules/                    # future business domains
      cms/
      navigation/
      media/
      site-settings/
      auth/
      users/
    shared/                     # future cross-domain contracts and utilities
      types/
      utils/
      errors/
    infrastructure/
      database/                 # server-only connection and schema entry point
      storage/                  # storage adapter
      logging/
  public/
  tests/
```

Route groups organize UI without changing URL segments; /admin is explicitly provided by its actual route segment. Route groups are not security boundaries. Only add directories that have real code.

A substantial module may contain components/, services/, repositories/, schemas/, validators/, types/, and index.ts (public entry point). Use separate client-safe and server-only entry points where necessary; never re-export database or secret-bearing code into the browser. Keep feature-specific code in the feature. Shared utilities should be generic, not a dumping ground for business rules. Module-owned schemas may be aggregated in a server-only schema entry point for Drizzle Kit. Migrations are centrally ordered.

### Website components (27 December 2026)

Use shadcn/ui selectively with Tailwind and the existing Eduvion CSS. A copied, locally owned Radix-based Button shares variant handling and supports composing anchors without nested buttons. A themed suite would add a second visual language, while writing each interaction from scratch increases keyboard and focus testing work. Keep GSAP, Lenis and the existing artwork for custom motion. Review upstream changes, dependencies and keyboard behavior when adding components. The project uses no DaisyUI.

Public routes in `src/app/(website)` retain Next.js metadata and re-export pages from `src/frontend/modules/{home,about,services}`. Keep business services and database infrastructure outside the presentation tree. The frontend directory includes server-rendered UI and interactive client components. The website template remounts the footer on navigation. Keep SiteNav within the homepage hero's animation scope. Put shared page compositions in `src/frontend/shared/components/common`, site chrome in `layout`, and primitives in `ui`. Keep server-renderable components free of client directives unless they require browser behavior. The global stylesheet orders the original selectors, including rules used by GSAP. Preserve that order when moving existing rules.

## 5. Dependency flow and coding rules

- Presentation renders typed view data; no direct queries in client components. Server components may call a server-side module service directly without unnecessary HTTP self-requests.
- Route handlers/server actions are transport adapters: parse and validate input, establish actor, call services, map errors. Do not put complex business rules in routes.
- Services enforce business invariants and authorization and orchestrate operations. Repositories encapsulate nontrivial queries and persistence. Use interfaces/ports for real interchangeable dependencies (e.g., storage or email), not ceremonial wrappers for every operation.
- Apply SOLID, especially single responsibility and dependency inversion, proportionately. No circular imports; module consumers import documented public contracts rather than private files. Add boundary checks in linting as the codebase grows.
- Use Drizzle parameterized queries, transactions, constraints, FKs, and query-driven indexes. Keep DB connection server-only, with bounded pooling; never expose DB credentials to client bundles.
- Return meaningful domain errors; map them to safe responses and log context without secrets.
- Use strict TypeScript, validate runtime inputs, and avoid untyped JSON or arbitrary casts. Choose validation library during implementation (Zod is a candidate).
- Test business services independently where practical; integration-test real DB queries and migrations; smoke-test routes and publication flow. Test unauthorized access, unpublished content leakage, navigation validation and persistence. Add architecture tests or lint boundaries when useful.

Example: Navbar calls a navigation read service, which owns its data access. Public pages compose a CMS read model, menu data and settings without embedding SQL or editor logic.

## 6. CMS model and publication

Recommended: a section-based CMS with controlled, reusable section types (e.g., hero, rich text, image/text, CTA, FAQ). The frontend maps a section type to a registered React renderer; administrative forms edit typed content. Use safe structured rich text or sanitized content, never arbitrary executable HTML/JS or editor-supplied code.

Relational data should own page identity, slug, status and relationships. JSONB is a candidate for validated section-specific configurations; avoid using one untyped JSON object as the entire database. Stable identifiers, explicit ordering, versioned config where needed and clear asset references make sections maintainable. Store drafts separately from the published snapshot or equivalent model if draft/publish is included. Public reads use only published content and refresh predictably after publication; protected previews must not leak through shared caching. Specify Next.js caching/revalidation behavior after selecting versions.

Candidate entities, not approved physical schemas: pages, page_sections, page_revisions, navigation_menus, navigation_items, media_assets, site_settings, users/roles/permissions as required, audit_logs. Confirm the page list, user roles, editor workflow and designs before creating final business migrations. Drizzle Kit is required; Prisma is not permitted.

## 7. Security, deployment and evolution

Enforce server-side authentication and permissions for each admin operation; hiding buttons is insufficient. Validate upload size/type/content, store files durably outside ephemeral container layers, sanitize allowed rich text and validate links, protect sessions and secrets, and implement appropriate rate limits. Avoid public previews, anonymous uploads and public admin tooling. Audit sensitive changes when the workflow is implemented. Database backups, media backups and recovery tests must precede production reliance.

Local dev and production share business code and differ in configuration. Migrations are explicit and reviewed, not generated automatically on runtime startup. Build and verify before deployment. Do not modify the VPS, DNS or Coming Soon page from local scaffolding.

Future modules: CRM, lead integration, student portal, applications, chat and reporting. Do not scaffold empty modules or infrastructure prematurely. Add them through explicit public interfaces. Extract a separate process/service only if a real operational constraint justifies it (e.g., persistent real-time connections or independent scaling); design for extractability, not speculative distributed architecture.

## 8. Decision/change process

Before a material architecture change, explain the need, alternatives, compatibility and migration risks to Jim and seek confirmation. Record approved changes here and in AGENTS.md when they alter coding instructions. Track requirement changes in REQUIREMENTS.md. Document actual implemented layout and exact run commands in README.md; do not claim planned modules are already built.
