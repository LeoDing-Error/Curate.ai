import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import './CreatePostModal.css';

// ── Step 1 : Photo selection ──────────────────────────────────────────────────
function StepPhoto({ selectedImg, galleryImages, onSelect, onNext, onClose }) {
  const fileRef = useRef();
  const fallbackImage = galleryImages[0];

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (file) onSelect({ url: URL.createObjectURL(file), file });
  };

  return (
    <div className="modal-screen">
      <div className="modal-header">
        <button className="modal-close-btn" onClick={onClose}>✕</button>
        <h3>New Post</h3>
        <button className="modal-next-btn" disabled={!selectedImg} onClick={onNext}>
          Next
        </button>
      </div>

      {/* Photo preview */}
      <div className="photo-preview-area">
        {selectedImg ? (
          <img
            className="photo-preview-img"
            src={selectedImg}
            alt="Selected"
            onError={e => { e.target.src = fallbackImage; }}
          />
        ) : (
          <p className="photo-preview-placeholder">Beverage Photo Preview</p>
        )}
      </div>

      {/* Edit tools */}
      <div className="photo-tools-bar">
        {['⊡  Crop', '≡  Filter', '✦  Adjust'].map(t => (
          <button key={t} className="photo-tool-btn">{t}</button>
        ))}
      </div>

      {/* Gallery */}
      <div className="photo-gallery">
        <div className="gallery-grid">
          {galleryImages.map((img, i) => (
            <button
              key={i}
              className={`gallery-thumb ${selectedImg === img ? 'selected' : ''}`}
              onClick={() => onSelect({ url: img, file: null })}
            >
              <img src={img} alt="" onError={e => { e.target.style.display = 'none'; }} />
            </button>
          ))}
          <button className="gallery-thumb camera-thumb" onClick={() => fileRef.current?.click()}>
            📷
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFile}
            />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Step 2 : Caption + options ────────────────────────────────────────────────
function StepCaption({ selectedImg, galleryImages, caption, setCaption, selectedRecipe, setSelectedRecipe,
                       tagLocation, setTagLocation, shareStory, setShareStory, onBack, onNext }) {
  const { recipes } = useApp();
  const [showRecipePicker, setShowRecipePicker] = useState(false);
  const fallbackImage = galleryImages[0];

  if (showRecipePicker) {
    return (
      <div className="modal-screen">
        <div className="modal-header">
          <button className="modal-back-btn" onClick={() => setShowRecipePicker(false)}>←</button>
          <h3>Select Recipe</h3>
          <div />
        </div>
        <div className="recipe-picker-list">
          {recipes.map(r => (
            <button
              key={r.id}
              className={`recipe-picker-item ${selectedRecipe?.id === r.id ? 'selected' : ''}`}
              onClick={() => { setSelectedRecipe(r); setShowRecipePicker(false); }}
            >
              <img
                className="recipe-picker-thumb"
                src={r.image}
                alt={r.title}
                onError={e => { e.target.src = fallbackImage; }}
              />
              <div className="recipe-picker-info">
                <span className="recipe-picker-title">{r.title}</span>
                <span className="recipe-picker-meta">{r.difficulty} · {r.time}</span>
              </div>
              {selectedRecipe?.id === r.id && <span className="recipe-picker-check">✓</span>}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="modal-screen">
      <div className="modal-header">
        <button className="modal-back-btn" onClick={onBack}>←</button>
        <h3>New Post</h3>
        <button className="modal-next-btn" onClick={onNext}>Done</button>
      </div>

      {/* Caption area */}
      <div className="caption-area">
        <img
          className="caption-thumb"
          src={selectedImg}
          alt=""
          onError={e => { e.target.src = fallbackImage; }}
        />
        <textarea
          className="caption-textarea"
          placeholder="Your Caption Here..."
          value={caption}
          onChange={e => setCaption(e.target.value)}
        />
      </div>

      {/* Options */}
      <div className="post-options">
        <div className="post-option" onClick={() => setShowRecipePicker(true)}>
          <span className="post-option-label">Recipe Used</span>
          <span className="post-option-value">
            {selectedRecipe ? selectedRecipe.title : 'Select recipe'} ›
          </span>
        </div>
        <div className="post-option">
          <span className="post-option-label">📍 Tag Location</span>
          <button
            className={`toggle ${tagLocation ? 'on' : ''}`}
            onClick={() => setTagLocation(v => !v)}
          />
        </div>
        <div className="post-option">
          <span className="post-option-label">↗ Share to Story</span>
          <button
            className={`toggle ${shareStory ? 'on' : ''}`}
            onClick={() => setShareStory(v => !v)}
          />
        </div>
      </div>

      {/* Preview */}
      <p className="preview-section-label">PREVIEW</p>
      <div className="post-preview-card">
        <div className="post-preview-header">
          <div className="avatar avatar-xs">◯</div>
          <span className="post-preview-username">alex_brews</span>
        </div>
        <img
          className="post-preview-img"
            src={selectedImg}
            alt=""
            onError={e => { e.target.src = fallbackImage; }}
        />
        {caption && (
          <p className="post-preview-caption">
            <strong>alex_brews</strong> {caption}
          </p>
        )}
        {selectedRecipe && (
          <span className="post-preview-recipe-tag">Made with: {selectedRecipe.title}</span>
        )}
      </div>
    </div>
  );
}

// ── Step 3 : Final preview ────────────────────────────────────────────────────
function StepPreview({ selectedImg, galleryImages, caption, selectedRecipe, onBack, onPost }) {
  const fallbackImage = galleryImages[0];

  return (
    <div className="modal-screen">
      <div className="modal-header">
        <button className="modal-back-btn" onClick={onBack}>←</button>
        <h3>Preview</h3>
        <div />
      </div>

      <div className="final-preview-scroll">
        <div className="final-post-card">
          <div className="post-preview-header" style={{ padding: '12px 14px 8px' }}>
            <div className="avatar avatar-sm">◯</div>
            <span style={{ fontWeight: 600, fontSize: 14 }}>alex_brews</span>
          </div>
          <img
            className="final-preview-img"
            src={selectedImg}
            alt="Post preview"
            onError={e => { e.target.src = fallbackImage; }}
          />
          <div className="final-preview-actions">♡ &nbsp; 💬 &nbsp; ↗</div>
          <p className="final-preview-caption">
            <strong>alex_brews</strong> {caption}
          </p>
          {selectedRecipe && (
            <span className="post-preview-recipe-tag" style={{ margin: '4px 14px 10px' }}>
              Made with: {selectedRecipe.title} Recipe
            </span>
          )}
        </div>
      </div>

      <div className="final-preview-btns">
        <button className="btn-primary" onClick={onPost}>Post</button>
        <button className="btn-ghost" onClick={onBack}>Edit</button>
      </div>
    </div>
  );
}

// ── Root component ─────────────────────────────────────────────────────────────
export default function CreatePostModal() {
  const { popModal, addPost, setActiveTab, demoGalleryImages } = useApp();

  const [step, setStep] = useState(1);
  const [selectedImg, setSelectedImg] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [tagLocation, setTagLocation] = useState(false);
  const [shareStory, setShareStory] = useState(false);

  const handlePost = () => {
    addPost({
      image: selectedImg,
      imageFile: selectedFile,
      caption,
      recipeTag: selectedRecipe ? `${selectedRecipe.title} Recipe` : null,
      recipeId: selectedRecipe?.id || null,
    });
    popModal();
    setActiveTab('home');
  };

  if (step === 1) {
    return (
      <StepPhoto
        selectedImg={selectedImg}
        galleryImages={demoGalleryImages}
        onSelect={({ url, file }) => {
          setSelectedImg(url);
          setSelectedFile(file || null);
        }}
        onNext={() => setStep(2)}
        onClose={popModal}
      />
    );
  }

  if (step === 2) {
    return (
      <StepCaption
        selectedImg={selectedImg}
        galleryImages={demoGalleryImages}
        caption={caption} setCaption={setCaption}
        selectedRecipe={selectedRecipe} setSelectedRecipe={setSelectedRecipe}
        tagLocation={tagLocation} setTagLocation={setTagLocation}
        shareStory={shareStory} setShareStory={setShareStory}
        onBack={() => setStep(1)}
        onNext={() => setStep(3)}
      />
    );
  }

  return (
    <StepPreview
      selectedImg={selectedImg}
      galleryImages={demoGalleryImages}
      caption={caption}
      selectedRecipe={selectedRecipe}
      onBack={() => setStep(2)}
      onPost={handlePost}
    />
  );
}
