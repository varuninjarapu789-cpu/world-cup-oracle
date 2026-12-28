// Written by `npm run train`. Don't edit by hand.
import type { Model } from "./learned";

// Rows: win, draw, loss. Columns: constant, rating, home, form, head-to-head, rating gap.
export const MODEL: Model = {
  weights: [
    [0.0306, 1.1792, 0.3812, 0.0246, 0.1768, 0.1046],
    [-0.0612, 0.0000, -0.0000, -0.0000, 0.0000, -0.2093],
    [0.0306, -1.1792, -0.3812, -0.0246, -0.1768, 0.1046],
  ],
  trainedThrough: "2026-11-17",
  matches: 26049,
};
