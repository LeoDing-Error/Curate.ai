import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  INITIAL_FEED,
  INITIAL_MY_CAFE,
  INITIAL_RECIPES,
  INITIAL_REVIEWS,
  CURRENT_USER,
} from '../data/demoData';
import {
  addCafeItemInFirebase,
  addCommentInFirebase,
  addPostInFirebase,
  addReviewInFirebase,
  isFirebaseEnabled,
  loginWithEmailInFirebase,
  logoutFromFirebase,
  removeCafeItemInFirebase,
  restoreSessionFromFirebase,
  signupWithEmailInFirebase,
  substituteIngredientInFirebase,
  toggleLikeInFirebase,
  toggleSaveRecipeInFirebase,
} from '../services/firebaseBackend';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // ── Auth ──────────────────────────────────────────────────────────────
  const [authScreen, setAuthScreen] = useState('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAuthInitializing, setIsAuthInitializing] = useState(true);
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

  const runRemoteSync = useCallback(
    async (operation, warningLabel) => {
      try {
        const payload = await operation();
        if (payload?.state) {
          applySnapshot(payload.state);
        }
        return payload;
      } catch (error) {
        console.warn(`${warningLabel}:`, error.message);
        return null;
      }
    },
    [applySnapshot]
  );

  const currentUserPayload = useCallback(
    (override = {}) => ({
      username: override.username || user.username,
      name: override.name || user.name,
      email: override.email || user.email || null,
    }),
    [user.email, user.name, user.username]
  );

  // ── Auth ──────────────────────────────────────────────────────────────
  const login = useCallback(async ({ email, password } = {}) => {
    setAuthError('');
    try {
      const payload = await loginWithEmailInFirebase({ email, password });
      if (!payload?.state) {
        setAuthError('Failed to load your account.');
        setIsLoggedIn(false);
        return false;
      }

      applySnapshot(payload.state);
      setIsLoggedIn(true);
      setAuthScreen('login');
      setActiveTab('home');
      return true;
    } catch (error) {
      setAuthError(error.message || 'Unable to log in. Please check your credentials.');
      setIsLoggedIn(false);
      return false;
    }
  }, [applySnapshot]);

  const signup = useCallback(async ({ name, email, password } = {}) => {
    setAuthError('');
    try {
      const payload = await signupWithEmailInFirebase({ name, email, password });
      if (!payload?.state) {
        setAuthError('Failed to create your account.');
        setIsLoggedIn(false);
        return false;
      }

      try {
        await logoutFromFirebase();
      } catch (error) {
        console.warn('Failed to finalize signup logout:', error.message);
      }

      resetLocalState();
      setIsLoggedIn(false);
      setAuthScreen('login');
      setAuthError('Account created. Please log in.');
      return true;
    } catch (error) {
      setAuthError(error.message || 'Unable to create account.');
      setIsLoggedIn(false);
      return false;
    }
  }, [resetLocalState]);

  const logout = useCallback(async () => {
    setAuthError('');
    try {
      await logoutFromFirebase();
    } catch (error) {
      console.warn('Failed to logout from Firebase:', error.message);
    }

    resetLocalState();
    setIsLoggedIn(false);
    setAuthScreen('login');
  }, [resetLocalState]);

  useEffect(() => {
    let isActive = true;

    const restoreSession = async () => {
      setIsAuthInitializing(true);
      setAuthError('');

      try {
        const payload = await restoreSessionFromFirebase();
        if (!isActive) return;

        if (payload?.state) {
          applySnapshot(payload.state);
          setIsLoggedIn(true);
        } else {
          resetLocalState();
          setIsLoggedIn(false);
        }
      } catch (error) {
        if (!isActive) return;
        resetLocalState();
        setIsLoggedIn(false);
        if (isFirebaseEnabled) {
          setAuthError(error.message || 'Failed to restore your session.');
        }
      } finally {
        if (isActive) {
          setIsAuthInitializing(false);
        }
      }
    };

    void restoreSession();

    return () => {
      isActive = false;
    };
  }, [applySnapshot, resetLocalState]);

  // ── Feed actions ──────────────────────────────────────────────────────
  const toggleLike = useCallback(
    (postId) => {
      setFeed((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                liked: !post.liked,
                likes: post.liked ? post.likes - 1 : post.likes + 1,
              }
            : post
        )
      );

      void runRemoteSync(
        () => toggleLikeInFirebase(postId, currentUserPayload()),
        'Failed to sync like with Firebase'
      );
    },
    [currentUserPayload, runRemoteSync]
  );

  const addComment = useCallback(
    (postId, text) => {
      const content = (text || '').trim();
      if (!content) return;

      setFeed((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                comments: [
                  ...post.comments,
                  {
                    userId: user.id || 'user_local',
                    username: user.username,
                    text: content,
                    time: 'Just now',
                  },
                ],
              }
            : post
        )
      );

      void runRemoteSync(
        () => addCommentInFirebase(postId, content, currentUserPayload()),
        'Failed to sync comment with Firebase'
      );
    },
    [currentUserPayload, runRemoteSync, user.id, user.username]
  );

  const addPost = useCallback(
    (postData) => {
      const newPost = {
        id: `fp_${Date.now()}`,
        userId: user.id || 'user_local',
        username: user.username,
        likes: 0,
        liked: false,
        time: 'Just now',
        comments: [],
        ...postData,
      };

      setFeed((prev) => [newPost, ...prev]);
      setUserPosts((prev) => [newPost, ...prev]);

      void runRemoteSync(
        () => addPostInFirebase(postData, currentUserPayload()),
        'Failed to sync post with Firebase'
      );

      return newPost;
    },
    [currentUserPayload, runRemoteSync, user.id, user.username]
  );

  // ── Recipe actions ────────────────────────────────────────────────────
  const toggleSaveRecipe = useCallback(
    (recipeId) => {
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

      void runRemoteSync(
        () => toggleSaveRecipeInFirebase(recipeId, currentUserPayload()),
        'Failed to sync saved recipe with Firebase'
      );
    },
    [currentUserPayload, runRemoteSync]
  );

  const substituteIngredient = useCallback(
    (recipeId, oldName, newName) => {
      setRecipes((prev) =>
        prev.map((recipe) => {
          if (recipe.id !== recipeId) return recipe;
          return {
            ...recipe,
            ingredients: recipe.ingredients.map((ingredient) =>
              ingredient.name === oldName ? { ...ingredient, name: newName } : ingredient
            ),
            steps: recipe.steps.map((step) => ({
              ...step,
              ingredients: step.ingredients.map((ingredient) =>
                ingredient.name === oldName ? { ...ingredient, name: newName } : ingredient
              ),
            })),
            missingItems: (recipe.missingItems || []).filter((item) => item !== oldName),
          };
        })
      );

      void runRemoteSync(
        () => substituteIngredientInFirebase(recipeId, oldName, newName, currentUserPayload()),
        'Failed to sync substitution with Firebase'
      );
    },
    [currentUserPayload, runRemoteSync]
  );

  const getRecipeById = useCallback((id) => recipes.find((recipe) => recipe.id === id), [recipes]);

  // ── My Cafe actions ───────────────────────────────────────────────────
  const addCafeItem = useCallback(
    (section, item) => {
      setMyCafe((prev) => ({
        ...prev,
        [section]: prev[section].includes(item) ? prev[section] : [...prev[section], item],
      }));

      void runRemoteSync(
        () => addCafeItemInFirebase(section, item, currentUserPayload()),
        'Failed to sync My Cafe add with Firebase'
      );
    },
    [currentUserPayload, runRemoteSync]
  );

  const removeCafeItem = useCallback(
    (section, item) => {
      setMyCafe((prev) => ({
        ...prev,
        [section]: prev[section].filter((entry) => entry !== item),
      }));

      void runRemoteSync(
        () => removeCafeItemInFirebase(section, item, currentUserPayload()),
        'Failed to sync My Cafe remove with Firebase'
      );
    },
    [currentUserPayload, runRemoteSync]
  );

  // ── Review actions ────────────────────────────────────────────────────
  const addReview = useCallback(
    (recipeId, rating, text) => {
      const newReview = {
        username: user.username,
        rating,
        text: text || `Great recipe! ${rating}/5`,
        time: 'Just now',
        helpful: 0,
      };

      const allReviews = [newReview, ...(reviews[recipeId] || [])];
      const average = allReviews.reduce((sum, entry) => sum + entry.rating, 0) / allReviews.length;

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
            reviewCount: recipe.reviewCount + 1,
          };
        })
      );

      void runRemoteSync(
        () => addReviewInFirebase(recipeId, rating, text, currentUserPayload()),
        'Failed to sync review with Firebase'
      );
    },
    [currentUserPayload, reviews, runRemoteSync, user.username]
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
