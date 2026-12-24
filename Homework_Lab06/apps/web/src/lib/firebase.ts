import { initializeApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

// Firebase modular. Thiếu .env thì auth = null để app vẫn chạy.
const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;

export const auth: Auth | null = apiKey
  ? getAuth(
      initializeApp({
        apiKey,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID,
      }),
    )
  : null;
