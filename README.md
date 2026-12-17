# Conversa frontend

A React and Vite foundation for a personal AI-powered WhatsApp assistant. The
application is organized by feature and currently contains routing, a responsive
shared layout, reusable UI primitives, and a configurable API client. Feature
pages are intentionally placeholders.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Getting started

```sh
npm install
Copy-Item .env.example .env
npm run dev
```

The development server prints its local URL when it starts. Set
`VITE_API_BASE_URL` in `.env` to configure the future API client.

## Scripts

- `npm run dev` — start the Vite development server
- `npm run build` — create a production build in `dist/`
- `npm run preview` — preview the production build
- `npm run lint` — run Oxlint

## Architecture

- `src/app/` owns router and application-wide providers.
- `src/components/` contains shared UI, layout, and common state components.
- `src/features/` contains feature-owned pages and future feature modules.
- `src/services/` contains API and storage integration boundaries.
- `src/constants/` contains application and navigation configuration.
- `src/styles/` defines global styles, responsive layout, and design tokens.

Tailwind CSS 4 is integrated through its Vite plugin. CSS custom properties in
`src/styles/variables.css` define the design tokens; adding the `theme-dark`
class to the application root opts into the dark color tokens.
