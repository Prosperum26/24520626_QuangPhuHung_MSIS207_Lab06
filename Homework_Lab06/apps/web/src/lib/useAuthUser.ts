import { onAuthStateChanged, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { auth } from './firebase';

export function useAuthUser() {
  const [user, setUser] = useState<User | null>(null);

  // Deps rỗng: đăng ký một lần (sửa bug useEffect([user, username]) của lab cũ, slide 7).
  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, setUser);
  }, []);

  return user;
}
