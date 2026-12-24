// HW3 (slide 21): hàm thuần, không đụng DB, để test biên dễ.
export interface MatchResult {
  opponent: string;
  scoreFor: number;
  scoreAgainst: number;
  playedAt: Date;
}

export interface TeamRow {
  name: string;
  played: number;
  points: number;
  goalDiff: number;
}

export const TEAM = 'Man Dan FC';

export const outcome = (m: MatchResult) => (m.scoreFor > m.scoreAgainst ? 'W' : m.scoreFor < m.scoreAgainst ? 'L' : 'D');

const newestFirst = (matches: MatchResult[]) => [...matches].sort((a, b) => b.playedAt.getTime() - a.playedAt.getTime());

// Chuỗi thua liên tiếp tính từ trận gần nhất; hòa hoặc thắng là cắt chuỗi.
export function computeStreak(matches: MatchResult[]) {
  let streak = 0;
  for (const match of newestFirst(matches)) {
    if (outcome(match) !== 'L') break;
    streak += 1;
  }
  return streak;
}

export function teamRow(matches: MatchResult[]): TeamRow {
  const points = matches.reduce((sum, m) => sum + { W: 3, D: 1, L: 0 }[outcome(m)], 0);
  const goalDiff = matches.reduce((sum, m) => sum + m.scoreFor - m.scoreAgainst, 0);
  return { name: TEAM, played: matches.length, points, goalDiff };
}

// Xếp theo điểm, rồi hiệu số, rồi tên (để thứ tự luôn ổn định khi bằng nhau).
function rank(rows: TeamRow[]) {
  return [...rows]
    .sort((a, b) => b.points - a.points || b.goalDiff - a.goalDiff || a.name.localeCompare(b.name))
    .map((row, index) => ({ ...row, position: index + 1 }));
}

// Hạng hiện tại, "thứ mấy từ dưới lên" và delta so với trước trận gần nhất (dương = lên hạng).
export function computeStanding(others: TeamRow[], matches: MatchResult[]) {
  const sorted = newestFirst(matches);
  const positionOf = (list: MatchResult[]) => rank([...others, teamRow(list)]).find((row) => row.name === TEAM)?.position ?? 0;
  const table = rank([...others, teamRow(sorted)]);
  const position = positionOf(sorted);
  const previous = sorted.length ? positionOf(sorted.slice(1)) : position;
  return { table, position, fromBottom: table.length - position + 1, delta: previous - position };
}

export function summarize(others: TeamRow[], matches: MatchResult[]) {
  const recent = newestFirst(matches).slice(0, 5);
  return {
    team: TEAM,
    streak: computeStreak(matches),
    recent: recent.map((m) => ({ opponent: m.opponent, score: `${m.scoreFor}-${m.scoreAgainst}`, result: outcome(m), playedAt: m.playedAt.toISOString() })),
    standing: computeStanding(others, matches),
  };
}
export type StreakSummary = ReturnType<typeof summarize>;
