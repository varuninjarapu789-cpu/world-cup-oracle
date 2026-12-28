# Case study: World Cup Oracle

**My role:** the idea, product direction and release decisions. **Built with:** Claude, which wrote the code, the tests and drafts of these documents. **When:** started June 13, 2026. The accuracy test and machine learning version followed on December 28, 2026. **Status:** working product with a public demo. No users have tested it yet.

## 1. The question

Could I build a prediction model? I wanted to learn by making something real. Football was a good subject: more than 50,000 international results are free to use, and every prediction can be checked against what happened.

## 2. The first version: rules

The first model used weights set by hand. A competitive match counted three times as much as a friendly. Old results faded by 20% per decade. Three sliders let people change the balance.

It looked convincing, with odds, charts and a detailed README. But nobody had checked whether the predictions were any good.

## 3. The test

In December I had the model replayed on the 2018, 2022 and 2026 World Cups. For each match it saw only earlier results. It was compared with a simple rule: pick the team that wins more of its competitive matches.

| | Rules | Simple rule |
|---|---|---|
| 2026 | 66 of 104 | 60 |
| 2022 | 30 of 64 | 32 |
| 2018 | 25 of 64 | 31 |
| **All three** | **121 of 232 (52%)** | **123 (53%)** |

On 2026 alone, the rules looked like a success. Across three tournaments, all that detail did no better than one simple comparison.

The review also found that the old README described formulas the code never used. It was rewritten to match what the product does.

## 4. The second version: machine learning

The new model learns its weights from the data. It rates every team from its past results, then learns from 26,049 matches how much ratings, home advantage, form and past meetings matter.

| | Machine learning | Rules |
|---|---|---|
| 2026 | **70 of 104** | 66 |
| 2022 | **36 of 64** | 30 |
| 2018 | **37 of 64** | 25 |
| **All three** | **143 of 232 (62%)** | **121 (52%)** |

![Bar charts of matches called right](../../screenshots/accuracy.jpg)

Each test trained only on matches played before that tournament. [Full results and limits](../testing/ACCURACY.md).

Two more checks followed. The percentages hold up: across 8,808 matches, when the model said about 75%, it happened 74% of the time. And on the 2026 World Cup it came close to the bookmakers, with 70 matches right against 72.

## 5. Decisions and trade-offs

| Decision | Why | Trade-off |
|---|---|---|
| Keep both models in the app | The comparison is the most interesting part | One more choice for visitors |
| Open on machine learning | It was more accurate in all three tournaments | The sliders are one click away |
| Choose the simpler learning method | A more complex one, boosted trees, did no better overall | It may miss subtler patterns |
| Show ratings and form beside the odds | People can see what a prediction rests on | It doesn't show the exact share of each input |
| Run everything in the browser | Free to host, and nothing to maintain | The first team change downloads about 0.7 MB |
| Publish the weak results too | One good tournament could mislead | The page admits what doesn't work |

## 6. What the project showed

- **Compare with something simple.** 63% sounded good until a one-line rule scored 58%.
- **One good result isn't proof.** The rules' best year hid two poor ones.
- **More detail isn't more accuracy.** What helped was a better measure of team strength, not more rules.
- **Check the documents against the product.** A polished README can still be wrong.

## 7. What's not known

- Whether people find the odds or explanations useful. Nobody outside the project has tested it.
- Whether the improvement will hold at the next World Cup. The World Cup tests are replays. Predictions published in advance start in March 2027.

## 8. What could come next

- See how the published predictions do from March 2027.
- Ask five people to use the demo, and watch where they get stuck.
- Add squad information, such as injuries, and test whether it helps.
