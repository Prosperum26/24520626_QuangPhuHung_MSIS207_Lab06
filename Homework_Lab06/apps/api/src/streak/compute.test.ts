import { computeStanding, computeStreak, summarize, TEAM, type MatchResult, type TeamRow } from './compute.js';

let day = 0;
const m = (scoreFor: number, scoreAgainst: number): MatchResult => {
  day += 1;
  return { opponent: `Đội ${day}`, scoreFor, scoreAgainst, playedAt: new Date(2026, 0, day) };
};

describe('computeStreak', () => {
  it('danh sách rỗng thì 0', () => {
    expect(computeStreak([])).toBe(0);
  });

  it('đếm thua liên tiếp từ trận mới nhất, không phụ thuộc thứ tự mảng', () => {
    const matches = [m(2, 0), m(0, 1), m(1, 3), m(0, 2)];
    expect(computeStreak(matches)).toBe(3);
    expect(computeStreak([...matches].reverse())).toBe(3);
  });

  it('hòa cắt chuỗi', () => {
    expect(computeStreak([m(0, 1), m(0, 1), m(1, 1)])).toBe(0);
    expect(computeStreak([m(0, 1), m(2, 2), m(0, 1)])).toBe(1);
  });
});

describe('computeStanding', () => {
  const others: TeamRow[] = [
    { name: 'A', played: 3, points: 9, goalDiff: 5 },
    { name: 'B', played: 3, points: 3, goalDiff: 0 },
    { name: 'C', played: 3, points: 0, goalDiff: -6 },
  ];

  it('chưa đá trận nào: đứng trên đội 0 điểm có hiệu số âm, delta 0', () => {
    expect(computeStanding(others, [])).toMatchObject({ position: 3, fromBottom: 2, delta: 0 });
  });

  it('bằng điểm thì xét hiệu số', () => {
    const { table } = computeStanding(others, [m(1, 0)]); // 3 điểm, HS +1 > B (HS 0)
    expect(table.map((row) => row.name)).toEqual(['A', TEAM, 'B', 'C']);
  });

  it('delta: thắng lên hạng (+1), thua vẫn hơn hiệu số thì giữ hạng (0), thua mất hiệu số thì tụt (-1)', () => {
    expect(computeStanding(others, [m(0, 1), m(2, 0)])).toMatchObject({ position: 2, delta: 1 });
    expect(computeStanding(others, [m(2, 0), m(0, 1)])).toMatchObject({ position: 2, delta: 0 });
    expect(computeStanding(others, [m(1, 0), m(0, 2)])).toMatchObject({ position: 3, fromBottom: 2, delta: -1 });
  });
});

describe('summarize', () => {
  it('trả 5 trận gần nhất, mới nhất trước', () => {
    const matches = Array.from({ length: 7 }, () => m(0, 1));
    const summary = summarize([], matches);
    expect(summary.streak).toBe(7);
    expect(summary.recent).toHaveLength(5);
    expect(summary.recent[0]).toMatchObject({ result: 'L', score: '0-1', opponent: 'Đội ' + day });
  });
});
