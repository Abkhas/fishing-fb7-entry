# KARANG LEDGER

[![license](https://img.shields.io/github/license/Abkhas/fishing-fb7-entry)](https://github.com/Abkhas/fishing-fb7-entry)
[![last commit](https://img.shields.io/github/last-commit/Abkhas/fishing-fb7-entry)](https://github.com/Abkhas/fishing-fb7-entry/commits)
[![repo size](https://img.shields.io/github/repo-size/Abkhas/fishing-fb7-entry)](https://github.com/Abkhas/fishing-fb7-entry)

A reef fishing game where the tide is the clock and every catch is a ledger decision:
sell now, hold the fish in the live-well, or release it for reef reputation.

![the catch card](screenshots/01-cover-catch.jpg)

## Play

```bash
node serve.ts
```

Open http://localhost:8080. Node 22.18 or newer. No build step, no libraries, no network
requests: the game is plain ES modules on a canvas.

Controls: `1-8` pick a gate, `ENTER` cast / strike / net, `SPACE` hold to reel,
`A` / `D` loosen or tighten the drag, `M` market, `J` journal, `G` harbor shop,
`C` campaign map, `O` orders, `H` help. In the market `W` waits an hour, `S` sells the
live-well, `R` releases it. In the shop `↑` `↓` pick a row, `ENTER` buys, `V` switches bait.

## How it plays

- Every cast moves the tide clock half an hour. The eight reef gates open and close with
  the tide, so the deep gates are only reachable near high water.
- A hooked fish is a fight, not a roll: reel while it rests, give line when it runs, watch
  tension and stamina, and land it before the gate closes behind it.
- Species prices decay hour by hour. A held fish may die in the live-well; a released one
  raises reef reputation, which brings bigger fish tomorrow.
- Captain Sera's ghost boat races your day total every day of the seven-day campaign.
  Five boss fish, each with phases, wait at fixed gates on fixed days.

## What is in the box

72 species (14 apex) · 8 gates · 40 gear · 28 baits · 24 recipes · 36 orders · 20 dilemmas ·
32 charms · 7-day campaign · 5 bosses. Every count is computed from the data tables in
`game/src/data/`, never typed by hand, and the money is kept in whole cents so the day
ledger sums exactly.

## Layout

```
main.ts            hands the entry to the scorer and writes the dossier
serve.ts           a small static server for local play
game/index.html    the game page
game/src/          rules (world, fight, market, tide, campaign), renderer, data tables
game/shots.html    the screenshot harness (same renderer, staged states)
screenshots/       four shots, the first by name is the cover
tools/             the headless playtest and the screenshot converter
vendor/            the make.fun game library, unchanged
```

## Checks

```bash
node tools/playtest.mjs        # plays a whole campaign headlessly and checks the books
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT. See [LICENSE](LICENSE).
