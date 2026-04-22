import React from 'react';
import { useApp } from '../context/AppContext';
import { normalizeProfileSharing } from '../utils/profile';
import './ProfileScreen.css';

const GearIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
);

const GridIcon = ({ active }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={active ? 2.2 : 1.7} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
);

const StarIcon = ({ active }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={active ? 2.2 : 1.7} strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);

const BookmarkTabIcon = ({ active }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={active ? 2.2 : 1.7} strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
  </svg>
);

const PersonIcon = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none"
    stroke="var(--text-muted)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

export default function ProfileScreen() {
  const { user, feed, userPosts, userReviews, recipes, profileTab, setProfileTab, pushModal, logout } = useApp();

  const isDemoUser = user.username === 'alex_brews';
  const followersCount = isDemoUser ? 1248 : 0;
  const followingCount = isDemoUser ? 342 : 0;
  const sharing = normalizeProfileSharing(user.sharing);
  const visibleProfileDetails = [
    sharing.showName && user.name ? user.name : null,
    sharing.showEmail && user.email ? user.email : null,
  ].filter(Boolean);

  const myPosts = [...userPosts, ...feed.filter(p => p.userId === user.id || p.username === user.username)]
    .filter((p, i, arr) => arr.findIndex(x => x.id === p.id) === i);

  const savedRecipes = recipes.filter(r => r.saved);

  const openRecipe = (r) => pushModal({ type: 'recipeDetail', data: r });

  const TABS = [
    { id: 'grid',    Icon: GridIcon },
    { id: 'reviews', Icon: StarIcon },
    { id: 'saved',   Icon: BookmarkTabIcon },
  ];

  return (
    <div className="screen">
      <div className="top-bar">
        <span className="profile-header-username">{user.username}</span>
        <button className="icon-btn" style={{ color: 'var(--text-muted)' }}>
          <GearIcon />
        </button>
      </div>

      <div className="profile-stats-row">
        <div className="profile-avatar-circle">
          {user.avatar ? (
            <img src={user.avatar} alt={`${user.username} profile`} />
          ) : (
            <PersonIcon />
          )}
        </div>
        <div className="profile-stats">
          {[
            { label: 'Posts',     value: myPosts.length || (isDemoUser ? 24 : 0) },
            { label: 'Followers', value: followersCount.toLocaleString() },
            { label: 'Following', value: followingCount },
          ].map(s => (
            <div key={s.label} className="stat-col">
              <span className="stat-num">{s.value}</span>
              <span className="stat-lbl">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <button className="edit-profile-btn" onClick={() => pushModal({ type: 'editProfile' })}>
        Edit Profile
      </button>
      <button className="logout-btn" onClick={() => void logout()}>Log Out</button>
      {(visibleProfileDetails.length > 0 || (sharing.showBio && user.bio)) && (
        <div className="profile-info-block">
          {visibleProfileDetails.map((detail) => (
            <p key={detail} className="profile-detail-line">{detail}</p>
          ))}
          {sharing.showBio && user.bio ? <p className="profile-bio">{user.bio}</p> : null}
        </div>
      )}

      <div className="profile-tabs">
        {TABS.map(({ id, Icon }) => (
          <button key={id}
            className={`profile-tab ${profileTab === id ? 'active' : ''}`}
            onClick={() => setProfileTab(id)}>
            <Icon active={profileTab === id} />
          </button>
        ))}
      </div>

      {profileTab === 'grid' && (
        <div className="profile-grid">
          {myPosts.map(p => (
            <div key={p.id} className="profile-grid-item">
              <img src={p.image} alt=""
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200&q=80'; }} />
            </div>
          ))}
          {Array.from({ length: Math.max(0, 9 - myPosts.length) }).map((_, i) => (
            <div key={`e-${i}`} className="profile-grid-item empty" />
          ))}
        </div>
      )}

      {/* Reviews tab */}
      {profileTab === 'reviews' && (
        <div className="profile-reviews-list">
          {userReviews.length === 0 ? (
            <div className="empty-state">
              <p>No reviews yet. Complete a recipe to leave your first review!</p>
            </div>
          ) : userReviews.map((rv, i) => {
            const recipe = recipes.find(r => r.id === rv.recipeId);
            return (
              <div key={i} className="review-card">
                <div className="review-card-header">
                  <span className="review-recipe-name">{recipe?.title || 'Recipe'}</span>
                  <span className="review-time">{rv.time}</span>
                </div>
                <div className="review-stars">{'★'.repeat(rv.rating)}{'☆'.repeat(5 - rv.rating)}</div>
                <p className="review-body-text">{rv.text}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Saved tab — recipes are clickable */}
      {profileTab === 'saved' && (
        <div className="profile-grid">
          {savedRecipes.map(r => (
            <div key={r.id} className="profile-grid-item"
              onClick={() => openRecipe(r)}
              style={{ cursor: 'pointer' }}>
              <img src={r.image} alt={r.title}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200&q=80'; }} />
            </div>
          ))}
          {savedRecipes.length === 0 && (
            <div className="empty-state" style={{ gridColumn: '1/-1' }}>
              <p>No saved recipes yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
