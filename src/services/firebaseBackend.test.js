import { normalizeUserState } from './firebaseBackend';

describe('Firebase user state normalization', () => {
  test('keeps a stored profile username when auth data comes from an email login', () => {
    const state = normalizeUserState(
      'uid_123',
      {
        profile: {
          id: 'uid_123',
          username: 'custom_handle',
          name: 'Custom Name',
          email: 'alex@example.com',
        },
      },
      {
        username: 'alex',
        name: 'Alex From Auth',
        email: 'alex@example.com',
      }
    );

    expect(state.profile.username).toBe('custom_handle');
    expect(state.profile.name).toBe('Custom Name');
    expect(state.profile.email).toBe('alex@example.com');
  });
});
