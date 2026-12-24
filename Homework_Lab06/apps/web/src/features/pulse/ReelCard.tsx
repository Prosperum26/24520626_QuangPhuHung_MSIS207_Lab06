import { useEffect, useRef, useState } from 'react';
import type { Reel } from '../../types/pulse';
import styles from './Pulse.module.css';

interface Props {
  reel: Reel;
  signed: boolean;
  onSign: (reelId: string) => void;
}

// Port từ Lab05 ReelCard: tự phát khi thấy ≥ 75% khung, dừng khi ra khỏi màn hình.
export function ReelCard({ reel, signed, onSign }: Props) {
  const containerRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        const video = videoRef.current;
        if (!video) return;
        // Trình duyệt có thể chặn autoplay: bắt lỗi của play(), không để promise reject trôi.
        if (entry?.isIntersecting) video.play().catch(() => setPlaying(false));
        else video.pause();
      },
      { threshold: 0.75 },
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => setPlaying(false));
    else video.pause();
  }

  return (
    <article ref={containerRef} className={styles.reel} aria-label={reel.title}>
      {/* Clip mẫu không có tiếng, không có lời nên không cần phụ đề. */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        ref={videoRef}
        className={styles.video}
        src={reel.videoUrl}
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <footer className={styles.lowerThird}>
        <p>{reel.player}</p>
        <h3>{reel.title}</h3>
        <div className={styles.actions}>
          <button type="button" aria-pressed={playing} onClick={togglePlayback}>
            {playing ? 'Tạm dừng' : 'Phát'}
          </button>
          <button type="button" aria-pressed={signed} onClick={() => onSign(reel._id)}>
            {signed ? 'Đã ký' : 'Ký kháng nghị'} ({reel.signatures})
          </button>
        </div>
      </footer>
    </article>
  );
}
