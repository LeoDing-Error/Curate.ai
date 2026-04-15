# Curate.ai

Curate is a Firebase-backed React application for personalized coffee and tea guidance.
This repository uses a Vite + React + TypeScript frontend and Firebase for authentication, Firestore data, and hosting.

## Stack

- React + TypeScript + Vite
- Firebase Authentication (anonymous in the starter flow)
- Firestore (user-scoped `My Cafe` data)
- Firebase Hosting

## Local development

Requirements:

- Node.js 20+
- npm

Install and run:

```bash
npm install
npm run dev
```

## Firebase setup

1. Copy `.env.example` to `.env.local` and fill your Firebase web app values.
2. Login to Firebase CLI:
   ```bash
   npx -y firebase-tools@latest login
   ```
3. Attach this repo to your project:
   ```bash
   npx -y firebase-tools@latest use --add <PROJECT_ID>
   ```
4. Replace `your-project-id` in `.firebaserc` with your actual project ID.
5. Enable Authentication and Firestore in Firebase Console.
   - Enable Anonymous sign-in or switch app auth logic to Google/email.
   - Create Firestore and keep the `firestore.rules` in this repo.

## Build and deploy

```bash
npm run build
npm run deploy
```

`firebase.json` is configured for SPA hosting (`**` rewrites to `/index.html`) and serves the Vite `dist` output.
