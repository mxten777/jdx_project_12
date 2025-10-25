# API & Data Access Guide

This document describes the main utilities and how they interact with Firestore and Storage.

## Utilities (in `src/utils`)

- `auth.ts` — signUp, signIn, signOut, uses `mockAuth` in dev mode
- `groups.ts` — createGroup, getGroup, joinGroup, generateInviteCode
- `items.ts` — createItem, updateItem, deleteItem, uploadItemImage
- `proposals.ts` — createProposal, updateProposalStatus, getReceivedProposals
- `chat.ts` — createChatRoom, sendMessage, subscribeToChatMessages
- `thankCards.ts` — createThankCard, getReceivedThankCards, getUserStats
- `notifications.ts` — createNotification, subscribeToNotifications, markAsRead, notifyNewItem, createProposalNotification, etc.

## Firestore access patterns

- Use `collection()` + `query()` + `where()` + `orderBy()` for list queries.
- Use `addDoc()` to create new documents (Firestore will generate ids).
- Use `setDoc()` for deterministic doc IDs.
- Prefer batched writes for multi-document updates when atomicity is needed.

## Timestamp handling

- In Firestore, timestamps may be `Timestamp` objects. Utilities convert to `Date` where needed.
- Use `serverTimestamp()` to store server-side timestamps.

## Storage

- Images are stored in `items/{itemId}/{index_filename}` and `getDownloadURL()` is used to expose URLs.

## Mock vs Real

- `mockAuth` is used in `auth.ts` when `isDevelopmentMode` is true. Switch to real Firebase Auth by setting `isDevelopmentMode` to false and configuring `src/lib/firebase.ts` with production credentials.

## Errors and retries

- All utils catch and log errors and throw user-friendly messages.
- Implement exponential backoff for critical operations in production if needed.

