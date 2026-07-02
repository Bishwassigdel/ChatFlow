# ChatFlow Web — Premium AI Chat UI

Enterprise-grade AI chat interface built with Next.js, React 19, Tailwind CSS v4, and Framer Motion.

## Quick start

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Tech stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS v4 |
| Animation | Framer Motion, CSS GPU transforms |
| State | Zustand (persisted) |
| Theming | next-themes (light / dark / system) |
| Markdown | react-markdown, remark-gfm |
| UI primitives | Radix UI, cmdk, sonner, vaul |

## Architecture

```
web/src/
├── app/                    # Next.js routes & global styles
├── components/
│   ├── background/         # Aurora, particles, mouse-reactive glow
│   ├── chat/               # Messages, input, empty state
│   ├── features/           # Command palette, settings, dock, onboarding
│   ├── layout/             # App shell, landing loader, cursor glow
│   ├── providers/          # Theme + toast providers
│   ├── sidebar/            # Collapsible sidebar & chat history
│   └── ui/                 # Reusable primitives (Button, Input, Dialog)
├── hooks/                  # Keyboard shortcuts, media queries, magnetic hover
├── lib/                    # Utils, mock AI streaming
├── store/                  # Zustand chat store
└── types/                  # TypeScript definitions
```

## Features

- Animated landing sequence with logo reveal
- Glassmorphism UI with aurora mesh backgrounds
- Collapsible sidebar with pinned chats & folders
- Streaming AI responses with markdown & code blocks
- Command palette (`⌘K` / `Ctrl+K`)
- Theme switching (light / dark / system)
- Drag-and-drop file attachments
- Message reactions, editing, copy-to-clipboard
- Onboarding tour, settings panel, notification center
- Reduced motion & keyboard accessibility support

## Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘K` | Open command palette |
| `⌘N` | New conversation |
| `⌘Enter` | Send message |

## Production build

```bash
npm run build
npm start
```

## Note

AI responses use a local mock stream for demo purposes. Connect your backend API in `src/lib/ai-mock.ts` and `src/store/chat-store.ts` for production use.
