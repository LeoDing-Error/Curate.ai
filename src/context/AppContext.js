import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  INITIAL_RECIPES, INITIAL_FEED, INITIAL_MY_CAFE,
  INITIAL_REVIEWS, CURRENT_USER,
} from '../data/demoData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // ── Auth ──────────────────────────────────────────────────────────────
  const [authScreen, setAuthScreen]   = useState('login');
  const [isLoggedIn, setIsLoggedIn]   = useState(false);
  const [user, setUser]               = useState(CURRENT_USER);

  // ── Navigation ────────────────────────────────────────────────────────
  const [activeTab, setActiveTab]     = useState('home');

  // ── Data ──────────────────────────────────────────────────────────────
  const [recipes, setRecipes]         = useState(INITIAL_RECIPES);
  const [feed, setFeed]               = useState(INITIAL_FEED);
  const [myCafe, setMyCafe]           = useState(INITIAL_MY_CAFE);
  const [reviews, setReviews]         = useState(INITIAL_REVIEWS);
  const [userPosts, setUserPosts]     = useState([]);
  const [userReviews, setUserReviews] = useState([]);

  // ── Modal stack ───────────────────────────────────────────────────────
  const [modalStack, setModalStack]   = useState([]);
  const currentModal = modalStack[modalStack.length - 1] || null;

  const pushModal    = useCallback(m   => setModalStack(p => [...p, m]),        []);
  const popModal     = useCallback(()  => setModalStack(p => p.slice(0, -1)),   []);
  const replaceModal = useCallback(m   => setModalStack(p => [...p.slice(0,-1), m]), []);
  const clearModals  = useCallback(()  => setModalStack([]),                    []);

  // ── Profile tab ───────────────────────────────────────────────────────
  const [profileTab, setProfileTab]   = useState('grid');

  // ── Auth ──────────────────────────────────────────────────────────────
  const login = useCallback((userData) => {
    if (userData) {
      setUser(prev => ({
        ...prev,
        username: userData.username || prev.username,
        name:     userData.name     || prev.name,
        email:    userData.email    || prev.email,
      }));
    }
    setIsLoggedIn(true);
  }, []);

  // ── Feed actions ──────────────────────────────────────────────────────
  const toggleLike = useCallback((postId) => {
    setFeed(prev => prev.map(p =>
      p.id === postId
        ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
        : p
    ));
  }, []);

  const addComment = useCallback((postId, text) => {
    setFeed(prev => prev.map(p =>
      p.id === postId
        ? { ...p, comments: [...p.comments, { userId: 'user_alex', username: user.username, text, time: 'Just now' }] }
        : p
    ));
  }, [user.username]);

  const addPost = useCallback((postData) => {
    const newPost = {
      id: `fp_${Date.now()}`,
      userId: 'user_alex',
      username: user.username,
      likes: 0, liked: false,
      time: 'Just now', comments: [],
      ...postData,
    };
    setFeed(prev => [newPost, ...prev]);
    setUserPosts(prev => [newPost, ...prev]);
    return newPost;
  }, [user.username]);

  // ── Recipe actions ────────────────────────────────────────────────────
  const toggleSaveRecipe = useCallback((recipeId) => {
    setRecipes(prev => prev.map(r =>
      r.id === recipeId
        ? { ...r, saved: !r.saved, savedDate: !r.saved ? 'Today' : null }
        : r
    ));
  }, []);

  const substituteIngredient = useCallback((recipeId, oldName, newName) => {
    setRecipes(prev => prev.map(r => {
      if (r.id !== recipeId) return r;
      return {
        ...r,
        ingredients: r.ingredients.map(i => i.name === oldName ? { ...i, name: newName } : i),
        steps: r.steps.map(s => ({
          ...s,
          ingredients: s.ingredients.map(i => i.name === oldName ? { ...i, name: newName } : i),
        })),
        missingItems: (r.missingItems || []).filter(m => m !== oldName),
      };
    }));
  }, []);

  const getRecipeById = useCallback((id) => recipes.find(r => r.id === id), [recipes]);

  // ── My Cafe actions ───────────────────────────────────────────────────
  const addCafeItem = useCallback((section, item) => {
    setMyCafe(prev => ({
      ...prev,
      [section]: prev[section].includes(item) ? prev[section] : [...prev[section], item],
    }));
  }, []);

  const removeCafeItem = useCallback((section, item) => {
    setMyCafe(prev => ({
      ...prev,
      [section]: prev[section].filter(i => i !== item),
    }));
  }, []);

  // ── Review actions ────────────────────────────────────────────────────
  const addReview = useCallback((recipeId, rating, text) => {
    const newReview = {
      username: user.username,
      rating, text: text || `Great recipe! ${rating}/5`,
      time: 'Just now', helpful: 0,
    };
    setReviews(prev => ({
      ...prev,
      [recipeId]: [newReview, ...(prev[recipeId] || [])],
    }));
    setUserReviews(prev => [{ recipeId, ...newReview }, ...prev]);
    setRecipes(prev => prev.map(r => {
      if (r.id !== recipeId) return r;
      const allRevs = [newReview, ...(reviews[recipeId] || [])];
      const avg = allRevs.reduce((s, rv) => s + rv.rating, 0) / allRevs.length;
      return { ...r, rating: parseFloat(avg.toFixed(1)), reviewCount: r.reviewCount + 1 };
    }));
  }, [user.username, reviews]);

  return (
    <AppContext.Provider value={{
      // Auth
      authScreen, setAuthScreen, isLoggedIn, login,
      // Navigation
      activeTab, setActiveTab,
      // Modal
      currentModal, pushModal, popModal, replaceModal, clearModals,
      // Data
      user, recipes, feed, myCafe, reviews, userPosts, userReviews,
      // Profile
      profileTab, setProfileTab,
      // Actions
      toggleLike, addComment, addPost,
      toggleSaveRecipe, substituteIngredient, getRecipeById,
      addCafeItem, removeCafeItem,
      addReview,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
