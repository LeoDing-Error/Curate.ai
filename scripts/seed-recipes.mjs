/**
 * Upserts recipes from recipes-seed.json into Firestore (requires Admin SDK).
 *
 * Prerequisites:
 * - Firebase project with Firestore enabled
 * - GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/serviceAccount.json
 * - Optional: GCLOUD_PROJECT or FIREBASE_PROJECT_ID matching your Firebase project
 *
 * Run from repo root: npm run seed:recipes
 */
import { readFileSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import admin from 'firebase-admin'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('Set GOOGLE_APPLICATION_CREDENTIALS to your service account JSON file path.')
  process.exit(1)
}

if (!admin.apps.length) {
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT
  admin.initializeApp(projectId ? { projectId } : {})
}

const db = admin.firestore()
const raw = readFileSync(path.join(__dirname, 'recipes-seed.json'), 'utf8')
const recipes = JSON.parse(raw)

if (!Array.isArray(recipes)) {
  console.error('recipes-seed.json must be a JSON array.')
  process.exit(1)
}

let batch = db.batch()
let n = 0

for (const r of recipes) {
  if (!r || typeof r.id !== 'string') continue
  const { id, ...fields } = r
  batch.set(db.collection('recipes').doc(id), {
    ...fields,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  })
  n++
  if (n % 400 === 0) {
    await batch.commit()
    batch = db.batch()
  }
}

if (n % 400 !== 0) await batch.commit()
console.log(`Seeded ${n} recipe documents.`)
