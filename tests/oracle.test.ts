import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildFixture } from "../lib/fixture";
import { predict } from "../lib/oracle";
import { getUniqueTeams, parseResults } from "../lib/results";
import { backtest } from "../scripts/backtest";

const csv = readFileSync(new URL("../data/results.csv", import.meta.url), "utf8");
const rows = parseResults(csv);
const fx = (a: string, b: string) => buildFixture(csv, rows, a, b);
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
  const got = backtest().map((c) => `${c.year}: ${c.all.correct}/${c.all.matches}`);
  assert.deepEqual(got, ["2018: 25/64", "2022: 30/64", "2026: 66/104"]);
});
