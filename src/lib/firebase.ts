import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  inMemoryPersistence,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type Auth,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function createSafeAuth(): Auth {
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    try {
      return initializeAuth(app, { persistence: inMemoryPersistence });
    } catch {
      return getAuth(app);
    }
  }
  return getAuth(app);
}

export const auth = createSafeAuth();
export const googleAuthProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => signInWithPopup(auth, googleAuthProvider);
export const logOut = () => signOut(auth);

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User must be signed in.');
  }
  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}

export async function optionalAuthFetch(input: string, init: RequestInit = {}): Promise<Response> {
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    throw new Error('Static offline mode');
  }
  await auth.authStateReady();
  const user = auth.currentUser;
  const headers = new Headers(init.headers);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (user) {
    try {
      const token = await user.getIdToken();
      headers.set('Authorization', `Bearer ${token}`);
    } catch {
      // Proceed unauthenticated if token refresh fails
    }
  }
  return fetch(input, { ...init, headers });
}
