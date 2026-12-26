# Visual system

The plan this site was built from. Change the tokens in `src/index.css`; keep the rules here.

## Idea

Two objects carry the page, and both come from the work itself.

- **The card.** Vincent's current job is the backend behind payment cards, so the hero object is an
  obsidian card with his name on it. It tilts up to face you as you scroll, and its four buttons run
  the same operations he builds (lock, PIN, link, pre-authorise).
- **Capiz.** The Philippines' own translucent glass: thin shell panes in a square lattice. It is the
  local answer to "Liquid Glass", and the only decorative material on the site. It is inlaid in the
  card, holds the skills in "How I ship", and becomes the lit window that closes the page.

## Colour

Monochrome plus light. No accent hue competes with the project posters. Company badges, tool icons, and the example website
and old system in "What I can offer" keep their own colours.

| Token | Dark | Light | Use |
|---|---|---|---|
| `bg` | `#000000` | `#ffffff` | Page |
| `surface` | `#0a0a0c` | `#f5f5f7` | Bands |
| `raised` | `#141417` | `#ffffff` | Panels |
| `ink` / `ink-2` / `ink-3` | `#f5f5f7` / `#a8a8b0` / `#8a8a93` | `#1d1d1f` / `#515158` / `#6a6a72` | Text |
| `lit` | `#ffe0b5` | `#85500f` | Whatever is active right now, and nothing else |

## Type

Red Hat Display for headings (geometric, 500 to 600 weight, tracking from -0.02em to -0.045em as size grows),
Red Hat Text for reading, Red Hat Mono for the workflow files. All three are self-hosted.

## Glass

`backdrop-filter` is allowed on things that float over content: the nav pill, poster badges, the
video controls and the modal backdrop. Panels in the page flow are solid.

## Motion

- Scroll-linked: the progress bar, the hero card, the experience rail, the workflow stack, the lamp behind the skills, project
  posters, the pile of community photos that deals itself out, the closing window. These follow the scrollbar and stop when it stops.
- Springs: anything that answers a tap or click (`src/lib/motion.ts`). Company badges spin with the flick and stop on a face.
- "What I can offer": the visitor's company name is part of the heading and runs through all four examples. On wide screens
  the panels slide open one at a time. Stacked, they are all open. Each example plays one step by itself, once, and then waits.
  Business systems shows two chains, sales and hiring, and one tap runs through the whole chain.
  The film under them plays one scene once, without sound, and opens in full with a click.
- Only `transform` and `opacity` animate on scroll. Canvas art redraws on change, at pixel-art frame
  rates, and only while on screen.
- `prefers-reduced-motion`: pinned sections unpin, the workflow becomes plain tabs, art holds still.
