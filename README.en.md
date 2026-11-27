# Capítulo

[![Checks](https://github.com/tiagoapsantos/capitulo-cms/actions/workflows/verificacoes.yml/badge.svg)](https://github.com/tiagoapsantos/capitulo-cms/actions/workflows/verificacoes.yml)

[Português](README.md) · **English**

A website platform for **gastronomic brotherhoods** (Portuguese *confrarias*) and their **federation**: each
organisation gets its own website, and all of them are managed from a single, very simple content management panel
(CMS) designed for non-technical volunteers. Personal portfolio project by Tiago Santos. All sample content is fictional.

- **Live demo (static, without the admin panel):** https://tiagoapsantos.github.io/capitulo-demo/
- **Case study:** https://tiagoapsantos.github.io/en/projects/capitulo/

![Admin panel: sign in, home screen, create an event and see it on the site](mockups/painel-demo.gif)

## Features

- **Brotherhood websites:** home page, news, ceremonies and events with a programme, the product they promote, recipes,
  galleries, governing bodies, documents and contacts, each with its own colour and emblem.
- **Federation website:** list of member brotherhoods and a **shared calendar** that automatically gathers the events
  each brotherhood chooses to share.
- **Simple admin panel** in European Portuguese: shortcuts to common tasks, drafts and publishing, "View on site",
  recent changes and a short manual.
- **Four roles** (platform administrator, federation manager, brotherhood manager, editor) with tenant isolation.

## Tech stack

- [Next.js](https://nextjs.org) (public site) + [Payload CMS](https://payloadcms.com) (admin at `/admin`)
- Official Payload multi-tenant plugin (each organisation is a tenant)
- SQLite in development; PostgreSQL in production (EU hosting guide in [`docs/ALOJAMENTO.md`](docs/ALOJAMENTO.md), in Portuguese)
- Playwright + axe-core for accessibility checks; GitHub Actions for continuous checks

## Quality and security

- **Automated checks on every push:** TypeScript, 16 access-rule checks (roles, drafts, tenant isolation),
  production build and WCAG 2.1 A/AA accessibility on 20 public pages.
- Only managers have accounts; the public site has no forms or visitor accounts (minimal personal data, GDPR-friendly).
- Account lockout after 5 failed attempts, 8-hour sessions, `SameSite=Strict` cookies, secrets in `.env`,
  uploads limited to images and PDF (no SVG), 10 MB limit.
- Security headers (nosniff, Referrer-Policy, frame-ancestors, Permissions-Policy, HSTS in production),
  CSRF/CORS bound to the site URL, GraphQL disabled.

## Getting started

Requirements: Node.js 24 LTS or newer, npm.

```bash
npm ci
cp .env.example .env
# Set PAYLOAD_SECRET in .env to a long random value:
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
mkdir dados
npm run dev
```

- Site: http://localhost:3000 · Admin: http://localhost:3000/admin (the first user created becomes platform administrator)
- `npm run exemplos` creates the fictional federation and three brotherhoods; `npm run verificar:regras` runs the
  access-rule checks; `npm run testar:acessibilidade` runs the accessibility checks (server running on port 3100).

## Screenshots

![Home page of a brotherhood website](mockups/mockup-site.png)

![Admin panel home](mockups/mockup-cms.png)

Sample photographs: Unsplash (Unsplash License), see `exemplos/imagens/CREDITOS.md`.

## Licence

All rights reserved: the source code is published for viewing as part of a portfolio and may not be reused without
permission. See [`LICENSE`](LICENSE).
