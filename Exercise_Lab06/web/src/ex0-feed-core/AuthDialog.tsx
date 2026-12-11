import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { useId, useRef, useState, type FormEvent } from 'react';
import { auth } from '../lib/firebase';
import { useAuthUser } from '../lib/useAuthUser';
import { CredentialsSchema } from '../types/post';
import styles from './Ex0.module.css';

export function AuthDialog() {
  const user = useAuthUser();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const emailId = useId();
  const passwordId = useId();
  const titleId = useId();
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const parsed = CredentialsSchema.safeParse({ email: data.get('email'), password: data.get('password') });
    if (!parsed.success) {
      setError(parsed.error.issues.map((issue) => issue.message).join('. '));
      return;
    }
    if (!auth) {
      setError('Chưa cấu hình Firebase (thiếu VITE_FIREBASE_API_KEY).');
      return;
    }
    const { email, password } = parsed.data;
    const action = data.get('register') ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
    try {
      await action(auth, email, password);
      setError('');
      dialogRef.current?.close();
    } catch {
      setError('Không đăng nhập được. Kiểm tra email và mật khẩu.');
    }
  }

  if (user) {
    return (
      <p className={styles.row}>
        <span>{user.email}</span>
        <button type="button" onClick={() => auth && void signOut(auth)}>
          Đăng xuất
        </button>
      </p>
    );
  }

  return (
    <>
      <button type="button" onClick={() => dialogRef.current?.showModal()}>
        Đăng nhập
      </button>
      <dialog ref={dialogRef} aria-labelledby={titleId} className={styles.dialog}>
        <h3 id={titleId}>Đăng nhập</h3>
        <form onSubmit={handleSubmit} noValidate className={styles.form}>
          <label htmlFor={emailId}>Email</label>
          <input id={emailId} name="email" type="email" autoComplete="email" />
          <label htmlFor={passwordId}>Mật khẩu</label>
          <input id={passwordId} name="password" type="password" autoComplete="current-password" />
          <label className={styles.row}>
            <input name="register" type="checkbox" /> Tạo tài khoản mới
          </label>
          {error && <p role="alert">{error}</p>}
          <div className={styles.row}>
            <button type="submit">Gửi</button>
            <button type="button" onClick={() => dialogRef.current?.close()}>
              Đóng
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
