# Curate.ai — Firebase Backend

A coffee recipe and social app prototype with Firebase as the backend.

## Stack

- React (CRA)
- Firebase Authentication (anonymous sign-in)
- Firestore (cloud persistence for feed, recipes, reviews, and user data)
- Firebase Hosting

## Project Structure

```
src/
├── data/
│   └── demoData.js                 # Seed/default dataset
├── context/
│   └── AppContext.js               # UI state + Firebase-backed actions
├── lib/
│   └── firebase.js                 # Firebase client initialization
├── services/
│   └── firebaseBackend.js          # Firestore transactions and bootstrap
├── pages/
├── modals/
├── components/
├── styles/
└── App.jsx

.env.example
.firebaserc
firebase.json
firestore.rules
firestore.indexes.json
```

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Create env file:

```bash
cp .env.example .env.local
```

3. Fill `.env.local` with your Firebase web app values.

4. Run the app:

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000)

## Firebase Setup

1. Login to Firebase CLI:

```bash
npx -y firebase-tools@latest login
```

2. Attach this repo to your Firebase project:

```bash
npx -y firebase-tools@latest use --add <PROJECT_ID>
```

3. If needed, update `.firebaserc` default project id.

4. Create Firestore database.

5. Optional one-time migration from legacy production schema (`/recipes`) into this branch schema (`appState/main`):

```bash
npm run migrate
```

6. Deploy rules/indexes/hosting:

```bash
npm run deploy
```

## Auth behavior

- If Anonymous Auth is enabled, the app uses Firebase anonymous users.
- If Anonymous Auth is disabled, the app falls back to a persisted guest id (`guest_*`) and still writes to Firestore.

## Firestore Data Shape

- `appState/main`
  - `recipes`, `feed`, `reviews`, `storyUsers`, `substitutes`, `allIngredients`, `allEquipment`, `demoGalleryImages`
- `users/{uid}`
  - `profile`, `myCafe`, `userPosts`, `userReviews`

The app writes to Firestore directly; it does not use the previous local in-memory backend.
