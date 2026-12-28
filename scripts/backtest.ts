// How good are the predictions? Replays past World Cups with the app's default
// settings. For each match the engine only sees results from earlier days.
//   npm run backtest
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { analyzeFixture, predict } from "../lib/oracle";
import { parseResults } from "../lib/results";

const read = (f: string) => readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8");
const DEFAULTS = { historical: 0.65, form: 0.5, chaos: 0.2 }; // same as DEFAULT_SLIDERS in the app
const CUPS = [
  { year: "2018", knockoutsFrom: "2018-06-30" },
  { year: "2022", knockoutsFrom: "2022-12-03" },
  { year: "2026", knockoutsFrom: "2026-06-28" },
];

const shootoutWinner = new Map(
  read("shootouts.csv").trim().split("\n").slice(1).map((l): [string, string] => {
    const [date, home, away, winner] = l.split(",");
    return [`${date}|${home}|${away}`, winner];
  }),
);

export type Tally = { matches: number; correct: number; simple: number; brier: number; even: number };
const empty = (): Tally => ({ matches: 0, correct: 0, simple: 0, brier: 0, even: 0 });

export function backtest() {
  const rows = parseResults(read("results.csv"));
  return CUPS.map(({ year, knockoutsFrom }) => {
    const group = empty();
    const knockout = empty();
    for (const m of rows) {
      if (m.tournament !== "FIFA World Cup" || !m.date.startsWith(year)) continue;
      const ko = m.date >= knockoutsFrom;
      const analysis = analyzeFixture(rows.filter((r) => r.date < m.date), m.home, m.away);
      const p = predict(analysis, DEFAULTS, m.neutral, ko);

      // 0 = home side, 1 = draw, 2 = away side. A knockout tie goes to the shootout winner.
      const winner = ko ? shootoutWinner.get(`${m.date}|${m.home}|${m.away}`) : undefined;
      const actual =
        m.homeScore > m.awayScore || winner === m.home ? 0 : m.homeScore < m.awayScore || winner === m.away ? 2 : 1;

      const odds = [p.win, p.draw, p.loss];
      const evenOdds = ko ? [0.5, 0, 0.5] : [1 / 3, 1 / 3, 1 / 3];
      // Brier score: squared distance between the odds and what happened. Lower is better.
      const brier = (o: number[]) => o.reduce((s, x, i) => s + (x - (i === actual ? 1 : 0)) ** 2, 0);
      // The simple rule to beat: pick the side that wins more of its competitive matches.
      const simplePick = analysis.contextA.strength >= analysis.contextB.strength ? 0 : 2;

      const t = ko ? knockout : group;
      t.matches++;
      if (odds.indexOf(Math.max(...odds)) === actual) t.correct++;
      if (simplePick === actual) t.simple++;
      t.brier += brier(odds);
      t.even += brier(evenOdds);
    }
    const all = empty();
    for (const k of Object.keys(all) as (keyof Tally)[]) all[k] = group[k] + knockout[k];
    return { year, group, knockout, all };
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const { year, ...parts } of backtest()) {
    for (const [name, t] of Object.entries(parts)) {
      const avg = (x: number) => (x / t.matches).toFixed(3);
      console.log(
        `${year} ${name.padEnd(8)}  right ${t.correct}/${t.matches} (${Math.round((100 * t.correct) / t.matches)}%)` +
          `  simple rule ${t.simple}/${t.matches}  Brier ${avg(t.brier)}, even odds ${avg(t.even)}`,
      );
    }
  }
}
