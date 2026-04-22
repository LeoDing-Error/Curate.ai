#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import admin from 'firebase-admin';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const BATCH_LIMIT = 450;
const FIREBASE_CLI_CLIENT_ID = '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com';
const FIREBASE_CLI_CLIENT_SECRET = 'j9iVZfS8kkCEFUPaAeJV0sAi';
const FIREBASE_CLI_SCOPES = [
  'openid',
  'https://www.googleapis.com/auth/cloudplatformprojects.readonly',
  'https://www.googleapis.com/auth/firebase',
  'https://www.googleapis.com/auth/cloud-platform',
  'https://www.googleapis.com/auth/userinfo.email',
];
const EXCLUDED_INGREDIENTS = new Set([
  'ice',
  'hot water',
  'cold water',
  'filtered water',
  'water',
]);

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

function loadSubstituteData() {
  const substitutesPath = path.join(repoRoot, 'src/data/ingredientSubstitutes.json');
  const substitutes = JSON.parse(fs.readFileSync(substitutesPath, 'utf8'));

  Object.entries(substitutes).forEach(([ingredientName, options]) => {
    if (!Array.isArray(options)) {
      throw new Error(`Invalid substitutes for ${ingredientName}: expected an array.`);
    }
  });

  return substitutes;
}

function assertProjectId(projectId) {
  if (!projectId) {
    throw new Error(
      'Missing project id. Set FIREBASE_PROJECT_ID or REACT_APP_FIREBASE_PROJECT_ID in .env.local.'
    );
  }

  if (projectId === 'curateai-2050a') {
    throw new Error('Refusing to update curateai-2050a. Use the new production Firebase project id.');
  }
}

function loadServiceAccountCredential() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    return admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT));
  }

  return admin.credential.applicationDefault();
}

function loadFirebaseCliTokens() {
  const configPath = path.join(process.env.HOME || '', '.config/configstore/firebase-tools.json');
  if (!fs.existsSync(configPath)) return null;

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  return config.tokens || null;
}

async function loadFirebaseCliAccessToken() {
  const tokens = loadFirebaseCliTokens();
  if (!tokens) return null;

  if (tokens.refresh_token) {
    const params = new URLSearchParams({
      refresh_token: tokens.refresh_token,
      client_id: FIREBASE_CLI_CLIENT_ID,
      client_secret: FIREBASE_CLI_CLIENT_SECRET,
      grant_type: 'refresh_token',
      scope: FIREBASE_CLI_SCOPES.join(' '),
    });

    const response = await fetch('https://www.googleapis.com/oauth2/v3/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });

    if (response.ok) {
      const payload = await response.json();
      if (payload.access_token) return payload.access_token;
    }
  }

  return tokens.access_token || null;
}

function normalizeText(value) {
  return String(value || '').trim();
}

function normalizeKey(value) {
  return normalizeText(value).toLowerCase();
}

function sortValue(value) {
  if (Array.isArray(value)) return value.map((entry) => sortValue(entry));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, sortValue(value[key])])
    );
  }
  return value;
}

function stableStringify(value) {
  return JSON.stringify(sortValue(value));
}

function decodeFirestoreValue(value) {
  if (!value || typeof value !== 'object') return undefined;
  if ('nullValue' in value) return null;
  if ('stringValue' in value) return value.stringValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return Number(value.doubleValue);
  if ('timestampValue' in value) return value.timestampValue;
  if ('arrayValue' in value) {
    return (value.arrayValue.values || []).map((entry) => decodeFirestoreValue(entry));
  }
  if ('mapValue' in value) {
    return decodeFirestoreFields(value.mapValue.fields || {});
  }
  return undefined;
}

function decodeFirestoreFields(fields = {}) {
  const output = {};
  Object.entries(fields).forEach(([key, value]) => {
    const decoded = decodeFirestoreValue(value);
    if (decoded !== undefined) output[key] = decoded;
  });
  return output;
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
  const fields = {};
  Object.entries(data).forEach(([key, value]) => {
    const encoded = encodeFirestoreValue(value);
    if (encoded !== undefined) fields[key] = encoded;
  });

  return {
    name: `projects/${projectId}/databases/(default)/documents/${docPath}`,
    fields,
  };
}

async function readIngredientsWithAdmin(projectId, storageBucket) {
  if (admin.apps.length === 0) {
    admin.initializeApp({
      credential: loadServiceAccountCredential(),
      projectId,
      storageBucket,
    });
  }

  const snapshot = await admin.firestore().collection('ingredients').get();
  return {
    db: admin.firestore(),
    ingredients: snapshot.docs.map((docSnapshot) => ({
      id: docSnapshot.id,
      ...docSnapshot.data(),
    })),
  };
}

async function readIngredientsWithRest(projectId, token) {
  const ingredients = [];
  let pageToken = '';

  do {
    const url = new URL(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/ingredients`
    );
    url.searchParams.set('pageSize', '300');
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Firestore REST read failed (${response.status}): ${text.slice(0, 500)}`);
    }

    const payload = await response.json();
    (payload.documents || []).forEach((document) => {
      ingredients.push({
        id: document.name.split('/').pop(),
        ...decodeFirestoreFields(document.fields || {}),
      });
    });
    pageToken = payload.nextPageToken || '';
  } while (pageToken);

  return ingredients;
}

async function loadIngredients(projectId, storageBucket) {
  try {
    const result = await readIngredientsWithAdmin(projectId, storageBucket);
    return { mode: 'admin', db: result.db, ingredients: result.ingredients };
  } catch (error) {
    const token = await loadFirebaseCliAccessToken();
    if (!token) throw error;
    console.warn('Admin SDK credentials unavailable; falling back to Firebase CLI OAuth token.');
    const ingredients = await readIngredientsWithRest(projectId, token);
    return { mode: 'rest', token, ingredients };
  }
}

async function commitWritesWithAdmin(db, writes) {
  let committed = 0;

  for (let i = 0; i < writes.length; i += BATCH_LIMIT) {
    const batch = db.batch();
    writes.slice(i, i + BATCH_LIMIT).forEach(({ path: docPath, data }) => {
      batch.set(db.doc(docPath), data, { merge: true });
    });
    await batch.commit();
    committed += Math.min(BATCH_LIMIT, writes.length - i);
  }

  return committed;
}

async function commitWritesWithRest(projectId, token, writes) {
  let committed = 0;
  const endpoint = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:commit`;

  for (let i = 0; i < writes.length; i += BATCH_LIMIT) {
    const batchWrites = writes.slice(i, i + BATCH_LIMIT).map(({ path: docPath, data }) => ({
      update: toFirestoreDocument(projectId, docPath, data),
      updateMask: { fieldPaths: Object.keys(data) },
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

function buildMigrationPlan(ingredients, substitutes) {
  const docsByName = new Map();
  const duplicateNames = [];

  ingredients.forEach((ingredient) => {
    const name = normalizeText(ingredient.name || ingredient.canonicalName || ingredient.id);
    const key = normalizeKey(name);
    if (!key) return;
    if (docsByName.has(key)) duplicateNames.push(name);
    docsByName.set(key, { ...ingredient, name });
  });

  const missing = [];
  const unchanged = [];
  const excluded = [];
  const updates = [];

  Object.entries(substitutes).forEach(([ingredientName, nextSubstitutes]) => {
    const key = normalizeKey(ingredientName);
    if (EXCLUDED_INGREDIENTS.has(key)) {
      excluded.push(ingredientName);
      return;
    }

    const ingredient = docsByName.get(key);
    if (!ingredient) {
      missing.push(ingredientName);
      return;
    }

    const currentSubstitutes = Array.isArray(ingredient.substitutes) ? ingredient.substitutes : [];
    if (stableStringify(currentSubstitutes) === stableStringify(nextSubstitutes)) {
      unchanged.push({ id: ingredient.id, name: ingredient.name, count: currentSubstitutes.length });
      return;
    }

    updates.push({
      path: `ingredients/${ingredient.id}`,
      name: ingredient.name,
      beforeCount: currentSubstitutes.length,
      afterCount: nextSubstitutes.length,
      data: { substitutes: nextSubstitutes },
    });
  });

  return {
    duplicateNames,
    excluded,
    missing,
    unchanged,
    updates,
  };
}

function printSummary({ projectId, apply, accessMode, ingredients, substitutes, plan }) {
  console.log(`Project: ${projectId}`);
  console.log(`Mode: ${apply ? 'APPLY' : 'DRY RUN'}`);
  console.log(`Firestore access: ${accessMode}`);
  console.log(`Ingredient docs read: ${ingredients.length}`);
  console.log(`Target substitute sets: ${Object.keys(substitutes).length}`);
  console.log(`Planned ingredient writes: ${plan.updates.length}`);
  console.log(`Already current: ${plan.unchanged.length}`);
  console.log(`Missing ingredient docs: ${plan.missing.length}`);

  if (plan.duplicateNames.length > 0) {
    console.log(`Duplicate ingredient names detected: ${plan.duplicateNames.join(', ')}`);
  }

  if (plan.excluded.length > 0) {
    console.log(`Excluded low-value ingredients: ${plan.excluded.join(', ')}`);
  }

  if (plan.missing.length > 0) {
    console.log('Missing targets:');
    plan.missing.forEach((name) => console.log(`- ${name}`));
  }

  if (plan.updates.length > 0) {
    console.log('Ingredient writes:');
    plan.updates.forEach((update) => {
      console.log(`- ${update.path} "${update.name}": ${update.beforeCount} -> ${update.afterCount}`);
    });
  }
}

async function run() {
  const apply = process.argv.includes('--apply');
  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    console.log('Usage: npm run substitutes:update -- [--apply]');
    console.log('Without --apply, prints a dry-run summary and commits no writes.');
    return;
  }

  loadDotEnvLocal();

  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.REACT_APP_FIREBASE_PROJECT_ID;
  const storageBucket = process.env.FIREBASE_STORAGE_BUCKET || process.env.REACT_APP_FIREBASE_STORAGE_BUCKET;
  assertProjectId(projectId);

  const substitutes = loadSubstituteData();
  const access = await loadIngredients(projectId, storageBucket);
  const plan = buildMigrationPlan(access.ingredients, substitutes);

  printSummary({
    projectId,
    apply,
    accessMode: access.mode,
    ingredients: access.ingredients,
    substitutes,
    plan,
  });

  if (!apply) {
    console.log('Dry run only. Re-run with --apply to update ingredients/* substitutes.');
    return;
  }

  if (plan.updates.length === 0) {
    console.log('No ingredient substitute updates to commit.');
    return;
  }

  const committed = access.mode === 'admin'
    ? await commitWritesWithAdmin(access.db, plan.updates)
    : await commitWritesWithRest(projectId, access.token, plan.updates);

  console.log(`Committed ${committed} ingredients/* substitute updates.`);
}

run().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
