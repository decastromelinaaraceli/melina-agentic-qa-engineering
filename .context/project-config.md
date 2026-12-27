# Project Configuration

> Project: Bunkai TMS
> Generated: 2026-11-29

## Repositories

| Repository | Location | Branch source | Purpose |
| --- | --- | --- | --- |
| Bunkai TMS | `../upex-bunkai-tms`, sibling of the QA repository | Default branch via the target checkout's `refs/remotes/origin/HEAD` | Next.js application, HTTP API, migrations and product documentation |
| Agentic QA Engineering | This repository | Active branch via Git | QA planning, execution and Jira/Xray integration |

The target checkout's `origin` is the source for its remote URL. All source paths in the discovery maps are relative to the Bunkai checkout unless stated otherwise.

## Tech Stack

- Frontend: Next.js App Router and React with TypeScript and Tailwind CSS. See `package.json`, `next.config.ts` and `app/` in Bunkai.
- Backend: Next.js Route Handlers in `app/api/v1/`, shared API services in `lib/api/`, and an OpenAPI artifact at `api/openapi.json`.
- Database and authentication: Supabase PostgreSQL and Supabase Auth. See `supabase/migrations/` and `lib/supabase/` for schema and client boundaries.
- Deployment: Vercel configuration in `vercel.json` and environment bindings in the target `.agents/project.yaml`.
- Repository tests: Bun test runner and TypeScript and ESLint checks. The current commands are in the target `package.json`.

## Environments

| Environment | URL source | Purpose | Access |
| --- | --- | --- | --- |
| Local | Bunkai `.agents/project.yaml` → `environments.local` | Development | Local app |
| Staging | Bunkai `.agents/project.yaml` → `environments.staging` | Acceptance testing | Normal app authentication with the dedicated QA identity in `testing.automation_identity` |
| Production | Bunkai `.agents/project.yaml` → `environments.production` | Live environment | Outside the current QA scope |

## Tools and Access

- Issue tracker: Jira Cloud via `acli` and the QA repository sync scripts. Project and site come from the QA repository's `.agents/project.yaml`.
- Test management: Xray Cloud through the QA repository's `bun xray` script.
- API documentation: Bunkai's `api/openapi.json` and the active environment's `/api/openapi` route.
- Database: use the approved read-only QA connection when available. Repository migrations describe schema intent.
- Product documentation: Bunkai's `.context/business/`, `.context/PRD/` and `.context/SRS/`.

## Access Checklist

- [x] Local read access to both repositories.
- [x] Jira and Xray read access verified for the ticket in scope.
- [x] Bunkai staging was reachable and the declared QA identity passed application login during discovery.
- [ ] Live database and CI/CD admin access have not been verified.

## Discovery Gaps

- The DBHub tools were unavailable in the current QA session. Live database introspection remains unverified.
- The local Jira workflow catalog maps Story while the live tracker uses Historia. Direct Jira issue and Xray execution reads worked. Resolve the catalog mismatch before relying on the sync or workflow gate.
- Deployment visibility is based on configuration and staging reachability. CI workflow and monitoring access have not been verified.
- Disposable Bunkai workspace and Test fixtures for the Xray acceptance run still require verification against the active environment.
