import { useId, useState, type FormEvent } from 'react';
import { postMatch } from '../../lib/api';
import { auth } from '../../lib/firebase';
import { MatchInputSchema, type StreakSummary } from '../../types/streak';
import styles from './Streak.module.css';

// Nhập kết quả trận (cần đăng nhập). API đẩy bản tóm tắt mới cho mọi tab qua Pusher.
export function MatchForm({ onSaved }: { onSaved: (summary: StreakSummary) => void }) {
  const ids = { opponent: useId(), scoreFor: useId(), scoreAgainst: useId() };
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const parsed = MatchInputSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? 'Dữ liệu không hợp lệ');
    const user = auth?.currentUser;
    if (!user) return setError('Hãy đăng nhập trước khi nhập kết quả.');
    setError('');
    setBusy(true);
    try {
      onSaved(await postMatch(await user.getIdToken(), parsed.data));
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không lưu được kết quả');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={styles.form} aria-label="Nhập kết quả trận">
      <label htmlFor={ids.opponent}>Đối thủ</label>
      <input id={ids.opponent} name="opponent" type="text" />
      <label htmlFor={ids.scoreFor}>Man Dan FC ghi</label>
      <input id={ids.scoreFor} name="scoreFor" type="number" min={0} inputMode="numeric" />
      <label htmlFor={ids.scoreAgainst}>Đối thủ ghi</label>
      <input id={ids.scoreAgainst} name="scoreAgainst" type="number" min={0} inputMode="numeric" />
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={busy}>
        {busy ? 'Đang lưu…' : 'Lưu kết quả'}
      </button>
    </form>
  );
}
