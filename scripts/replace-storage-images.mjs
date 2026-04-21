#!/usr/bin/env node

console.error(`
Image replacement is intentionally a separate production step.

Expected inputs:
- FIREBASE_PROJECT_ID or REACT_APP_FIREBASE_PROJECT_ID
- GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT
- A manifest mapping document paths to approved local image files and alt text

Planned behavior:
1. Upload each approved asset to Firebase Storage.
2. Update the matching Firestore image object:
   { url, storagePath, alt, source: "firebase-storage" }
3. Leave the existing normalized schema unchanged.
`);

process.exitCode = 1;
