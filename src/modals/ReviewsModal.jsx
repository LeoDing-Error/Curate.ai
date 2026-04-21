import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import './ReviewsModal.css';

export default function ReviewsModal({ data }) {
  const { reviews, addReview, popModal } = useApp();
  const recipe = data;

  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const recipeReviews = reviews[recipe.id] || [];

  const handleSubmit = () => {
    if (!rating) return;
    addReview(recipe.id, rating, text);
    setSubmitted(true);
    setRating(0);
    setText('');
  };

  return (
    <div className="modal-screen scrollable reviews-modal">
      {/* Sticky header */}
      <div className="modal-header" style={{ position: 'sticky', top: 0, zIndex: 10, background: 'var(--cream)' }}>
        <button className="modal-back-btn" onClick={popModal}>←</button>
        <h3>Reviews</h3>
        <div />
      </div>

      {/* Add review form */}
      <div className="add-review-section">
        <h4 className="add-review-title">Add Your Review</h4>

        <p className="review-form-label">Rating</p>
        <div className="stars-row">
          {[1, 2, 3, 4, 5].map(n => (
            <button
              key={n}
              className={`star-btn ${rating >= n ? 'filled' : ''}`}
              onClick={() => setRating(n)}
            >
              {rating >= n ? '★' : '☆'}
            </button>
          ))}
        </div>

        <p className="review-form-label">Your Review</p>
        <textarea
          className="review-form-textarea"
          placeholder="Share your thoughts about this recipe..."
          value={text}
          onChange={e => setText(e.target.value)}
        />

        {submitted && (
          <p className="review-submitted-msg">✓ Review submitted! Thank you.</p>
        )}

        <button
          className={`submit-review-form-btn ${rating ? 'active' : ''}`}
          disabled={!rating}
          onClick={handleSubmit}
        >
          Submit Review
        </button>
      </div>

      {/* Existing reviews */}
      <div className="existing-reviews">
        {recipeReviews.length === 0 && (
          <p className="no-reviews-text">No reviews yet. Be the first!</p>
        )}
        {recipeReviews.map((rv, i) => (
          <div key={i} className="review-item">
            <div className="review-item-top">
              <span className="reviewer-name">{rv.username}</span>
              <span className="review-item-time">{rv.time}</span>
            </div>
            <div className="review-item-stars">
              {'★'.repeat(rv.rating)}{'☆'.repeat(5 - rv.rating)}
            </div>
            <p className="review-item-text">{rv.text}</p>
            {rv.helpful > 0 && (
              <p className="review-helpful">{rv.helpful} found this helpful</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
