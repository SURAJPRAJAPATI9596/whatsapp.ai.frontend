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
`GET /api/v1/whatsapp/status`. Chat reply modes are managed with
`PATCH /api/v1/chats/:chatId/ai-mode`; manual sends use
`POST /api/v1/chats/:chatId/messages`, and AI suggestions use
`POST /api/v1/chats/:chatId/suggestions`. The inbox supports per-chat
`MY_REPLY`, `AI_RESPONSE`, and `AI_SUGGESTION` modes. The backend persists each
chat's mode and AI handoff state in an ignored local state file. AI-response
mode hands a chat to the user rather than guessing when the available profile
and conversation do not support a reliable answer. Socket.IO broadcasts
`chat-ai-state` updates to connected inboxes.

The backend does not currently expose an incoming-message Socket.IO event, so
new inbound messages appear in chat history after refreshing the conversation.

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
