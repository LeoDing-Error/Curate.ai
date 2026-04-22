import React from 'react';
import { AppProvider, useApp } from './context/AppContext';

// Styles
import './styles/global.css';
import './styles/components.css';

// Auth
import { LoginScreen, SignupScreen } from './pages/AuthScreens';

// Main screens
import HomeScreen    from './pages/HomeScreen';
import RecipesScreen from './pages/RecipesScreen';
import MyCafeScreen  from './pages/MyCafeScreen';
import ProfileScreen from './pages/ProfileScreen';

// Navigation
import BottomNav from './components/BottomNav';

// Modals
import CreateMenuModal   from './modals/CreateMenuModal';
import CreatePostModal   from './modals/CreatePostModal';
import EditProfileModal  from './modals/EditProfileModal';
import RecipeDetailModal from './modals/RecipeDetailModal';
import SubstituteModal   from './modals/SubstituteModal';
import StartMakingModal  from './modals/StartMakingModal';
import ReviewsModal      from './modals/ReviewsModal';

// ── Modal renderer ──────────────────────────────────────────────────────────────
function ModalRenderer() {
  const { currentModal } = useApp();
  if (!currentModal) return null;

  const renderModal = () => {
    switch (currentModal.type) {
      case 'createMenu':   return <CreateMenuModal />;
      case 'createPost':   return <CreatePostModal />;
      case 'editProfile':  return <EditProfileModal />;
      case 'recipeDetail': return <RecipeDetailModal data={currentModal.data} />;
      case 'substitute':   return <SubstituteModal   data={currentModal.data} />;
      case 'startMaking':  return <StartMakingModal  data={currentModal.data} />;
      case 'reviews':      return <ReviewsModal      data={currentModal.data} />;
      default: return null;
    }
  };

  return (
    <div className="modal-layer">
      {renderModal()}
    </div>
  );
}

// ── Main app (inside provider) ──────────────────────────────────────────────────
function AppInner() {
  const { isLoggedIn, isAuthInitializing, authScreen, activeTab, dataError } = useApp();

  if (isAuthInitializing) {
    return (
      <div className="phone-frame">
        <div className="auth-screen">
          <div className="auth-logo-block">
            <h1 className="auth-logo">Curate.ai</h1>
            <p className="auth-tagline">Restoring your session...</p>
          </div>
        </div>
      </div>
    );
  }

  // ── Auth flow ────────────────────────────────────────────────────────────────
  if (!isLoggedIn) {
    return (
      <div className="phone-frame">
        {authScreen === 'login'  ? <LoginScreen  /> : <SignupScreen />}
      </div>
    );
  }

  // ── Main app ─────────────────────────────────────────────────────────────────
  const renderScreen = () => {
    switch (activeTab) {
      case 'home':    return <HomeScreen    />;
      case 'recipes': return <RecipesScreen />;
      case 'mycafe':  return <MyCafeScreen  />;
      case 'profile': return <ProfileScreen />;
      default:        return <HomeScreen    />;
    }
  };

  return (
    <div className="phone-frame">
      <div className="app-container">
        {renderScreen()}
        <BottomNav />
      </div>
      {dataError ? <div className="sync-error-banner">{dataError}</div> : null}
      <ModalRenderer />
    </div>
  );
}

// ── Root ────────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AppProvider>
      <div className="app-wrapper">
        <AppInner />
      </div>
    </AppProvider>
  );
}
