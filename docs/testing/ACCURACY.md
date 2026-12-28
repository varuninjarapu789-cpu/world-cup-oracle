# How accurate is it?

Run it yourself with `npm run backtest`. The code is in [`scripts/backtest.ts`](../../scripts/backtest.ts), and an automated test fails if the totals change.

## Results

| World Cup | Stage | Called right | Simple rule | Error | Error with even odds |
|---|---|---|---|---|---|
| **2026** | Group | 42 of 72 (58%) | 37 of 72 | 0.581 | 0.667 |
| | Knockout | 24 of 32 (75%) | 23 of 32 | 0.341 | 0.500 |
| | **All** | **66 of 104 (63%)** | **60 of 104** | **0.507** | **0.615** |
| 2022 | Group | 21 of 48 (44%) | 23 of 48 | 0.654 | 0.667 |
| | Knockout | 9 of 16 (56%) | 9 of 16 | 0.509 | 0.500 |
| | **All** | **30 of 64 (47%)** | **32 of 64** | **0.617** | **0.625** |
| 2018 | Group | 17 of 48 (35%) | 21 of 48 | 0.660 | 0.667 |
| | Knockout | 8 of 16 (50%) | 10 of 16 | 0.515 | 0.500 |
| | **All** | **25 of 64 (39%)** | **31 of 64** | **0.624** | **0.625** |

## Method

- **Only earlier results.** Each match is predicted from results dated before that day.
- **Default sliders.** Historical Weight 65%, Recent Form 50%, Chaos 20%.
- **Called right** means the most likely outcome happened. In knockouts, that's the team that went through, including on penalties. The third-place match counts as a knockout.
- **The simple rule** picks the team that wins more of its competitive matches. It never picks a draw.
- **Error** is the Brier score. It punishes confident wrong answers, and 0 is perfect.

## What it means

- The model beat the simple rule by 6 matches in 2026, then lost to it by 2 in 2022 and by 6 in 2018. Across all three, it called 121 of 232 right and the simple rule called 123.
- Its odds were better than even odds overall in every tournament, but only just in 2018 and 2022.
- In 2018 and 2022, its knockout odds were slightly worse than a coin flip.

## Limits of this test

- The 2026 result is a replay made in December 2026. The predictions weren't published before the matches.
- The age rule counts from the current year, so the 2018 and 2022 replays treat old matches as slightly older than they were.
- 232 matches is a small sample. A few results either way could be chance.
