// How good are the predictions? Replays past World Cups with the app's default
// settings. For each match the engine only sees results from earlier days.
//   npm run backtest
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { analyzeFixture, predict } from "../lib/oracle";
import { predictLearned } from "../lib/learned";
import { parseResults } from "../lib/results";
import { buildExamples, train } from "./training";

const read = (f: string) => readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8");
const DEFAULTS = { historical: 0.65, form: 0.5, chaos: 0.2 }; // same as DEFAULT_SLIDERS in the app
const CUPS = [
  { year: "2018", starts: "2018-06-14", knockoutsFrom: "2018-06-30" },
  { year: "2022", starts: "2022-11-20", knockoutsFrom: "2022-12-03" },
  { year: "2026", starts: "2026-06-11", knockoutsFrom: "2026-06-28" },
];

export const shootoutWinners = () =>
  new Map(
    read("shootouts.csv").trim().split("\n").slice(1).map((l): [string, string] => {
      const [date, home, away, winner] = l.split(",");
      return [`${date}|${home}|${away}`, winner];
    }),
  );
const shootoutWinner = shootoutWinners();

/** Per method: matches called right, and the total Brier score (squared error; lower is better). */
type Score = { right: number; brier: number };
export type Tally = { matches: number; rules: Score; learned: Score; simple: Score; even: Score };
const METHODS = ["rules", "learned", "simple", "even"] as const;
const empty = (): Tally => ({
  matches: 0,
  rules: { right: 0, brier: 0 },
  learned: { right: 0, brier: 0 },
  simple: { right: 0, brier: 0 },
  even: { right: 0, brier: 0 },
});

export function backtest() {
  const rows = parseResults(read("results.csv"));
  const examples = buildExamples(rows);
  return CUPS.map(({ year, starts, knockoutsFrom }) => {
    // The learned model never sees a match from the tournament it is tested on,
    // though team ratings and form keep updating from one match day to the next.
    const model = train(examples, starts);
    const group = empty();
    const knockout = empty();
    for (const { match: m, x } of examples) {
      if (m.tournament !== "FIFA World Cup" || !m.date.startsWith(year)) continue;
      const ko = m.date >= knockoutsFrom;
      const analysis = analyzeFixture(rows.filter((r) => r.date < m.date), m.home, m.away);

      // 0 = home side, 1 = draw, 2 = away side. A knockout tie goes to the shootout winner.
      const winner = ko ? shootoutWinner.get(`${m.date}|${m.home}|${m.away}`) : undefined;
      const actual =
        m.homeScore > m.awayScore || winner === m.home ? 0 : m.homeScore < m.awayScore || winner === m.away ? 2 : 1;

      const rules = predict(analysis, DEFAULTS, m.neutral, ko);
      const learned = predictLearned(model, x, ko);
      const homeBetter = analysis.contextA.strength >= analysis.contextB.strength;
      const odds = {
        rules: [rules.win, rules.draw, rules.loss],
        learned: [learned.win, learned.draw, learned.loss],
        // The simple rule: pick the side that wins more of its competitive matches.
        simple: homeBetter ? [1, 0, 0] : [0, 0, 1],
        even: ko ? [0.5, 0, 0.5] : [1 / 3, 1 / 3, 1 / 3],
      };
      const t = ko ? knockout : group;
      t.matches++;
      for (const k of METHODS) {
        if (odds[k].indexOf(Math.max(...odds[k])) === actual) t[k].right++;
        t[k].brier += odds[k].reduce((s, p, i) => s + (p - (i === actual ? 1 : 0)) ** 2, 0);
      }
    }
    const all = empty();
    for (const part of [group, knockout]) {
      all.matches += part.matches;
      for (const k of METHODS) {
        all[k].right += part[k].right;
        all[k].brier += part[k].brier;
      }
    }
    return { year, group, knockout, all };
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const { year, ...parts } of backtest()) {
    for (const [name, t] of Object.entries(parts)) {
      const err = (s: Score) => (s.brier / t.matches).toFixed(3);
      console.log(
        `${year} ${name.padEnd(8)} of ${String(t.matches).padStart(3)}` +
          `  rules ${t.rules.right} (${err(t.rules)})  learned ${t.learned.right} (${err(t.learned)})` +
          `  simple rule ${t.simple.right}  even odds (${err(t.even)})`,
      );
    }
  }
}
