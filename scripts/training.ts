// Fits the learned model's weights to past matches.
import { addResult, features, newHistory, type Model } from "../lib/learned";
import type { MatchRow } from "../lib/oracle";

export type Example = { date: string; x: number[]; y: number; match: MatchRow };

/** One example per match, described only by what was known before that day. */
export function buildExamples(rows: MatchRow[]): Example[] {
  const sorted = rows.toSorted((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const h = newHistory();
  const out: Example[] = [];
  for (let i = 0; i < sorted.length; ) {
    let j = i;
    while (j < sorted.length && sorted[j].date === sorted[i].date) j++;
    const day = sorted.slice(i, j);
    for (const m of day) {
      const y = m.homeScore > m.awayScore ? 0 : m.homeScore === m.awayScore ? 1 : 2;
      out.push({ date: m.date, x: features(h, m.home, m.away, m.neutral ? 0 : 1), y, match: m });
    }
    for (const m of day) addResult(h, m);
    i = j;
  }
  return out;
}

// Chosen on competitive matches from 2010 to 2017, never on World Cup results.
// Starting in 1950, 1980 or 1990 scored almost the same.
const TRAIN_FROM = "2000";

/** Logistic regression by gradient descent with momentum. No randomness, so results repeat exactly. */
export function train(examples: Example[], before: string): Model {
  const used = examples.filter((e) => e.date >= TRAIN_FROM && e.date < before);
  const n = used.length * 2;
  const D = used[0].x.length + 1;
  const X = new Float64Array(n * D);
  const Y = new Uint8Array(n);
  used.forEach((e, i) => {
    // Every match is shown from both sides, so listing a team first can't matter.
    const mirrored = e.x.map((v, k) => (k === e.x.length - 1 ? v : -v));
    X.set([1, ...e.x], 2 * i * D);
    X.set([1, ...mirrored], (2 * i + 1) * D);
    Y[2 * i] = e.y;
    Y[2 * i + 1] = 2 - e.y;
  });
  const W = new Float64Array(3 * D);
  const V = new Float64Array(3 * D);
  const G = new Float64Array(3 * D);
  for (let step = 0; step < 600; step++) {
    G.fill(0);
    for (let i = 0; i < n; i++) {
      const z = [0, 0, 0];
      for (let c = 0; c < 3; c++) for (let d = 0; d < D; d++) z[c] += W[c * D + d] * X[i * D + d];
      const top = Math.max(z[0], z[1], z[2]);
      const e = [Math.exp(z[0] - top), Math.exp(z[1] - top), Math.exp(z[2] - top)];
      const sum = e[0] + e[1] + e[2];
      for (let c = 0; c < 3; c++) {
        const err = (e[c] / sum - (Y[i] === c ? 1 : 0)) / n;
        for (let d = 0; d < D; d++) G[c * D + d] += err * X[i * D + d];
      }
    }
    for (let k = 0; k < W.length; k++) {
      V[k] = 0.9 * V[k] - 0.3 * G[k];
      W[k] += V[k];
    }
  }
  const weights = [0, 1, 2].map((c) => Array.from(W.subarray(c * D, (c + 1) * D)));
  return { weights, trainedThrough: used[used.length - 1].date, matches: used.length };
}
