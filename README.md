# Lanternfall — Keeper of the Drowned Light

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/debasedd/roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/debasedd/roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder built for the [make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600). No borrowed art, music, names or code: every pixel is drawn in canvas, every sound is synthesized in WebAudio.

## The game

You are the keeper of a flooded lighthouse. Drowned things climb the stair each night; your deck is your lamp-oil, your gaff hook and your nerve. Climb 9 floors of branching rooms — battles, elites, rest, shop, events — building your deck card by card, until the Drowned Keeper waits at the top.

- **Combat** — a hand of 5 cards, 3 Energy a turn, a deck pile and a discard pile that reshuffles. Click a card, then click its target (keys `1`–`5` also select, `E` ends the turn).
- **Intents** — every enemy telegraphs its next move in a banner: `INTENT: ATTACK 13`, `DEFEND +12`, `BUFF +2 STR`, `HEX: WEAK 2`. Plan your Block before the hit lands.
- **Cards** — 20 original cards across starter/common/uncommon/rare: poison, vulnerable, weak, multi-hit, AoE beam sweeps, energy engines, exhausts and powers that combo (Phoenix Oil into Nova Flare, Prism Lens into Gull Dive).
- **The map** — a branching tower of rooms that always ends at the boss. Elites pay relics, rest heals or upgrades a card, the wreck merchant sells sunken cards, and the fog offers trades.
- **Relics** — 6 run-bending relics (extra Energy, opening Block, bonus draw, gold, strength, healing).
- **The run ends** — victory relights the lamp; defeat reshuffles the deck. Either way you get run statistics: floors, kills, cards played, damage dealt.

`P` pauses, `M` mutes, `R` starts a new run after the end screen.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — `game/index.html` opens in desktop Chrome and plays with no network request.

## Layout

```
game/
  index.html            page, canvas, status line
  src/
    config.js           layout, palette, seeded RNG
    cards.js            card catalogue, starter deck, relics, rewards
    enemies.js          bestiary and intent cycles
    map-gen.js          branching room map, always boss-reachable
    combat.js           pure rules: deck cycle, energy, damage/block/status, intents
    hud.js              drawing helpers, HUD bar, card faces
    render-combat.js    combat scene: hand fan, energy orb, intent banners
    render-map.js       the drowned stair map
    render-screens.js   title, reward, rest, shop, event, run-end
    audio.js            synthesized WebAudio bleeps
    main.js             run state machine, input, screenshot staging
main.ts                 hands game/ + screenshots/ to /output with buildDossier
logic-test.mjs          25 rule tests (node logic-test.mjs)
screenshots/            4 real renders, 1280×800
```

## License

MIT — see `LICENSE`.
