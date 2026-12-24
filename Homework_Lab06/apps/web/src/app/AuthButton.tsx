import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { useState } from 'react';
import { auth } from '../lib/firebase';
import { useAuthUser } from '../lib/useAuthUser';

// Đăng nhập Google popup (Firebase modular, như Lab05): không cần form mật khẩu.
export function AuthButton() {
  const user = useAuthUser();
  const [error, setError] = useState('');

  async function signIn() {
    if (!auth) {
      setError('Chưa cấu hình Firebase (thiếu VITE_FIREBASE_API_KEY).');
      return;
    }
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      setError('');
    } catch {
      setError('Không đăng nhập được. Thử lại.');
    }
  }

  if (user) {
    return (
      <p className="auth">
        <span>{user.email}</span>
        <button type="button" onClick={() => auth && void signOut(auth)}>
          Đăng xuất
        </button>
      </p>
    );
  }
  return (
    <div className="auth">
      <button type="button" onClick={() => void signIn()}>
        Đăng nhập bằng Google
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
