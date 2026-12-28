/* =============================================================================
   World Cup Oracle — server shell.
   Loads the team list and the initial (Brazil v Morocco) analysis at build
   time, then hands off to the client orchestrator for live, fully-dynamic play.
============================================================================= */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildDataset, buildFixture } from "@/lib/fixture";
import { getUniqueTeams, getVenues } from "@/lib/results";
import { parsePublished } from "@/lib/predictions";
import { OracleApp } from "./oracle-app";
import { TrackRecord } from "./track-record";

const INITIAL = { a: "Brazil", b: "Morocco" };

export default function Home() {
  const csv = readFileSync(join(process.cwd(), "data", "results.csv"), "utf8");
  const published = parsePublished(readFileSync(join(process.cwd(), "data", "predictions.csv"), "utf8"));
  const teams = getUniqueTeams(csv);
  const venues = getVenues(csv);
  const initial = buildFixture(buildDataset(csv), INITIAL.a, INITIAL.b);

  return (
    <main className="relative isolate flex min-h-dvh flex-1 flex-col bg-canvas text-ink">
      <div aria-hidden className="dot-grid pointer-events-none fixed inset-0 -z-10" />

      <Masthead />
      <OracleApp
        teams={teams}
        venues={venues}
        initialTeams={INITIAL}
        initialAnalysis={initial.analysis}
        initialLatestMeeting={initial.latestMeeting}
        initialBattlegrounds={initial.battlegrounds}
        initialLearned={initial.learned}
      />
      <TrackRecord published={published} />
      <Footer />
    </main>
  );
}

function Masthead() {
  return (
    <header className="border-b border-line/80">
      <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-4 px-6 py-4 sm:px-10">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden className="block size-2.5 shrink-0 bg-copper" />
          <h1 className="truncate text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-ink sm:tracking-[0.1em]">
            World Cup Oracle
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-5 text-[0.75rem] uppercase tracking-[0.1em] text-faint">
          <a href="#track-record" className="underline decoration-line underline-offset-4 hover:text-ink">
            Track record
          </a>
          <span aria-hidden className="hidden h-3 w-px bg-line sm:block" />
          <span className="flex items-center gap-2 text-muted">
            <span aria-hidden className="live-dot block size-1.5 rounded-full bg-copper" />
            <span className="hidden sm:inline">Live Model · </span>v0.6
          </span>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line/80">
      <div className="mx-auto flex w-full max-w-[1500px] flex-wrap items-center justify-between gap-2 px-6 py-4 text-[0.7rem] uppercase tracking-[0.1em] text-faint sm:px-10">
        <span>Oracle Engine · Weighted Historical Projection</span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="block size-1.5 bg-copper" />
          Model live
        </span>
      </div>
    </footer>
  );
}
