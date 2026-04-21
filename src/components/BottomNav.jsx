import React from 'react';
import { useApp } from '../context/AppContext';
import './BottomNav.css';

const HomeIcon = ({ active }) => active ? (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <path d="M12 3L2 11h3v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9h3L12 3z"/>
  </svg>
) : (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 11L12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9z"/>
  </svg>
);

const RecipeIcon = ({ active }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={active ? 2 : 1.6}
    strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    <line x1="9" y1="7" x2="15" y2="7"/>
    <line x1="9" y1="11" x2="13" y2="11"/>
  </svg>
);

const CreateIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/>
    <line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const MyCafeIcon = ({ active }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={active ? 2 : 1.6}
    strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8"  cy="3" r="0.8" fill="currentColor" stroke="none"/>
    <circle cx="12" cy="2" r="0.8" fill="currentColor" stroke="none"/>
    <circle cx="16" cy="3" r="0.8" fill="currentColor" stroke="none"/>
    <path d="M4 8h13v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8z"/>
    <path d="M17 10.5h1a2.5 2.5 0 0 1 0 5h-1"/>
    <line x1="2" y1="21" x2="18" y2="21"/>
  </svg>
);

const ProfileIcon = ({ active }) => active ? (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm-7 8a7 7 0 0 1 14 0H5z"/>
  </svg>
) : (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const TABS = [
  { id: 'home',    label: 'Home',    Icon: HomeIcon },
  { id: 'recipes', label: 'Recipes', Icon: RecipeIcon },
  { id: 'create',  label: 'Create',  Icon: null },
  { id: 'mycafe',  label: 'My Cafe', Icon: MyCafeIcon },
  { id: 'profile', label: 'Profile', Icon: ProfileIcon },
];

export default function BottomNav() {
  const { activeTab, setActiveTab, pushModal } = useApp();

  const handleTab = (id) => {
    if (id === 'create') pushModal({ type: 'createMenu' });
    else setActiveTab(id);
  };

  return (
    <nav className="bottom-nav">
      {TABS.map(({ id, label, Icon }) => {
        const active = id !== 'create' && activeTab === id;
        return (
          <button
            key={id}
            className={`nav-item ${active ? 'active' : ''}`}
            onClick={() => handleTab(id)}
          >
            {id === 'create' ? (
              <span className="nav-create-icon"><CreateIcon /></span>
            ) : (
              <span className="nav-icon-wrap"><Icon active={active} /></span>
            )}
            <span className="nav-label">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}