import styles from './Pulse.module.css';
import { ReelCard } from './ReelCard';
import { usePetition } from './usePetition';
import { AgentPanel } from './webmcp/AgentPanel';
import { ConsentDialog } from './webmcp/ConsentDialog';
import { usePulseTools } from './webmcp/usePulseTools';

// Capstone Track A #JusticeForHimassTanVuu: reels dọc (scroll-snap) + ký petition realtime.
export function ReelsPage() {
  const { reels, error, signedIds, notice, sign } = usePetition();
  usePulseTools(sign);
  return (
    <div className={styles.page}>
      <h2>#JusticeForHimassTanVuu · Handcam Reels</h2>
      <p role="status">{notice}</p>
      {error && <p role="alert">{error}</p>}
      <section aria-label="Danh sách clip handcam" className={styles.feed}>
        {reels.map((reel) => (
          <ReelCard key={reel._id} reel={reel} signed={signedIds.has(reel._id)} onSign={(id) => void sign(id)} />
        ))}
      </section>
      <AgentPanel firstReelId={reels[0]?._id} />
      <ConsentDialog />
    </div>
  );
}
