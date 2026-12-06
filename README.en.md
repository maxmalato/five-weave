# Trama de Cinco

[Versão em português](README.md)

A browser game about lining up 5 buttons, for 3 to 12 players (people or bots) in 3 teams, 20 to 40 minutes, for all ages (8+). There are two ways to play: **table + phones** (the big screen is the **rug**, and each phone is a person's **hand**) or **online** (each person sees the rug and their own hand on their own device, wherever they are). Each person's patches only show up on their own device. Whoever connects 5 buttons in a row makes a **seam**. The first team to make 1 seam wins.

Runs on phones, tablets, desktops and Smart TVs with a browser, and can be installed as an app (PWA).

**Play:** [tramadecinco.codemalato.workers.dev](https://tramadecinco.codemalato.workers.dev). On the TV (or laptop or tablet), choose "Open a table on this screen" and phones join with the QR code. To play each on your own device, choose "Create an online room" and send the link to your friends. In the game, the "?" (phone) and the "How to play" button (big screen) explain the rules.

## How to play

1. **The table:** on the TV (or laptop or tablet), open the game and tap "Open a table on this screen". A QR code and a 6-character code appear.
2. **Joining:** each person scans the QR code with their phone (or types the code) and picks a name of up to 10 letters. The name starts with a random nickname.
3. **Lobby:** the first person to join is the host. The host sets up the 3 teams (Plum, Ivory and Graphite, 1 to 4 people each), adds bots if wanted and starts the game.
4. **Turns:** they go by team (Plum → Ivory → Graphite), taking turns inside each team. This way, teams of different sizes play the same number of turns. Smaller teams get more patches in hand, to keep the game fair.
5. **Playing:** on your turn, pick a patch from your hand and place a button on one of the two cells with the same stamp. Confirm, and the move shows up on the table.
   - **Needle:** places a button on any free cell.
   - **Scissors:** cuts a button from another team (except those in a seam).
   - **Patch with no free cell:** you can swap 1 per turn.
   - The 4 corners (**Tassels**) count for every team.
6. **Winning:** 5 of your team's buttons in a row (horizontal, vertical or diagonal) make a seam, and the team wins. If nobody has a move left, it is a draw.

**Online mode:** tap "Create an online room" on any device and pick your name (whoever creates the room is the host). Send the link to your friends (or share the 6-character code, or show the QR code). Everyone sees the rug and their own hand on the same screen; the rest of the game is the same. When you pick a patch, its cells are marked 1 and 2 only on your screen.

Full rules in [docs/five-weave-rules.md](docs/five-weave-rules.md) (in Portuguese).

## Features

- **Hidden information:** each phone only receives its own hand; the table receives no hand at all. The server checks every move.
- **Dropping out does not stop the game:** a bot plays instead, and the person comes back at the start of their own turn. If the table drops, the game goes on.
- **Accessible:** nothing depends on color alone (buttons with shapes and holes, stamps with symbols), large touch targets, visible focus, the whole game playable with a keyboard, screen reader labels and support for "reduce motion".
- **On the TV:** text readable from 3 m away and compatible with old Smart TV browsers.
- **Sounds:** original, synthesized by the app itself, with a button to turn them off: on the table (table mode) or on each device (online mode).
- **How to play** always at hand: a "?" on the phone and a "How to play" button on the big screen.
- **Leaving and ending:** anyone can leave (a bot plays instead), the host can end the game and the table can close the room.
- **Languages:** Portuguese and English.

## Status

Stage 7 (Real games and publishing), in progress. The game is published on Cloudflare and updates itself on every change to `main`. Latest version: [v0.9.1](https://github.com/maxmalato/five-weave/releases/tag/v0.9.1) (first publication, How to play, leaving, ending and going back). Since then: a new address and the online mode.

Still needed for v1.0: real games with family and friends in different team setups (length and balance), tuning the casual bot, the test on real devices ([checklist](docs/device-test.md), in Portuguese) and the legal review (Brazilian data protection and child safety laws). See the [roadmap](docs/ROADMAP.md) (in Portuguese).

## How to run

Requirements: Node 24 LTS and pnpm 12.

```bash
pnpm install     # installs the dependencies
pnpm lint        # ESLint, Prettier, game name (appName) and Smart TV compatibility
pnpm typecheck   # types (strict TypeScript)
pnpm test        # tests (Vitest; the server runs in the Cloudflare runtime)
pnpm build       # builds the web app (with a size budget) and the server
pnpm e2e         # end-to-end tests (Playwright + axe-core)
```

- **With the TV and phones on your home Wi-Fi:** `pnpm serve:lan` and open, on the TV, the address the command prints ([checklist](docs/device-test.md), in Portuguese).
- **On your computer:** run `pnpm --filter @five-weave/server dev` (local server) and, in another terminal, `pnpm --filter @five-weave/web dev`. Open `http://localhost:5173/#/mesa` in a large window and join from other windows (with a phone screen in the browser's developer tools).
- **Publishing:** every change on `main` goes live on Cloudflare automatically, after all tests pass ([step by step](docs/deploy.md), in Portuguese).
- **Screens without a server:** `pnpm --filter @five-weave/web dev` and open `http://localhost:5173/#/sandbox` (table and phones side by side; development only).

## Layout

| Folder | Contents |
| --- | --- |
| `packages/engine` | Rules engine: pure, deterministic, no I/O |
| `packages/content` | Texts (PT-BR and EN), validated data, the `rug-1` rug, nicknames and name filter |
| `packages/protocol` | Messages between the app and the server |
| `packages/kit` | Rooms, seats, reconnection and limits (game-agnostic) |
| `packages/bots` | Ideal, casual and random bots (only with their own seat's view) |
| `packages/sim` | Batch simulation and rug generator |
| `apps/web` | Svelte 5 + Vite app (table, phone and development sandbox) |
| `apps/server` | Cloudflare Worker + one Durable Object per room |

## Quality

Unit and property tests (fast-check) on the engine; leak test on the engine and the server; the server tested in the Cloudflare runtime (full game, 12 connections, disconnection); E2E with the table and phones in separate browsers and axe-core on every screen; CSS and JavaScript checks for Smart TVs; a size budget; a reduced simulation in CI. CI runs on GitHub Actions on every push; on `main`, it publishes the game and then checks that the site, the rooms and the security protections respond at the published address.

## Documentation

All in Portuguese.

- [Rules](docs/five-weave-rules.md) and [technical specification](docs/five-weave-tech-spec.md)
- [Roadmap](docs/ROADMAP.md)
- [Simulation report](docs/simulation-report.md) and [color report](docs/color-report.md)
- [Accessibility checklist](docs/accessibility-checklist.md) and [performance](docs/performance.md)
- [Real-device test checklist](docs/device-test.md) and [publishing](docs/deploy.md)
- [Mockups](docs/mockups/LEIA-ME.md), [screens](docs/screens/LEIA-ME.md) and [brand](docs/brand/LEIA-ME.md)
- [Instructions for Claude Code](CLAUDE.md)

## Privacy

No accounts, no chat, no hints, no purchases, no ads, no trackers and no analytics. The only free text is the player's name (up to 10 characters, with a filter for inappropriate words), which disappears with the room within 12 hours and never goes to logs.

## License

To be defined by the project owner.
