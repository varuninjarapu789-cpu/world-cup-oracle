// The learned model: a team-strength rating plus a logistic regression whose
// weights come from past matches (see scripts/train.ts), not from hand-picked rules.
import type { MatchRow, Prediction } from "./oracle";

/** What the model looks at, always as team A minus team B. */
export const FEATURES = ["rating", "home", "form", "headToHead", "ratingGap"] as const;

/** Weights for [win, draw, loss]; each row is [constant, ...FEATURES]. */
export type Model = { weights: number[][]; trainedThrough: string; matches: number };

type Team = { rating: number; margins: number[] };
export type History = { teams: Map<string, Team>; pairs: Map<string, { sum: number; n: number }> };

const START_RATING = 1500;
const HOME_RATING = 100; // rating points for playing at home
const FORM_MATCHES = 10;
const clamp = (x: number, m: number) => Math.max(-m, Math.min(m, x));

// How much one result can move a rating. These are the published World Football
// Elo values, not tuned here.
const CONTINENTAL = new Set([
  "UEFA Euro", "Copa América", "African Cup of Nations", "AFC Asian Cup", "Gold Cup",
  "CONCACAF Championship", "Oceania Nations Cup", "Confederations Cup",
]);
function importance(t: string): number {
  if (t === "FIFA World Cup") return 60;
  if (CONTINENTAL.has(t)) return 50;
  if (t.includes("qualification") || t.includes("Nations League")) return 40;
  return t === "Friendly" ? 20 : 30;
}

export const newHistory = (): History => ({ teams: new Map(), pairs: new Map() });

const teamOf = (h: History, name: string): Team => h.teams.get(name) ?? { rating: START_RATING, margins: [] };
const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);

/** Adds one result. Call in date order. */
export function addResult(h: History, m: MatchRow): void {
  const a = teamOf(h, m.home);
  const b = teamOf(h, m.away);
  const margin = m.homeScore - m.awayScore;
  const expected = 1 / (1 + 10 ** (-(a.rating - b.rating + (m.neutral ? 0 : HOME_RATING)) / 400));
  const actual = margin > 0 ? 1 : margin < 0 ? 0 : 0.5;
  const size = Math.abs(margin);
  const marginBoost = size <= 1 ? 1 : size === 2 ? 1.5 : (11 + size) / 8;
  const change = importance(m.tournament) * marginBoost * (actual - expected);
  const push = (t: Team, gd: number) => [...t.margins, clamp(gd, 3)].slice(-FORM_MATCHES);
  h.teams.set(m.home, { rating: a.rating + change, margins: push(a, margin) });
  h.teams.set(m.away, { rating: b.rating - change, margins: push(b, -margin) });

  const flip = m.home > m.away;
  const key = flip ? `${m.away}|${m.home}` : `${m.home}|${m.away}`;
  const p = h.pairs.get(key) ?? { sum: 0, n: 0 };
  h.pairs.set(key, { sum: p.sum + clamp(flip ? -margin : margin, 3), n: p.n + 1 });
}

/** home: 1 if A hosts, -1 if B hosts, 0 on neutral ground. */
export function features(h: History, a: string, b: string, home: number): number[] {
  const A = teamOf(h, a);
  const B = teamOf(h, b);
  const pair = h.pairs.get(a < b ? `${a}|${b}` : `${b}|${a}`) ?? { sum: 0, n: 0 };
  // Five imaginary draws keep one old thrashing from counting as a trend.
  const h2h = ((a < b ? 1 : -1) * pair.sum) / (pair.n + 5);
  const rating = (A.rating - B.rating) / 400;
  return [rating, home, mean(A.margins) - mean(B.margins), h2h, Math.abs(rating + home * (HOME_RATING / 400))];
}

export function predictLearned(model: Model, x: number[], knockout: boolean): Prediction {
  const z = model.weights.map((w) => w[0] + x.reduce((s, v, i) => s + v * w[i + 1], 0));
  const top = Math.max(...z);
  const e = z.map((v) => Math.exp(v - top));
  const sum = e[0] + e[1] + e[2];
  const [win, draw, loss] = e.map((v) => v / sum);
  if (!knockout) return { win, draw, loss };
  // Someone has to go through: share the draw in proportion to each side's chance of winning.
  return { win: win / (win + loss), draw: 0, loss: loss / (win + loss) };
}

export function replay(rows: MatchRow[]): History {
  const h = newHistory();
  for (const m of rows.toSorted((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))) addResult(h, m);
  return h;
}

/** What the page needs to run and explain the learned model for one pair of teams. */
export type LearnedInputs = {
  neutral: number[];
  aHosts: number[];
  ratings: [number, number];
  margins: [number, number]; // average goal margin over the last 10 matches
};

export function learnedInputs(h: History, a: string, b: string): LearnedInputs {
  const A = teamOf(h, a);
  const B = teamOf(h, b);
  return {
    neutral: features(h, a, b, 0),
    aHosts: features(h, a, b, 1),
    ratings: [A.rating, B.rating],
    margins: [mean(A.margins), mean(B.margins)],
  };
}
