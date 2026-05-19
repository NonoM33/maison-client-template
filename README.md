# `maison-client-template`

Astro template used by **every Maison client site**. Scaffolded automatically by
`maison-cli init <slug>` (coming soon). For now, you can clone manually:

```bash
bunx degit NonoM33/maison-client-template my-client
cd my-client
# replace placeholders {{TENANT_SLUG}}, {{TENANT_NAME}}, {{PRIMARY_COLOR}}, etc.
bun install
bun run dev
```

## What's included

- **Astro 5** with `@astrojs/node` standalone adapter (so the same image runs on
  Coolify, Render, Fly, anywhere)
- **Tailwind CSS** with brand tokens piped through CSS variables (override
  `--brand-primary`, `--brand-accent` in `src/styles/global.css`)
- **[@maison/sdk](https://github.com/NonoM33/maison-sdk)** pre-wired: the
  concierge widget talks to `maison-core` via the SDK; the in-app
  `/api/concierge` is a thin proxy
- **Strict TypeScript** + **Biome** + **Astro check** in CI
- **Dockerfile** ready for Coolify build_pack=dockerfile
- **GitHub Actions CI** running typecheck + lint + build on every push

## Placeholders the CLI substitutes at scaffold time

| Placeholder | Where | Example |
|---|---|---|
| `{{TENANT_SLUG}}` | `package.json`, `.env.example`, route configs | `villa-medicis` |
| `{{TENANT_NAME}}` | meta tags, hero, layout titles | `Villa Médicis` |
| `{{TENANT_TAGLINE}}` | hero subtitle, meta description | `Maison de retraite haut de gamme.` |
| `{{CONCIERGE_NAME}}` | widget content | `Sophie` |
| `{{PRIMARY_COLOR}}` | `src/styles/global.css` | `#0F0F0F` |
| `{{ACCENT_COLOR}}` | `src/styles/global.css` | `#C9A86A` |
| `{{SURFACE_COLOR}}` | `src/styles/global.css` | `#FAFAFA` |
| `{{INK_COLOR}}` | `src/styles/global.css` | `#1A1A1A` |
| `{{HEADING_FONT}}` | `src/styles/global.css` | `'Fraunces', serif` |
| `{{BODY_FONT}}` | `src/styles/global.css` | `'Inter', sans-serif` |

Find with `grep -rn "{{" .` after cloning.

## How the concierge wiring works

```
visitor browser
   │ POST /api/concierge { history, page }
   ▼
src/pages/api/concierge.ts (proxy)
   │ uses createMaisonClient({ baseUrl: MAISON_API_URL, tenant: { slug: MAISON_TENANT_SLUG } })
   │ extracts last user message, attaches visitor_id cookie
   ▼
maison-core /api/concierge/chat (shared backend)
   │ resolves tenant via X-Maison-Tenant header, calls Groq with tenant.conciergeConfig.persona
   ▼
Groq LLM
```

The proxy lives in this repo so we keep:
- visitor_id management (cookie) on the same domain
- request shape compatibility with the existing widget
- a single point to add tenant-specific UI rules (rate limiting, etc.) if ever needed

## Integrating a Claude Design canvas

See [DESIGN-INTEGRATION.md](./DESIGN-INTEGRATION.md) — recipe to port a
claude.ai standalone HTML into Astro pages.

## Scripts

```bash
bun run dev         # local dev (Astro)
bun run build       # production build
bun run start       # serve the built dist/
bun run typecheck   # astro check
bun run lint        # biome
bun run check       # typecheck + lint + tests (CI gate)
```

## Env vars (full list in `.env.example`)

| Key | Required | Example |
|---|---|---|
| `MAISON_API_URL` | yes | `https://api.maison-core.157.180.43.90.sslip.io` |
| `MAISON_TENANT_SLUG` | yes | `villa-medicis` |
| `PUBLIC_SITE_URL` | yes | `https://villamedicis.fr` |
| `PORT` | no (defaults to 3000) | `3000` |

## License

UNLICENSED — proprietary template of the Maison platform.
