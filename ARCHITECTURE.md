# Architecture Overview

This document provides a high-level overview of the project's architecture and main modules.

## Tech stack
- Frontend: React 18 + TypeScript + Vite
- Styling: Tailwind CSS
- Backend: Firebase (Auth, Firestore, Storage)
- Realtime: Firestore listeners

## Project structure

```
src/
├── components/          # UI components (AppHeader, AppFooter, forms, modals...)
├── contexts/            # React Contexts (AuthContext)
├── lib/                 # Third-party setup (Firebase init)
├── utils/               # Business logic and data access (items, groups, proposals...)
├── types/               # TypeScript type definitions
├── pages/               # (optional) larger page components
└── index.tsx            # app entry
```

## Data model (Firestore)
- users (collection)
  - uid, email, displayName, photoURL, groups, stats

- groups (collection)
  - id, name, description, inviteCode, members, createdAt

- items (collection)
  - id, title, description, condition, category, images[], ownerId, groupId, status, createdAt

- proposals (collection)
  - id, fromUserId, toUserId, requestedItemId, offeredItemId?, message, status, createdAt

- chats (collection)
  - id, proposalId, participants[], lastMessage, lastMessageAt, unreadCount

- messages (collection)
  - id, proposalId, senderId, senderName, message, createdAt

- thankCards (collection)
  - id, fromUserId, toUserId, proposalId, message, rating, createdAt

- notifications (collection)
  - id, toUserId, fromUserId, type, title, message, data, read, createdAt

## Responsibilities
- `utils/*` contains functions to read/write Firestore and Storage.
- `contexts/AuthContext.tsx` manages authentication and user state.
- Components are presentational + call utils for data operations.

## Realtime
- Use `onSnapshot` for real-time listeners for chat messages and notifications.
- Use `serverTimestamp()` for consistent timestamps.

## Extensibility
- Add new notification types easily by extending `src/types/index.ts` and `src/utils/notifications.ts`.
- Add new badges or ranking rules in `utils/thankCards.ts`.

