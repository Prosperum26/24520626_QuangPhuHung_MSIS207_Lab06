import { Reel } from '../models/Reel.js';

// 4 clip handcam (dữ liệu bịa, file nằm ở apps/web/public/reels, chép từ Lab05).
const REELS = [
  { title: 'Handcam POV ván 1: kéo tâm thủ công', player: 'Himass' },
  { title: 'Handcam POV ván 2: không dùng macro', player: 'TanVuu' },
  { title: 'Handcam POV ván 3: độ giật bình thường', player: 'Himass' },
  { title: 'Handcam POV ván 4: so với mốc ban', player: 'TanVuu' },
];

export async function seedReels() {
  if (await Reel.exists({})) return;
  const start = Date.UTC(2026, 8, 20, 12);
  await Reel.insertMany(
    REELS.map((reel, index) => ({ ...reel, videoUrl: `/reels/clip-${index + 1}.mp4`, recordedAt: new Date(start + index * 3600 * 1000) })),
  );
}
