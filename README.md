# Quill — frontend

A complete React frontend for a Google-Docs-style collaborative editor:
authentication, document list, realtime editing with Yjs, live presence,
sharing, version history, exports and offline support.

The backend lives in `../backend`. The exact API contract this client expects is
documented in [`../backend/README.md`](../backend/README.md) and
[`../backend/docs/API.md`](../backend/docs/API.md).

---

## What is included

| Area | Details |
| --- | --- |
| Auth | Login, register, logout, session bootstrap, profile editing, protected routes, 401 handling |
| Documents | List, search (debounced), create, rename, delete, copy link |
| Editor | Tiptap rich text, headings, lists, quotes, code, undo/redo, keyboard shortcuts |
| Realtime | Yjs document sync over WebSocket, live cursors, presence avatars |
| Sharing | Members list, invite by email (emailed, pending for people without accounts, resend, revoke), role changes, remove access, copy link |
| History | Save named versions, preview (sanitized HTML), restore, delete |
| Export | HTML, plain text, Markdown, PDF and Word (.docx) via the backend export endpoint |
| Offline | IndexedDB cache (`y-indexeddb`), connection badge, offline banner |
| Roles | Owner / editor / commenter / viewer with UI-level restrictions |
| UX | Responsive layout, loading skeletons, empty states, toasts, confirm dialogs, error boundary |

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- TanStack Query v5
- React Router v7
- Tiptap 2 (ProseMirror) + `y-prosemirror`
- Yjs, `y-websocket`, `y-indexeddb`
- `sonner` toasts, `lucide-react` icons, `dompurify` for previews

## Getting started

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

The Vite dev server proxies:

- `/api/*` → `http://localhost:4000`
- `/ws/*` → `ws://localhost:4000`

so start the backend on port **4000**. Without a backend, login fails and the
editor shows “Connecting…” — that is expected.

### Environment variables

Copy `.env.example` to `.env` if you need to point at a different host:

```env
VITE_API_URL=            # empty = same origin
VITE_WS_URL=             # empty = current origin + /ws
```

In production, serve the built `dist/` behind the same nginx that proxies
`/api` and `/ws` to the Node process.

### Scripts

```bash
npm run dev        # dev server with HMR
npm run build      # typecheck + production build
npm run preview    # serve the production build
npm run typecheck  # tsc --noEmit
```

## Project structure

```
src/
├─ api/               auth.ts, docs.ts, versions.ts (typed fetch wrappers)
├─ components/
│  ├─ auth/           AuthShell (marketing panel + form layout)
│  ├─ documents/      DocumentCard + skeleton
│  ├─ editor/         DocumentEditor, Toolbar, PresenceBar, ConnectionBadge,
│  │                  ShareModal, HistoryPanel, ExportMenu, EditorSkeleton
│  ├─ layout/         AppHeader, UserMenu, ProfileDialog, ProtectedRoute
│  └─ ui/             Button, Input, Avatar, Dialog, Dropdown, RoleBadge, …
├─ context/           AuthContext (React Query-backed session)
├─ hooks/             useCollabSession, useAwareness, useDebouncedValue, useOnlineStatus
├─ lib/               api client, constants, query client, utils
├─ pages/             Login, Register, Documents, Document, NotFound
├─ types/             shared API/domain types
├─ App.tsx            routes
├─ main.tsx           providers
└─ index.css          Tailwind theme + editor typography
```

## How collaboration works

`useCollabSession(docId, user)` creates, for each open document:

1. a `Y.Doc`,
2. an `IndexeddbPersistence` cache (`quill-doc-<id>`) for offline edits,
3. a `WebsocketProvider` pointed at `/ws/<docId>`,
4. the local awareness state (`user` → name, color, avatar).

Tiptap binds directly to `ydoc.getXmlFragment('default')` via the
`Collaboration` extension; cursors come from `CollaborationCursor`. The server
must use the same fragment name.

Documents are **not** stored in React state — Yjs is the source of truth for
content. REST is used for metadata (title, preview text, members, versions).

## Notes & limitations

- Version restore is performed client-side: the version's `contentJSON` is
  applied with `editor.commands.setContent(json, true)`, which becomes a normal
  Yjs update and syncs to everyone. The backend stores the live Yjs update log
  and snapshots; versions will be a separate named snapshot.
- The preview text shown in the document list is pushed with a 1.5 s debounce
  while typing.
- Commenter and viewer roles are read-only in this UI (comments are not part of
  the MVP).
- Presence is ephemeral and only shows while at least one tab is connected.
- `y-websocket` v3 emits `closed` with a close code; codes `4400–4499` stop
  reconnection and surface as “No access”.
