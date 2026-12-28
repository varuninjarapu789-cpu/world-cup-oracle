# How accurate is it?

Run it yourself with `npm run backtest`. The code is in [`scripts/backtest.ts`](../../scripts/backtest.ts), and an automated test fails if the totals change.

## Results

![Bar charts of matches called right, against the rules and against bookmakers](../../screenshots/accuracy.jpg)

Matches called right, with the error in brackets. Lower error is better.

| World Cup | Stage | Machine learning | Rules | Simple rule | Even odds |
|---|---|---|---|---|---|
| **2026** | Group (72) | 44 (0.534) | 42 (0.581) | 37 | (0.667) |
| | Knockout (32) | 26 (0.265) | 24 (0.341) | 23 | (0.500) |
| | **All (104)** | **70 (0.452)** | **66 (0.507)** | **60** | **(0.615)** |
| 2022 | Group (48) | 24 (0.652) | 21 (0.654) | 23 | (0.667) |
| | Knockout (16) | 12 (0.400) | 9 (0.509) | 9 | (0.500) |
| | **All (64)** | **36 (0.589)** | **30 (0.617)** | **32** | **(0.625)** |
| 2018 | Group (48) | 27 (0.582) | 17 (0.660) | 21 | (0.667) |
| | Knockout (16) | 10 (0.475) | 8 (0.515) | 10 | (0.500) |
| | **All (64)** | **37 (0.555)** | **25 (0.624)** | **31** | **(0.625)** |

## Method

- **Only earlier results.** Each match is predicted from results dated before that day.
- **No peeking.** For each World Cup, the machine learning model is trained only on matches before the opening game. Team ratings then update after each match day, as they would in real life.
- **Default sliders** for the rules. Historical Weight 65%, Recent Form 50%, Chaos 20%.
- **Called right** means the most likely outcome happened. In knockouts, that's the team that went through, including on penalties. The third-place match counts as a knockout.
- **The simple rule** picks the team that wins more of its competitive matches. It never picks a draw.
- **Error** is the Brier score. It punishes confident wrong answers, and 0 is perfect.

## What it means

- Machine learning called the most matches right in every tournament: 143 of 232, against 121 for the rules and 123 for the simple rule.
- Where only one of the two models was right, machine learning was right 36 times and the rules 14 times. A gap that size is unlikely to be luck alone.
- The rules beat the simple rule in 2026 but lost to it in 2018 and 2022. In those two years, their knockout odds were slightly worse than a coin flip.
- The 2022 group stage was hard for every method.

## Do the percentages come true?

The model was trained on matches before 2018, then tested on all 8,808 matches from 2018 to November 2026. Each match gives three percentages: win, draw and loss.

| The model said | It happened | Predictions |
|---|---|---|
| 5.6% | 5.3% | 3,445 |
| 15.3% | 14.9% | 4,864 |
| 25.5% | 26.5% | 6,978 |
| 33.2% | 32.6% | 3,406 |
| 45.0% | 46.5% | 1,813 |
| 54.9% | 53.8% | 1,623 |
| 64.9% | 62.4% | 1,480 |
| 74.8% | 74.0% | 1,324 |
| 84.8% | 85.0% | 1,043 |
| 93.5% | 96.0% | 448 |

The largest gap is 2.5 points.

## Against the bookmakers

All 104 matches of the 2026 World Cup, with the error in brackets. Lower is better.

| Stage | This model | Bookmakers |
|---|---|---|
| Group (72) | 44 (0.534) | **48 (0.486)** |
| Knockout (32) | **26 (0.265)** | 24 (0.314) |
| **All (104)** | 70 (0.452) | **72 (0.433)** |

Bookmakers were better overall, though the gap is small enough that 104 matches can't settle it. The model's knockout lead could be luck.

**Odds:** collected by the [WC2026-Agents](https://github.com/graphuofm/FIFA2026LLM) research project, with a source link for each match in [`bookmaker-odds-2026.csv`](../../data/bookmaker-odds-2026.csv). They come from several bookmakers and prediction markets, and at least 28 are opening odds, set days before the match. Final odds are usually sharper, so this comparison may flatter the model. The bookmaker's margin is removed, and knockouts are judged by who went through, for both sides.

## Predictions before kick-off

[`predictions.csv`](../../data/predictions.csv) holds odds for upcoming matches, listed in [`fixtures.csv`](../../data/fixtures.csv).

- Odds update each night until the day before the match. From match day they never change.
- A match that has no prediction by then is left out, not added late.
- Scores are filled in automatically. Extra time counts and penalty shootouts don't, as in the training data.
- Fixtures are added by hand. The first are the 24 UEFA Nations League knockout matches from March 25 to 30, 2027.
- GitHub keeps the full [history of the file](https://github.com/varuninjarapu789-cpu/world-cup-oracle/commits/main/data/predictions.csv).

## Limits of this test

- The machine learning model was designed after all three tournaments. Its training never saw them, but the person choosing its inputs could have been influenced by knowing the results.
- The 2026 result is a replay made in December 2026. The predictions weren't published before the matches.
- The age rule counts from the current year, so the 2018 and 2022 replays treat old matches as slightly older than they were.
- 232 matches is a small sample. A few results either way could be chance.
