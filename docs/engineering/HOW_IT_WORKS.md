# How the prediction works

The model is a set of fixed rules in [`lib/oracle.ts`](../../lib/oracle.ts). It isn't machine learning: nothing is trained, and the same inputs always give the same odds within a calendar year.

```mermaid
flowchart LR
  A[Past meetings] --> C[Starting odds]
  B[Last 5 matches] --> C
  C --> D[Knockout, neutral ground or home]
  D --> E[Recent Form slider]
  E --> F[Chaos slider]
  F --> G[Final odds]
```

## 1. Starting odds

**Past meetings.** Every earlier match between the two teams counts, with different weights:

| Rule | Effect |
|---|---|
| Competitive match | Counts 3 times as much as a friendly |
| Age | Loses 20% of its weight per decade, down to a minimum of 10% |
| Home result | 15% of the credit shifts away from the home team |

**No past meetings?** The model compares how often each team wins its competitive matches, with a 26% chance of a draw.

**Last 5 matches.** A win is worth 3 points and a draw 1. The difference between the two teams becomes a second set of odds. The **Historical Weight** slider blends the two: at 65%, past meetings carry 65% of the starting odds.

## 2. Match conditions

| Condition | Effect |
|---|---|
| Knockout | Adds half the gap between a team's World Cup win rate and its usual competitive win rate |
| Neutral ground | Adds half the gap between its win rate on neutral ground and its overall win rate |
| Home | Adds 12 points to the home team and takes 6 from the visitors, before the odds are rescaled to 100% |

A team needs at least 5 matches of that kind before the first two apply. Each gap is capped at 40 points.

## 3. Your sliders

**Recent Form** raises the odds of the team in better form, by up to 60%, and lowers the other's.

**Chaos** pulls the odds toward even. At 0% it does nothing. At 100% every outcome is equally likely.

**Knockouts** have no draw. The draw's share is split between the teams, leaning toward the stronger one.

## Where it runs

The page is built once as plain files. The first time you change a team, your browser downloads the results file (about 0.7 MB compressed) and does the rest itself. Nothing you choose leaves your device.

Each night, a GitHub Action copies the latest results into [`data`](../../data) and publishes the site again.
