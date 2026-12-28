// Trains the model the app uses, on every result so far, and saves its weights.
//   npm run train
import { readFileSync, writeFileSync } from "node:fs";
import { parseResults } from "../lib/results";
import { buildExamples, train } from "./training";

const csv = readFileSync(new URL("../data/results.csv", import.meta.url), "utf8");
const model = train(buildExamples(parseResults(csv)), "9999");
const weights = model.weights.map((w) => `    [${w.map((v) => v.toFixed(4)).join(", ")}],`).join("\n");
writeFileSync(
  new URL("../lib/model.ts", import.meta.url),
  `// Written by \`npm run train\`. Don't edit by hand.
import type { Model } from "./learned";

// Rows: win, draw, loss. Columns: constant, rating, home, form, head-to-head, rating gap.
export const MODEL: Model = {
  weights: [
${weights}
  ],
  trainedThrough: "${model.trainedThrough}",
  matches: ${model.matches},
};
`,
);
console.log(`Trained on ${model.matches} matches, through ${model.trainedThrough}.`);
