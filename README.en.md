# Trama de Cinco

[Versão em português](README.md)

A browser game about lining up 5 buttons, for 3 to 12 players (people or bots) in 3 teams, 20 to 40 minutes, for all ages (8+). The big screen (TV, notebook or tablet) is the **rug**, and each phone is a person's **hand**: the patches only appear there. Whoever links 5 buttons in a row makes a **seam** (only those 5 buttons get locked). The first team to make 1 seam wins. Turns go team by team, so teams of different sizes play the same number of times.

It runs on phones, tablets, desktops and Smart TVs with a browser, as a PWA.

> The name "Trama de Cinco" is provisional and depends on a trademark search (INPI).

## How to play

- On your turn, play a patch and put a button on one of the two cells with the same stamp.
- **Needle:** works on any free cell. **Scissors:** cuts a button from another team.
- The 4 corners (Tassels) count for every team.
- Always 3 teams (Plum, Ivory and Graphite), with 1 to 4 players each. Bots are optional.

## Mode

- **Table + phones:** the big screen shows the rug and the phones are the hands. Large screens only (tablet, notebook, TV). Online "everyone at home" and solo against bots come after v1.

## Status

Stage 2 (Rug, bots and simulation): engine, final rug, bots and simulation done and tested, with no screens yet. Simulation report in `docs/simulation-report.md` (in Portuguese). See `docs/ROADMAP.md` (in Portuguese).

## Development

Requirements: Node 24 LTS and pnpm 12.

```bash
pnpm install     # installs the dependencies
pnpm lint        # ESLint, Prettier and the provisional-name check
pnpm typecheck   # types (strict TypeScript)
pnpm test        # tests (Vitest)
pnpm build       # builds the web app and the server
pnpm e2e         # end-to-end tests (Playwright + axe-core)
```

Layout: `packages/engine` (rules engine, pure and deterministic), `content` (texts and validated data), `protocol` (messages), `kit` (rooms), `bots` (ideal, casual and random), `sim` (simulation and rug generator), `apps/web` (Svelte 5 + Vite) and `apps/server` (Cloudflare Workers). CI runs on GitHub Actions on every push.

## Documentation

- [Rules](docs/five-weave-rules.md) (Portuguese)
- [Technical specification](docs/five-weave-tech-spec.md) (Portuguese)
- [Roadmap](docs/ROADMAP.md) (Portuguese)
- [Simulation report (Stage 2)](docs/simulation-report.md) (Portuguese)
- [Mockups](docs/mockups/LEIA-ME.md) (Portuguese)
- [Instructions for Claude Code](CLAUDE.md) (Portuguese)

## Privacy

No accounts, no chat, no hints, no ads and no trackers. The only free text is the player's name (up to 10 characters, filtered), which is deleted with the room.

## License

To be defined by the project owner.
