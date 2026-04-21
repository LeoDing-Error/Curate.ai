import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  INITIAL_FEED,
  INITIAL_MY_CAFE,
  INITIAL_RECIPES,
  INITIAL_REVIEWS,
  CURRENT_USER,
} from '../data/demoData';
import { isFirebaseEnabled, substituteIngredientInFirebase } from '../services/firebaseBackend';

const AppContext = createContext(null);

function normalizeText(value) {
  return String(value || '').trim();
}

function normalizeComparableText(value) {
  return normalizeText(value).toLowerCase();
}

function findRecipeIngredientKey(recipe, ingredientName) {
  const lookupTarget = normalizeComparableText(ingredientName);
  if (!lookupTarget) return null;

  const directIngredientMatch = (recipe?.ingredients || [])
    .map((ingredient) => normalizeText(ingredient?.name))
    .find((name) => normalizeComparableText(name) === lookupTarget);

  if (directIngredientMatch) return directIngredientMatch;

  for (const step of recipe?.steps || []) {
    const stepMatch = (step?.ingredients || [])
      .map((ingredient) => normalizeText(ingredient?.name))
      .find((name) => normalizeComparableText(name) === lookupTarget);
    if (stepMatch) return stepMatch;
  }

  return null;
}

export function AppProvider({ children }) {
  // ── Auth ──────────────────────────────────────────────────────────────
  const [authScreen, setAuthScreen] = useState('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAuthInitializing] = useState(false);
  const [authError, setAuthError] = useState('');
  const [user, setUser] = useState(CURRENT_USER);

  // ── Navigation ────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('home');

  // ── Data ──────────────────────────────────────────────────────────────
  const [recipes, setRecipes] = useState(INITIAL_RECIPES);
  const [feed, setFeed] = useState(INITIAL_FEED);
  const [myCafe, setMyCafe] = useState(INITIAL_MY_CAFE);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [userPosts, setUserPosts] = useState([]);
  const [userReviews, setUserReviews] = useState([]);

  // ── Modal stack ───────────────────────────────────────────────────────
  const [modalStack, setModalStack] = useState([]);
  const currentModal = modalStack[modalStack.length - 1] || null;

  const pushModal = useCallback((modal) => setModalStack((prev) => [...prev, modal]), []);
  const popModal = useCallback(() => setModalStack((prev) => prev.slice(0, -1)), []);
  const replaceModal = useCallback(
    (modal) => setModalStack((prev) => [...prev.slice(0, -1), modal]),
    []
  );
  const clearModals = useCallback(() => setModalStack([]), []);

  // ── Profile tab ───────────────────────────────────────────────────────
  const [profileTab, setProfileTab] = useState('grid');

  const resetLocalState = useCallback(() => {
    setUser(CURRENT_USER);
    setRecipes(INITIAL_RECIPES);
    setFeed(INITIAL_FEED);
    setMyCafe(INITIAL_MY_CAFE);
    setReviews(INITIAL_REVIEWS);
    setUserPosts([]);
    setUserReviews([]);
    setActiveTab('home');
    setProfileTab('grid');
    setModalStack([]);
  }, []);

  const applySnapshot = useCallback((state) => {
    if (!state) return;

    if (state.user) setUser(state.user);
    if (state.recipes) setRecipes(state.recipes);
    if (state.feed) setFeed(state.feed);
    if (state.myCafe) setMyCafe(state.myCafe);
    if (state.reviews) setReviews(state.reviews);
    if (state.userPosts) setUserPosts(state.userPosts);
    if (state.userReviews) setUserReviews(state.userReviews);
  }, []);

  // ── Auth ──────────────────────────────────────────────────────────────
  const login = useCallback(
    async ({ name, email, username } = {}) => {
      const usernameFromEmail = String(email || '').includes('@') ? String(email).split('@')[0] : null;
      const fallbackUsername =
        (username || usernameFromEmail || user.username || 'alex_brews')
          .trim()
          .toLowerCase()
          .replace(/\s+/g, '_') || 'alex_brews';

      setAuthError('');
      setUser((prev) => ({
        ...prev,
        username: fallbackUsername,
        name: name || fallbackUsername,
        email: email || prev.email,
      }));
      setIsLoggedIn(true);
      setAuthScreen('login');
      setActiveTab('home');

      return true;
    },
    [user.username]
  );

  const signup = useCallback(async ({ name, email } = {}) => {
    const normalizedName = String(name || '').trim();
    const normalizedEmail = String(email || '').trim();

    setAuthError('');
    setUser((prev) => ({
      ...prev,
      name: normalizedName || prev.name,
      email: normalizedEmail || prev.email,
    }));
    setAuthScreen('login');
    setIsLoggedIn(false);
    setAuthError('Account created. Please log in.');
    return true;
  }, []);

  const logout = useCallback(async () => {
    setAuthError('');
    resetLocalState();
    setIsLoggedIn(false);
    setAuthScreen('login');
  }, [resetLocalState]);

  // ── Feed actions ──────────────────────────────────────────────────────
  const toggleLike = useCallback((postId) => {
    setFeed((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              liked: !post.liked,
              likes: post.liked ? Math.max(0, post.likes - 1) : post.likes + 1,
            }
          : post
      )
    );
  }, []);

  const addComment = useCallback(
    (postId, text) => {
      const content = String(text || '').trim();
      if (!content) return;

      setFeed((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                comments: [
                  ...(post.comments || []),
                  {
                    userId: 'user_alex',
                    username: user.username,
                    text: content,
                    time: 'Just now',
                  },
                ],
              }
            : post
        )
      );
    },
    [user.username]
  );

  const addPost = useCallback(
    (postData) => {
      const newPost = {
        id: `fp_${Date.now()}`,
        userId: 'user_alex',
        username: user.username,
        likes: 0,
        liked: false,
        time: 'Just now',
        comments: [],
        ...postData,
      };

      setFeed((prev) => [newPost, ...prev]);
      setUserPosts((prev) => [newPost, ...prev]);
      return newPost;
    },
    [user.username]
  );

  // ── Recipe actions ────────────────────────────────────────────────────
  const toggleSaveRecipe = useCallback((recipeId) => {
    setRecipes((prev) =>
      prev.map((recipe) =>
        recipe.id === recipeId
          ? {
              ...recipe,
              saved: !recipe.saved,
              savedDate: !recipe.saved ? 'Today' : null,
            }
          : recipe
      )
    );
  }, []);

  const substituteIngredient = useCallback((recipeId, oldName, newName) => {
    const targetRecipeId = normalizeText(recipeId);
    const to = normalizeText(newName);
    if (!targetRecipeId || !to) return;

    setRecipes((prev) =>
      prev.map((recipe) => {
        if (recipe.id !== targetRecipeId) return recipe;

        const ingredientKey = findRecipeIngredientKey(recipe, oldName);
        if (!ingredientKey) return recipe;
        const lookupTarget = normalizeComparableText(ingredientKey);

        return {
          ...recipe,
          ingredients: recipe.ingredients.map((ingredient) =>
            normalizeComparableText(ingredient?.name) === lookupTarget
              ? { ...ingredient, name: to }
              : ingredient
          ),
          steps: recipe.steps.map((step) => ({
            ...step,
            ingredients: step.ingredients.map((ingredient) =>
              normalizeComparableText(ingredient?.name) === lookupTarget
                ? { ...ingredient, name: to }
                : ingredient
            ),
          })),
          missingItems: (recipe.missingItems || []).filter(
            (item) => normalizeComparableText(item) !== lookupTarget
          ),
        };
      })
    );

    if (!isFirebaseEnabled) return;

    void substituteIngredientInFirebase(targetRecipeId, oldName, to, {
      username: user.username,
      name: user.name,
      email: user.email || null,
    })
      .then((payload) => {
        if (payload?.state) {
          applySnapshot(payload.state);
        }
      })
      .catch((error) => {
        console.warn('Failed to sync substitution with Firebase:', error.message);
      });
  }, [applySnapshot, user.email, user.name, user.username]);

  const getRecipeById = useCallback((id) => recipes.find((recipe) => recipe.id === id), [recipes]);

  // ── My Cafe actions ───────────────────────────────────────────────────
  const addCafeItem = useCallback((section, item) => {
    setMyCafe((prev) => ({
      ...prev,
      [section]: prev[section].includes(item) ? prev[section] : [...prev[section], item],
    }));
  }, []);

  const removeCafeItem = useCallback((section, item) => {
    setMyCafe((prev) => ({
      ...prev,
      [section]: prev[section].filter((entry) => entry !== item),
    }));
  }, []);

  // ── Review actions ────────────────────────────────────────────────────
  const addReview = useCallback(
    (recipeId, rating, text) => {
      const normalizedRating = Number(rating);
      if (!Number.isFinite(normalizedRating) || normalizedRating < 1 || normalizedRating > 5) return;

      const newReview = {
        username: user.username,
        rating: normalizedRating,
        text: text || `Great recipe! ${normalizedRating}/5`,
        time: 'Just now',
        helpful: 0,
      };

      const allReviews = [newReview, ...(reviews[recipeId] || [])];
      const average = allReviews.reduce((sum, entry) => sum + Number(entry.rating || 0), 0) / allReviews.length;

      setReviews((prev) => ({
        ...prev,
        [recipeId]: [newReview, ...(prev[recipeId] || [])],
      }));

      setUserReviews((prev) => [{ recipeId, ...newReview }, ...prev]);

      setRecipes((prev) =>
        prev.map((recipe) => {
          if (recipe.id !== recipeId) return recipe;
          return {
            ...recipe,
            rating: Number(average.toFixed(1)),
            reviewCount: Number(recipe.reviewCount || 0) + 1,
          };
        })
      );
    },
    [reviews, user.username]
  );

  return (
    <AppContext.Provider
      value={{
        // Auth
        authScreen,
        setAuthScreen,
        isLoggedIn,
        isAuthInitializing,
        authError,
        login,
        signup,
        logout,
        // Navigation
        activeTab,
        setActiveTab,
        // Modal
        currentModal,
        pushModal,
        popModal,
        replaceModal,
        clearModals,
        // Data
        user,
        recipes,
        feed,
        myCafe,
        reviews,
        userPosts,
        userReviews,
        // Profile
        profileTab,
        setProfileTab,
        // Actions
        toggleLike,
        addComment,
        addPost,
        toggleSaveRecipe,
        substituteIngredient,
        getRecipeById,
        addCafeItem,
        removeCafeItem,
        addReview,
        // Diagnostics
        isFirebaseEnabled,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
