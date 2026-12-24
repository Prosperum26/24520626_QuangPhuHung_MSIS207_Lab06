import { StoriesCarousel } from '../../app/StoriesCarousel';
import type { StreakSummary } from '../../types/streak';
import { fanStories } from './fanStories';
import { MatchForm } from './MatchForm';
import styles from './Streak.module.css';
import { useStreak } from './useStreak';

const RESULT_LABEL = { W: 'Thắng', D: 'Hòa', L: 'Thua' } as const;

function deltaText(delta: number) {
  if (delta > 0) return `▲ lên ${delta} bậc sau trận gần nhất`;
  if (delta < 0) return `▼ tụt ${-delta} bậc sau trận gần nhất`;
  return 'Giữ nguyên hạng sau trận gần nhất';
}

function Summary({ summary }: { summary: StreakSummary }) {
  const { streak, standing, recent, team } = summary;
  return (
    <>
      {/* role="status": trình đọc màn hình đọc lại khi số liệu đổi qua Pusher. */}
      <section aria-label="Chuỗi thua hiện tại" className={styles.hero} role="status">
        <p className={styles.big}>{streak}</p>
        <p>trận thua liên tiếp</p>
        <p>
          Hạng {standing.position}/{standing.table.length} (thứ {standing.fromBottom} từ dưới lên). {deltaText(standing.delta)}
        </p>
      </section>

      <section aria-labelledby="recent-title">
        <h3 id="recent-title">5 trận gần nhất</h3>
        <ol className={styles.recent}>
          {recent.map((match) => (
            <li key={match.playedAt} data-result={match.result}>
              {RESULT_LABEL[match.result]} {match.score} trước {match.opponent}
            </li>
          ))}
        </ol>
      </section>

      <table className={styles.table}>
        <caption>Bảng xếp hạng</caption>
        <thead>
          <tr>
            <th scope="col">Hạng</th>
            <th scope="col">Đội</th>
            <th scope="col">Trận</th>
            <th scope="col">Hiệu số</th>
            <th scope="col">Điểm</th>
          </tr>
        </thead>
        <tbody>
          {standing.table.map((row) => (
            <tr key={row.name} aria-current={row.name === team ? 'true' : undefined}>
              <td>{row.position}</td>
              <th scope="row">{row.name}</th>
              <td>{row.played}</td>
              <td>{row.goalDiff}</td>
              <td>{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export function StreakPage() {
  const { summary, error, setSummary } = useStreak();
  return (
    <div className={styles.page}>
      <h2>Man Dan FC Streak Tracker</h2>
      {error && <p role="alert">{error}</p>}
      {summary ? <Summary summary={summary} /> : !error && <p role="status">Đang tải…</p>}
      <StoriesCarousel stories={fanStories} label="Phản ứng fan sau trận" />
      <MatchForm onSaved={setSummary} />
    </div>
  );
}
