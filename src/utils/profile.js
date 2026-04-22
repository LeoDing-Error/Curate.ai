export const DEFAULT_PROFILE_SHARING = {
  showName: true,
  showBio: true,
  showEmail: true,
};

export function sanitizeProfileUsername(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function normalizeProfileSharing(value = {}) {
  return {
    ...DEFAULT_PROFILE_SHARING,
    ...(value || {}),
  };
}

export function buildProfileUpdate(currentUser = {}, values = {}) {
  const { avatarFile, ...profileValues } = values;
  const nextProfile = {
    ...currentUser,
    ...profileValues,
    name: String(profileValues.name ?? currentUser.name ?? '').trim(),
    username: sanitizeProfileUsername(profileValues.username ?? currentUser.username),
    bio: String(profileValues.bio ?? currentUser.bio ?? '').trim(),
    sharing: normalizeProfileSharing(profileValues.sharing ?? currentUser.sharing),
  };

  if ('avatar' in profileValues || 'avatar' in currentUser) {
    nextProfile.avatar = profileValues.avatar ?? currentUser.avatar ?? null;
  }

  return nextProfile;
}
