# Known limitations

## The model

- **It's often wrong.** The better model called 62% of matches right across three World Cups. See [accuracy](ACCURACY.md).
- **Machine learning never names a draw as the most likely result.** It gives draws a fair share of the odds, but never the largest one.
- **Odds include matches already played.** Spain against Argentina now counts the 2026 final. To see what the model would have said beforehand, use the backtest.
- **It doesn't know who is playing.** Injuries, squads, managers and tactics aren't included. The player section doesn't affect the odds.
- **In the rules, every opponent counts the same.** Beating a weak team adds as much form as beating a strong one.
- **The venue is only a label.** Choosing a city doesn't change the odds. The neutral ground switch does.

## The app

- **It covers one match at a time.** It doesn't simulate a full tournament.
- **Some players are missing.** 10 teams have player details. The rest show "No icons catalogued".
- **Some choices aren't national teams.** The data includes regional sides such as Central Spain.
- **World Cup goals are typed in by hand,** counted through the 2026 final.

## Not tested yet

- Safari, Firefox and real phones. Phone and tablet sizes were checked in Chrome only.
- Screen readers. An automated accessibility scan passes, but nobody who uses a screen reader has tried it.
- Usability with real people.
