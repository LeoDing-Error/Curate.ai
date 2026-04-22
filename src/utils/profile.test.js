import {
  buildProfileUpdate,
  normalizeProfileSharing,
  sanitizeProfileUsername,
} from './profile';

describe('profile utilities', () => {
  test('sanitizes usernames to lowercase underscore handles', () => {
    expect(sanitizeProfileUsername(' Alex Brews! 2026 ')).toBe('alex_brews_2026');
    expect(sanitizeProfileUsername('___')).toBe('');
  });

  test('fills missing sharing settings with visible defaults', () => {
    expect(normalizeProfileSharing({ showEmail: false })).toEqual({
      showName: true,
      showBio: true,
      showEmail: false,
    });
  });

  test('builds a trimmed profile update without losing existing profile fields', () => {
    const currentUser = {
      id: 'user_alex',
      name: 'Alex',
      username: 'alex_brews',
      bio: 'Old bio',
      email: 'alex@example.com',
      followers: 12,
      sharing: { showName: false },
    };

    expect(
      buildProfileUpdate(currentUser, {
        name: '  Alex Morgan  ',
        username: ' Alex Brews! ',
        bio: '  Coffee notes  ',
        sharing: { showEmail: false },
      })
    ).toEqual({
      id: 'user_alex',
      name: 'Alex Morgan',
      username: 'alex_brews',
      bio: 'Coffee notes',
      email: 'alex@example.com',
      followers: 12,
      sharing: {
        showName: true,
        showBio: true,
        showEmail: false,
      },
    });
  });

  test('omits transient avatar file values from the profile update', () => {
    expect(
      buildProfileUpdate(
        { id: 'user_alex', name: 'Alex', username: 'alex_brews', bio: '' },
        { avatarFile: { name: 'avatar.png' } }
      )
    ).not.toHaveProperty('avatarFile');
  });

  test('preserves existing sharing settings when sharing is omitted', () => {
    expect(
      buildProfileUpdate(
        {
          name: 'Alex',
          username: 'alex_brews',
          bio: '',
          sharing: { showName: false, showBio: true, showEmail: false },
        },
        { bio: 'New bio' }
      ).sharing
    ).toEqual({
      showName: false,
      showBio: true,
      showEmail: false,
    });
  });
});
