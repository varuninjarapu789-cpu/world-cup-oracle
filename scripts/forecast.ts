// Publishes odds for upcoming matches and fills in the scores of played ones.
// Runs every night, right after the results are updated.
//   npm run forecast
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { formatPublished, parsePublished, updatePublished } from "../lib/predictions";
import { parseResults } from "../lib/results";

const path = (f: string) => new URL(`../data/${f}`, import.meta.url);
const read = (f: string) => readFileSync(path(f), "utf8");

const published = existsSync(path("predictions.csv")) ? parsePublished(read("predictions.csv")) : [];
const today = new Date().toISOString().slice(0, 10);
const next = updatePublished(published, read("fixtures.csv"), parseResults(read("results.csv")), today);
writeFileSync(path("predictions.csv"), formatPublished(next));
console.log(`${next.filter((p) => !p.score).length} upcoming, ${next.filter((p) => p.score).length} scored.`);
