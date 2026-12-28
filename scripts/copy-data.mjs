// Copies the match results next to the page, so the browser can load them when
// someone picks a new pair of teams. Runs before `npm run dev` and `npm run build`.
import { copyFileSync, mkdirSync } from "node:fs";

const root = new URL("..", import.meta.url);
mkdirSync(new URL("public/data/", root), { recursive: true });
copyFileSync(new URL("data/results.csv", root), new URL("public/data/results.csv", root));
