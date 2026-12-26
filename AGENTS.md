# AGENTS.md

Rules for any agent (Claude, Codex, Antigravity) working in this repository.

## Boundaries

- Words and links live in `src/data/`. Do not hard-code them in components.
- Never invent experience, metrics, clients or credentials. If a fact is not in `src/data/`, ask.
- This repository is public. No phone numbers, home address, secrets, or code and screenshots from private repositories.
- Do not add a dependency without asking.

## Conventions

- Follow `docs/design.md`. Use the colour tokens in `src/index.css`, never raw hex in a component.
  The artwork, the hero card, the closing section and the old system in `UpgradeDemo` keep the same colours in both themes,
  so they are the exceptions.
- One component per file in `src/components/`. Shared springs come from `src/lib/motion.ts`.
- Animate only `transform` and `opacity` on scroll. For open and close, use `Collapse`: a Motion `height: "auto"` animation
  cancels smooth scrolling if it runs at the same time.
- Anything that moves needs a still version for `prefers-reduced-motion`.
- Asset paths go through `resolveAsset`, because the site may be served from a sub-folder.

## Checks

- `npm test` and `npm run build` pass.
- Look at the change at 390, 820 and 1440 pixels wide, in both themes.
- The agent that wrote a change does not approve it.
