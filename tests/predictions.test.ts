import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { formatPublished, parsePublished, updatePublished, wasRight } from "../lib/predictions";
import { getUniqueTeams, parseResults } from "../lib/results";
import { TRACK_RECORD } from "../lib/track-record";
import { trackRecord } from "../scripts/track-record";

const read = (f: string) => readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8");
const csv = read("results.csv");
const rows = parseResults(csv);
const fixtures = "date,home_team,away_team,competition,neutral\n2030-05-10,Spain,Japan,Test,FALSE\n";
const result = (homeScore: number, awayScore: number) => ({
  date: "2030-05-10", home: "Spain", away: "Japan", homeScore, awayScore, tournament: "Test", competitive: true, neutral: false,
});

test("a prediction is locked from match day, even if results change", () => {
  const before = updatePublished([], fixtures, rows, "2030-05-09");
  assert.equal(before.length, 1);
  const upset = [...rows, { ...result(0, 9), date: "2030-05-09", away: "Malta" }];
  assert.deepEqual(updatePublished(before, fixtures, upset, "2030-05-10"), before);
  assert.notEqual(updatePublished(before, fixtures, upset, "2030-05-09")[0], undefined);
});

test("a match without a prediction before match day is never added late", () => {
  assert.deepEqual(updatePublished([], fixtures, rows, "2030-05-10"), []);
});

test("scores are filled in once and judged correctly", () => {
  const before = updatePublished([], fixtures, rows, "2030-05-09");
  const [won] = updatePublished(before, fixtures, [...rows, result(2, 0)], "2030-05-11");
  assert.equal(won.score, "2-0");
  assert.equal(wasRight(won), true);
  assert.deepEqual([won.win, won.draw, won.loss], [before[0].win, before[0].draw, before[0].loss]);
  const [lost] = updatePublished(before, fixtures, [...rows, result(0, 1)], "2030-05-11");
  assert.equal(wasRight(lost), false);
});

test("played predictions stay on record if the fixture list is cleared", () => {
  const before = updatePublished([], fixtures, rows, "2030-05-09");
  assert.equal(updatePublished(before, "date\n", [...rows, result(2, 0)], "2030-05-12").length, 1);
});

test("unchanged odds are re-dated once a week", () => {
  const first = updatePublished([], fixtures, rows, "2030-04-01");
  const saved = parsePublished(formatPublished(first));
  assert.equal(updatePublished(saved, fixtures, rows, "2030-04-05")[0].updated, "2030-04-01");
  assert.equal(updatePublished(saved, fixtures, rows, "2030-04-08")[0].updated, "2030-04-08");
});

test("every fixture uses team names the data knows", () => {
  const teams = new Set(getUniqueTeams(csv));
  for (const l of read("fixtures.csv").trim().split("\n").slice(1)) {
    const [, home, away] = l.split(",");
    assert.ok(teams.has(home) && teams.has(away), l);
  }
});

test("the bookmaker comparison still gives the published numbers", () => {
  assert.deepEqual(trackRecord().bookmakers, TRACK_RECORD.bookmakers);
});
