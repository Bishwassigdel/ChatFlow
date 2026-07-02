# ChatFlow

Production-ready full-stack AI chat application with a premium Next.js frontend and Express/MongoDB backend.

## Stack

| Layer | Technologies |
|-------|-------------|
| Frontend (`web/`) | Next.js 16, React 19, TypeScript, Tailwind v4, Framer Motion, Zustand, React Hook Form, Zod |
| Backend (`server/`) | Express, MongoDB, Mongoose, JWT, Socket.IO, Helmet, CORS, Morgan, compression, rate limiter, multer |

## Prerequisites

- Node.js 20+
- MongoDB running at `mongodb://127.0.0.1:27017/chatflow`

## Quick Start

```bash
# Install dependencies
npm run install:all
npm install   # root concurrently

# Configure environment
cp server/.env.example server/.env
cp web/.env.example web/.env.local

# Seed database (optional)
npm run seed

# Run dev (server :5000 + web :3000)
npm run dev
```

### Demo credentials (after seed)

- Admin: `admin@chatflow.app` / `Admin123!`
- Demo: `demo@chatflow.app` / `Demo123!`

## Environment Variables

### Server (`server/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default 5001; macOS may reserve 5000 for AirPlay) |
| `MONGO_URI` | MongoDB connection string |
| `CLIENT_URL` | Frontend URL for CORS (default http://localhost:3000) |
| `JWT_ACCESS_SECRET` | Access token secret |
| `JWT_REFRESH_SECRET` | Refresh token secret |
| `OPENAI_API_KEY` | Optional — enables real OpenAI responses |

### Web (`web/.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API URL |
| `NEXT_PUBLIC_SOCKET_URL` | Socket.IO server URL |

## Folder Structure

```
ChatFlow/
├── server/                 # Production Express API
│   └── src/
│       ├── config/         # DB, env
│       ├── models/         # User, Session, Conversation, Message, Notification, Folder
│       ├── middleware/     # Auth, validation, rate limit, errors
│       ├── validators/     # Zod schemas
│       ├── services/       # Business logic
│       ├── controllers/    # Route handlers
│       ├── routes/         # REST endpoints
│       ├── socket/         # Socket.IO handlers
│       └── scripts/        # Seed script
├── web/                    # Next.js frontend
│   └── src/
│       ├── app/            # App Router pages
│       ├── components/     # UI (unchanged styling)
│       ├── lib/api/        # API client layer
│       └── store/          # Zustand stores
└── backend/                # Legacy (deprecated)
```

## API Endpoints

### Auth
- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `POST /api/auth/logout` — Logout
- `POST /api/auth/refresh` — Refresh access token
- `GET /api/auth/me` — Current user
- `PATCH /api/auth/profile` — Update profile
- `POST /api/auth/change-password` — Change password
- `POST /api/auth/forgot-password` — Request reset
- `POST /api/auth/reset-password` — Reset password
- `POST /api/auth/verify-email` — Verify email
- `GET /api/auth/sessions` — List sessions
- `DELETE /api/auth/sessions/:id` — Revoke session

### Conversations
- `GET /api/conversations` — List (pagination, search, filter)
- `POST /api/conversations` — Create
- `GET /api/conversations/:id` — Get with messages
- `PATCH /api/conversations/:id` — Update
- `DELETE /api/conversations/:id` — Delete
- `POST /api/conversations/:id/messages` — Send message (SSE stream with `Accept: text/event-stream`)
- `PATCH /api/conversations/:id/messages/:messageId` — Edit
- `POST /api/conversations/:id/messages/:messageId/reactions` — Toggle reaction
- `GET /api/conversations/folders` — List folders
- `POST /api/conversations/folders` — Create folder

### Notifications
- `GET /api/notifications` — List
- `PATCH /api/notifications/:id/read` — Mark read
- `PATCH /api/notifications/read-all` — Mark all read

### Admin (admin/moderator)
- `GET /api/admin/stats` — Dashboard stats
- `GET /api/admin/users` — List users
- `PATCH /api/admin/users/:id/role` — Update role

### Uploads
- `POST /api/uploads` — Upload file (multipart)

## Socket.IO Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `conversation:join` | Client → Server | Join conversation room |
| `typing:start` / `typing:stop` | Both | Typing indicators |
| `ai:chunk` / `ai:complete` | Server → Client | Streaming AI response |
| `presence:update` | Server → Client | Online/offline status |
| `notification:new` | Server → Client | Real-time notification |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start server + web concurrently |
| `npm run dev:server` | Server only |
| `npm run dev:web` | Web only |
| `npm run seed` | Seed database |
| `npm run build` | Build web for production |
