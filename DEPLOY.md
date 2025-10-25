# Deployment Guide

This document explains how to prepare and deploy the project to production.

## Build (production)

```powershell
# Install deps
npm install

# Type-check and build
npm run build
```

The production build output will be in `dist/`.

## Deploy options

### 1) Firebase Hosting
- Configure your Firebase project and `firebase.json`.
- Authenticate and deploy:

```powershell
# login
npx firebase login

# init (one-time)
npx firebase init

# deploy
npx firebase deploy --only hosting
```

### 2) Static hosting (Netlify / Vercel / S3)
- Upload the `dist/` folder as the site root.
- Ensure routes (single-page-app) redirect to `index.html`.

## Environment variables

If you use real Firebase project, update `src/lib/firebase.ts` with production `firebaseConfig`.
Never commit production API keys to public repositories — use CI/CD secrets or environment variables.

## Notes

- The app can run with the Firebase emulators for local testing.
- Make sure security rules are properly configured for Firestore/Storage.
