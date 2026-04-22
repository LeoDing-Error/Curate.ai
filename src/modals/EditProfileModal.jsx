import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { normalizeProfileSharing, sanitizeProfileUsername } from '../utils/profile';
import './EditProfileModal.css';

const PersonIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none"
    stroke="var(--text-muted)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const CameraIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
);

export default function EditProfileModal() {
  const { user, popModal, updateUserProfile } = useApp();
  const fileRef = useRef(null);
  const objectUrlRef = useRef('');

  const [name, setName] = useState(user.name || '');
  const [username, setUsername] = useState(user.username || '');
  const [bio, setBio] = useState(user.bio || '');
  const [avatarPreview, setAvatarPreview] = useState(user.avatar || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [sharing, setSharing] = useState(() => normalizeProfileSharing(user.sharing));
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const normalizedName = name.trim();
  const normalizedUsername = sanitizeProfileUsername(username);
  const canSave = Boolean(normalizedName && normalizedUsername && !isSaving);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }

    const objectUrl = URL.createObjectURL(file);
    objectUrlRef.current = objectUrl;
    setAvatarFile(file);
    setAvatarPreview(objectUrl);
  };

  const handleCancel = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    popModal();
  };

  const handleSave = async () => {
    if (!canSave) return;

    setError('');
    setIsSaving(true);
    try {
      await updateUserProfile({
        name,
        username,
        bio,
        avatar: avatarPreview || null,
        avatarFile,
        sharing,
      });
      popModal();
    } catch (saveError) {
      setError(saveError?.message || 'Unable to save profile changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const updateSharing = (key) => {
    setSharing((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div className="modal-screen edit-profile-modal">
      <div className="modal-header">
        <button className="modal-close-btn edit-profile-text-btn" onClick={handleCancel}>
          Cancel
        </button>
        <h3>Edit Profile</h3>
        <button className="modal-next-btn" disabled={!canSave} onClick={handleSave}>
          {isSaving ? 'Saving...' : 'Save'}
        </button>
      </div>

      <div className="edit-profile-scroll">
        <div className="edit-photo-block">
          <button
            className="edit-photo-preview"
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label="Change profile photo"
          >
            {avatarPreview ? (
              <img src={avatarPreview} alt="Profile preview" />
            ) : (
              <PersonIcon />
            )}
            <span className="edit-photo-badge"><CameraIcon /></span>
          </button>
          <button className="edit-photo-link" type="button" onClick={() => fileRef.current?.click()}>
            Change Profile Photo
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="edit-profile-file-input"
            onChange={handleFileChange}
          />
        </div>

        {error ? <p className="edit-profile-error">{error}</p> : null}

        <form className="edit-profile-form" onSubmit={(event) => { event.preventDefault(); void handleSave(); }}>
          <label className="edit-profile-field">
            <span>Name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
            />
          </label>

          <label className="edit-profile-field">
            <span>Username</span>
            <input
              value={username}
              onChange={(event) => setUsername(sanitizeProfileUsername(event.target.value))}
              placeholder="username"
              autoCapitalize="none"
            />
          </label>

          <label className="edit-profile-field">
            <span>Bio</span>
            <textarea
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="Share a little about your cafe style"
              maxLength={160}
            />
          </label>
        </form>

        <section className="edit-sharing-section">
          <div className="edit-section-heading">
            <h4>Personal Information Sharing</h4>
          </div>

          {[
            ['showName', 'Show name on profile'],
            ['showBio', 'Show bio on profile'],
            ['showEmail', 'Show email on profile'],
          ].map(([key, label]) => (
            <div className="edit-sharing-row" key={key}>
              <span>{label}</span>
              <button
                type="button"
                className={`toggle ${sharing[key] ? 'on' : ''}`}
                onClick={() => updateSharing(key)}
                aria-pressed={sharing[key]}
              />
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
