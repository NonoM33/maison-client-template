# Integrating a Claude Design canvas into this template

> **Goal**: take a `Velvet_App_standalone.html` (or similar) from claude.ai and
> turn it into Astro pages + components in **under 15 minutes**.
>
> This doc is written for a LLM (or a human) to execute mechanically. Each step
> is concrete, with the exact action to take and the verification.

---

## 0. Prerequisites

- You have a scaffolded copy of this template (placeholders replaced by `maison
  init <slug>` or manually).
- You have the Claude Design output as a **single HTML file** with all React/
  Tailwind inlined. We'll call it `design.html`.
- `bun install` has been run, `bun run dev` works on `http://localhost:3000`.

---

## 1. Extract the design tokens

Open `design.html` and locate the `<style>` blocks. Identify:

1. **Color palette** — usually 4-8 named colors in a CSS `:root` block or
   Tailwind config. Pick the 4 most-used: primary text, accent (hover/CTA),
   surface (background), ink (body text).
2. **Typography** — heading font and body font (usually 2 Google Fonts links).

Then edit `src/styles/global.css`:

```css
:root {
  --brand-primary: #YOUR_PRIMARY;
  --brand-accent: #YOUR_ACCENT;
  --brand-surface: #YOUR_SURFACE;
  --brand-ink: #YOUR_INK;

  --font-heading: 'Fraunces', serif;   /* whatever Claude used */
  --font-body: 'Inter', sans-serif;
}
```

If Claude used custom Google Fonts, add the `<link>` tag in
`src/layouts/BaseLayout.astro` inside `<head>`.

**Verify**: `bun run dev`, refresh `/`, the hero title should already render
with the new font + colour.

---

## 2. Map sections to Astro components

Claude Design typically produces a single React App with sections like:
`<Hero>`, `<Services>`, `<About>`, `<Contact>`. For each one:

1. Create `src/components/<SectionName>.astro` (e.g., `Hero.astro`).
2. Copy the JSX/HTML from `design.html` into the Astro `<template>` part.
3. Convert React-isms:
   - `className=""` → `class=""`
   - `onClick={...}` → `<script>` at the bottom of the component (or move into
     `src/scripts/<thing>.client.ts` if it needs browser-only APIs).
   - `useState` / `useEffect` → vanilla JS in a `<script>` tag.
4. If the section uses Tailwind utility classes from a tenant token, use the
   `brand-*` classes already defined in `tailwind.config.mjs` (e.g.,
   `bg-brand-primary`, `text-brand-ink`).

**Tip**: most claude.ai designs are static + light interactions. You rarely
need React-the-runtime — Astro's vanilla scripts cover 95 % of cases.

---

## 3. Replace the placeholder in `src/pages/index.astro`

The default `index.astro` has a `CLAUDE DESIGN INTEGRATION POINT` comment.
Replace its body with your imported sections:

```astro
---
import BaseLayout from "~/layouts/BaseLayout.astro";
import Hero from "~/components/Hero.astro";
import Services from "~/components/Services.astro";
import About from "~/components/About.astro";
import Contact from "~/components/Contact.astro";
---

<BaseLayout title="{{TENANT_NAME}}">
  <Hero />
  <Services />
  <About />
  <Contact />
</BaseLayout>
```

---

## 4. Other pages (if multi-page)

Claude Design sometimes produces a single SPA with client-side routing. If you
want multi-page (better SEO), create one `src/pages/<slug>.astro` per top-level
route and import only the relevant sections.

Naming convention:
- `/` → `index.astro` (Hero + everything)
- `/services` → `services.astro`
- `/a-propos` → `apropos.astro`
- `/contact` → `contact.astro`
- `/ressources` → `ressources.astro`

The concierge widget will auto-detect the page via
`src/features/concierge/domain/widget-content.ts` → `detectPage()`. **Extend
the regex list there** if your routes don't match the defaults.

---

## 5. Concierge widget styling

The widget in `src/features/concierge/presentation/concierge.client.ts` is
minimal on purpose. If Claude Design produces a styled chat widget, you have
two options:

**A. Keep the minimal one (recommended for v1)**
- Just edit the `<style>` block at the top of the file to match brand colours.
- Update `--brand-accent` and the widget inherits.

**B. Replace it entirely**
- Port the design's chat UI into `concierge.client.ts`.
- **Mandatory**: keep the API contract — `POST /api/concierge` with `{history,
  page}` and read `text` from response. That's how the widget talks to
  `@maison/sdk`.

---

## 6. Public domain

If the tenant has a real domain (`villamedicis.fr` etc.):

1. Add a DNS A record pointing to `157.180.43.90` (your Coolify host).
2. In Coolify UI, on the client's app, set the domain.
3. Wait ~2 min for Let's Encrypt cert.

Else use the auto sslip URL: `https://app.<slug>.157.180.43.90.sslip.io`.

---

## 7. Verify in production

```bash
# the build must pass exactly the same way it does in CI
bun run check         # typecheck + lint + tests
bun run build         # astro build

# locally smoke test
bun run start &
curl -s http://localhost:3000/                       # 200 + your hero HTML
curl -sX POST http://localhost:3000/api/concierge \
  -H 'content-type: application/json' \
  -d '{"history":[{"role":"user","text":"Bonjour"}]}'
# → {"text":"...","fallback":false}
```

If the `/api/concierge` call returns `fallback:true`, your `MAISON_API_URL`
isn't reachable or the tenant isn't created in `maison-core` yet. Check the
[`maison-core` PLAYBOOK](https://github.com/NonoM33/maison-core/blob/main/docs/PLAYBOOK.md#22-étape-c--insérer-le-tenant-en-db-mutualisée-ou-dédiée).

---

## 8. Common pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| 503 `missing_config` on `/api/concierge` | `MAISON_API_URL` not set | Add it in `.env` + Coolify env vars |
| 503 `tenant_not_found` | tenant not inserted in `maison-core` | Run `bun run seed:fwurtz` style script or POST to admin endpoint |
| All concierge replies are `fallback:true` | `GROQ_API_KEY` invalid on `maison-core` | Update the env var on `maison-core-backend-prod` in Coolify |
| Tailwind classes not working | `tailwind.config.mjs` content paths wrong | Make sure `./src/**/*.{astro,…}` is included |
| Font not loading | `<link>` tag missing in `BaseLayout.astro` | Add the Google Fonts link inside `<head>` |
