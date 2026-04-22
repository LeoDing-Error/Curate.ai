import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import {
  getDownloadURL,
  ref as storageRef,
  uploadBytes,
} from 'firebase/storage';
import {
  ALL_EQUIPMENT,
  ALL_INGREDIENTS,
  CURRENT_USER,
  DEMO_GALLERY_IMAGES,
  INITIAL_MY_CAFE,
  INITIAL_RECIPES,
  INITIAL_REVIEWS,
  STORY_USERS,
  SUBSTITUTES,
} from '../data/demoData';
import { auth, db, hasFirebaseConfig, storage } from '../lib/firebase';
import { buildProfileUpdate } from '../utils/profile';

const USERS_COLLECTION = 'users';
const RECIPES_COLLECTION = 'recipes';
const FEED_POSTS_COLLECTION = 'feedPosts';
const STORY_USERS_COLLECTION = 'storyUsers';
const INGREDIENTS_COLLECTION = 'ingredients';
const EQUIPMENT_COLLECTION = 'equipment';
const REVIEWS_SUBCOLLECTION = 'reviews';
const COMMENTS_SUBCOLLECTION = 'comments';

export const isFirebaseEnabled = Boolean(db && auth && hasFirebaseConfig);

function ensureFirebaseConfigured() {
  if (!isFirebaseEnabled) {
    throw new Error(
      'Firebase is not configured. Add REACT_APP_FIREBASE_* values to .env.local before logging in.'
    );
  }
}

function ensureSignedIn() {
  ensureFirebaseConfigured();
  if (!auth.currentUser || auth.currentUser.isAnonymous) {
    throw new Error('Please log in before making changes.');
  }
  return auth.currentUser;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeText(value) {
  return String(value || '').trim();
}

function normalizeEmail(value) {
  return normalizeText(value).toLowerCase();
}

function normalizeComparableText(value) {
  return normalizeText(value).toLowerCase();
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isStringArray(value) {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
}

function uniqueStrings(value) {
  return Array.from(new Set(asArray(value).map((entry) => normalizeText(entry)).filter(Boolean)));
}

function sanitizeUsername(value) {
  const normalized = normalizeText(value).toLowerCase().replace(/\s+/g, '_');
  return normalized.replace(/[^a-z0-9_]/g, '') || null;
}

function normalizeUserFields(userData = {}, fallback = {}) {
  const email = normalizeEmail(userData.email || fallback.email || '') || null;
  const baseUsername =
    sanitizeUsername(userData.username) ||
    (email ? sanitizeUsername(email.split('@')[0]) : null) ||
    sanitizeUsername(fallback.username) ||
    'curate_user';

  return {
    username: baseUsername,
    name: normalizeText(userData.name || fallback.name) || baseUsername,
    email,
  };
}

function imageUrl(image, fallback = '') {
  if (typeof image === 'string') return image;
  if (isObject(image)) return normalizeText(image.url) || fallback;
  return fallback;
}

function imageObject(url, alt = '') {
  return {
    url: normalizeText(url),
    storagePath: null,
    alt: normalizeText(alt),
    source: 'external',
  };
}

function isFileLike(value) {
  return Boolean(value) && typeof value === 'object' && typeof value.name === 'string';
}

function sanitizeFilename(value) {
  return (
    normalizeText(value)
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'image'
  );
}

function isBlobUrl(value) {
  return normalizeText(value).startsWith('blob:');
}

async function uploadPostImageIfNeeded(uid, postId, postData, fallbackAlt) {
  const imageFile = postData?.imageFile;
  const image = normalizeText(postData?.image);

  if (!isFileLike(imageFile)) {
    if (isBlobUrl(image)) {
      throw new Error('Local images must be uploaded before posting. Choose a gallery image or try again.');
    }
    return imageObject(image, fallbackAlt);
  }

  if (!storage) {
    throw new Error('Firebase Storage is not configured. Choose a gallery image or configure Storage uploads.');
  }

  const safeName = sanitizeFilename(imageFile.name);
  const storagePath = `users/${uid}/posts/${postId}/${Date.now()}-${safeName}`;
  const ref = storageRef(storage, storagePath);
  const snapshot = await uploadBytes(ref, imageFile, {
    contentType: imageFile.type || 'image/jpeg',
  });
  const url = await getDownloadURL(snapshot.ref);

  return {
    url,
    storagePath,
    alt: normalizeText(fallbackAlt),
    source: 'firebase-storage',
  };
}

async function uploadProfileAvatarIfNeeded(uid, profileData, fallbackAlt) {
  const avatarFile = profileData?.avatarFile;
  const avatar = normalizeText(profileData?.avatar);

  if (!isFileLike(avatarFile)) {
    return isBlobUrl(avatar) ? null : avatar || null;
  }

  if (!storage) {
    throw new Error('Firebase Storage is not configured. Profile photo uploads are unavailable.');
  }

  const safeName = sanitizeFilename(avatarFile.name);
  const storagePath = `users/${uid}/profile/${Date.now()}-${safeName}`;
  const ref = storageRef(storage, storagePath);
  const snapshot = await uploadBytes(ref, avatarFile, {
    contentType: avatarFile.type || 'image/jpeg',
  });
  const url = await getDownloadURL(snapshot.ref);

  return url || normalizeText(fallbackAlt) || null;
}

function toMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'number') return value;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatRelativeTime(value) {
  const millis = toMillis(value);
  if (!millis) return 'Just now';

  const diffMs = Date.now() - millis;
  if (diffMs < 60 * 1000) return 'Just now';

  const minutes = Math.floor(diffMs / (60 * 1000));
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;

  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks} week${weeks === 1 ? '' : 's'} ago`;

  return new Date(millis).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function sortBySortOrderThenNewest(a, b) {
  const aOrder = Number.isFinite(Number(a.sortOrder)) ? Number(a.sortOrder) : 9999;
  const bOrder = Number.isFinite(Number(b.sortOrder)) ? Number(b.sortOrder) : 9999;
  if (aOrder !== bOrder) return aOrder - bOrder;
  return toMillis(b.createdAt) - toMillis(a.createdAt);
}

function sortNewestFirst(a, b) {
  return toMillis(b.createdAt) - toMillis(a.createdAt);
}

function normalizeRecipeSubstitutions(value) {
  if (!isObject(value)) return {};

  const normalized = {};
  Object.entries(value).forEach(([recipeId, mapping]) => {
    if (!isObject(mapping)) return;

    const nextMapping = {};
    Object.entries(mapping).forEach(([oldName, newName]) => {
      const from = normalizeText(oldName);
      const to = normalizeText(newName);
      if (from && to) nextMapping[from] = to;
    });

    if (Object.keys(nextMapping).length > 0) {
      normalized[recipeId] = nextMapping;
    }
  });

  return normalized;
}

function normalizeMyCafe(value = {}) {
  return {
    ingredients: uniqueStrings(value.ingredients || INITIAL_MY_CAFE.ingredients),
    equipment: uniqueStrings(value.equipment || INITIAL_MY_CAFE.equipment),
  };
}

function getUserDefaults(uid, userData = {}) {
  const fields = normalizeUserFields(userData, CURRENT_USER);

  return {
    profile: {
      ...CURRENT_USER,
      id: uid,
      username: fields.username,
      name: fields.name,
      email: fields.email,
    },
    myCafe: clone(INITIAL_MY_CAFE),
    likedPostIds: [],
    savedRecipeIds: [],
    recipeSubstitutions: {},
    createdPostIds: [],
    createdReviewIds: [],
  };
}

export function normalizeUserState(uid, data = {}, userData = {}) {
  const defaults = getUserDefaults(uid, userData);
  const fields = normalizeUserFields(userData, defaults.profile);
  const profileData = isObject(data.profile) ? data.profile : {};

  return {
    profile: {
      ...defaults.profile,
      ...profileData,
      id: uid,
      username: profileData.username || fields.username || defaults.profile.username,
      name: profileData.name || fields.name || defaults.profile.name,
      email: fields.email || profileData.email || defaults.profile.email || null,
    },
    myCafe: normalizeMyCafe(data.myCafe || defaults.myCafe),
    likedPostIds: isStringArray(data.likedPostIds) ? uniqueStrings(data.likedPostIds) : [],
    savedRecipeIds: isStringArray(data.savedRecipeIds) ? uniqueStrings(data.savedRecipeIds) : [],
    recipeSubstitutions: normalizeRecipeSubstitutions(data.recipeSubstitutions),
    createdPostIds: isStringArray(data.createdPostIds) ? uniqueStrings(data.createdPostIds) : [],
    createdReviewIds: isStringArray(data.createdReviewIds) ? uniqueStrings(data.createdReviewIds) : [],
  };
}

function authorSnapshot(profile) {
  return {
    uid: profile.id,
    username: profile.username,
    displayName: profile.name || profile.username,
    avatar: profile.avatar || null,
  };
}

function recipeDocToUi(docData) {
  const ratingSummary = isObject(docData.ratingSummary) ? docData.ratingSummary : {};
  const prepMinutes = Number(docData.prepMinutes);

  return {
    id: docData.id,
    title: normalizeText(docData.title),
    slug: normalizeText(docData.slug),
    difficulty: normalizeText(docData.difficulty) || 'Easy',
    time: normalizeText(docData.time) || (Number.isFinite(prepMinutes) ? `${prepMinutes} min` : '10 min'),
    prepMinutes: Number.isFinite(prepMinutes) ? prepMinutes : null,
    rating: Number(ratingSummary.average || docData.rating || 0) || 0,
    reviewCount: Number(ratingSummary.count || docData.reviewCount || 0) || 0,
    tags: uniqueStrings(docData.tags),
    image: imageUrl(docData.image, DEMO_GALLERY_IMAGES[0]),
    imageMeta: isObject(docData.image) ? docData.image : imageObject(docData.image, docData.title),
    description: normalizeText(docData.description),
    ingredients: asArray(docData.ingredients),
    equipment: uniqueStrings(docData.equipment),
    steps: asArray(docData.steps).map((step) => ({
      instruction: normalizeText(step?.instruction),
      ingredients: asArray(step?.ingredients),
      equipment: uniqueStrings(step?.equipment),
      tip: normalizeText(step?.tip),
    })),
    substitutions: isObject(docData.substitutions) ? docData.substitutions : {},
    missingItems: uniqueStrings(docData.missingItems),
    status: normalizeText(docData.status) || 'published',
    sortOrder: Number(docData.sortOrder || 0),
  };
}

function feedPostDocToUi(docData, comments, likedPostIds) {
  const author = isObject(docData.author) ? docData.author : {};

  return {
    id: docData.id,
    userId: normalizeText(author.uid || docData.userId),
    username: normalizeText(author.username || docData.username) || 'curate_user',
    author,
    image: imageUrl(docData.image, DEMO_GALLERY_IMAGES[0]),
    imageMeta: isObject(docData.image) ? docData.image : imageObject(docData.image, 'Feed post'),
    caption: normalizeText(docData.caption),
    likes: Math.max(0, Number(docData.likeCount ?? docData.likes ?? 0)),
    liked: likedPostIds.has(docData.id),
    recipeTag: normalizeText(docData.recipeTag) || null,
    recipeId: normalizeText(docData.recipeId) || null,
    time: normalizeText(docData.time) || formatRelativeTime(docData.createdAt),
    comments,
    commentCount: Math.max(comments.length, Number(docData.commentCount || 0)),
    createdAt: docData.createdAt,
    sortOrder: Number(docData.sortOrder || 0),
  };
}

function commentDocToUi(docData) {
  const author = isObject(docData.author) ? docData.author : {};
  return {
    id: docData.id,
    userId: normalizeText(author.uid || docData.userId),
    username: normalizeText(author.username || docData.username) || 'curate_user',
    author,
    text: normalizeText(docData.text),
    time: normalizeText(docData.time) || formatRelativeTime(docData.createdAt),
    createdAt: docData.createdAt,
  };
}

function reviewDocToUi(recipeId, docData) {
  const author = isObject(docData.author) ? docData.author : {};
  return {
    id: docData.id,
    recipeId,
    userId: normalizeText(author.uid || docData.userId),
    username: normalizeText(author.username || docData.username) || 'curate_user',
    author,
    rating: Number(docData.rating || 0),
    text: normalizeText(docData.text),
    time: normalizeText(docData.time) || formatRelativeTime(docData.createdAt),
    helpful: Math.max(0, Number(docData.helpfulCount ?? docData.helpful ?? 0)),
    createdAt: docData.createdAt,
  };
}

function applyRecipeSubstitutions(recipe, substitutionsByIngredient) {
  if (!isObject(substitutionsByIngredient) || Object.keys(substitutionsByIngredient).length === 0) {
    return recipe;
  }

  const substitutionLookup = new Map();
  Object.entries(substitutionsByIngredient).forEach(([from, to]) => {
    const key = normalizeComparableText(from);
    if (key && normalizeText(to)) substitutionLookup.set(key, normalizeText(to));
  });

  if (substitutionLookup.size === 0) return recipe;

  const nextIngredients = asArray(recipe.ingredients).map((ingredient) => {
    const replacement = substitutionLookup.get(normalizeComparableText(ingredient?.name));
    return replacement ? { ...ingredient, name: replacement } : ingredient;
  });

  const nextSteps = asArray(recipe.steps).map((step) => ({
    ...step,
    ingredients: asArray(step?.ingredients).map((ingredient) => {
      const replacement = substitutionLookup.get(normalizeComparableText(ingredient?.name));
      return replacement ? { ...ingredient, name: replacement } : ingredient;
    }),
  }));

  const nextMissingItems = asArray(recipe.missingItems).filter(
    (item) => !substitutionLookup.has(normalizeComparableText(item))
  );

  return {
    ...recipe,
    ingredients: nextIngredients,
    steps: nextSteps,
    missingItems: nextMissingItems,
  };
}

async function readCollection(collectionName) {
  const snapshot = await getDocs(collection(db, collectionName));
  return snapshot.docs.map((snapshotDoc) => ({
    id: snapshotDoc.id,
    ...snapshotDoc.data(),
  }));
}

async function readComments(postId) {
  const snapshot = await getDocs(collection(db, FEED_POSTS_COLLECTION, postId, COMMENTS_SUBCOLLECTION));
  return snapshot.docs
    .map((snapshotDoc) => commentDocToUi({ id: snapshotDoc.id, ...snapshotDoc.data() }))
    .sort((a, b) => toMillis(a.createdAt) - toMillis(b.createdAt));
}

async function readReviews(recipeId) {
  const snapshot = await getDocs(collection(db, RECIPES_COLLECTION, recipeId, REVIEWS_SUBCOLLECTION));
  return snapshot.docs
    .map((snapshotDoc) => reviewDocToUi(recipeId, { id: snapshotDoc.id, ...snapshotDoc.data() }))
    .sort(sortNewestFirst);
}

async function fetchSharedState() {
  const [recipeDocs, postDocs, storyDocs, ingredientDocs, equipmentDocs] = await Promise.all([
    readCollection(RECIPES_COLLECTION),
    readCollection(FEED_POSTS_COLLECTION),
    readCollection(STORY_USERS_COLLECTION),
    readCollection(INGREDIENTS_COLLECTION),
    readCollection(EQUIPMENT_COLLECTION),
  ]);

  const recipes = recipeDocs
    .filter((recipe) => (recipe.status || 'published') === 'published')
    .map(recipeDocToUi)
    .sort(sortBySortOrderThenNewest);

  const postBase = postDocs
    .filter((post) => (post.status || 'published') === 'published')
    .sort(sortBySortOrderThenNewest);

  const commentsByPostId = Object.fromEntries(
    await Promise.all(postBase.map(async (post) => [post.id, await readComments(post.id)]))
  );

  const reviews = Object.fromEntries(
    await Promise.all(recipes.map(async (recipe) => [recipe.id, await readReviews(recipe.id)]))
  );

  const storyUsers = (storyDocs.length > 0 ? storyDocs : clone(STORY_USERS))
    .map((storyUser) => ({
      id: storyUser.id,
      username: normalizeText(storyUser.username),
      displayName: normalizeText(storyUser.displayName || storyUser.name || storyUser.username),
      avatar: storyUser.avatar || null,
      sortOrder: Number(storyUser.sortOrder || 0),
    }))
    .sort(sortBySortOrderThenNewest);

  const ingredientCatalog = (ingredientDocs.length > 0 ? ingredientDocs : ALL_INGREDIENTS.map((name) => ({ id: name, name })))
    .map((entry) => ({
      id: entry.id,
      name: normalizeText(entry.name || entry.canonicalName || entry.id),
      aliases: uniqueStrings(entry.aliases),
      category: normalizeText(entry.category),
      icon: normalizeText(entry.icon),
      substitutes: asArray(entry.substitutes),
      sortOrder: Number(entry.sortOrder || 0),
    }))
    .filter((entry) => entry.name)
    .sort(sortBySortOrderThenNewest);

  const equipmentCatalog = (equipmentDocs.length > 0 ? equipmentDocs : ALL_EQUIPMENT.map((name) => ({ id: name, name })))
    .map((entry) => ({
      id: entry.id,
      name: normalizeText(entry.name || entry.canonicalName || entry.id),
      aliases: uniqueStrings(entry.aliases),
      category: normalizeText(entry.category),
      icon: normalizeText(entry.icon),
      sortOrder: Number(entry.sortOrder || 0),
    }))
    .filter((entry) => entry.name)
    .sort(sortBySortOrderThenNewest);

  const substitutes = ingredientCatalog.reduce((acc, ingredient) => {
    if (ingredient.substitutes.length > 0) {
      acc[ingredient.name] = ingredient.substitutes;
    }
    return acc;
  }, clone(SUBSTITUTES));

  return {
    recipes: recipes.length > 0 ? recipes : clone(INITIAL_RECIPES),
    feedBase: postBase,
    commentsByPostId,
    reviews: Object.keys(reviews).length > 0 ? reviews : clone(INITIAL_REVIEWS),
    storyUsers,
    substitutes,
    allIngredients: ingredientCatalog.map((entry) => entry.name),
    allEquipment: equipmentCatalog.map((entry) => entry.name),
    ingredientCatalog,
    equipmentCatalog,
    demoGalleryImages: clone(DEMO_GALLERY_IMAGES),
  };
}

function userDocRef(uid) {
  return doc(db, USERS_COLLECTION, uid);
}

function recipeDocRef(recipeId) {
  return doc(db, RECIPES_COLLECTION, recipeId);
}

function feedPostDocRef(postId) {
  return doc(db, FEED_POSTS_COLLECTION, postId);
}

function buildUserDataFromAuthUser(authUser, overrides = {}) {
  return normalizeUserFields(
    {
      username: overrides.username,
      name: overrides.name || authUser?.displayName || '',
      email: overrides.email || authUser?.email || '',
    },
    CURRENT_USER
  );
}

async function ensureUserDoc(uid, userData = {}) {
  await runTransaction(db, async (tx) => {
    const userRef = userDocRef(uid);
    const userSnapshot = await tx.get(userRef);
    const existingUserData = userSnapshot.exists() ? userSnapshot.data() : {};
    const nextUserState = normalizeUserState(uid, existingUserData, userData);

    tx.set(
      userRef,
      {
        ...nextUserState,
        createdAt: userSnapshot.exists() ? existingUserData.createdAt || serverTimestamp() : serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });
}

async function fetchMergedState(uid, userData = {}) {
  const [sharedState, userSnapshot] = await Promise.all([
    fetchSharedState(),
    getDoc(userDocRef(uid)),
  ]);

  const userState = normalizeUserState(uid, userSnapshot.exists() ? userSnapshot.data() : {}, userData);
  const likedPostIds = new Set(userState.likedPostIds);
  const savedRecipeIds = new Set(userState.savedRecipeIds);
  const recipeSubstitutions = normalizeRecipeSubstitutions(userState.recipeSubstitutions);

  const feed = sharedState.feedBase.map((post) =>
    feedPostDocToUi(post, sharedState.commentsByPostId[post.id] || [], likedPostIds)
  );

  const recipes = sharedState.recipes.map((recipe) => {
    const substituted = applyRecipeSubstitutions(recipe, recipeSubstitutions[recipe.id]);
    const isSaved = savedRecipeIds.has(recipe.id);

    return {
      ...substituted,
      saved: isSaved,
      savedDate: isSaved ? substituted.savedDate || 'Today' : null,
    };
  });

  const userPosts = feed.filter(
    (post) => post.userId === uid || userState.createdPostIds.includes(post.id)
  );

  const userReviews = Object.values(sharedState.reviews)
    .flat()
    .filter((review) => review.userId === uid || userState.createdReviewIds.includes(review.id))
    .sort(sortNewestFirst);

  return {
    uid,
    state: {
      user: userState.profile,
      recipes,
      feed,
      myCafe: userState.myCafe,
      reviews: sharedState.reviews,
      userPosts,
      userReviews,
      storyUsers: sharedState.storyUsers,
      substitutes: sharedState.substitutes,
      allIngredients: sharedState.allIngredients,
      allEquipment: sharedState.allEquipment,
      ingredientCatalog: sharedState.ingredientCatalog,
      equipmentCatalog: sharedState.equipmentCatalog,
      demoGalleryImages: sharedState.demoGalleryImages,
    },
  };
}

function resolveAuthUser() {
  if (!auth) return Promise.resolve(null);

  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        unsubscribe();
        resolve(user || null);
      },
      () => {
        unsubscribe();
        resolve(auth.currentUser || null);
      }
    );
  });
}

function createPostId() {
  return doc(collection(db, FEED_POSTS_COLLECTION)).id;
}

function createReviewId(uid) {
  return `${uid}_${Date.now().toString(36)}`;
}

function createCommentId() {
  return doc(collection(db, FEED_POSTS_COLLECTION, '_seed', COMMENTS_SUBCOLLECTION)).id;
}

function findRecipeIngredientKey(recipe, ingredientName) {
  const lookupTarget = normalizeComparableText(ingredientName);
  if (!lookupTarget) return null;

  const directIngredientMatch = asArray(recipe?.ingredients)
    .map((ingredient) => normalizeText(ingredient?.name))
    .find((name) => normalizeComparableText(name) === lookupTarget);

  if (directIngredientMatch) return directIngredientMatch;

  for (const step of asArray(recipe?.steps)) {
    const stepMatch = asArray(step?.ingredients)
      .map((ingredient) => normalizeText(ingredient?.name))
      .find((name) => normalizeComparableText(name) === lookupTarget);
    if (stepMatch) return stepMatch;
  }

  return null;
}

function findSubstitutionKey(substitutions, ingredientName) {
  const direct = normalizeText(ingredientName);
  if (Object.prototype.hasOwnProperty.call(substitutions, direct)) return direct;

  const lookupTarget = normalizeComparableText(ingredientName);
  if (!lookupTarget) return direct;

  return (
    Object.keys(substitutions).find((existing) => normalizeComparableText(existing) === lookupTarget) ||
    direct
  );
}

async function mutateUserState(userData, mutator) {
  const authUser = ensureSignedIn();
  const uid = authUser.uid;

  await runTransaction(db, async (tx) => {
    const userRef = userDocRef(uid);
    const userSnapshot = await tx.get(userRef);
    const userState = normalizeUserState(uid, userSnapshot.exists() ? userSnapshot.data() : {}, userData);
    const nextUserState = mutator(userState, tx, uid);

    tx.set(
      userRef,
      {
        ...nextUserState,
        createdAt: userSnapshot.exists() ? userSnapshot.data()?.createdAt || serverTimestamp() : serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });

  return fetchMergedState(uid, userData);
}

export async function bootstrapFromFirebase(userData = {}) {
  ensureFirebaseConfigured();
  const authUser = ensureSignedIn();
  const resolvedUserData = buildUserDataFromAuthUser(authUser, userData);
  await ensureUserDoc(authUser.uid, resolvedUserData);
  return fetchMergedState(authUser.uid, resolvedUserData);
}

export async function signupWithEmailInFirebase({ email, password, name } = {}) {
  ensureFirebaseConfigured();

  const normalizedEmail = normalizeEmail(email);
  const normalizedPassword = String(password || '');
  const displayName = normalizeText(name);

  if (!normalizedEmail || !normalizedPassword) {
    throw new Error('Email and password are required.');
  }

  const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, normalizedPassword);
  if (displayName) {
    await updateProfile(credential.user, { displayName });
  }

  const userData = buildUserDataFromAuthUser(credential.user, { email: normalizedEmail, name: displayName });
  await ensureUserDoc(credential.user.uid, userData);
  return fetchMergedState(credential.user.uid, userData);
}

export async function loginWithEmailInFirebase({ email, password } = {}) {
  ensureFirebaseConfigured();

  const normalizedEmail = normalizeEmail(email);
  const normalizedPassword = String(password || '');

  if (!normalizedEmail || !normalizedPassword) {
    throw new Error('Email and password are required.');
  }

  const credential = await signInWithEmailAndPassword(auth, normalizedEmail, normalizedPassword);
  const userData = buildUserDataFromAuthUser(credential.user, { email: normalizedEmail });

  await ensureUserDoc(credential.user.uid, userData);
  return fetchMergedState(credential.user.uid, userData);
}

export async function restoreSessionFromFirebase() {
  ensureFirebaseConfigured();

  const authUser = await resolveAuthUser();
  if (!authUser || authUser.isAnonymous) return null;

  const userData = buildUserDataFromAuthUser(authUser);
  await ensureUserDoc(authUser.uid, userData);
  return fetchMergedState(authUser.uid, userData);
}

export async function logoutFromFirebase() {
  if (!auth) return;
  await signOut(auth);
}

export async function updateUserProfileInFirebase(profileData = {}, userData = {}) {
  const authUser = ensureSignedIn();
  const uid = authUser.uid;
  const uploadedAvatar = await uploadProfileAvatarIfNeeded(
    uid,
    profileData,
    profileData.name || userData.name || userData.username || uid
  );
  let savedProfile = null;

  await runTransaction(db, async (tx) => {
    const userRef = userDocRef(uid);
    const userSnapshot = await tx.get(userRef);
    const userState = normalizeUserState(uid, userSnapshot.exists() ? userSnapshot.data() : {}, userData);
    const requestedAvatar = normalizeText(profileData.avatar);
    const nextAvatar = uploadedAvatar
      ?? (isBlobUrl(requestedAvatar) ? userState.profile.avatar || null : requestedAvatar || userState.profile.avatar || null);
    const nextProfile = buildProfileUpdate(userState.profile, {
      ...profileData,
      avatar: nextAvatar,
    });

    if (!nextProfile.name) {
      throw new Error('Name is required.');
    }
    if (!nextProfile.username) {
      throw new Error('Username is required.');
    }

    savedProfile = nextProfile;
    tx.set(
      userRef,
      {
        ...userState,
        profile: nextProfile,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });

  if (savedProfile && authUser) {
    await updateProfile(authUser, {
      displayName: savedProfile.name,
      photoURL: savedProfile.avatar || null,
    });
  }

  return fetchMergedState(uid, {
    ...userData,
    name: savedProfile?.name,
    username: savedProfile?.username,
    email: savedProfile?.email || userData.email,
  });
}

export async function toggleLikeInFirebase(postId, userData = {}) {
  const targetPostId = normalizeText(postId);
  if (!targetPostId) return null;

  const authUser = ensureSignedIn();
  const uid = authUser.uid;

  await runTransaction(db, async (tx) => {
    const userRef = userDocRef(uid);
    const postRef = feedPostDocRef(targetPostId);
    const [userSnapshot, postSnapshot] = await Promise.all([tx.get(userRef), tx.get(postRef)]);

    if (!postSnapshot.exists()) return;

    const userState = normalizeUserState(uid, userSnapshot.exists() ? userSnapshot.data() : {}, userData);
    const likedPostIds = uniqueStrings(userState.likedPostIds);
    const alreadyLiked = likedPostIds.includes(targetPostId);
    const nextLikedPostIds = alreadyLiked
      ? likedPostIds.filter((id) => id !== targetPostId)
      : [...likedPostIds, targetPostId];

    tx.set(
      userRef,
      {
        ...userState,
        likedPostIds: nextLikedPostIds,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });

  return fetchMergedState(uid, userData);
}

export async function addCommentInFirebase(postId, text, userData = {}) {
  const targetPostId = normalizeText(postId);
  const content = normalizeText(text);
  if (!targetPostId || !content) return null;

  const authUser = ensureSignedIn();
  const uid = authUser.uid;
  const commentId = createCommentId();

  await runTransaction(db, async (tx) => {
    const userRef = userDocRef(uid);
    const postRef = feedPostDocRef(targetPostId);
    const commentRef = doc(db, FEED_POSTS_COLLECTION, targetPostId, COMMENTS_SUBCOLLECTION, commentId);
    const [userSnapshot, postSnapshot] = await Promise.all([tx.get(userRef), tx.get(postRef)]);

    if (!postSnapshot.exists()) return;

    const userState = normalizeUserState(uid, userSnapshot.exists() ? userSnapshot.data() : {}, userData);
    const author = authorSnapshot(userState.profile);

    tx.set(commentRef, {
      id: commentId,
      author,
      text: content,
      createdAt: serverTimestamp(),
    });
    tx.set(userRef, { ...userState, updatedAt: serverTimestamp() }, { merge: true });
  });

  return fetchMergedState(uid, userData);
}

export async function addPostInFirebase(postData, userData = {}) {
  const image = normalizeText(postData?.image);
  if (!image) return null;

  const authUser = ensureSignedIn();
  const uid = authUser.uid;
  const postId = createPostId();
  const caption = normalizeText(postData?.caption);
  const imageMeta = await uploadPostImageIfNeeded(uid, postId, postData, caption || `Post by ${userData.username || uid}`);

  await runTransaction(db, async (tx) => {
    const userRef = userDocRef(uid);
    const postRef = feedPostDocRef(postId);
    const userSnapshot = await tx.get(userRef);
    const userState = normalizeUserState(uid, userSnapshot.exists() ? userSnapshot.data() : {}, userData);
    const author = authorSnapshot(userState.profile);
    const recipeId = normalizeText(postData?.recipeId);

    tx.set(postRef, {
      id: postId,
      author,
      image: {
        ...imageMeta,
        alt: imageMeta.alt || caption || `Post by ${author.username}`,
      },
      caption,
      recipeTag: normalizeText(postData?.recipeTag) || null,
      recipeId: recipeId || null,
      likeCount: 0,
      commentCount: 0,
      status: 'published',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    tx.set(
      userRef,
      {
        ...userState,
        profile: {
          ...userState.profile,
          postsCount: Number(userState.profile.postsCount || 0) + 1,
        },
        createdPostIds: uniqueStrings([...(userState.createdPostIds || []), postId]),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });

  return fetchMergedState(uid, userData);
}

export async function toggleSaveRecipeInFirebase(recipeId, userData = {}) {
  const targetRecipeId = normalizeText(recipeId);
  if (!targetRecipeId) return null;

  const authUser = ensureSignedIn();
  const uid = authUser.uid;

  await runTransaction(db, async (tx) => {
    const userRef = userDocRef(uid);
    const recipeRef = recipeDocRef(targetRecipeId);
    const [userSnapshot, recipeSnapshot] = await Promise.all([tx.get(userRef), tx.get(recipeRef)]);

    if (!recipeSnapshot.exists()) return;

    const userState = normalizeUserState(uid, userSnapshot.exists() ? userSnapshot.data() : {}, userData);
    const currentSavedIds = uniqueStrings(userState.savedRecipeIds);
    const nextSavedRecipeIds = currentSavedIds.includes(targetRecipeId)
      ? currentSavedIds.filter((id) => id !== targetRecipeId)
      : [...currentSavedIds, targetRecipeId];

    tx.set(
      userRef,
      {
        ...userState,
        savedRecipeIds: nextSavedRecipeIds,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });

  return fetchMergedState(uid, userData);
}

export async function substituteIngredientInFirebase(recipeId, oldName, newName, userData = {}) {
  const targetRecipeId = normalizeText(recipeId);
  const from = normalizeText(oldName);
  const to = normalizeText(newName);

  if (!targetRecipeId || !from || !to) return null;
  if (normalizeComparableText(from) === normalizeComparableText(to)) return null;

  const authUser = ensureSignedIn();
  const uid = authUser.uid;

  await runTransaction(db, async (tx) => {
    const userRef = userDocRef(uid);
    const recipeRef = recipeDocRef(targetRecipeId);
    const [userSnapshot, recipeSnapshot] = await Promise.all([tx.get(userRef), tx.get(recipeRef)]);

    if (!recipeSnapshot.exists()) return;

    const recipe = recipeDocToUi({ id: recipeSnapshot.id, ...recipeSnapshot.data() });
    const recipeIngredientKey = findRecipeIngredientKey(recipe, from);
    if (!recipeIngredientKey) return;

    const userState = normalizeUserState(uid, userSnapshot.exists() ? userSnapshot.data() : {}, userData);
    const currentSubstitutions = normalizeRecipeSubstitutions(userState.recipeSubstitutions);
    const recipeSubstitutions = isObject(currentSubstitutions[targetRecipeId])
      ? currentSubstitutions[targetRecipeId]
      : {};
    const substitutionKey = findSubstitutionKey(recipeSubstitutions, recipeIngredientKey);

    tx.set(
      userRef,
      {
        ...userState,
        recipeSubstitutions: {
          ...currentSubstitutions,
          [targetRecipeId]: {
            ...recipeSubstitutions,
            [substitutionKey]: to,
          },
        },
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });

  return fetchMergedState(uid, userData);
}

export async function addCafeItemInFirebase(section, item, userData = {}) {
  const name = normalizeText(item);
  if (!name) return null;
  if (section !== 'ingredients' && section !== 'equipment') return null;

  return mutateUserState(userData, (userState) => {
    const currentItems = uniqueStrings(userState.myCafe?.[section]);
    return {
      ...userState,
      myCafe: {
        ...userState.myCafe,
        [section]: currentItems.includes(name) ? currentItems : [...currentItems, name],
      },
    };
  });
}

export async function removeCafeItemInFirebase(section, item, userData = {}) {
  const name = normalizeText(item);
  if (!name) return null;
  if (section !== 'ingredients' && section !== 'equipment') return null;

  return mutateUserState(userData, (userState) => {
    const target = normalizeComparableText(name);
    const currentItems = uniqueStrings(userState.myCafe?.[section]);
    return {
      ...userState,
      myCafe: {
        ...userState.myCafe,
        [section]: currentItems.filter((entry) => normalizeComparableText(entry) !== target),
      },
    };
  });
}

export async function addReviewInFirebase(recipeId, ratingValue, text, userData = {}) {
  const targetRecipeId = normalizeText(recipeId);
  const rating = Number(ratingValue);
  if (!targetRecipeId || !Number.isFinite(rating) || rating < 1 || rating > 5) return null;

  const authUser = ensureSignedIn();
  const uid = authUser.uid;
  const reviewId = createReviewId(uid);

  await runTransaction(db, async (tx) => {
    const userRef = userDocRef(uid);
    const recipeRef = recipeDocRef(targetRecipeId);
    const reviewRef = doc(db, RECIPES_COLLECTION, targetRecipeId, REVIEWS_SUBCOLLECTION, reviewId);
    const [userSnapshot, recipeSnapshot] = await Promise.all([tx.get(userRef), tx.get(recipeRef)]);

    if (!recipeSnapshot.exists()) return;

    const userState = normalizeUserState(uid, userSnapshot.exists() ? userSnapshot.data() : {}, userData);
    const author = authorSnapshot(userState.profile);
    const reviewText = normalizeText(text) || `Great recipe! ${rating}/5`;

    tx.set(reviewRef, {
      id: reviewId,
      recipeId: targetRecipeId,
      author,
      rating,
      text: reviewText,
      helpfulCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    tx.set(
      userRef,
      {
        ...userState,
        createdReviewIds: uniqueStrings([...(userState.createdReviewIds || []), reviewId]),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });

  return fetchMergedState(uid, userData);
}
