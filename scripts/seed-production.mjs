#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import admin from 'firebase-admin';
import { buildProductionSeed } from './production-seed-data.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const BATCH_LIMIT = 450;

function loadDotEnvLocal() {
  const envPath = path.join(repoRoot, '.env.local');
  if (!fs.existsSync(envPath)) return;

  const raw = fs.readFileSync(envPath, 'utf8');
  raw.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) return;
    const key = trimmed.slice(0, eqIdx).trim();
    const value = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  });
}

function loadDemoData() {
  const demoPath = path.join(repoRoot, 'src/data/demoData.js');
  const substitutesPath = path.join(repoRoot, 'src/data/ingredientSubstitutes.json');
  const ingredientSubstitutes = JSON.parse(fs.readFileSync(substitutesPath, 'utf8'));
  const source = fs.readFileSync(demoPath, 'utf8');
  const exportNames = [];
  const exportRegex = /export\s+const\s+([A-Za-z0-9_]+)\s*=/g;
  let match;

  while ((match = exportRegex.exec(source)) !== null) {
    exportNames.push(match[1]);
  }

  if (exportNames.length === 0) {
    throw new Error('Unable to parse demoData exports.');
  }

  const transformedSource = source
    .replace(/import\s+ingredientSubstitutes\s+from\s+['"]\.\/ingredientSubstitutes\.json['"];\s*/g, '')
    .replace(/export\s+const\s+/g, 'const ');
  const transformed = `${transformedSource}\nmodule.exports = { ${exportNames.join(', ')} };\n`;
  const context = { module: { exports: {} }, exports: {}, ingredientSubstitutes };
  vm.runInNewContext(transformed, context, { filename: 'demoData.js', timeout: 1000 });
  return context.module.exports;
}

function assertProjectId(projectId) {
  if (!projectId) {
    throw new Error(
      'Missing project id. Set FIREBASE_PROJECT_ID or REACT_APP_FIREBASE_PROJECT_ID in .env.local.'
    );
  }

  if (projectId === 'curateai-2050a') {
    throw new Error('Refusing to seed curateai-2050a. Use the new production Firebase project id.');
  }
}

function loadServiceAccountCredential() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    return admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT));
  }

  return admin.credential.applicationDefault();
}

function loadFirebaseCliAccessToken() {
  const configPath = path.join(process.env.HOME || '', '.config/configstore/firebase-tools.json');
  if (!fs.existsSync(configPath)) return null;

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  return config.tokens?.access_token || null;
}

function isFirestoreSpecialObject(value) {
  return Boolean(value) && typeof value === 'object' && (
    typeof value.toDate === 'function' ||
    value instanceof Date
  );
}

function cleanFirestoreData(value) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (isFirestoreSpecialObject(value)) return value;
  if (Array.isArray(value)) {
    return value
      .map((entry) => cleanFirestoreData(entry))
      .filter((entry) => entry !== undefined);
  }
  if (typeof value === 'object') {
    const output = {};
    Object.entries(value).forEach(([key, entry]) => {
      const cleaned = cleanFirestoreData(entry);
      if (cleaned !== undefined) output[key] = cleaned;
    });
    return output;
  }
  return value;
}

async function commitWrites(db, writes) {
  let committed = 0;

  for (let i = 0; i < writes.length; i += BATCH_LIMIT) {
    const batch = db.batch();
    writes.slice(i, i + BATCH_LIMIT).forEach(({ path: docPath, data }) => {
      batch.set(db.doc(docPath), cleanFirestoreData(data), { merge: true });
    });
    await batch.commit();
    committed += Math.min(BATCH_LIMIT, writes.length - i);
  }

  return committed;
}

function encodeFirestoreValue(value) {
  if (value === undefined) return undefined;
  if (value === null) return { nullValue: null };
  if (typeof value === 'string') return { stringValue: value };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') {
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  }
  if (Array.isArray(value)) {
    return {
      arrayValue: {
        values: value
          .map((entry) => encodeFirestoreValue(entry))
          .filter((entry) => entry !== undefined),
      },
    };
  }
  if (typeof value === 'object') {
    const fields = {};
    Object.entries(value).forEach(([key, entry]) => {
      const encoded = encodeFirestoreValue(entry);
      if (encoded !== undefined) fields[key] = encoded;
    });
    return { mapValue: { fields } };
  }
  return { nullValue: null };
}

function toFirestoreDocument(projectId, docPath, data) {
  const encoded = encodeFirestoreValue(cleanFirestoreData(data));
  return {
    name: `projects/${projectId}/databases/(default)/documents/${docPath}`,
    fields: encoded.mapValue?.fields || {},
  };
}

async function commitWritesWithRest(projectId, token, writes) {
  let committed = 0;
  const endpoint = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:commit`;

  for (let i = 0; i < writes.length; i += BATCH_LIMIT) {
    const batchWrites = writes.slice(i, i + BATCH_LIMIT).map(({ path: docPath, data }) => ({
      update: toFirestoreDocument(projectId, docPath, data),
    }));

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ writes: batchWrites }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Firestore REST commit failed (${response.status}): ${text.slice(0, 500)}`);
    }

    committed += batchWrites.length;
  }

  return committed;
}

function withSeedMetadata(data) {
  return {
    ...data,
    seededAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

async function run() {
  loadDotEnvLocal();

  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.REACT_APP_FIREBASE_PROJECT_ID;
  const storageBucket = process.env.FIREBASE_STORAGE_BUCKET || process.env.REACT_APP_FIREBASE_STORAGE_BUCKET;
  assertProjectId(projectId);
  const demo = loadDemoData();
  const seed = buildProductionSeed(demo);
  const writes = [];

  seed.recipes.forEach((recipe) => {
    writes.push({
      path: `recipes/${recipe.id}`,
      data: withSeedMetadata(recipe),
    });
  });

  seed.feedPosts.forEach((post) => {
    const { comments, ...postDoc } = post;
    writes.push({
      path: `feedPosts/${post.id}`,
      data: withSeedMetadata(postDoc),
    });

    comments.forEach((comment) => {
      writes.push({
        path: `feedPosts/${post.id}/comments/${comment.id}`,
        data: withSeedMetadata(comment),
      });
    });
  });

  seed.reviews.forEach((review) => {
    writes.push({
      path: `recipes/${review.recipeId}/reviews/${review.id}`,
      data: withSeedMetadata(review),
    });
  });

  seed.storyUsers.forEach((storyUser) => {
    writes.push({
      path: `storyUsers/${storyUser.id}`,
      data: withSeedMetadata(storyUser),
    });
  });

  seed.ingredients.forEach((ingredient) => {
    writes.push({
      path: `ingredients/${ingredient.id}`,
      data: withSeedMetadata(ingredient),
    });
  });

  seed.equipment.forEach((equipment) => {
    writes.push({
      path: `equipment/${equipment.id}`,
      data: withSeedMetadata(equipment),
    });
  });

  seed.users.forEach((user) => {
    const { id, ...userDoc } = user;
    writes.push({
      path: `users/${id}`,
      data: withSeedMetadata(userDoc),
    });
  });

  let committed;
  try {
    if (admin.apps.length === 0) {
      admin.initializeApp({
        credential: loadServiceAccountCredential(),
        projectId,
        storageBucket,
      });
    }

    committed = await commitWrites(admin.firestore(), writes);
  } catch (error) {
    const token = loadFirebaseCliAccessToken();
    if (!token) throw error;
    console.warn(`Admin SDK credentials unavailable; falling back to Firebase CLI OAuth token.`);
    committed = await commitWritesWithRest(projectId, token, writes);
  }

  console.log(`Seeded ${committed} documents into ${projectId}.`);
  console.log(`Recipes: ${seed.recipes.length}`);
  console.log(`Feed posts: ${seed.feedPosts.length}`);
  console.log(`Reviews: ${seed.reviews.length}`);
  console.log(`Story users: ${seed.storyUsers.length}`);
  console.log(`Ingredients: ${seed.ingredients.length}`);
  console.log(`Equipment: ${seed.equipment.length}`);
}

run().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
