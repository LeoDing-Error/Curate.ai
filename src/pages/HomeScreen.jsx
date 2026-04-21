import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STORY_USERS } from '../data/demoData';
import './HomeScreen.css';

const PersonIcon = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const HeartIcon = ({ filled }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill={filled ? '#E53E3E' : 'none'}
    stroke={filled ? '#E53E3E' : 'currentColor'} strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
  </svg>
);

const CommentIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);

const ShareIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/>
    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);

const BookmarkIcon = ({ saved }) => (
  <svg width="22" height="22" viewBox="0 0 24 24"
    fill={saved ? 'currentColor' : 'none'}
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
  </svg>
);

export default function HomeScreen() {
  const { feed, toggleLike, addComment, toggleSaveRecipe, pushModal,
          getRecipeById, recipes, setActiveTab, user } = useApp();
  const [cmtInputs, setCmtInputs]       = useState({});
  const [expandedCmts, setExpandedCmts] = useState({});

  const handlePostComment = (postId) => {
    const text = (cmtInputs[postId] || '').trim();
    if (!text) return;
    addComment(postId, text);
    setCmtInputs(prev => ({ ...prev, [postId]: '' }));
  };

  const handleRecipeTag = (recipeId) => {
    const recipe = getRecipeById(recipeId);
    if (recipe) pushModal({ type: 'recipeDetail', data: recipe });
  };

  const isRecipeSaved = (recipeId) => {
    if (!recipeId) return false;
    return recipes.find(r => r.id === recipeId)?.saved || false;
  };

  return (
    <div className="screen">
      {/* Top bar */}
      <div className="top-bar">
        <h1 className="home-title">Curate</h1>
        <button className="icon-btn-nav" onClick={() => setActiveTab('profile')}>
          <PersonIcon size={24} />
        </button>
      </div>

      {/* Stories */}
      <div className="stories-row">
        {/* First story — your own, with + sign like Instagram */}
        <div className="story-item">
          <div className="story-circle story-circle--own">
            <PersonIcon size={18} />
            <span className="story-plus">+</span>
          </div>
          <span className="story-name">Your Story</span>
        </div>

        {/* Other users */}
        {STORY_USERS.map(u => (
          <div key={u.id} className="story-item">
            <div className="story-circle">
              <PersonIcon size={18} />
            </div>
            <span className="story-name">{u.displayName}</span>
          </div>
        ))}
      </div>

      {/* Feed */}
      <div className="feed">
        {feed.map(post => {
          const showCmts   = expandedCmts[post.id];
          const recipeSaved = isRecipeSaved(post.recipeId);
          const isOwnPost = (user?.id && post.userId === user.id) || post.username === user?.username;

          return (
            <article key={post.id} className="post-card">
              {/* Header */}
              <div className="post-header">
                <div className="post-avatar">
                  <PersonIcon size={14} />
                </div>
                <span className="post-username">{post.username}</span>
                {!isOwnPost && (
                  <button className="follow-btn">Follow</button>
                )}
              </div>

              {/* Image */}
              <img
                className="post-image"
                src={post.image}
                alt={`Post by ${post.username}`}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80'; }}
              />

              {/* Actions */}
              <div className="post-actions">
                <div className="post-actions-left">
                  <button className="action-btn" onClick={() => toggleLike(post.id)}>
                    <HeartIcon filled={post.liked} />
                  </button>
                  <button className="action-btn"
                    onClick={() => setExpandedCmts(p => ({ ...p, [post.id]: !p[post.id] }))}>
                    <CommentIcon />
                  </button>
                  <button className="action-btn"><ShareIcon /></button>
                </div>
                <button
                  className="action-btn bookmark-action"
                  onClick={() => post.recipeId && toggleSaveRecipe(post.recipeId)}
                  style={{ color: recipeSaved ? 'var(--brown)' : 'inherit' }}
                >
                  <BookmarkIcon saved={recipeSaved} />
                </button>
              </div>

              <p className="post-likes">{post.likes} likes</p>

              <p className="post-caption">
                <span className="post-username-inline">{post.username}</span>{' '}
                {post.caption}
              </p>

              {post.recipeTag && (
                <button className="recipe-tag-btn" onClick={() => handleRecipeTag(post.recipeId)}>
                  Made with: {post.recipeTag}
                </button>
              )}

              {post.comments.length > 0 && (
                <button className="view-cmts-btn"
                  onClick={() => setExpandedCmts(p => ({ ...p, [post.id]: !p[post.id] }))}>
                  {showCmts ? 'Hide comments' : `View all ${post.comments.length} comments`}
                </button>
              )}

              {showCmts && (
                <div className="cmts-list">
                  {post.comments.map((c, i) => (
                    <p key={i} className="cmt-item">
                      <span className="post-username-inline">{c.username}</span>{' '}
                      {c.text}
                    </p>
                  ))}
                </div>
              )}

              <div className="cmt-input-row">
                <div className="cmt-avatar"><PersonIcon size={12} /></div>
                <input
                  className="cmt-input"
                  placeholder="Add a comment..."
                  value={cmtInputs[post.id] || ''}
                  onChange={e => setCmtInputs(p => ({ ...p, [post.id]: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handlePostComment(post.id)}
                />
                {cmtInputs[post.id] && (
                  <button className="post-cmt-btn" onClick={() => handlePostComment(post.id)}>
                    Post
                  </button>
                )}
              </div>

              <p className="post-time">{post.time}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
