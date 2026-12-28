# How accurate is it?

Run it yourself with `npm run backtest`. The code is in [`scripts/backtest.ts`](../../scripts/backtest.ts), and an automated test fails if the totals change.

## Results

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

## Limits of this test

- The machine learning model was designed after all three tournaments. Its training never saw them, but the person choosing its inputs could have been influenced by knowing the results.
- The 2026 result is a replay made in December 2026. The predictions weren't published before the matches.
- The age rule counts from the current year, so the 2018 and 2022 replays treat old matches as slightly older than they were.
- 232 matches is a small sample. A few results either way could be chance.
