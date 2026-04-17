import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import {
  ALL_EQUIPMENT,
  ALL_INGREDIENTS,
  CURRENT_USER,
  DEMO_GALLERY_IMAGES,
  INITIAL_FEED,
  INITIAL_MY_CAFE,
  INITIAL_RECIPES,
  INITIAL_REVIEWS,
  STORY_USERS,
  SUBSTITUTES,
} from '../data/demoData';
import { auth, db, hasFirebaseConfig } from '../lib/firebase';

const APP_COLLECTION = 'appState';
const APP_DOC_ID = 'main';
const USERS_COLLECTION = 'users';
const GUEST_UID_STORAGE_KEY = 'curate_guest_uid';
const GUEST_UID_SUFFIX_LENGTH = 16;
const DEFAULT_LIKED_POST_IDS = INITIAL_FEED.filter((post) => post.liked).map((post) => post.id);
const DEFAULT_SAVED_RECIPE_IDS = INITIAL_RECIPES.filter((recipe) => recipe.saved).map((recipe) => recipe.id);

export const isFirebaseEnabled = Boolean(db && auth && hasFirebaseConfig);

function ensureFirebaseConfigured() {
  if (!isFirebaseEnabled) {
    throw new Error(
      'Firebase is not configured. Add REACT_APP_FIREBASE_* values to .env.local before logging in.'
    );
  }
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

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isStringArray(value) {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeComparableText(value) {
  return normalizeText(value).toLowerCase();
}

function normalizeRecipeSubstitutions(value) {
  if (!isObject(value)) return {};

  const normalized = {};
  Object.entries(value).forEach(([recipeId, mapping]) => {
    if (!isObject(mapping)) return;

    const nextMapping = {};
    Object.entries(mapping).forEach(([oldName, newName]) => {
      if (typeof oldName !== 'string' || typeof newName !== 'string') return;
      const from = normalizeText(oldName);
      const to = normalizeText(newName);
      if (!from || !to) return;
      nextMapping[from] = to;
    });

    if (Object.keys(nextMapping).length > 0) {
      normalized[recipeId] = nextMapping;
    }
  });

  return normalized;
}

function sanitizeUsername(value) {
  const normalized = normalizeText(value).toLowerCase().replace(/\s+/g, '_');
  return normalized.replace(/[^a-z0-9_]/g, '') || null;
}

function normalizeUserFields(userData = {}, fallback = {}) {
  const email = normalizeText(userData.email || fallback.email || '').toLowerCase() || null;
  const baseUsername =
    sanitizeUsername(userData.username) ||
    (email ? sanitizeUsername(email.split('@')[0]) : null) ||
    sanitizeUsername(fallback.username) ||
    'alex_brews';

  return {
    username: baseUsername,
    name: normalizeText(userData.name || fallback.name) || baseUsername,
    email,
  };
}

function getAppDefaults() {
  return {
    recipes: clone(INITIAL_RECIPES),
    feed: clone(INITIAL_FEED),
    reviews: clone(INITIAL_REVIEWS),
    storyUsers: clone(STORY_USERS),
    substitutes: clone(SUBSTITUTES),
    allIngredients: clone(ALL_INGREDIENTS),
    allEquipment: clone(ALL_EQUIPMENT),
    demoGalleryImages: clone(DEMO_GALLERY_IMAGES),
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
      postsCount: fields.username === CURRENT_USER.username ? CURRENT_USER.postsCount : 0,
      followers: fields.username === CURRENT_USER.username ? CURRENT_USER.followers : 0,
      following: fields.username === CURRENT_USER.username ? CURRENT_USER.following : 0,
    },
    myCafe: clone(INITIAL_MY_CAFE),
    likedPostIds: clone(DEFAULT_LIKED_POST_IDS),
    savedRecipeIds: clone(DEFAULT_SAVED_RECIPE_IDS),
    recipeSubstitutions: {},
    userPosts: [],
    userReviews: [],
  };
}

function normalizeAppState(data = {}) {
  const defaults = getAppDefaults();

  return {
    recipes: Array.isArray(data.recipes) ? data.recipes : defaults.recipes,
    feed: Array.isArray(data.feed) ? data.feed : defaults.feed,
    reviews:
      data.reviews && typeof data.reviews === 'object' && !Array.isArray(data.reviews)
        ? data.reviews
        : defaults.reviews,
    storyUsers: Array.isArray(data.storyUsers) ? data.storyUsers : defaults.storyUsers,
    substitutes:
      data.substitutes && typeof data.substitutes === 'object' && !Array.isArray(data.substitutes)
        ? data.substitutes
        : defaults.substitutes,
    allIngredients: Array.isArray(data.allIngredients) ? data.allIngredients : defaults.allIngredients,
    allEquipment: Array.isArray(data.allEquipment) ? data.allEquipment : defaults.allEquipment,
    demoGalleryImages:
      Array.isArray(data.demoGalleryImages) ? data.demoGalleryImages : defaults.demoGalleryImages,
  };
}

function normalizeUserState(uid, data = {}, userData = {}) {
  const defaults = getUserDefaults(uid, userData);
  const fields = normalizeUserFields(userData, defaults.profile);
  const profileData = data.profile && typeof data.profile === 'object' ? data.profile : {};
  const hasUserOverrides = Boolean(userData.username || userData.name || userData.email);

  return {
    profile: {
      ...defaults.profile,
      ...profileData,
      id: uid,
      username: hasUserOverrides
        ? fields.username || profileData.username || defaults.profile.username
        : profileData.username || defaults.profile.username,
      name: hasUserOverrides
        ? fields.name || profileData.name || defaults.profile.name
        : profileData.name || defaults.profile.name,
      email: hasUserOverrides
        ? fields.email || profileData.email || defaults.profile.email || null
        : profileData.email || defaults.profile.email || null,
    },
    myCafe:
      data.myCafe && typeof data.myCafe === 'object'
        ? {
            ingredients: Array.isArray(data.myCafe.ingredients)
              ? data.myCafe.ingredients
              : defaults.myCafe.ingredients,
            equipment: Array.isArray(data.myCafe.equipment)
              ? data.myCafe.equipment
              : defaults.myCafe.equipment,
          }
        : defaults.myCafe,
    likedPostIds: isStringArray(data.likedPostIds)
      ? Array.from(new Set(data.likedPostIds))
      : clone(defaults.likedPostIds),
    savedRecipeIds: isStringArray(data.savedRecipeIds)
      ? Array.from(new Set(data.savedRecipeIds))
      : clone(defaults.savedRecipeIds),
    recipeSubstitutions: normalizeRecipeSubstitutions(data.recipeSubstitutions),
    userPosts: Array.isArray(data.userPosts) ? data.userPosts : defaults.userPosts,
    userReviews: Array.isArray(data.userReviews) ? data.userReviews : defaults.userReviews,
  };
}

function applyRecipeSubstitutions(recipe, substitutionsByIngredient) {
  if (!isObject(substitutionsByIngredient) || Object.keys(substitutionsByIngredient).length === 0) {
    return recipe;
  }

  const ingredientSubstitutions = normalizeRecipeSubstitutions({ recipe: substitutionsByIngredient }).recipe || {};
  const substitutionEntries = Object.entries(ingredientSubstitutions);

  if (substitutionEntries.length === 0) {
    return recipe;
  }

  const substitutionLookup = new Map();
  substitutionEntries.forEach(([from, to]) => {
    const key = normalizeComparableText(from);
    if (key) substitutionLookup.set(key, to);
  });

  if (substitutionLookup.size === 0) {
    return recipe;
  }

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

function combineState(appState, userState) {
  const likedPostIds = new Set(userState.likedPostIds || []);
  const savedRecipeIds = new Set(userState.savedRecipeIds || []);
  const recipeSubstitutions = normalizeRecipeSubstitutions(userState.recipeSubstitutions);

  const feed = (appState.feed || []).map((post) => ({
    ...post,
    likes: Math.max(0, Number(post.likes || 0)),
    liked: likedPostIds.has(post.id),
  }));

  const recipes = (appState.recipes || []).map((recipe) => {
    const substituted = applyRecipeSubstitutions(recipe, recipeSubstitutions[recipe.id]);
    const isSaved = savedRecipeIds.has(recipe.id);

    return {
      ...substituted,
      saved: isSaved,
      savedDate: isSaved ? substituted.savedDate || 'Today' : null,
    };
  });

  return {
    user: userState.profile,
    recipes,
    feed,
    myCafe: {
      ingredients: asArray(userState.myCafe?.ingredients),
      equipment: asArray(userState.myCafe?.equipment),
    },
    reviews: appState.reviews,
    userPosts: asArray(userState.userPosts).map((post) => ({
      ...post,
      likes: Math.max(0, Number(post?.likes || 0)),
      liked: likedPostIds.has(post?.id),
      comments: asArray(post?.comments),
    })),
    userReviews: asArray(userState.userReviews),
    storyUsers: appState.storyUsers,
    substitutes: appState.substitutes,
    allIngredients: appState.allIngredients,
    allEquipment: appState.allEquipment,
    demoGalleryImages: appState.demoGalleryImages,
  };
}

function appDocRef() {
  return doc(db, APP_COLLECTION, APP_DOC_ID);
}

function userDocRef(uid) {
  return doc(db, USERS_COLLECTION, uid);
}

function randomBase36(length) {
  let output = '';
  while (output.length < length) {
    output += Math.random().toString(36).slice(2);
  }
  return output.slice(0, length);
}

function createPostId() {
  return `fp_${Date.now().toString(36)}${randomBase36(6)}`;
}

function syncUserPostsWithFeedUpdate(userPosts, nextFeed, postId) {
  const posts = asArray(userPosts);
  if (posts.length === 0) return posts;

  const updatedPost = nextFeed.find((post) => post.id === postId);
  if (!updatedPost) return posts;

  return posts.map((post) => (post.id === postId ? { ...post, ...updatedPost } : post));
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

  const matched = Object.keys(substitutions).find(
    (existing) => normalizeComparableText(existing) === lookupTarget
  );

  return matched || direct;
}

function isValidGuestUid(value) {
  return /^guest_[a-z0-9]{16}$/.test(String(value || ''));
}

function getOrCreateGuestUid() {
  const fallback = `guest_${randomBase36(GUEST_UID_SUFFIX_LENGTH)}`;

  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }

  try {
    const existing = window.localStorage.getItem(GUEST_UID_STORAGE_KEY);
    if (isValidGuestUid(existing)) return existing;

    window.localStorage.setItem(GUEST_UID_STORAGE_KEY, fallback);
    return fallback;
  } catch {
    return fallback;
  }
}

async function ensureUid() {
  ensureFirebaseConfigured();

  if (auth.currentUser) {
    return auth.currentUser.uid;
  }

  try {
    const credential = await signInAnonymously(auth);
    return credential.user.uid;
  } catch {
    return getOrCreateGuestUid();
  }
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

async function fetchMergedState(uid, userData = {}) {
  const [appSnapshot, userSnapshot] = await Promise.all([
    getDoc(appDocRef()),
    getDoc(userDocRef(uid)),
  ]);

  const appState = normalizeAppState(appSnapshot.exists() ? appSnapshot.data() : {});
  const userState = normalizeUserState(uid, userSnapshot.exists() ? userSnapshot.data() : {}, userData);

  return {
    uid,
    state: combineState(appState, userState),
  };
}

async function ensureDocs(uid, userData = {}) {
  await runTransaction(db, async (tx) => {
    const appRef = appDocRef();
    const userRef = userDocRef(uid);

    const [appSnapshot, userSnapshot] = await Promise.all([tx.get(appRef), tx.get(userRef)]);

    if (!appSnapshot.exists()) {
      tx.set(appRef, {
        ...getAppDefaults(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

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

async function mutateState(userData, mutator) {
  const uid = await ensureUid();

  await runTransaction(db, async (tx) => {
    const appRef = appDocRef();
    const userRef = userDocRef(uid);

    const [appSnapshot, userSnapshot] = await Promise.all([tx.get(appRef), tx.get(userRef)]);

    const appState = normalizeAppState(appSnapshot.exists() ? appSnapshot.data() : {});
    const userState = normalizeUserState(uid, userSnapshot.exists() ? userSnapshot.data() : {}, userData);

    const next = mutator({ appState, userState, uid });
    const nextAppState = next?.appState || appState;
    const nextUserState = next?.userState || userState;

    tx.set(
      appRef,
      {
        ...nextAppState,
        createdAt: appSnapshot.exists() ? appSnapshot.data()?.createdAt ?? serverTimestamp() : serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    tx.set(
      userRef,
      {
        ...nextUserState,
        createdAt: userSnapshot.exists() ? userSnapshot.data()?.createdAt ?? serverTimestamp() : serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });

  return fetchMergedState(uid, userData);
}

export async function bootstrapFromFirebase(userData = {}) {
  ensureFirebaseConfigured();

  const uid = await ensureUid();
  await ensureDocs(uid, userData);
  return fetchMergedState(uid, userData);
}

export async function signupWithEmailInFirebase({ email, password, name } = {}) {
  ensureFirebaseConfigured();

  const normalizedEmail = normalizeEmail(email);
  const normalizedPassword = String(password || '');

  if (!normalizedEmail || !normalizedPassword) {
    throw new Error('Email and password are required.');
  }

  const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, normalizedPassword);
  const userData = buildUserDataFromAuthUser(credential.user, { email: normalizedEmail, name });

  await ensureDocs(credential.user.uid, userData);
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

  await ensureDocs(credential.user.uid, userData);
  return fetchMergedState(credential.user.uid, userData);
}

export async function restoreSessionFromFirebase() {
  ensureFirebaseConfigured();

  const authUser = await resolveAuthUser();
  if (!authUser || authUser.isAnonymous) {
    return null;
  }

  const userData = buildUserDataFromAuthUser(authUser);
  await ensureDocs(authUser.uid, userData);
  return fetchMergedState(authUser.uid, userData);
}

export async function logoutFromFirebase() {
  if (!auth) return;
  await signOut(auth);

  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(GUEST_UID_STORAGE_KEY);
  } catch {
    // no-op
  }
}

export async function toggleLikeInFirebase(postId, userData = {}) {
  const targetPostId = normalizeText(postId);
  if (!targetPostId) return null;

  return mutateState(userData, ({ appState, userState }) => {
    const exists = appState.feed.some((post) => post.id === targetPostId);
    if (!exists) return { appState, userState };

    const likedPostIds = Array.from(new Set(Array.isArray(userState.likedPostIds) ? userState.likedPostIds : []));
    const alreadyLiked = likedPostIds.includes(targetPostId);
    const nextLikedPostIds = alreadyLiked
      ? likedPostIds.filter((id) => id !== targetPostId)
      : [...likedPostIds, targetPostId];

    const nextFeed = appState.feed.map((post) => {
      if (post.id !== targetPostId) return post;
      const likes = Math.max(0, Number(post.likes || 0) + (alreadyLiked ? -1 : 1));
      return {
        ...post,
        likes,
      };
    });

    return {
      appState: {
        ...appState,
        feed: nextFeed,
      },
      userState: {
        ...userState,
        likedPostIds: nextLikedPostIds,
        userPosts: syncUserPostsWithFeedUpdate(userState.userPosts, nextFeed, targetPostId),
      },
    };
  });
}

export async function addCommentInFirebase(postId, text, userData = {}) {
  const targetPostId = normalizeText(postId);
  const content = normalizeText(text);
  if (!targetPostId || !content) return null;

  return mutateState(userData, ({ appState, userState }) => {
    const exists = appState.feed.some((post) => post.id === targetPostId);
    if (!exists) return { appState, userState };

    const comment = {
      userId: userState.profile.id,
      username: userState.profile.username,
      text: content,
      time: 'Just now',
    };

    const nextFeed = appState.feed.map((post) =>
      post.id === targetPostId
        ? {
            ...post,
            comments: [...asArray(post.comments), comment],
          }
        : post
    );

    return {
      appState: {
        ...appState,
        feed: nextFeed,
      },
      userState: {
        ...userState,
        userPosts: syncUserPostsWithFeedUpdate(userState.userPosts, nextFeed, targetPostId),
      },
    };
  });
}

export async function addPostInFirebase(postData, userData = {}) {
  const image = normalizeText(postData?.image);
  if (!image) return null;

  return mutateState(userData, ({ appState, userState, uid }) => {
    const post = {
      id: createPostId(),
      userId: uid,
      username: userState.profile.username,
      likes: 0,
      liked: false,
      time: 'Just now',
      comments: [],
      image,
      caption: normalizeText(postData?.caption),
      recipeTag: normalizeText(postData?.recipeTag) || null,
      recipeId: normalizeText(postData?.recipeId) || null,
    };

    return {
      appState: {
        ...appState,
        feed: [post, ...appState.feed],
      },
      userState: {
        ...userState,
        profile: {
          ...userState.profile,
          postsCount: Number(userState.profile.postsCount || 0) + 1,
        },
        userPosts: [post, ...asArray(userState.userPosts)],
      },
    };
  });
}

export async function toggleSaveRecipeInFirebase(recipeId, userData = {}) {
  const targetRecipeId = normalizeText(recipeId);
  if (!targetRecipeId) return null;

  const normalizeSavedIds = (list) => Array.from(new Set(Array.isArray(list) ? list : []));

  return mutateState(userData, ({ appState, userState }) => {
    const exists = appState.recipes.some((recipe) => recipe.id === targetRecipeId);
    if (!exists) return { appState, userState };

    const currentSavedIds = normalizeSavedIds(userState.savedRecipeIds);

    return {
      appState,
      userState: {
        ...userState,
        savedRecipeIds: currentSavedIds.includes(targetRecipeId)
          ? currentSavedIds.filter((id) => id !== targetRecipeId)
          : [...currentSavedIds, targetRecipeId],
      },
    };
  });
}

export async function substituteIngredientInFirebase(recipeId, oldName, newName, userData = {}) {
  const targetRecipeId = normalizeText(recipeId);
  const from = normalizeText(oldName);
  const to = normalizeText(newName);

  if (!targetRecipeId || !from || !to) return null;
  if (normalizeComparableText(from) === normalizeComparableText(to)) return null;

  return mutateState(userData, ({ appState, userState }) => {
    const recipe = appState.recipes.find((entry) => entry.id === targetRecipeId);
    if (!recipe) return { appState, userState };

    const recipeIngredientKey = findRecipeIngredientKey(recipe, from);
    if (!recipeIngredientKey) return { appState, userState };

    const currentSubstitutions = normalizeRecipeSubstitutions(userState.recipeSubstitutions);
    const recipeSubstitutions = isObject(currentSubstitutions[targetRecipeId])
      ? currentSubstitutions[targetRecipeId]
      : {};
    const substitutionKey = findSubstitutionKey(recipeSubstitutions, recipeIngredientKey);

    return {
      appState,
      userState: {
        ...userState,
        recipeSubstitutions: {
          ...currentSubstitutions,
          [targetRecipeId]: {
            ...recipeSubstitutions,
            [substitutionKey]: to,
          },
        },
      },
    };
  });
}

export async function addCafeItemInFirebase(section, item, userData = {}) {
  const name = normalizeText(item);
  if (!name) return null;

  if (section !== 'ingredients' && section !== 'equipment') return null;

  return mutateState(userData, ({ appState, userState }) => {
    const currentItems = asArray(userState.myCafe?.[section]);
    return {
      appState,
      userState: {
        ...userState,
        myCafe: {
          ...userState.myCafe,
          [section]: currentItems.includes(name) ? currentItems : [...currentItems, name],
        },
      },
    };
  });
}

export async function removeCafeItemInFirebase(section, item, userData = {}) {
  const name = normalizeText(item);
  if (section !== 'ingredients' && section !== 'equipment') return null;
  if (!name) return null;

  return mutateState(userData, ({ appState, userState }) => {
    const target = normalizeComparableText(name);
    const currentItems = asArray(userState.myCafe?.[section]);

    return {
      appState,
      userState: {
        ...userState,
        myCafe: {
          ...userState.myCafe,
          [section]: currentItems.filter((entry) => normalizeComparableText(entry) !== target),
        },
      },
    };
  });
}

export async function addReviewInFirebase(recipeId, ratingValue, text, userData = {}) {
  const targetRecipeId = normalizeText(recipeId);
  const rating = Number(ratingValue);
  if (!targetRecipeId || !Number.isFinite(rating) || rating < 1 || rating > 5) return null;

  return mutateState(userData, ({ appState, userState }) => {
    const recipeExists = appState.recipes.some((recipe) => recipe.id === targetRecipeId);
    if (!recipeExists) return { appState, userState };

    const review = {
      username: userState.profile.username,
      rating,
      text: normalizeText(text) || `Great recipe! ${rating}/5`,
      time: 'Just now',
      helpful: 0,
    };

    const currentReviews = Array.isArray(appState.reviews[targetRecipeId]) ? appState.reviews[targetRecipeId] : [];
    const nextReviews = [review, ...currentReviews];
    const average =
      nextReviews.reduce((sum, entry) => sum + (Number.isFinite(Number(entry.rating)) ? Number(entry.rating) : 0), 0) /
      nextReviews.length;

    return {
      appState: {
        ...appState,
        reviews: {
          ...appState.reviews,
          [targetRecipeId]: nextReviews,
        },
        recipes: appState.recipes.map((recipe) => {
          if (recipe.id !== targetRecipeId) return recipe;

          const existingReviewCount = Number(recipe.reviewCount);
          const baseCount = Number.isFinite(existingReviewCount)
            ? Math.max(existingReviewCount, currentReviews.length)
            : currentReviews.length;

          return {
            ...recipe,
            rating: Number(average.toFixed(1)),
            reviewCount: baseCount + 1,
          };
        }),
      },
      userState: {
        ...userState,
        userReviews: [{ recipeId: targetRecipeId, ...review }, ...asArray(userState.userReviews)],
      },
    };
  });
}
