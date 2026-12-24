import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getPetition, getStreak } from '../../lib/api';
import { usePusherEvent } from '../../lib/usePusherEvent';
import { SignedSchema } from '../../types/pulse';
import { StreakSummarySchema } from '../../types/streak';
import styles from './Pulse.module.css';

// Capstone M1 (slide 40): hub 2 track, số liệu live qua Pusher.
export function HubPage() {
  const [total, setTotal] = useState<number | null>(null);
  const [streak, setStreak] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    // Một nguồn lỗi không làm hỏng thẻ còn lại.
    getPetition(controller.signal).then(({ total }) => setTotal(total), () => {});
    getStreak(controller.signal).then(({ streak }) => setStreak(streak), () => {});
    return () => controller.abort();
  }, []);

  usePusherEvent('petition', 'signed', SignedSchema, (data) => setTotal(data.total));
  usePusherEvent('streak', 'updated', StreakSummarySchema, (data) => setStreak(data.streak));

  const show = (value: number | null) => (value === null ? '–' : value);
  return (
    <div className={styles.page}>
      <h2>S3T Pulse: Verified Civic &amp; Media Hub</h2>
      <button type="button" aria-label="Bật thông báo khi có chữ ký mới">
        <span aria-hidden="true">🔔</span>
      </button>
      <div className={styles.cards}>
        <section aria-labelledby="track-a" className={styles.card}>
          <h3 id="track-a">Track A · #JusticeForHimassTanVuu</h3>
          <p className={styles.stat} aria-live="polite">
            {show(total)}
          </p>
          <p>chữ ký kháng nghị</p>
          <Link to="/pulse/reels">Xem handcam reels và ký</Link>
        </section>
        <section aria-labelledby="track-b" className={styles.card}>
          <h3 id="track-b">Track B · Man Dan FC</h3>
          <p className={styles.stat} aria-live="polite">
            {show(streak)}
          </p>
          <p>trận thua liên tiếp</p>
          <Link to="/streak">Mở streak tracker</Link>
        </section>
      </div>
    </div>
  );
}
