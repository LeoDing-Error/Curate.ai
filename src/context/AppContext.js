import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  ALL_EQUIPMENT,
  ALL_INGREDIENTS,
  DEMO_GALLERY_IMAGES,
  INITIAL_FEED,
  INITIAL_MY_CAFE,
  INITIAL_RECIPES,
  INITIAL_REVIEWS,
  CURRENT_USER,
  STORY_USERS,
  SUBSTITUTES,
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
  updateUserProfileInFirebase,
} from '../services/firebaseBackend';
import { buildProfileUpdate } from '../utils/profile';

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
  const [isAuthInitializing, setIsAuthInitializing] = useState(isFirebaseEnabled);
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
  const [storyUsers, setStoryUsers] = useState(STORY_USERS);
  const [substitutes, setSubstitutes] = useState(SUBSTITUTES);
  const [allIngredients, setAllIngredients] = useState(ALL_INGREDIENTS);
  const [allEquipment, setAllEquipment] = useState(ALL_EQUIPMENT);
  const [demoGalleryImages, setDemoGalleryImages] = useState(DEMO_GALLERY_IMAGES);
  const [dataError, setDataError] = useState('');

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
    setStoryUsers(STORY_USERS);
    setSubstitutes(SUBSTITUTES);
    setAllIngredients(ALL_INGREDIENTS);
    setAllEquipment(ALL_EQUIPMENT);
    setDemoGalleryImages(DEMO_GALLERY_IMAGES);
    setDataError('');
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
    if (state.storyUsers) setStoryUsers(state.storyUsers);
    if (state.substitutes) setSubstitutes(state.substitutes);
    if (state.allIngredients) setAllIngredients(state.allIngredients);
    if (state.allEquipment) setAllEquipment(state.allEquipment);
    if (state.demoGalleryImages) setDemoGalleryImages(state.demoGalleryImages);
  }, []);

  const getUserDataForFirebase = useCallback(
    () => ({
      username: user.username,
      name: user.name,
      email: user.email || null,
      avatar: user.avatar || null,
      bio: user.bio || '',
      sharing: user.sharing,
    }),
    [user.avatar, user.bio, user.email, user.name, user.sharing, user.username]
  );

  const applyFirebaseResult = useCallback(
    (payload) => {
      if (payload?.state) {
        applySnapshot(payload.state);
      }
    },
    [applySnapshot]
  );

  const syncFirebaseAction = useCallback(
    async (action, label) => {
      if (!isFirebaseEnabled) return null;

      setDataError('');
      try {
        const payload = await action();
        applyFirebaseResult(payload);
        return payload;
      } catch (error) {
        const message = error?.message || `Failed to sync ${label}.`;
        setDataError(message);
        console.warn(`Failed to sync ${label} with Firebase:`, message);
        return null;
      }
    },
    [applyFirebaseResult]
  );

  useEffect(() => {
    if (!isFirebaseEnabled) {
      setIsAuthInitializing(false);
      return undefined;
    }

    let isMounted = true;

    restoreSessionFromFirebase()
      .then((payload) => {
        if (!isMounted) return;
        if (payload?.state) {
          applySnapshot(payload.state);
          setIsLoggedIn(true);
          setActiveTab('home');
        }
      })
      .catch((error) => {
        if (!isMounted) return;
        setAuthError(error?.message || 'Unable to restore your session.');
      })
      .finally(() => {
        if (isMounted) setIsAuthInitializing(false);
      });

    return () => {
      isMounted = false;
    };
  }, [applySnapshot]);

  // ── Auth ──────────────────────────────────────────────────────────────
  const login = useCallback(
    async ({ name, email, username, password } = {}) => {
      if (isFirebaseEnabled) {
        setAuthError('');
        setDataError('');

        try {
          const payload = await loginWithEmailInFirebase({ email, password });
          applyFirebaseResult(payload);
          setIsLoggedIn(true);
          setAuthScreen('login');
          setActiveTab('home');
          return true;
        } catch (error) {
          setAuthError(error?.message || 'Unable to log in.');
          return false;
        }
      }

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
    [applyFirebaseResult, user.username]
  );

  const signup = useCallback(async ({ name, email, password } = {}) => {
    if (isFirebaseEnabled) {
      setAuthError('');
      setDataError('');

      try {
        const payload = await signupWithEmailInFirebase({ name, email, password });
        applyFirebaseResult(payload);
        setIsLoggedIn(true);
        setAuthScreen('login');
        setActiveTab('home');
        return true;
      } catch (error) {
        setAuthError(error?.message || 'Unable to create account.');
        return false;
      }
    }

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
  }, [applyFirebaseResult]);

  const logout = useCallback(async () => {
    setAuthError('');
    setDataError('');
    if (isFirebaseEnabled) {
      try {
        await logoutFromFirebase();
      } catch (error) {
        setAuthError(error?.message || 'Unable to log out.');
      }
    }
    resetLocalState();
    setIsLoggedIn(false);
    setAuthScreen('login');
  }, [resetLocalState]);

  const updateUserProfile = useCallback(
    async (profileData = {}) => {
      const nextUser = buildProfileUpdate(user, profileData);

      if (!nextUser.name) {
        throw new Error('Name is required.');
      }
      if (!nextUser.username) {
        throw new Error('Username is required.');
      }

      setDataError('');
      setUser(nextUser);

      if (!isFirebaseEnabled) {
        return nextUser;
      }

      try {
        const payload = await updateUserProfileInFirebase(profileData, getUserDataForFirebase());
        applyFirebaseResult(payload);
        return payload?.state?.user || nextUser;
      } catch (error) {
        const message = error?.message || 'Failed to sync profile changes.';
        setDataError(message);
        setUser(user);
        throw new Error(message);
      }
    },
    [applyFirebaseResult, getUserDataForFirebase, user]
  );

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

    void syncFirebaseAction(
      () => toggleLikeInFirebase(postId, getUserDataForFirebase()),
      'post like'
    );
  }, [getUserDataForFirebase, syncFirebaseAction]);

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

      void syncFirebaseAction(
        () => addCommentInFirebase(postId, content, getUserDataForFirebase()),
        'comment'
      );
    },
    [getUserDataForFirebase, syncFirebaseAction, user.username]
  );

  const addPost = useCallback(
    (postData) => {
      const { imageFile, ...localPostData } = postData || {};
      const newPost = {
        id: `fp_${Date.now()}`,
        userId: 'user_alex',
        username: user.username,
        likes: 0,
        liked: false,
        time: 'Just now',
        comments: [],
        ...localPostData,
      };

      setFeed((prev) => [newPost, ...prev]);
      setUserPosts((prev) => [newPost, ...prev]);

      void syncFirebaseAction(
        () => addPostInFirebase(postData, getUserDataForFirebase()),
        'post'
      );

      return newPost;
    },
    [getUserDataForFirebase, syncFirebaseAction, user.username]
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

    void syncFirebaseAction(
      () => toggleSaveRecipeInFirebase(recipeId, getUserDataForFirebase()),
      'saved recipe'
    );
  }, [getUserDataForFirebase, syncFirebaseAction]);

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

    void syncFirebaseAction(
      () => substituteIngredientInFirebase(targetRecipeId, oldName, to, getUserDataForFirebase()),
      'ingredient substitution'
    );
  }, [getUserDataForFirebase, syncFirebaseAction]);

  const getRecipeById = useCallback((id) => recipes.find((recipe) => recipe.id === id), [recipes]);

  // ── My Cafe actions ───────────────────────────────────────────────────
  const addCafeItem = useCallback((section, item) => {
    setMyCafe((prev) => ({
      ...prev,
      [section]: prev[section].includes(item) ? prev[section] : [...prev[section], item],
    }));

    void syncFirebaseAction(
      () => addCafeItemInFirebase(section, item, getUserDataForFirebase()),
      'My Cafe item'
    );
  }, [getUserDataForFirebase, syncFirebaseAction]);

  const removeCafeItem = useCallback((section, item) => {
    setMyCafe((prev) => ({
      ...prev,
      [section]: prev[section].filter((entry) => entry !== item),
    }));

    void syncFirebaseAction(
      () => removeCafeItemInFirebase(section, item, getUserDataForFirebase()),
      'My Cafe item removal'
    );
  }, [getUserDataForFirebase, syncFirebaseAction]);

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

      void syncFirebaseAction(
        () => addReviewInFirebase(recipeId, normalizedRating, text, getUserDataForFirebase()),
        'review'
      );
    },
    [getUserDataForFirebase, reviews, syncFirebaseAction, user.username]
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
        storyUsers,
        substitutes,
        allIngredients,
        allEquipment,
        demoGalleryImages,
        dataError,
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
        updateUserProfile,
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
