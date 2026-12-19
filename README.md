# Conversa frontend

A React and Vite frontend for a personal AI-powered WhatsApp assistant. The
application is organized by feature and includes WhatsApp connection status,
contact and chat browsing, conversation history, a responsive shared layout,
reusable UI primitives, and a configurable API client.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Getting started

```sh
npm install
Copy-Item .env.example .env
npm run dev
```

The development server prints its local URL when it starts. Configure
`VITE_API_BASE_URL` in `.env` for HTTP requests. Socket.IO connects to the same
backend origin derived from that setting.

The frontend uses `GET /api/v1/contacts`, `GET /api/v1/chats`,
`GET /api/v1/chats/:chatId/messages?limit=50`, and
`GET /api/v1/whatsapp/status`. The status endpoint returns the current
WhatsApp client state so refreshes do not incorrectly show a QR code for an
already-connected session. Socket.IO listens for `whatsapp-qr` (`{ qr }`) and
`whatsapp-status` (`{ status }`).

The backend does not currently expose a send-message API or an
incoming-message Socket.IO event. The inbox is therefore read-only and refreshes
from the API on request. The backend's AI auto-reply runs for inbound WhatsApp
messages, but the frontend cannot display those messages live until the backend
emits an event for them.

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
