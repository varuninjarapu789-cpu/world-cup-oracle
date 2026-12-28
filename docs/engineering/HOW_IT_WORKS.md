# How the prediction works

The app has two models. Switch between them above the odds.

| | Rules | Machine learning |
|---|---|---|
| Weights | Set by hand | Learned from 26,049 matches |
| You can adjust it | Yes, with three sliders | No |
| World Cup matches called right | 121 of 232 | 143 of 232 |
| Code | [`lib/oracle.ts`](../../lib/oracle.ts) | [`lib/learned.ts`](../../lib/learned.ts), trained by [`scripts/training.ts`](../../scripts/training.ts) |

# Machine learning

![Five steps: every result, rate each team, compare the two, apply what it learned, odds](../../screenshots/how-it-works.jpg)

**1. Rate every team.** Each team starts at 1500 points. Going through every result since 1872, a win takes points from the loser. Beating a stronger team, winning by more and winning a bigger match all move more points. This is the published [World Football Elo](https://www.eloratings.net/about) method.

**2. Describe each match** using only what was known before that day:

| Input | Meaning |
|---|---|
| Rating | The gap between the two teams' ratings |
| Home | Whether one team is at home |
| Form | The gap in average goal margin over the last 10 matches |
| Head-to-head | Average goal margin in past meetings, pulled toward zero when there are few |
| Rating gap | How uneven the match is, which affects the chance of a draw |

**3. Learn the weights.** A logistic regression finds the weights that best explain what happened in matches since 2000. The rating matters most, followed by home advantage. Recent form adds little once the rating is known. The typical share of influence is 71% for rating, 17% for home advantage, 10% for past meetings and 3% for form.

![Trust chart and influence of each input](../../screenshots/trust.jpg)

**4. Knockouts.** The draw's share goes to each team in proportion to its chance of winning.

**Choices made along the way**

- Training from 2000 was chosen using competitive matches from 2010 to 2017. World Cup matches weren't used to choose it.
- A more complex method, boosted trees, was tried on the same inputs. It didn't do better overall, so the simpler model stayed.
- Ratings update every night with the data. The weights change only when someone runs `npm run train`.

# Rules

Nothing here is trained. The same inputs always give the same odds within a calendar year.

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
