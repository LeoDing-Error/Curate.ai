# Curate.ai

Demo Link: https://drive.google.com/file/d/1ULmH7djUkld3a6-cmlth7JxmgMDeAmIk/view?usp=sharing

Curate.ai is a React single-page app prototype for coffee and tea recipes with social feed features:

- recipe browsing and filtering
- recipe detail and step-by-step brewing flow
- ingredient substitution flow
- saved recipes
- profile/posts/reviews views
- "My Cafe" inventory management

The repo includes both:

- a local demo-data state model (what the UI currently uses for most actions)
- a Firebase/Auth/Firestore backend service layer prepared for cloud persistence

## Tech Stack

- React 18
- `react-scripts` (Create React App toolchain)
- Firebase Web SDK (`firebase@^12.12.0`)
- Firestore + Firebase Authentication
- Firebase Hosting

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Copy environment template:

```bash
cp .env.example .env.local
```

3. Fill `.env.local` values.

4. Start the dev server:

```bash
npm start
```

5. Open `http://localhost:3000`

## Environment Variables

Create `.env.local` with:

```env
REACT_APP_FIREBASE_API_KEY=your-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
REACT_APP_FIREBASE_APP_ID=your-app-id
```

Firebase is considered "enabled" only when `apiKey`, `authDomain`, and `projectId` are present.

## Available Scripts

- `npm start`: start local dev server
- `npm run build`: production build to `build/`
- `npm run dev`: alias of `npm start`
- `npm run migrate`: one-time migration from legacy `/recipes` documents to `appState/main`
- `npm run deploy`: build + Firebase deploy to project `curateai-2050a`

## Architecture Overview

### UI state layer

- `src/context/AppContext.js` owns app state for auth screen, navigation, modal stack, recipes, feed, profile data, and actions.
- State is initialized from `src/data/demoData.js`.
- Most UI actions currently mutate local React state directly.

### Backend service layer

- `src/services/firebaseBackend.js` contains Firestore transaction logic and Auth helpers.
- It includes bootstrap/session/auth helpers plus mutation functions for likes, comments, posts, saved recipes, substitutions, inventory, and reviews.

### Firebase client bootstrap

- `src/lib/firebase.js` initializes Firebase app/Auth/Firestore from `.env` values.

## File Structure

```text
.
├── .env.example
├── .firebaserc
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── package.json
├── scripts/
│   └── migrate-production-backend.mjs
├── public/
│   └── index.html
└── src/
    ├── index.js
    ├── App.jsx
    ├── lib/
    │   └── firebase.js
    ├── services/
    │   └── firebaseBackend.js
    ├── context/
    │   └── AppContext.js
    ├── data/
    │   └── demoData.js
    ├── pages/
    │   ├── AuthScreens.jsx
    │   ├── AuthScreens.css
    │   ├── HomeScreen.jsx
    │   ├── HomeScreen.css
    │   ├── RecipesScreen.jsx
    │   ├── RecipesScreen.css
    │   ├── MyCafeScreen.jsx
    │   ├── MyCafeScreen.css
    │   ├── ProfileScreen.jsx
    │   └── ProfileScreen.css
    ├── modals/
    │   ├── CreateMenuModal.jsx
    │   ├── CreateMenuModal.css
    │   ├── CreatePostModal.jsx
    │   ├── CreatePostModal.css
    │   ├── RecipeDetailModal.jsx
    │   ├── RecipeDetailModal.css
    │   ├── RecipeFilterModal.jsx
    │   ├── RecipeFilterModal.css
    │   ├── ReviewsModal.jsx
    │   ├── ReviewsModal.css
    │   ├── StartMakingModal.jsx
    │   ├── StartMakingModal.css
    │   ├── SubstituteModal.jsx
    │   └── SubstituteModal.css
    ├── components/
    │   ├── BottomNav.jsx
    │   └── BottomNav.css
    └── styles/
        ├── global.css
        └── components.css
```

## Key Module Responsibilities

- `src/index.js`: React root mount + strict mode.
- `src/App.jsx`: app shell, auth/main routing (tab-based), modal renderer.
- `src/context/AppContext.js`: global state and action methods consumed across screens/modals.
- `src/data/demoData.js`: seed records for user, recipes, feed, reviews, substitutions, and inventory lists.
- `src/services/firebaseBackend.js`: Firestore data normalization, merge logic, transaction mutation helpers, auth helpers.
- `scripts/migrate-production-backend.mjs`: converts legacy `/recipes` docs into the `appState/main` schema via Firestore REST API.

## Firebase and Firestore Structure

### Firebase project wiring

- `.firebaserc` default project: `curateai-2050a`
- `firebase.json`:
  - Firestore rules source: `firestore.rules`
  - Firestore indexes source: `firestore.indexes.json`
  - Hosting public directory: `build`
  - SPA rewrite: all paths -> `/index.html`

### Firebase client initialization

`src/lib/firebase.js` exports:

- `hasFirebaseConfig`
- `firebaseApp`
- `auth`
- `db`

If required env values are missing, `firebaseApp/auth/db` are `null`, and backend features should be treated as disabled.

### Authentication behavior

`src/services/firebaseBackend.js` supports:

- email/password signup: `signupWithEmailInFirebase`
- email/password login: `loginWithEmailInFirebase`
- session restore for authenticated non-anonymous users: `restoreSessionFromFirebase`
- logout: `logoutFromFirebase`
- anonymous fallback via `signInAnonymously` in `ensureUid()`
- guest fallback when anonymous auth fails: localStorage-backed `guest_[a-z0-9]{16}`

Guest UID storage key:

- `curate_guest_uid`

### Firestore collections and documents

The backend service uses two top-level collections:

- `appState/main` (global/shared app data)
- `users/{uid}` (per-user data)

#### 1) `appState/main`

Primary fields:

- `recipes`: array of recipe objects
- `feed`: array of social feed posts
- `reviews`: map keyed by `recipeId` -> review array
- `storyUsers`: story ring users
- `substitutes`: ingredient substitution catalog
- `allIngredients`: global ingredient vocabulary
- `allEquipment`: global equipment vocabulary
- `demoGalleryImages`: image URLs used by create-post flow

Metadata fields:

- `createdAt` (Firestore timestamp)
- `updatedAt` (Firestore timestamp)
- optional migration markers such as `migratedFromLegacyRecipesAt` (string ISO timestamp)

#### 2) `users/{uid}`

Primary fields:

- `profile`:
  - `id`
  - `username`
  - `name`
  - `email`
  - `bio`
  - `postsCount`
  - `followers`
  - `following`
- `myCafe`:
  - `ingredients`: string[]
  - `equipment`: string[]
- `likedPostIds`: string[]
- `savedRecipeIds`: string[]
- `recipeSubstitutions`: map `{ [recipeId]: { [originalIngredientName]: replacementIngredientName } }`
- `userPosts`: array of posts created by this user
- `userReviews`: array of reviews submitted by this user (includes `recipeId`)

Metadata fields:

- `createdAt` (Firestore timestamp)
- `updatedAt` (Firestore timestamp)

### Logical merge model used by backend service

When state is fetched, the service combines shared + user state:

- `feed[].liked` is derived from `users/{uid}.likedPostIds`
- `recipes[].saved` and `savedDate` are derived from `users/{uid}.savedRecipeIds`
- per-user substitutions (`recipeSubstitutions`) are overlaid onto recipe ingredients/steps at read time

This means:

- global recipe catalog remains in `appState/main.recipes`
- personalization is stored in each user document

### Firestore Security Rules (`firestore.rules`)

Current rules:

- `appState/{docId}`:
  - `allow read: if true`
  - `allow write: if true`
- `users/{userId}`:
  - allow read/write if `request.auth.uid == userId`
  - OR when unauthenticated and `userId` matches guest pattern `^guest_[a-z0-9]{16}$`
- all other paths denied

Important security note:

- `appState` is currently world-writable. This is acceptable for demo/prototyping only.
- For production, lock writes down to authenticated roles or move mutable operations behind Cloud Functions.

### Firestore indexes (`firestore.indexes.json`)

- no composite indexes currently defined:
  - `"indexes": []`
  - `"fieldOverrides": []`

## Migration Script Details

`scripts/migrate-production-backend.mjs` performs a one-time migration from legacy collection `/recipes` to `appState/main.recipes`.

What it does:

- loads Firebase env values from `.env.local`
- fetches legacy docs using Firestore REST API
- decodes Firestore typed values (`mapValue`, `arrayValue`, etc.) into native JSON
- maps legacy recipe fields into current app recipe model:
  - `name` -> `title`
  - `minutes` -> `time`
  - `requiredEquipment` -> `equipment`
  - etc.
- preserves existing non-recipe app state where present (`feed`, `reviews`, `substitutes`, etc.)
- patches `appState/main` document

Run:

```bash
npm run migrate
```

## Current Integration Status (Important)

The repo currently contains a full Firebase backend service API, but the UI context is only partially wired to it.

In `AppContext` today:

- local state handles login/signup/logout/feed/posts/saved recipes/inventory/reviews
- only ingredient substitution attempts Firestore sync (`substituteIngredientInFirebase`) when Firebase is enabled

So this codebase is best described as:

- local-first prototype UI
- with a ready backend service layer that can be fully wired into context actions

## Deploy

```bash
npm run deploy
```

This runs a production build and deploys Hosting + Firestore config to the default configured Firebase project.
