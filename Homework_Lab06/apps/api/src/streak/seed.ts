import { Match } from '../models/Match.js';
import type { TeamRow } from './compute.js';

// Dữ liệu bịa cho bài tập (giải đấu 8 đội, ghi rõ trong report là giả lập).
export const OTHER_TEAMS: TeamRow[] = [
  { name: 'Saigon Stars', played: 10, points: 24, goalDiff: 14 },
  { name: 'Hanoi Hawks', played: 10, points: 21, goalDiff: 9 },
  { name: 'Da Nang Dolphins', played: 10, points: 19, goalDiff: 6 },
  { name: 'Hue Herons', played: 10, points: 17, goalDiff: 3 },
  { name: 'Can Tho Cranes', played: 10, points: 15, goalDiff: 0 },
  { name: 'Vung Tau Waves', played: 10, points: 13, goalDiff: -2 },
  { name: 'Nha Trang Tides', played: 10, points: 8, goalDiff: -12 },
];

// 10 trận: 3 thắng, 2 hòa, 5 thua, 4 trận cuối thua liên tiếp → 11 điểm, hạng 7/8 (thứ 2 từ dưới lên).
const RESULTS: [string, number, number][] = [
  ['Nha Trang Tides', 2, 0],
  ['Vung Tau Waves', 1, 0],
  ['Hue Herons', 1, 1],
  ['Saigon Stars', 0, 3],
  ['Can Tho Cranes', 2, 1],
  ['Da Nang Dolphins', 2, 2],
  ['Hanoi Hawks', 0, 2],
  ['Saigon Stars', 1, 2],
  ['Hue Herons', 0, 1],
  ['Can Tho Cranes', 1, 4],
];

export async function seedMatches() {
  if (await Match.exists({})) return;
  const start = Date.UTC(2026, 9, 1);
  await Match.insertMany(
    RESULTS.map(([opponent, scoreFor, scoreAgainst], index) => ({
      opponent,
      scoreFor,
      scoreAgainst,
      playedAt: new Date(start + index * 7 * 24 * 3600 * 1000),
      createdBy: 'seed',
    })),
  );
}
