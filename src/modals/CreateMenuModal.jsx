import React from 'react';
import { useApp } from '../context/AppContext';
import './CreateMenuModal.css';

const RecipeIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <polyline points="10 9 9 9 8 9"/>
  </svg>
);

const PostIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
);

const StoryIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const ReviewIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);

const OPTIONS = [
  { id: 'recipe', label: 'Recipe', Icon: RecipeIcon },
  { id: 'post',   label: 'Post',   Icon: PostIcon },
  { id: 'story',  label: 'Story',  Icon: StoryIcon },
  { id: 'review', label: 'Review', Icon: ReviewIcon },
];

export default function CreateMenuModal() {
  const { popModal, pushModal } = useApp();

  const handleOption = (id) => {
    popModal();
    if (id === 'post') {
      setTimeout(() => pushModal({ type: 'createPost' }), 60);
    }
  };

  return (
    <div className="create-menu-overlay" onClick={popModal}>
      <div className="create-menu-panel" onClick={e => e.stopPropagation()}>
        <div className="create-menu-header">
          <h3 className="create-menu-title">Create</h3>
          <button className="create-menu-close" onClick={popModal}>✕</button>
        </div>
        <div className="create-options-grid">
          {OPTIONS.map(({ id, label, Icon }) => (
            <button
              key={id}
              className="create-option-btn"
              onClick={() => handleOption(id)}
            >
              <span className="create-option-icon"><Icon /></span>
              <span className="create-option-label">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}