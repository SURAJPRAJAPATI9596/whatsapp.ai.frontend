# Conversa frontend

A React and Vite frontend for a multi-user AI-powered WhatsApp assistant. Each
account signs in separately from its WhatsApp QR pairing flow.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Getting started

```sh
npm install
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` to the backend API root, including `/api/v1` (for
example, `http://localhost:8080/api/v1`). The frontend uses that origin for
Socket.IO as well as HTTP requests. Configure the backend CORS origins to
include the frontend URL.

Create an account or sign in at `/register` or `/login`. Account routes are
protected by a JWT session; `/whatsapp/connect` is the separate QR pairing
screen. The frontend stores the access token in session storage and sends it
with API and Socket.IO requests.

Reviews and the active-account count on the dashboard are loaded from the
backend. A user can submit one review and edit or delete their own review.
Contact links can open a new, empty chat so a first message can be sent.

The inbox supports per-chat `MY_REPLY`, `AI_RESPONSE`, and `AI_SUGGESTION`
modes. Socket.IO sends authenticated, user-scoped WhatsApp status, QR,
message, AI-mode, and active-account updates.

## Scripts

- `npm run dev` — start the Vite development server
- `npm run build` — create a production build in `dist/`
- `npm run preview` — preview the production build
- `npm run lint` — run Oxlint

## Architecture

- `src/app/` owns the router and application-wide providers.
- `src/components/` contains shared UI and layout components.
- `src/features/` contains feature-owned pages and services.
- `src/services/` contains API integration boundaries.
- `src/styles/` defines global styles, responsive layout, and design tokens.

Tailwind CSS 4 is integrated through its Vite plugin. CSS custom properties in
`src/styles/variables.css` define the design tokens.
