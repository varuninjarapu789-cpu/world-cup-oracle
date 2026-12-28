// Predictions published before kick-off, and how they turned out.
import { features, predictLearned, replay } from "./learned";
import { MODEL } from "./model";
import type { MatchRow } from "./oracle";

export type Published = {
  date: string;
  home: string;
  away: string;
  competition: string;
  neutral: boolean;
  win: number;
  draw: number;
  loss: number;
  updated: string; // the day these odds were last calculated
  score: string; // "2-1" once played, otherwise empty
};

const COLUMNS = "date,home_team,away_team,competition,neutral,home_win,draw,away_win,updated,score";

const lines = (csv: string) => csv.trim().split("\n").slice(1).filter(Boolean).map((l) => l.split(","));

export function parsePublished(csv: string): Published[] {
  return lines(csv).map(([date, home, away, competition, neutral, win, draw, loss, updated, score]) => ({
    date, home, away, competition, neutral: neutral === "TRUE",
    win: Number(win), draw: Number(draw), loss: Number(loss), updated, score: score ?? "",
  }));
}

export function formatPublished(rows: Published[]): string {
  const body = rows.map((r) =>
    [r.date, r.home, r.away, r.competition, r.neutral ? "TRUE" : "FALSE", r.win.toFixed(3), r.draw.toFixed(3),
      r.loss.toFixed(3), r.updated, r.score].join(","),
  );
  return [COLUMNS, ...body].join("\n") + "\n";
}

const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

/**
 * Updates the odds until the day before each match. From match day on, a
 * prediction is never changed: only its score is filled in. A match that has no
 * published prediction by then is left out rather than added late.
 */
export function updatePublished(
  published: Published[],
  fixturesCsv: string,
  results: MatchRow[],
  today: string,
): Published[] {
  const key = (r: { date: string; home: string; away: string }) => `${r.date}|${r.home}|${r.away}`;
  const before = new Map(published.map((p) => [key(p), p]));
  const fixtures = lines(fixturesCsv).map(([date, home, away, competition, neutral]) => ({
    date, home, away, competition, neutral: neutral === "TRUE",
  }));
  const history = replay(results.filter((r) => r.date < today));
  const out: Published[] = [];

  for (const f of fixtures) {
    const old = before.get(key(f));
    before.delete(key(f));
    if (f.date > today) {
      const p = predictLearned(MODEL, features(history, f.home, f.away, f.neutral ? 0 : 1), false);
      const next = { ...f, win: p.win, draw: p.draw, loss: p.loss, updated: today, score: "" };
      const same = old && formatPublished([{ ...old, updated: today }]) === formatPublished([next]);
      // Unchanged odds keep their date for a week. The weekly re-check also stops
      // GitHub from switching off the nightly job on a quiet repository.
      out.push(same && daysBetween(old.updated, today) < 7 ? old : next);
    } else if (old) {
      out.push(withScore(old, results));
    }
  }
  // Keep the record of anything removed from the fixture list once it has been played.
  for (const old of before.values()) if (old.date <= today) out.push(withScore(old, results));
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

function withScore(p: Published, results: MatchRow[]): Published {
  if (p.score) return p;
  const m = results.find(
    (r) => r.home === p.home && r.away === p.away && Math.abs(daysBetween(r.date, p.date)) <= 1,
  );
  return m ? { ...p, score: `${m.homeScore}-${m.awayScore}` } : p;
}

/** Was the most likely outcome the one that happened? Null until the match is played. */
export function wasRight(p: Published): boolean | null {
  if (!p.score) return null;
  const [h, a] = p.score.split("-").map(Number);
  const odds = [p.win, p.draw, p.loss];
  return odds.indexOf(Math.max(...odds)) === (h > a ? 0 : h === a ? 1 : 2);
}
