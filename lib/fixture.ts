// Everything the page needs to know about one pair of teams.
import { analyzeFixture, type FixtureAnalysis, type LatestMeeting, type MatchRow } from "./oracle";
import { getLatestMeeting, getMeetingVenues, parseResults } from "./results";

export type Fixture = {
  analysis: FixtureAnalysis;
  latestMeeting: LatestMeeting | null;
  battlegrounds: string[];
};

export function buildFixture(csv: string, rows: MatchRow[], teamA: string, teamB: string): Fixture {
  return {
    analysis: analyzeFixture(rows, teamA, teamB),
    latestMeeting: getLatestMeeting(csv, teamA, teamB),
    battlegrounds: getMeetingVenues(csv, teamA, teamB),
  };
}

let dataset: Promise<{ csv: string; rows: MatchRow[] }> | null = null;

// Browser only. Downloads the results once, the first time a team changes, and
// keeps them for the rest of the visit. A failed download can be tried again.
export async function loadFixture(teamA: string, teamB: string): Promise<Fixture> {
  dataset ??= fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/results.csv`)
    .then(async (res) => {
      if (!res.ok) throw new Error(`results.csv returned ${res.status}`);
      const csv = await res.text();
      return { csv, rows: parseResults(csv) };
    })
    .catch((err) => {
      dataset = null;
      throw err;
    });
  const { csv, rows } = await dataset;
  return buildFixture(csv, rows, teamA, teamB);
}
