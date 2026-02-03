# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Hyperion Docs is a documentation platform combining **Fumadocs v15** (Next.js 15) with **Kroki** for rendering diagrams-as-code. It's a pnpm monorepo using Turbo for task orchestration.

## Commands

### Development
```bash
pnpm dev              # Start docs + Kroki via Docker Compose (runs ./scripts/dev.sh)
pnpm stop             # Stop all services
```

### From apps/docs (or use turbo from root)
```bash
pnpm dev              # Next.js dev server with Turbo
pnpm build            # Production build (runs build:openapi first)
pnpm lint             # ESLint
pnpm typecheck        # TypeScript validation (via turbo from root)
```

### No tests
This project has no automated tests.

## Architecture

```
MDX File → <Diagram> Component → /api/diagram API Route → Kroki Service → SVG/PNG
```

### Key Paths
- `apps/docs/` - Next.js documentation app
- `apps/docs/content/docs/` - MDX documentation files
- `apps/docs/diagrams/` - Diagram source files (.puml, .dot, .c4, .mermaid)
- `apps/docs/src/components/` - React components (Diagram, PreviewModal, ExportMenu)
- `apps/docs/app/api/diagram/` - Diagram proxy API with security validation
- `apps/docs/openapi/` - OpenAPI schema files

### Diagram System
The `/api/diagram` route:
- Reads diagram files from `apps/docs/diagrams/`
- Validates paths (prevents traversal), enforces 256KB limit
- Resolves `!include` directives with circular detection
- Compresses with pako and sends to Kroki
- Returns SVG/PNG response

Supported languages: PlantUML, Graphviz, Mermaid, C4 PlantUML. Add new types to `LANG_MAP` in `apps/docs/app/api/diagram/route.ts`.

### MDX Usage
```mdx
<!-- Inline Mermaid -->
<Diagram lang="mermaid" chart="graph TD; A-->B" />

<!-- External diagram file -->
<Diagram lang="plantuml" path="erd.puml" alt="ERD" />
```

## Documentation Structure

Documentation follows a hierarchical structure with clear separation of concerns:

**Solution Design → Service → Sequence → ERD**

### Solution Design (`/docs/solution-design/`)
**Purpose**: Architectural decisions and the "why"
- ~60-80 lines per service (concise, table-heavy)
- Focus: Purpose, Owners, Flow Overview, Scope, Architecture (Components, Tech Stack, Patterns), Risks & Mitigation
- Example: `/docs/solution-design/monitoring-service.mdx`

### Service Documentation (`/docs/c4/services/`)
**Purpose**: Operational details and the "how"
- Configuration, Event Payloads, Monitoring & Alerts, Deployment
- Links to Solution Design for architecture, to Sequence for flows, to ERD for data model
- Example: `/docs/c4/services/monitoring-service.mdx`

### Sequence Diagrams (`/docs/sequence/`)
- Mermaid diagrams in `apps/docs/diagrams/sequence/`
- Documentation pages link to diagrams using `<Diagram path="sequence/..." />`
- Organized by service (monitoring, notification)

### ERD Schemas (`/docs/erd/`)
- PlantUML schemas in `apps/docs/diagrams/erd/`
- Service-specific schemas: `api-gateway-schema.puml`, `monitoring-service-schema.puml`, `notification-service-schema.puml`
- Complete schema: `complete-schema.puml` (uses `!include` for service schemas)
- Documentation provides brief table descriptions

### Key Documentation Paths
- `apps/docs/content/docs/solution-design/` - Solution design MDX files
- `apps/docs/content/docs/c4/services/` - Service documentation MDX files
- `apps/docs/content/docs/sequence/` - Sequence diagram documentation
- `apps/docs/content/docs/erd/` - ERD documentation
- `apps/docs/diagrams/c4/` - C4 diagram sources
- `apps/docs/diagrams/sequence/` - Sequence diagram sources
- `apps/docs/diagrams/erd/` - ERD diagram sources

### Documentation Best Practices
- **Conciseness**: Prefer tables over prose, keep solution designs ~60-80 lines
- **DRY Principle**: Link instead of duplicating (e.g., link to sequence diagrams, don't embed)
- **Clear Hierarchy**: Solution Design explains architecture, Service explains operations
- **Avoid Nested Anchors**: Don't put links inside heading elements (Fumadocs auto-generates heading anchors)

## Environment Variables

- `KROKI_BASE_URL` (required, server-side) - Kroki service URL (e.g., `http://kroki:8000` in dev, `https://kroki.io` in prod)
- `NEXT_PUBLIC_IS_PROD` (optional) - Production flag

## Tech Stack

- Node.js 22+, pnpm 10+
- Next.js 15 (App Router, standalone output)
- Fumadocs v15 for documentation UI
- TailwindCSS 4 with PostCSS
- React 19, TypeScript strict mode
- Docker Compose for local dev (docs + Kroki services)
