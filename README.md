# 🌐 jomiferse.com — Personal Website

<p align="center">
  <img src="public/apple-touch-icon.png" width="80" />
</p>

<p align="center">
  <strong>My personal website built with Astro, TypeScript, and a modern, scalable architecture.</strong>
</p>

<p align="center">
  <a href="https://astro.build/">
    <img src="https://img.shields.io/badge/Astro-FF5D01?style=for-the-badge&logo=astro&logoColor=white" />
  </a>
  <a href="https://www.typescriptlang.org/">
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  </a>
  <a href="https://tailwindcss.com/">
    <img src="https://img.shields.io/badge/TailwindCSS-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  </a>
  <img src="https://img.shields.io/badge/Status-Live-brightgreen?style=for-the-badge" />
</p>

---

## 🚀 Tech Stack

- **Astro** – Ultra-fast, server-first static site framework
- **TypeScript** – Type-safe components, utilities, and API routes
- **Astro Components (.astro)** – Component-driven UI architecture
- **TailwindCSS** – Utility-first styling system
- **JSON-Driven Content** – Fully localized CV data
- **Astro Islands Architecture** – Partial hydration only where needed

---

## 🌍 Internationalization (i18n)

- Locale-based routing:
  - `/en` – English
  - `/es` – Spanish
- Language switcher integrated into the header
- Translation dictionaries for UI text
- Localized metadata (`title`, `description`, `aria-labels`)
- Permanent redirect from `/` to the Spanish home page

---

## 📄 CV Localization

- CV data split into fully localized files:
  - `cv.en.json`
  - `cv.es.json`
- Each locale contains complete, self-contained CV content
- No shared base or deep-merge logic (avoids data inconsistency)
- CV data loaded dynamically based on the active locale
- Clear separation between:
  - **UI translations** (i18n dictionaries)
  - **Long-form content** (CV JSON)

---

## ✨ Features

- ⚡ **Fully responsive** layout for mobile and desktop
- 🧩 **Reusable UI components** (cards, header, footer, dialogs, forms)
- 🌐 **Multi-language support** with clean routing
- 📬 **Contact form** with localized handling and backend email delivery
- 🔍 **SEO optimized**
  - Canonical URLs
  - `hreflang` alternates
  - Automatic sitemap generation
  - Robots configuration
- 🗂️ **Clean project structure** designed for scalability and maintenance

---

## 🛠️ Running Locally

Use Node 26 and pnpm 12. The package-manager version is pinned in
`package.json`.

```bash
# Install dependencies
pnpm install

# Start development server
pnpm run dev

# Build for production
pnpm run build

# Run the complete pre-publication gate
pnpm run quality

# Preview the build
pnpm run preview
```

### Contact email configuration

The contact endpoint uses Cloudflare Email Sending. Onboard the sender
domain and verify the recipient under Email Service. On Workers Free,
use a verified destination for `CONTACT_TO`. Copy `.env.example` to `.env`
for local development. Generate a random `CONTACT_RATE_LIMIT_SECRET` for
hashing the address used by the Durable Object rate limiter.

### Cloudflare Workers deployment

Cloudflare Workers Builds deploys pushes to `main` using Node 26 and pnpm
12.23.0. It runs `pnpm run build` followed by `pnpm exec wrangler deploy`.
For a manual deployment, authenticate with `pnpm exec wrangler login` and
run `pnpm run deploy`.

Set `CONTACT_RATE_LIMIT_SECRET` as a runtime secret with
`pnpm exec wrangler secret put CONTACT_RATE_LIMIT_SECRET`. The sender
and verified recipient are configured in `wrangler.jsonc`.
Set `PUBLIC_GA_MEASUREMENT_ID` at build time to override the public GA4 ID.

Production uses the Worker's custom domain `www.jomiferse.com`. Cloudflare
redirects `jomiferse.com` to the canonical host, keeping the path and query string.

## 📬 Contact

If you'd like to reach out, here are my official channels:

- 🌍 **Website:** https://jomiferse.com
- 🐙 **GitHub:** https://github.com/jomiferse
- 💼 **LinkedIn:** https://www.linkedin.com/in/jomiferse
- ✉️ **Email:** jomiferse@gmail.com
