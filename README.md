# Tide Relay

[![Make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![Rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/youdozi/tide-relay-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![Reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/youdozi/tide-relay-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

Open [game/index.html](game/index.html) in desktop Chrome or serve the game folder with any static HTTP server. No installation or connection is needed.

Guide Skiff and Tug across Kestrel Estuary. Repair the two piers from adjacent tiles and keep both online through two consecutive sentry phases by round ten. Losing both drones ends the mission.

![Route preview](screenshots/01-route.jpg)

## Controls

Click a drone, a destination and an action target. Click End turn to let the sentries act. Hover over a sentry to see its plan, which can change as other units move.

| Keys | Command |
| --- | --- |
| 1, 2 | Select Skiff or Tug |
| Arrows, Enter | Aim and confirm |
| M, Esc | Move or undo an uncommitted move |
| A | Aim Pulse or Surge |
| F | Repair an adjacent offline relay |
| E | End turn |
| ?, R | Field guide, restart |

Each drone can move once before acting. Currents cost drones two movement points. Islands block movement. Abilities count orthogonal distance and can cross land. Skiff stuns a target for one phase. Tug damages a cluster or heals a drone, including itself. Sentries move one tile and prioritize an adjacent online relay over damaging a drone.

## Local packaging

With Node 22.18 or later, run `MAKEFUN_OUTPUT_DIR=../output node main.ts` using a fresh output directory. The program copies the static game and original browser captures and generates dossier.json with the official Make.fun library.

The game uses hand-drawn SVG geometry, system fonts and synthesized tones. MIT licensed.
