# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

UIGen is an AI-powered React component generator. Users describe components in natural language; Claude generates code via tool-use; the result renders live in a sandboxed iframe with a Monaco editor and file tree on the side.

## Commands

```bash
npm run setup          # First-time: install deps, generate Prisma client, run migrations
npm run dev            # Dev server with Turbopack (http://localhost:3000)
npm run build          # Production build
npm run lint           # ESLint
npm run test           # Vitest (all tests)
npx vitest run <file>  # Single test file
npm run db:reset       # Wipe and re-migrate SQLite database
```

Environment variables needed in `.env`:
- `ANTHROPIC_API_KEY` — falls back to a mock provider that returns canned components if absent or placeholder
- `JWT_SECRET` — defaults to `"development-secret-key"` in dev
- `VOYAGE_API_KEY` — present but currently unused

## Architecture

### Request flow

1. User types in `ChatInterface` → submitted via `useChat()` (Vercel AI SDK)
2. `POST /api/chat` (`src/app/api/chat/route.ts`) — the only AI endpoint
   - Reconstructs the virtual file system from the request body
   - Calls Claude via `streamText()` with two tools: `str_replace_editor` and `file_manager`
   - Streams tool calls + text back to the client
   - After streaming completes, persists project state (messages + VFS) to SQLite
3. `FileSystemContext` on the client processes incoming tool calls, mutating the in-memory VFS
4. `PreviewFrame` reacts to VFS changes: transpiles JSX with Babel standalone, builds an ES module import map (external packages resolve to `esm.sh`), and renders everything in a sandboxed iframe via blob URLs

### Virtual File System (`src/lib/file-system.ts`)

All files live in memory (a `Map`) — no disk I/O. The VFS is serialized to JSON for database storage and deserialized on load. The two AI tools operate on this VFS:
- `str_replace_editor` — create, view, str_replace, insert operations
- `file_manager` — rename and delete

### Mock provider (`src/lib/provider.ts`)

When `ANTHROPIC_API_KEY` is missing or the placeholder value, the app swaps in a mock provider that simulates multi-step tool-calling and returns pre-canned components. This allows the UI to be exercised without API calls.

### Authentication (`src/lib/auth.ts`)

JWT sessions (HS256, 7-day expiry) stored in HTTP-only cookies. `src/middleware.ts` enforces auth for protected routes. Sign-up/sign-in are Next.js Server Actions in `src/actions/index.ts`. Projects can be owned by a user or anonymous (`userId` is optional in the schema).

### Database (`prisma/schema.prisma`)

SQLite with two models: `User` (email + bcrypt password) and `Project` (name, optional userId, `messages` JSON, `data` JSON). The `data` field holds the serialized VFS; `messages` holds the full chat history.

### Code transformation (`src/lib/transform/jsx-transformer.ts`)

Transpiles each file in the VFS from JSX/TSX to plain JS (Babel standalone), rewrites imports:
- `@/` alias → root of VFS
- Relative paths → other VFS files
- Third-party packages → `esm.sh` URLs
- Collects and inlines CSS files
- Injects Tailwind CDN into the preview iframe

### AI system prompt (`src/lib/prompts/generation.tsx`)

Defines Claude's persona, tool-use rules, and code conventions for generated components. Edit this to change what Claude generates and how.

## Key conventions

- Path alias `@/*` maps to `src/*` (configured in `tsconfig.json`)
- shadcn/ui components live in `src/components/ui/`; add new ones with `npx shadcn@latest add <component>`
- Contexts (`FileSystemContext`, `ChatContext`) are the primary state layer — prefer updating them over local state for anything VFS or chat related
- All function parameters must have type annotations
- Use descriptive variable names (no single-letter variables or cryptic abbreviations)
- Use comments sparingly — only comment complex code where the intent isn't obvious
