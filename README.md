# fishing-game

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/yaseen77420-coder/fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/yaseen77420-coder/fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

## Dusk Ledger Lake

A fishing game about a ledger. You fish one small lake from dawn to dusk —
12 casts a day — and every catch is counted in your creel and written into
today's ledger with its weight and coin value, so you always know exactly
what the day was worth. Beat the daily coin quota, sell the creel at the
tackle shop, and spend the earnings on a better rod, stronger line, gilded
lures and new bait. Then sleep, and do it again tomorrow for a higher quota.

**The lake has habits.** Three spots (Reed Shallows, Lily Cove, Deep
Drop-off), five times of day, and five baits combine to decide what bites:
the panel always shows what is biting where you are, right now. Nine species
live here, from the honest Sunperch to the Ledger Koi that only rises in the
cove at golden hour and the Moon Sturgeon that only moves after dark.

**The catch is read, not mashed.** Nibbles tease; the bobber's plunge is the
real bite, and you strike on it. Then the fight: hold to reel, release when
the fish runs, keep the tension needle in the green. Mash and the line
snaps; go slack on a run and the hook slips. Fish jump, surge and tire —
their stamina pips tell you when they are beaten.

Everything is drawn in canvas code and every sound is synthesized with
WebAudio. No network, no assets, no build step.

## Controls

- `1` / `2` / `3` or click a buoy — choose a spot
- `Q` / `E` or click a chip — change bait; `A` / `D` or mouse — aim
- Hold `SPACE` / mouse — charge the cast, release to throw
- `SPACE` / click on the plunge — strike
- Hold to reel, release to ease off during the fight
- `B` — tackle shop · `H` — help · `P` — pause · `M` — mute · `R` — restart day
- `?seed=7` replays a deterministic day

## Run it

```sh
node serve.ts        # then open http://localhost:8377/
```

Any static file server pointed at `game/` works just as well.

Entered on [make.fun](https://make.fun/?ref=z921xmhh&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
