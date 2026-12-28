# Changelog

## v0.6: Track record (December 2026)

- **Predictions before kick-off.** Odds for 24 Nations League matches in March 2027, locked before each match and scored automatically.
- **Trust chart.** Checks whether the percentages come true, on 8,808 matches.
- **Bookmaker comparison** for the 2026 World Cup: 70 right against 72.
- **Charts and diagrams.** All of this is in a new Track record section of the app, with bar charts, a step-by-step diagram and a chart of what matters most to the model.
- Seven more automated tests, 18 in total.

## v0.5: Easier to read (December 2026)

- **Opens on Machine learning,** the more accurate model. Rules is one click away.
- **Readable text.** Small labels are larger, grey text is brighter and player names are no longer cut off.
- **Accessibility.** An automated scan (axe) finds no issues at desktop, tablet and phone widths. It found contrast, heading and labeling problems before.
- The Chaos chart now says when it doesn't apply.
- New [case study](docs/case-study/CASE_STUDY.md).

## v0.4: Machine learning (December 2026)

- **New model that learns from the data.** Switch between Rules and Machine learning above the odds.
- **It beat the rules in all three World Cups tested:** 143 of 232 matches called right, against 121.
- The app shows each team's rating and recent form behind the learned prediction.
- `npm run train` retrains it, and `npm run backtest` compares both models.
- Three more automated tests, 11 in total.

## v0.3: Live demo and an accuracy check (December 2026)

- **Live demo.** The app now runs entirely in the browser, so it can be hosted for free on GitHub Pages.
- **Accuracy check.** `npm run backtest` replays the 2018, 2022 and 2026 World Cups. The results are published, good and bad.
- **Fixed: search.** Searching "Spain" and pressing Enter chose Central Spain. Names that start with your search now come first.
- **Fixed: home advantage label.** It said +20%. The model adds 12 points.
- **Fixed: World Cup goals** for Messi, Mbappé, Ronaldo, Kane and Griezmann.
- **Fixed: failed downloads.** If the results can't load, the app says so and keeps the previous teams.
- **Fixed: odds bar.** It no longer leaves a gap when rounded numbers add up to 99%.
- **New README and docs.** The old README described formulas the code didn't use. The new pages describe what it does.
- Eight automated tests, a new icon and the MIT license.

## v0.2 (June to November 2026)

- Three-part prediction model, rivalry chart, knockout view and player section.
- Match data updated automatically every night, from July 24.

## v0.1 (June 13, 2026)

- Project created.
