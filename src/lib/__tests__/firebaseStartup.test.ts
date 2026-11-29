// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockGetDocFromServer = vi.fn();

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({})),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({ currentUser: null })),
  GoogleAuthProvider: vi.fn(),
  signInWithPopup: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  doc: vi.fn((_db, col, id) => `${col}/${id}`),
  getDocFromServer: mockGetDocFromServer,
}));

describe('Firebase LocalStorage-First Boot Behavior', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  it('does NOT query Firestore automatically on module startup when running in localStorage mode', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    await import('../firebase');

    expect(mockGetDocFromServer).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('returns false gracefully without throwing when testConnection encounters an offline error', async () => {
    mockGetDocFromServer.mockRejectedValueOnce(new Error('Failed to get document because the client is offline.'));
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { testConnection } = await import('../firebase');
    const result = await testConnection();

    expect(mockGetDocFromServer).toHaveBeenCalledTimes(1);
    expect(result).toBe(false);
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });
});
