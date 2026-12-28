<div align="center">

<img src="docs/design/app-icon.png" width="104" alt="World Cup Oracle icon: a gold football as a crystal ball">

# World Cup Oracle

### Hand-written rules or machine learning. See which one calls it.

A match predictor built on more than 50,000 international results, and tested against the real 2026 World Cup.

<a href="https://varuninjarapu789-cpu.github.io/world-cup-oracle/"><img src="https://img.shields.io/badge/Try_the_live_demo-E5A96D?style=for-the-badge" height="42" alt="Try the live demo"></a>

Free. No key, no sign-up, nothing saved.

<a href="https://varuninjarapu789-cpu.github.io/world-cup-oracle/"><img src="screenshots/hero.jpg" width="860" alt="Spain against Argentina in the final, with odds from the machine learning model, team ratings and recent form"></a>

<a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-0.6-E5A96D?style=flat-square" alt="Version 0.6"></a>
<a href="docs/testing/ACCURACY.md"><img src="https://img.shields.io/badge/2026_World_Cup-70%20of%20104%20right-34D399?style=flat-square" alt="70 of 104 matches of the 2026 World Cup called right"></a>
<a href="https://github.com/martj42/international_results"><img src="https://img.shields.io/badge/data-1872%20to%20today-8B909B?style=flat-square" alt="Match data from 1872 to today"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-8B909B?style=flat-square" alt="MIT license"></a>

</div>

| Explore the product | Explore the product journey | Explore the technology |
|---|---|---|
| [Live demo](https://varuninjarapu789-cpu.github.io/world-cup-oracle/) | [Case study](docs/case-study/CASE_STUDY.md) | [How the prediction works](docs/engineering/HOW_IT_WORKS.md) |
| [Key features](#key-features) | [What changed](CHANGELOG.md) | [How accurate it is](docs/testing/ACCURACY.md) |
| [Quick start](#quick-start) | [Why I built it](#why-i-built-it) | [Known limitations](docs/testing/KNOWN_LIMITATIONS.md) |

## The problem

Most match predictions give you a number and no way to question it. You can't see what it's based on, or what would change if you trusted recent form more than old results.

## The solution

World Cup Oracle shows the odds beside the history behind them, and gives you two ways to predict:

1. **Machine learning.** Weights learned from 26,049 matches since 2000. It shows the team ratings and form behind each prediction.
2. **Rules.** Weights set by hand, using past meetings, recent form and match conditions. Three sliders let you change what matters.

<img src="screenshots/how-it-works.jpg" alt="Five steps: every result, rate each team, compare the two, apply what it learned, odds">

## Key features

<table>
  <tr>
    <td width="50%"><img src="screenshots/odds.jpg" alt="A switch between Rules and Machine learning, above odds of Spain 63 percent and Argentina 37 percent"></td>
    <td width="50%"><img src="screenshots/history.jpg" alt="Latest meeting, average goals, clean sheets and biggest win"></td>
  </tr>
  <tr>
    <td><b>Two ways to predict.</b> Switch between rules and machine learning. Win, draw and loss in the group stage. In knockouts, who goes through.</td>
    <td><b>The history behind them.</b> Latest meeting, goals, clean sheets, World Cup record and biggest win.</td>
  </tr>
  <tr>
    <td><img src="screenshots/rivalry.jpg" alt="Dots on three rings, one for each past meeting"></td>
    <td><img src="screenshots/players.jpg" alt="Shirts for current players and legends, with Lionel Messi selected"></td>
  </tr>
  <tr>
    <td><b>A rivalry in one picture.</b> Each dot is a past meeting. Closer to the center means a tighter match, and brighter means more recent.</td>
    <td><b>Players past and present.</b> Current stars and legends for 10 teams. "Clutch Rating" is an opinion, not a statistic.</td>
  </tr>
</table>

Choose from 337 teams, six tournament stages and any venue in the data. It works on phones too.

<p align="center"><img src="screenshots/phone.jpg" width="760" alt="The matchup, history and odds on a phone"></p>

## Why I built it

I wanted to find out whether I could build a prediction model, and to learn by putting the ideas into practice. I built it with Claude.

I started with rules written by hand. When I [tested them against real World Cups](#how-accurate-is-it), a simpler rule did just as well. So the next version learns from the data instead, and it did better in all three tournaments. The full story is in the **[case study](docs/case-study/CASE_STUDY.md)**.

## How accurate is it?

The backtest replays the last three World Cups. Each match is predicted using only results from earlier days, and the machine learning model is retrained for each tournament on matches played before it began.

<img src="screenshots/accuracy.jpg" alt="Bar charts. Machine learning called 70 of 104 matches right in 2026, 36 of 64 in 2022 and 37 of 64 in 2018, ahead of the rules each time. Bookmakers called 72 of 104 in 2026.">

<details>
<summary>The same numbers as a table</summary>

| World Cup | Machine learning | Rules | Simple rule |
|---|---|---|---|
| 2026 | **70 of 104 (67%)** | 66 (63%) | 60 (58%) |
| 2022 | **36 of 64 (56%)** | 30 (47%) | 32 (50%) |
| 2018 | **37 of 64 (58%)** | 25 (39%) | 31 (48%) |
| **All three** | **143 of 232 (62%)** | 121 (52%) | 123 (53%) |

</details>

The simple rule picks whichever team wins more of its competitive matches.

**What this says:** learning the weights beat setting them by hand. It's still wrong more than a third of the time, and football stays hard to predict: before the 2026 final it gave Spain 52%, close to a coin flip. Full results and method: [accuracy](docs/testing/ACCURACY.md).

**Can you trust the percentages?** Across 8,808 matches since 2018, when the model said about 75%, it happened 74% of the time.

**How close is it to the bookmakers?** On the 2026 World Cup, it called 70 of 104 right and bookmakers called 72. Their error was lower too, 0.433 against 0.452. They also know about injuries and team news, which this model doesn't.

<img src="screenshots/trust.jpg" alt="Left: predicted percentages plotted against what happened, close to a straight line. Right: team rating has 71 percent of the influence, home advantage 17, past meetings 10 and recent form 3.">

**Predictions before kick-off.** Everything above is a replay of past matches. The model now also [publishes its odds before matches are played](data/predictions.csv), starting with 24 Nations League matches in March 2027. They lock the day before each match and are scored automatically.

<img src="screenshots/predictions.jpg" alt="A timeline from published to scored, above bars showing the odds for upcoming matches such as Belgium against Germany and Spain against France">

This is a portfolio project, not betting advice.

## Quick start

Just looking? The [demo](https://varuninjarapu789-cpu.github.io/world-cup-oracle/) needs no setup. To run your own copy, you need [Node.js](https://nodejs.org) 22.15 or later:

```sh
npm install
npm run dev
```

Open `http://localhost:3000`.

| Command | What it does |
|---|---|
| `npm run backtest` | Replays the last three World Cups and prints the results above |
| `npm run train` | Retrains the machine learning model on the latest results |
| `npm run track-record` | Rechecks the percentages and the bookmaker comparison |
| `npm run forecast` | Updates the published predictions |
| `npm test` | Checks the odds, the data and the published accuracy numbers |
| `npm run build` | Builds the site into `out`, ready for any static host |

## What it's built with

[Next.js](https://nextjs.org), React, TypeScript and Tailwind CSS. The site is plain files, so there is no server to run. The machine learning model is a logistic regression, small enough to run in your browser. Match data refreshes every night through GitHub Actions.

| Folder | What's inside |
|---|---|
| [`app`](app) | The page and its components |
| [`lib`](lib) | Both prediction models and the data reader |
| [`data`](data) | Match results, upcoming fixtures, published predictions and bookmaker odds |
| [`config`](config) | Player details |
| [`docs`](docs) | Case study, how it works, accuracy, limitations and design files |
| [`tests`](tests), [`scripts`](scripts) | Automated checks, the backtest and data scripts |

## About the creator

**Varun Injarapu** is a project manager in Boston moving toward product management. Connect on [LinkedIn](https://www.linkedin.com/in/varun-injarapu/) or visit [varuninjarapu.com](https://varuninjarapu.com/). See also [Travel OS](https://github.com/varuninjarapu789-cpu/Travel-os), a trip planner where AI drafts and you approve.

Feedback is welcome through [issues](https://github.com/varuninjarapu789-cpu/world-cup-oracle/issues).

## Credits and license

Match data: [International football results](https://github.com/martj42/international_results) by Mart Jürisoo (CC0). Bookmaker odds: [WC2026-Agents](https://github.com/graphuofm/FIFA2026LLM) by Jiacheng Ding and Cong Guo (CC BY 4.0), with team names, dates and home sides matched to this project's data. Fixtures: UEFA. Fonts: Archivo and Geist Mono (SIL Open Font License). Built with Claude.

An independent project, not affiliated with FIFA.

[MIT](LICENSE) © 2026 Varun Injarapu
