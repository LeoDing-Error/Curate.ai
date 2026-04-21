import React, { useState } from 'react';
import { useApp } from '../../src/context/AppContext';
import './StartMakingModal.css';

// ── Missing items gate ─────────────────────────────────────────────────────────
function MissingItemsGate({ recipe, onContinue, onClose }) {
  const missing = recipe.missingItems || [];

  return (
    <div className="making-screen">
      <button className="back-circle-btn" onClick={onClose}>←</button>
      <h2 className="making-screen-title">Missing Items</h2>

      <div className="making-center-content">
        {missing.length > 0 ? (
          <>
            <p className="making-big-text">You are missing items</p>
            <div className="missing-icon-wrap">⊕</div>
            <div className="missing-items-box">
              {missing.map(item => (
                <div key={item} className="missing-item-row">
                  <span className="missing-item-dot" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="making-big-text">You have everything!</p>
            <div className="ready-icon-wrap">✓</div>
          </>
        )}
      </div>

      <div className="making-bottom-bar">
        <button className="back-pill-btn" onClick={onClose}>←</button>
        <button className="btn-primary making-cta" onClick={onContinue}>
          Continue ›
        </button>
      </div>
    </div>
  );
}

// ── Single step ────────────────────────────────────────────────────────────────
function StepScreen({ recipe, stepIndex, onNext, onPrev, onFinish }) {
  const steps = recipe.steps;
  const step  = steps[stepIndex];
  const total = steps.length;
  const isLast = stepIndex === total - 1;

  const hasContent = step.ingredients.length > 0 || step.equipment.length > 0;

  return (
    <div className="making-screen">
      <button className="back-circle-btn" onClick={onPrev}>←</button>

      <p className="step-counter-label">Step {stepIndex + 1} of {total}</p>

      {/* Progress bar */}
      <div className="step-progress-bar">
        {steps.map((_, i) => (
          <div key={i} className={`progress-segment ${i <= stepIndex ? 'filled' : ''}`} />
        ))}
      </div>

      {/* Scrollable content */}
      <div className="step-content-scroll">
        <h2 className="step-instruction">{step.instruction}</h2>

        {/* Ingredients / equipment card */}
        {hasContent ? (
          <div className="step-info-card">
            {step.ingredients.length > 0 && (
              <>
                <p className="step-card-label">INGREDIENTS NEEDED</p>
                {step.ingredients.map((ing, i) => (
                  <div key={i} className="step-card-row">
                    <span>{ing.name}</span>
                    <span>{ing.amount}</span>
                  </div>
                ))}
              </>
            )}
            {step.equipment.length > 0 && (
              <>
                <p className="step-card-label" style={{ marginTop: step.ingredients.length ? 10 : 0 }}>
                  EQUIPMENT
                </p>
                <div className="eq-tags">
                  {step.equipment.map(eq => (
                    <span key={eq} className="eq-tag">{eq}</span>
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="step-info-card">
            <p className="step-no-items">No specific ingredients or equipment needed for this step.</p>
          </div>
        )}

        {/* Pro tip */}
        {step.tip && (
          <div className="pro-tip-card">
            <div className="pro-tip-icon">i</div>
            <div>
              <p className="pro-tip-title">Pro Tip</p>
              <p className="pro-tip-text">{step.tip}</p>
            </div>
          </div>
        )}
      </div>

      <div className="making-bottom-bar">
        <button className="back-pill-btn" onClick={onPrev}>←</button>
        {isLast ? (
          <button className="btn-dark making-cta" onClick={onFinish}>✓ Finish</button>
        ) : (
          <button className="btn-primary making-cta" onClick={onNext}>Next Step ›</button>
        )}
      </div>
    </div>
  );
}

// ── Review screen ──────────────────────────────────────────────────────────────
function ReviewScreen({ recipe, onSubmit, onSkip }) {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');

  return (
    <div className="modal-screen">
      <div className="modal-header">
        <button className="modal-close-btn" onClick={onSkip}>✕</button>
        <h3>Add Review</h3>
        <div />
      </div>

      <div className="review-recipe-row">
        <div className="review-recipe-img-placeholder">IMG</div>
        <span className="review-recipe-name">{recipe.title}</span>
      </div>

      <div className="review-body">
        {/* Stars */}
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
          {rating === 0 && <span className="tap-to-rate">Tap to rate</span>}
        </div>

        {/* Text area */}
        <textarea
          className="review-textarea"
          placeholder="Share your thoughts on this recipe..."
          value={text}
          onChange={e => setText(e.target.value)}
        />

        <button
          className={`btn-primary submit-review-btn ${rating ? 'ready' : ''}`}
          disabled={!rating}
          onClick={() => onSubmit(rating, text)}
        >
          Post Review
        </button>
      </div>
    </div>
  );
}

// ── Root orchestrator ──────────────────────────────────────────────────────────
export default function StartMakingModal({ data }) {
  const { addReview, popModal, setActiveTab, setProfileTab, recipes } = useApp();

  // Always read live recipe
  const recipe = recipes.find(r => r.id === data.id) || data;

  const [phase, setPhase] = useState('gate');  // 'gate' | 'steps' | 'review'
  const [stepIndex, setStepIndex] = useState(0);

  const handleNext = () => {
    if (stepIndex < recipe.steps.length - 1) {
      setStepIndex(i => i + 1);
    }
  };

  const handlePrev = () => {
    if (stepIndex === 0) {
      setPhase('gate');
    } else {
      setStepIndex(i => i - 1);
    }
  };

  const handleFinish = () => {
    setPhase('review');
  };

  const handleSubmitReview = (rating, text) => {
    addReview(recipe.id, rating, text);
    popModal(); // close startMaking
    setProfileTab('reviews');
    setActiveTab('profile');
  };

  if (phase === 'gate') {
    return (
      <MissingItemsGate
        recipe={recipe}
        onContinue={() => { setPhase('steps'); setStepIndex(0); }}
        onClose={popModal}
      />
    );
  }

  if (phase === 'steps') {
    return (
      <StepScreen
        recipe={recipe}
        stepIndex={stepIndex}
        onNext={handleNext}
        onPrev={handlePrev}
        onFinish={handleFinish}
      />
    );
  }

  return (
    <ReviewScreen
      recipe={recipe}
      onSubmit={handleSubmitReview}
      onSkip={popModal}
    />
  );
}
