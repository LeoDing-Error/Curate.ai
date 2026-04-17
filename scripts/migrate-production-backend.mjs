#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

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
    const value = trimmed.slice(eqIdx + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  });
}

function loadDemoData() {
  const demoPath = path.join(repoRoot, 'src/data/demoData.js');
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

  const transformed = `${source.replace(/export\s+const\s+/g, 'const ')}\nmodule.exports = { ${exportNames.join(', ')} };\n`;
  const context = { module: { exports: {} }, exports: {} };
  vm.runInNewContext(transformed, context, { filename: 'demoData.js', timeout: 1000 });
  return context.module.exports;
}

function toNative(value) {
  return JSON.parse(JSON.stringify(value));
}

function decodeFirestoreValue(value) {
  if (!value || typeof value !== 'object') return null;

  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return Number(value.doubleValue);
  if ('booleanValue' in value) return Boolean(value.booleanValue);
  if ('nullValue' in value) return null;
  if ('arrayValue' in value) {
    const values = value.arrayValue?.values || [];
    return values.map((entry) => decodeFirestoreValue(entry));
  }
  if ('mapValue' in value) {
    const fields = value.mapValue?.fields || {};
    const decoded = {};
    Object.entries(fields).forEach(([k, v]) => {
      decoded[k] = decodeFirestoreValue(v);
    });
    return decoded;
  }
  if ('timestampValue' in value) return value.timestampValue;

  return null;
}

function decodeFirestoreDocument(docJson) {
  const fields = docJson?.fields || {};
  const decoded = {};
  Object.entries(fields).forEach(([key, val]) => {
    decoded[key] = decodeFirestoreValue(val);
  });
  return decoded;
}

function encodeFirestoreValue(value) {
  if (value === null) return { nullValue: null };

  if (typeof value === 'string') return { stringValue: value };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') {
    if (Number.isInteger(value)) return { integerValue: String(value) };
    return { doubleValue: value };
  }

  if (Array.isArray(value)) {
    return {
      arrayValue: {
        values: value.map((entry) => encodeFirestoreValue(entry)),
      },
    };
  }

  if (value && typeof value === 'object') {
    const fields = {};
    Object.entries(value).forEach(([key, entry]) => {
      if (entry === undefined) return;
      fields[key] = encodeFirestoreValue(entry);
    });
    return {
      mapValue: { fields },
    };
  }

  return { nullValue: null };
}

function toFirestoreDocument(value) {
  const encoded = encodeFirestoreValue(value);
  return { fields: encoded.mapValue?.fields || {} };
}

function toTimeLabel(minutesValue) {
  const minutes = Number(minutesValue);
  if (!Number.isFinite(minutes) || minutes <= 0) return '10 min';
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    return `${hours} hr`;
  }
  return `${minutes} min`;
}

function mapTypeToTags(typeValue) {
  const type = String(typeValue || '').trim();
  if (!type) return ['Coffee'];
  if (type.toLowerCase() === 'tea') return ['Tea', 'Hot'];
  return ['Coffee', 'Hot'];
}

function sanitizeIngredients(input) {
  if (!Array.isArray(input)) return [];
  return input
    .map((entry) => ({
      name: String(entry?.name || '').trim(),
      amount: String(entry?.amount || '').trim(),
    }))
    .filter((entry) => entry.name && entry.amount);
}

function sanitizeStringArray(input) {
  if (!Array.isArray(input)) return [];
  return input.map((x) => String(x || '').trim()).filter(Boolean);
}

function toRecipeModel(sourceRecipe, index, fallbackImages) {
  const fallbackImage = fallbackImages[index % fallbackImages.length] || fallbackImages[0] || '';
  const stepsRaw = sanitizeStringArray(sourceRecipe.steps);

  return {
    id: sourceRecipe.id || `recipe_${index + 1}`,
    title: String(sourceRecipe.name || `Recipe ${index + 1}`).trim(),
    difficulty: String(sourceRecipe.difficulty || 'Easy').trim(),
    time: toTimeLabel(sourceRecipe.minutes),
    rating: Number.parseFloat(String(sourceRecipe.rating || '4.5')) || 4.5,
    reviewCount: 0,
    tags: mapTypeToTags(sourceRecipe.type),
    image: fallbackImage,
    description: String(sourceRecipe.description || '').trim(),
    ingredients: sanitizeIngredients(sourceRecipe.ingredients),
    equipment: sanitizeStringArray(sourceRecipe.requiredEquipment),
    steps: stepsRaw.map((instruction, stepIndex) => ({
      instruction,
      ingredients: [],
      equipment: [],
      tip: stepIndex === 0 ? String(sourceRecipe.tip || '').trim() : '',
    })),
    saved: false,
    savedDate: null,
    missingItems: [],
  };
}

async function fetchLegacyRecipes(projectId) {
  const endpoint = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/recipes?pageSize=1000`;
  const response = await fetch(endpoint);

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to fetch /recipes (${response.status}): ${text.slice(0, 200)}`);
  }

  const payload = await response.json();
  const docs = Array.isArray(payload.documents) ? payload.documents : [];

  return docs.map((docJson) => {
    const decoded = decodeFirestoreDocument(docJson);
    const docId = String(docJson?.name || '').split('/').pop() || '';
    return {
      id: docId,
      ...decoded,
    };
  });
}

async function fetchExistingAppState(projectId) {
  const endpoint = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/appState/main`;
  const response = await fetch(endpoint);

  if (response.status === 404) return {};

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to read appState/main (${response.status}): ${text.slice(0, 200)}`);
  }

  const payload = await response.json();
  return decodeFirestoreDocument(payload);
}

async function writeAppState(projectId, apiKey, appState) {
  const endpoint = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/appState/main?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(endpoint, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(toFirestoreDocument(appState)),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to write appState/main (${response.status}): ${text.slice(0, 400)}`);
  }
}

function assertFirebaseEnv(config) {
  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`Missing Firebase env vars in .env.local: ${missing.join(', ')}`);
  }
}

async function run() {
  loadDotEnvLocal();

  const firebaseConfig = {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
    storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.REACT_APP_FIREBASE_APP_ID,
  };

  assertFirebaseEnv(firebaseConfig);

  const demo = loadDemoData();
  const [legacyRecipes, existing] = await Promise.all([
    fetchLegacyRecipes(firebaseConfig.projectId),
    fetchExistingAppState(firebaseConfig.projectId),
  ]);

  const mappedRecipes = legacyRecipes.map((recipe, index) =>
    toRecipeModel(recipe, index, demo.DEMO_GALLERY_IMAGES)
  );

  const nextAppState = {
    recipes: mappedRecipes.length > 0 ? mappedRecipes : toNative(demo.INITIAL_RECIPES),
    feed: Array.isArray(existing.feed) ? existing.feed : toNative(demo.INITIAL_FEED),
    reviews:
      existing.reviews && typeof existing.reviews === 'object' && !Array.isArray(existing.reviews)
        ? existing.reviews
        : toNative(demo.INITIAL_REVIEWS),
    storyUsers: Array.isArray(existing.storyUsers) ? existing.storyUsers : toNative(demo.STORY_USERS),
    substitutes:
      existing.substitutes && typeof existing.substitutes === 'object' && !Array.isArray(existing.substitutes)
        ? existing.substitutes
        : toNative(demo.SUBSTITUTES),
    allIngredients: Array.isArray(existing.allIngredients) ? existing.allIngredients : toNative(demo.ALL_INGREDIENTS),
    allEquipment: Array.isArray(existing.allEquipment) ? existing.allEquipment : toNative(demo.ALL_EQUIPMENT),
    demoGalleryImages: Array.isArray(existing.demoGalleryImages)
      ? existing.demoGalleryImages
      : toNative(demo.DEMO_GALLERY_IMAGES),
    migratedFromLegacyRecipesAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await writeAppState(firebaseConfig.projectId, firebaseConfig.apiKey, nextAppState);

  console.log(`Migrated ${mappedRecipes.length} legacy recipes into appState/main.`);
}

run().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
