// Two checks on the learned model's percentages: do they come true, and how do
// they compare with bookmakers? Saves the results for the app.
//   npm run track-record
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { FEATURES, predictLearned } from "../lib/learned";
import { MODEL } from "../lib/model";
import { parseResults } from "../lib/results";
import { backtest, shootoutWinners } from "./backtest";
import { buildExamples, train } from "./training";

const read = (f: string) => readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8");
const CALIBRATION_FROM = "2018-01-01";
const CUP = { starts: "2026-06-11", knockoutsFrom: "2026-06-28" };

export function trackRecord() {
  const examples = buildExamples(parseResults(read("results.csv")));

  // 1. Trained on matches before 2018, tested on everything since. Each match gives
  // three percentages (win, draw, loss), sorted into ten groups.
  const early = train(examples, CALIBRATION_FROM);
  const groups = Array.from({ length: 10 }, () => ({ count: 0, said: 0, happened: 0 }));
  const later = examples.filter((e) => e.date >= CALIBRATION_FROM);
  for (const e of later) {
    const p = predictLearned(early, e.x, false);
    [p.win, p.draw, p.loss].forEach((v, i) => {
      const g = groups[Math.min(9, Math.floor(v * 10))];
      g.count++;
      g.said += v;
      if (i === e.y) g.happened++;
    });
  }
  const calibration = groups.map((g) => ({
    count: g.count,
    said: Number((g.said / g.count).toFixed(3)),
    happened: Number((g.happened / g.count).toFixed(3)),
  }));

  // 2. The 2026 World Cup against bookmaker odds, scored the same way.
  const odds = new Map(
    read("bookmaker-odds-2026.csv").trim().split("\n").slice(1).map((l): [string, number[]] => {
      const f = l.split(",");
      return [`${f[0]}|${f[1]}|${f[2]}`, f.slice(3, 6).map(Number)];
    }),
  );
  const winners = shootoutWinners();
  const model = train(examples, CUP.starts);
  const empty = () => ({ matches: 0, modelRight: 0, bookRight: 0, modelError: 0, bookError: 0 });
  const stages = { group: empty(), knockout: empty() };
  for (const { match: m, x } of examples) {
    const id = `${m.date}|${m.home}|${m.away}`;
    const price = odds.get(id);
    if (!price || m.tournament !== "FIFA World Cup") continue;
    const ko = m.date >= CUP.knockoutsFrom;
    const p = predictLearned(model, x, ko);
    // Decimal odds to percentages, with the bookmaker's margin removed.
    const raw = price.map((v) => 1 / v);
    const total = ko ? raw[0] + raw[2] : raw[0] + raw[1] + raw[2];
    const book = [raw[0] / total, ko ? 0 : raw[1] / total, raw[2] / total];
    const through = ko ? winners.get(id) : undefined;
    const actual =
      m.homeScore > m.awayScore || through === m.home ? 0 : m.homeScore < m.awayScore || through === m.away ? 2 : 1;
    const right = (o: number[]) => Number(o.indexOf(Math.max(...o)) === actual);
    const error = (o: number[]) => o.reduce((s, v, i) => s + (v - (i === actual ? 1 : 0)) ** 2, 0);
    const ours = [p.win, p.draw, p.loss];
    const t = ko ? stages.knockout : stages.group;
    t.matches++;
    t.modelRight += right(ours);
    t.bookRight += right(book);
    t.modelError += error(ours);
    t.bookError += error(book);
  }
  const { group: g, knockout: k } = stages;
  const all = {
    matches: g.matches + k.matches,
    modelRight: g.modelRight + k.modelRight,
    bookRight: g.bookRight + k.bookRight,
    modelError: g.modelError + k.modelError,
    bookError: g.bookError + k.bookError,
  };
  const average = (t: ReturnType<typeof empty>) => ({
    ...t,
    modelError: Number((t.modelError / t.matches).toFixed(3)),
    bookError: Number((t.bookError / t.matches).toFixed(3)),
  });
  // 3. How much each input usually moves the odds: its learned weight times how much
  // it varies from match to match, as a share of the total.
  const recent = examples.filter((e) => e.date >= "2000");
  const pull = FEATURES.slice(0, 4).map((_, i) => {
    const mean = recent.reduce((s, e) => s + e.x[i], 0) / recent.length;
    const spread = Math.sqrt(recent.reduce((s, e) => s + (e.x[i] - mean) ** 2, 0) / recent.length);
    return Math.abs(MODEL.weights[0][i + 1] - MODEL.weights[2][i + 1]) * spread;
  });
  const totalPull = pull.reduce((a, b) => a + b, 0);

  // 4. The three World Cup replays.
  const cups = backtest()
    .map(({ year, all: t }) => ({
      year,
      matches: t.matches,
      learned: t.learned.right,
      rules: t.rules.right,
      simple: t.simple.right,
    }))
    .toReversed();

  return {
    cups,
    influence: FEATURES.slice(0, 4).map((name, i) => ({ name, share: Number((pull[i] / totalPull).toFixed(2)) })),
    calibrationMatches: later.length,
    calibration,
    bookmakers: { group: average(g), knockout: average(k), all: average(all) },
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const record = trackRecord();
  writeFileSync(
    new URL("../lib/track-record.ts", import.meta.url),
    `// Written by \`npm run track-record\`. Don't edit by hand.\nexport const TRACK_RECORD = ${JSON.stringify(record, null, 2)};\n`,
  );
  console.log(JSON.stringify(record, null, 1));
}
