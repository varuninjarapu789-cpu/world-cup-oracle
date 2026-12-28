// Everything the page needs to know about one pair of teams.
import { learnedInputs, replay, type History, type LearnedInputs } from "./learned";
import { analyzeFixture, type FixtureAnalysis, type LatestMeeting, type MatchRow } from "./oracle";
import { getLatestMeeting, getMeetingVenues, parseResults } from "./results";

export type Fixture = {
  analysis: FixtureAnalysis;
  latestMeeting: LatestMeeting | null;
  battlegrounds: string[];
  learned: LearnedInputs;
};

/** The parsed results, plus every team's rating and form after the latest match. */
export type Dataset = { csv: string; rows: MatchRow[]; history: History };

export function buildDataset(csv: string): Dataset {
  const rows = parseResults(csv);
  return { csv, rows, history: replay(rows) };
}

export function buildFixture({ csv, rows, history }: Dataset, teamA: string, teamB: string): Fixture {
  return {
    analysis: analyzeFixture(rows, teamA, teamB),
    latestMeeting: getLatestMeeting(csv, teamA, teamB),
    battlegrounds: getMeetingVenues(csv, teamA, teamB),
    learned: learnedInputs(history, teamA, teamB),
  };
}

let dataset: Promise<Dataset> | null = null;

// Browser only. Downloads the results once, the first time a team changes, and
// keeps them for the rest of the visit. A failed download can be tried again.
export async function loadFixture(teamA: string, teamB: string): Promise<Fixture> {
  dataset ??= fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/results.csv`)
    .then(async (res) => {
      if (!res.ok) throw new Error(`results.csv returned ${res.status}`);
      return buildDataset(await res.text());
    })
    .catch((err) => {
      dataset = null;
      throw err;
    });
  return buildFixture(await dataset, teamA, teamB);
}
