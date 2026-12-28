<div align="center">

<img src="docs/design/app-icon.png" width="104" alt="World Cup Oracle icon: a gold football as a crystal ball">

# World Cup Oracle

### Pick two teams. See the odds. Change what matters.

A match predictor built on more than 50,000 international results, and tested against the real 2026 World Cup.

<a href="https://varuninjarapu789-cpu.github.io/world-cup-oracle/"><img src="https://img.shields.io/badge/Try_the_live_demo-E5A96D?style=for-the-badge" height="42" alt="Try the live demo"></a>

Free. No key, no sign-up, nothing saved.

<a href="https://varuninjarapu789-cpu.github.io/world-cup-oracle/"><img src="screenshots/hero.jpg" width="860" alt="Spain against Argentina in the final, with odds and three sliders"></a>

<a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-0.3-E5A96D?style=flat-square" alt="Version 0.3"></a>
<a href="docs/testing/ACCURACY.md"><img src="https://img.shields.io/badge/2026_World_Cup-66%20of%20104%20right-34D399?style=flat-square" alt="66 of 104 matches of the 2026 World Cup called right"></a>
<a href="https://github.com/martj42/international_results"><img src="https://img.shields.io/badge/data-1872%20to%20today-8B909B?style=flat-square" alt="Match data from 1872 to today"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-8B909B?style=flat-square" alt="MIT license"></a>

</div>

| Explore the product | Explore the technology |
|---|---|
| [Live demo](https://varuninjarapu789-cpu.github.io/world-cup-oracle/) | [How the prediction works](docs/engineering/HOW_IT_WORKS.md) |
| [Key features](#key-features) | [How accurate it is](docs/testing/ACCURACY.md) |
| [What changed](CHANGELOG.md) | [Known limitations](docs/testing/KNOWN_LIMITATIONS.md) |

## The problem

Most match predictions give you a number and no way to question it. You can't see what it's based on, or what would change if you trusted recent form more than old results.

## The solution

World Cup Oracle shows the odds beside the history behind them, and lets you change the weighting:

1. **History sets the starting point.** Past meetings count, with recent and competitive matches counting more.
2. **Context adjusts it.** Knockout pressure, neutral ground and home advantage each move the odds.
3. **You decide what matters.** Three sliders update the odds as you move them.

## Key features

<table>
  <tr>
    <td width="50%"><img src="screenshots/odds.jpg" alt="Odds bar showing Spain 58 percent and Argentina 42 percent, above a slider"></td>
    <td width="50%"><img src="screenshots/history.jpg" alt="Latest meeting, average goals, clean sheets and biggest win"></td>
  </tr>
  <tr>
    <td><b>Odds you can adjust.</b> Win, draw and loss in the group stage. In knockouts, who goes through.</td>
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

The result is a prediction model made of fixed rules, not machine learning: it doesn't train itself on the data. [Testing it against real World Cups](#how-accurate-is-it) shows where those rules hold up and where they don't.

## How accurate is it?

The backtest replays the last three World Cups with the default sliders. For each match, the model saw only results from earlier days.

| World Cup | Called right | Simple rule | Error (lower is better) | Error with even odds |
|---|---|---|---|---|
| **2026** | **66 of 104 (63%)** | 60 of 104 (58%) | 0.507 | 0.615 |
| 2022 | 30 of 64 (47%) | 32 of 64 (50%) | 0.617 | 0.625 |
| 2018 | 25 of 64 (39%) | 31 of 64 (48%) | 0.624 | 0.625 |

The simple rule picks whichever team wins more of its competitive matches.

**What this says:** 2026 went well, but the model lost to the simple rule in 2022 and 2018. One good tournament doesn't prove it's reliable. Before the 2026 final it gave Argentina 52%, and Spain won. Full results and method: [accuracy](docs/testing/ACCURACY.md).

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
| `npm run backtest` | Replays the last three World Cups and prints the table above |
| `npm test` | Checks the odds, the data and the published accuracy numbers |
| `npm run build` | Builds the site into `out`, ready for any static host |

## What it's built with

[Next.js](https://nextjs.org), React, TypeScript and Tailwind CSS. The site is plain files, so there is no server to run and no AI in the predictions. Match data refreshes every night through GitHub Actions.

| Folder | What's inside |
|---|---|
| [`app`](app) | The page and its components |
| [`lib`](lib) | The prediction model and data reader |
| [`data`](data) | Match results, goalscorers and shootouts |
| [`config`](config) | Player details |
| [`docs`](docs) | How it works, accuracy, limitations and design files |
| [`tests`](tests), [`scripts`](scripts) | Automated checks, the backtest and data scripts |

## About the creator

**Varun Injarapu** is a project manager in Boston moving toward product management. Connect on [LinkedIn](https://www.linkedin.com/in/varun-injarapu/) or visit [varuninjarapu.com](https://varuninjarapu.com/). See also [Travel OS](https://github.com/varuninjarapu789-cpu/Travel-os), a trip planner where AI drafts and you approve.

Feedback is welcome through [issues](https://github.com/varuninjarapu789-cpu/world-cup-oracle/issues).

## Credits and license

Match data: [International football results](https://github.com/martj42/international_results) by Mart Jürisoo (CC0). Fonts: Archivo and Geist Mono (SIL Open Font License). Built with Claude.

An independent project, not affiliated with FIFA.

[MIT](LICENSE) © 2026 Varun Injarapu
