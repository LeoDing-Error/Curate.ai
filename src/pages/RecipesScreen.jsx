import React, { useState } from 'react';
import { useApp } from '../../src/context/AppContext';
import RecipeFilterModal from '../modals/RecipeFilterModal';
import './RecipesScreen.css';

const FILTER_TAGS = ['All', 'Coffee', 'Tea', 'Iced', 'Hot', 'Quick'];

const BookmarkIcon = ({ filled }) => (
  <svg width="14" height="14" viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
  </svg>
);

const GearIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
);

const SavedIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
  </svg>
);

export default function RecipesScreen() {
  const { recipes, toggleSaveRecipe, pushModal } = useApp();
  const [search, setSearch]           = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [showSaved, setShowSaved]     = useState(false);
  const [showFilter, setShowFilter]   = useState(false);
  const [activeFilters, setActiveFilters] = useState({
    drinkTypes: [], difficulty: '', prepTime: '',
  });

  const openRecipe = (recipe) => pushModal({ type: 'recipeDetail', data: recipe });

  const filtered = recipes.filter(r => {
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase());
    const matchTag    = activeFilter === 'All' || r.tags.includes(activeFilter);
    const matchSaved  = !showSaved || r.saved;

    const matchDrinkType = activeFilters.drinkTypes.length === 0 ||
      activeFilters.drinkTypes.some(t => r.tags?.includes(t) || r.type === t);

    const matchDifficulty = !activeFilters.difficulty ||
      r.difficulty === activeFilters.difficulty;

    const matchPrepTime = !activeFilters.prepTime || (() => {
      const mins = parseInt(r.time);
      if (activeFilters.prepTime === 'Under 5 min')  return mins < 5;
      if (activeFilters.prepTime === 'Under 15 min') return mins < 15;
      if (activeFilters.prepTime === 'Under 30 min') return mins < 30;
      if (activeFilters.prepTime === 'Under 1 hr')   return mins < 60;
      return true;
    })();

    return matchSearch && matchTag && matchSaved && matchDrinkType && matchDifficulty && matchPrepTime;
  });

  // ── Saved Recipes List View ──────────────────────────────────────────────
  if (showSaved) {
    const saved = recipes.filter(r => r.saved);
    return (
      <div className="screen">
        <div className="top-bar">
          <button className="icon-btn" onClick={() => setShowSaved(false)}>←</button>
          <h2>Saved Recipes</h2>
          <div />
        </div>
        <div className="saved-list">
          {saved.length === 0 && (
            <div className="empty-state">
              <p>No saved recipes yet.</p>
              <button className="btn-outline" onClick={() => setShowSaved(false)}>Browse Recipes</button>
            </div>
          )}
          {saved.map(r => (
            <div key={r.id} className="saved-item" onClick={() => openRecipe(r)}>
              <img
                className="saved-thumb"
                src={r.image}
                alt={r.title}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200&q=80'; }}
              />
              <div className="saved-info">
                <p className="saved-title">{r.title}</p>
                <p className="saved-meta">⏱ {r.time} · ⭐ {r.rating}</p>
                <p className="saved-when">{r.difficulty} · Saved {r.savedDate || 'recently'}</p>
              </div>
              <button
                className="save-icon-btn active"
                onClick={e => { e.stopPropagation(); toggleSaveRecipe(r.id); }}
              >
                <BookmarkIcon filled={true} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Main Browse View ─────────────────────────────────────────────────────
  return (
    <div className="screen">
      <div className="top-bar">
        <h2>Curated Recipes</h2>
        <div className="top-bar-actions">
          <button className="icon-btn" onClick={() => setShowSaved(true)} title="Saved Recipes">
            <SavedIcon />
          </button>
          <button className="icon-btn" title="Settings">
            <GearIcon />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="search-bar">
        <div className="search-field">
          <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className="search-input"
            placeholder="Search recipes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {/* ← filter button now opens modal */}
        <button className="filter-btn" onClick={() => setShowFilter(true)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" y1="6" x2="20" y2="6"/>
            <line x1="8" y1="12" x2="16" y2="12"/>
            <line x1="11" y1="18" x2="13" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Filter tags */}
      <div className="filter-tags-row">
        {FILTER_TAGS.map(tag => (
          <button
            key={tag}
            className={`filter-tag ${activeFilter === tag ? 'active' : ''}`}
            onClick={() => setActiveFilter(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="recipe-grid">
        {filtered.map(r => (
          <div key={r.id} className="recipe-card" onClick={() => openRecipe(r)}>
            <div className="recipe-img-wrap">
              <img
                className="recipe-card-img"
                src={r.image}
                alt={r.title}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300&q=80'; }}
              />
              <button
                className={`recipe-bookmark-btn ${r.saved ? 'saved' : ''}`}
                onClick={e => { e.stopPropagation(); toggleSaveRecipe(r.id); }}
              >
                <BookmarkIcon filled={r.saved} />
              </button>
            </div>
            <div className="recipe-card-info">
              <p className="recipe-card-title">{r.title}</p>
              <p className="recipe-card-meta">{r.difficulty} · {r.time} · ⭐ {r.rating}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter modal */}
      {showFilter && (
        <RecipeFilterModal
          onClose={() => setShowFilter(false)}
          onApply={(filters) => setActiveFilters(filters)}
        />
      )}
    </div>
  );
}