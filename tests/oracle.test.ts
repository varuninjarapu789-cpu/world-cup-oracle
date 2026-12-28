import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildDataset, buildFixture } from "../lib/fixture";
import { addResult, features, newHistory, predictLearned } from "../lib/learned";
import { MODEL } from "../lib/model";
import { predict } from "../lib/oracle";
import { getUniqueTeams } from "../lib/results";
import { backtest } from "../scripts/backtest";

const csv = readFileSync(new URL("../data/results.csv", import.meta.url), "utf8");
const data = buildDataset(csv);
const { rows } = data;
const fx = (a: string, b: string) => buildFixture(data, a, b);
const w = { historical: 0.65, form: 0.5, chaos: 0.2 };
const sum = (p: { win: number; draw: number; loss: number }) => p.win + p.draw + p.loss;
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test("odds always add up to 100% and stay between 0 and 1", () => {
  for (const [a, b] of [["Brazil", "Morocco"], ["Spain", "Argentina"], ["San Marino", "Germany"]]) {
    const { analysis } = fx(a, b);
    for (const historical of [0, 1]) for (const form of [0, 1]) for (const chaos of [0, 0.5, 1])
      for (const neutral of [true, false]) for (const knockout of [true, false]) {
        const p = predict(analysis, { historical, form, chaos }, neutral, knockout);
        near(sum(p), 1);
        for (const x of [p.win, p.draw, p.loss]) assert.ok(x >= 0 && x <= 1);
      }
  }
});

test("a knockout match can't end in a draw", () => {
  assert.equal(predict(fx("Spain", "Argentina").analysis, w, true, true).draw, 0);
});

test("full Chaos gives even odds", () => {
  const { analysis } = fx("Germany", "San Marino");
  near(predict(analysis, { ...w, chaos: 1 }, true, false).win, 1 / 3);
  near(predict(analysis, { ...w, chaos: 1 }, true, true).win, 1 / 2);
});

test("playing at home raises a team's odds", () => {
  const { analysis } = fx("Mexico", "United States");
  assert.ok(predict(analysis, w, false, false).win > predict(analysis, w, true, false).win);
});

test("on neutral ground, swapping the teams swaps the odds", () => {
  const p = predict(fx("France", "England").analysis, w, true, false);
  const q = predict(fx("England", "France").analysis, w, true, false);
  near(p.win, q.loss);
  near(p.draw, q.draw);
});

test("teams that have never met still get odds", () => {
  const { analysis, latestMeeting, battlegrounds } = fx("San Marino", "Bhutan");
  assert.equal(analysis.h2hMatches, 0);
  assert.equal(latestMeeting, null);
  assert.deepEqual(battlegrounds, []);
  near(sum(predict(analysis, w, true, false)), 1);
});

test("the data reads correctly, including the 2026 final", () => {
  assert.ok(rows.length > 49000);
  assert.ok(getUniqueTeams(csv).includes("Brazil"));
  const final = rows.find((r) => r.date === "2026-07-19" && r.home === "Spain" && r.away === "Argentina");
  assert.deepEqual([final?.homeScore, final?.awayScore], [1, 0]);
});

test("the backtest still gives the published numbers", () => {
  const got = backtest().map((c) => `${c.year}: rules ${c.all.rules.right}, learned ${c.all.learned.right} of ${c.all.matches}`);
  assert.deepEqual(got, [
    "2018: rules 25, learned 37 of 64",
    "2022: rules 30, learned 36 of 64",
    "2026: rules 66, learned 70 of 104",
  ]);
});

test("learned model: odds add up, knockouts have no draw, and swapping teams swaps the odds", () => {
  const p = predictLearned(MODEL, fx("Spain", "Japan").learned.neutral, false);
  const q = predictLearned(MODEL, fx("Japan", "Spain").learned.neutral, false);
  near(sum(p), 1);
  assert.ok(Math.abs(p.win - q.loss) < 0.001);
  const ko = predictLearned(MODEL, fx("Spain", "Japan").learned.neutral, true);
  assert.equal(ko.draw, 0);
  near(sum(ko), 1);
});

test("learned model: home advantage and a better team both raise the odds", () => {
  const { learned } = fx("Mexico", "United States");
  assert.ok(predictLearned(MODEL, learned.aHosts, false).win > predictLearned(MODEL, learned.neutral, false).win);
  assert.ok(predictLearned(MODEL, fx("Spain", "San Marino").learned.neutral, false).win > 0.9);
});

test("learned model: with no history, two teams are even, and a win raises the winner's rating", () => {
  const h = newHistory();
  assert.deepEqual(features(h, "A", "B", 0).map(Math.abs), [0, 0, 0, 0, 0]);
  addResult(h, { ...rows[0], home: "A", away: "B", homeScore: 2, awayScore: 0, neutral: true });
  assert.ok(features(h, "A", "B", 0)[0] > 0);
});
