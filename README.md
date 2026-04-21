# Curate.ai

Demo Link: https://drive.google.com/file/d/1ULmH7djUkld3a6-cmlth7JxmgMDeAmIk/view?usp=sharing

Curate.ai is a React single-page app prototype for coffee and tea recipes with social feed features:

- recipe browsing and filtering
- recipe detail and step-by-step brewing flow
- ingredient substitution flow
- saved recipes
- profile/posts/reviews views
- "My Cafe" inventory management

The production branch now uses the `ui-fixes-v2` frontend with a normalized Firebase backend. Local demo data remains available only as a development fallback when Firebase env vars are missing.

## Tech Stack

- React 18
- `react-scripts` (Create React App toolchain)
- Firebase Web SDK (`firebase@^12.12.0`)
- Firebase Admin SDK for deterministic production seeding
- Firebase Authentication, Cloud Firestore, Storage, and Hosting

## Quick Start

```bash
npm install
cp .env.example .env.local
npm start
```

Open `http://localhost:3000`.

## Environment Variables

Create `.env.local` with the values for the new production Firebase project, not `curateai-2050a`:

```env
REACT_APP_FIREBASE_API_KEY=your-production-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=curateai-production.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=curateai-production
REACT_APP_FIREBASE_STORAGE_BUCKET=curateai-production.firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
REACT_APP_FIREBASE_APP_ID=your-app-id

FIREBASE_PROJECT_ID=curateai-production
FIREBASE_STORAGE_BUCKET=curateai-production.firebasestorage.app
GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/service-account.json
```

Firebase is considered enabled by the client only when `apiKey`, `authDomain`, and `projectId` are present.

## Available Scripts

- `npm start`: start local dev server
- `npm run build`: production build to `build/`
- `npm run dev`: alias of `npm start`
- `npm run seed:production`: idempotently upsert normalized production seed data
- `npm run migrate`: alias for `npm run seed:production`
- `npm run images:replace`: placeholder entry point for the later Firebase Storage image migration
- `npm run deploy`: build + Firebase deploy using `REACT_APP_FIREBASE_PROJECT_ID`

## Firebase Setup

Create a new Firebase project for production and enable:

- Firebase Hosting
- Cloud Firestore
- Firebase Authentication with Email/Password
- Firebase Storage

The repo default alias in `.firebaserc` is `curateai-production`. Replace that alias and the `.env.local` values if the actual project id differs.

## Production Seeding

`npm run seed:production` uses Admin SDK credentials and upserts deterministic document IDs. It can be safely re-run.

The seed contains:

- 24 coffee/tea recipes
- feed posts with comment subcollections
- recipe review subcollections
- story users
- ingredient and equipment catalogs
- a demo `users/user_alex` profile document

The first seed uses external image URLs but stores each image as:

```js
{
  url: "https://...",
  storagePath: null,
  alt: "Accessible image description",
  source: "external"
}
```

That shape supports a later Storage migration without changing the schema.

## Firestore Structure

Shared published content:

- `recipes/{recipeId}`
- `recipes/{recipeId}/reviews/{reviewId}`
- `feedPosts/{postId}`
- `feedPosts/{postId}/comments/{commentId}`
- `storyUsers/{userId}`
- `ingredients/{ingredientId}`
- `equipment/{equipmentId}`

Private user state:

- `users/{uid}`

`users/{uid}` stores profile data, saved recipe ids, liked post ids, My Cafe inventory, created post/review ids, and per-recipe ingredient substitutions.

## Runtime Behavior

`src/context/AppContext.js` restores Firebase sessions on load. With Firebase enabled, signup/login/logout and these actions sync through Firestore:

- likes
- comments
- post creation
- saved recipes
- reviews and recipe rating summaries
- My Cafe add/remove
- ingredient substitutions

The UI applies optimistic local updates and reconciles with Firestore when the write completes. Backend read/write errors appear in the app shell.

## Security Rules

`firestore.rules` allows:

- public reads for published/shared collections
- authenticated user-owned reads and writes for `users/{uid}`
- authenticated social writes for comments, posts, likes, and reviews
- no unauthenticated guest writes
- no writes to the removed `appState/main` model

`storage.rules` reserves public and user-owned paths for the future owned-image pipeline.

## Key Files

- `src/context/AppContext.js`: global state, auth/session restore, optimistic actions
- `src/services/firebaseBackend.js`: normalized Firestore reads, merge logic, transaction helpers
- `src/lib/firebase.js`: Firebase app/Auth/Firestore/Storage bootstrap
- `src/data/demoData.js`: development fallback data
- `scripts/seed-production.mjs`: idempotent normalized seed script
- `scripts/production-seed-data.mjs`: expanded seed dataset builder
- `scripts/replace-storage-images.mjs`: future Storage image replacement entry point
- `firestore.rules`: Firestore security rules
- `storage.rules`: Storage security rules
