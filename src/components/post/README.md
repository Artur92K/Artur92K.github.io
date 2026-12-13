# Post components (animated diagrams)

Import in an MDX post:

```mdx
import Diagram from "../../components/post/Diagram.astro";
import Steps from "../../components/post/Steps.astro";
import Reveal from "../../components/post/Reveal.astro";
```

## Diagram

Inline SVG; children go in the slot. Props: `label` (required, accessible name), `caption`, `viewBox`, `tone`.
Click or tap enlarges the diagram; Esc closes it.

Helper classes: `.box` (rect), `.t` / `.tm` (label / small mono label, add `.mid` to centre),
`.line` (grey connector), `.draw` (line drawn on scroll, coloured by tone), `.dot` with `data-path`,
`data-dur`, `data-delay` (dot travelling along a path, tone colour).

## Tone

`tone` is one of `discovery` (cyan), `execution` (violet), `reporting` (amber), `pass` (green),
`fail` (red), `neutral` (grey, default). Set it on the component as the default for the whole diagram,
or put `data-tone="..."` on any element or `<g>` to override it. Boxes (translucent fill, 1px outline),
drawn lines and dots follow the tone; static connectors stay grey.

Rules: green means only "pass", red only "fail". Colour never carries meaning alone: always add a text
label (e.g. "XML report", "failed"). Palette variables are `--d-*` in `src/styles/global.css`.

## Steps

A `Diagram` with a player. Takes the same props plus `steps: string[]`. Mark parts of the SVG with
`data-step="1".."n"`. The active step gets a thicker outline in its tone and a stage label; the others
fade. Without JS the steps render as an ordered list.

## Reveal

Wrap any block (usually a `Diagram`) in `<Reveal>` to fade it in when scrolled into view.

## Reduced motion

With `prefers-reduced-motion: reduce` lines appear fully drawn, dots are hidden and Reveal shows
immediately.
