# Design — carsonr.ai

A locked design system for this site. Every page redesign reads this file before emitting code.
Extend or amend it when the system needs to grow; don't restyle a page on its own terms.

## Genre
Atmospheric (dark canvas, one live accent), technical register.

## Macrostructure family
- Homepage (`index.html`): **Map / Diagram**: four lanes (input → engine → output → exit), each ending in its own action.
- Content pages (`/builder`, `/case-study`, `/playbook`): **Long Document**: one prose column (max 68ch), no section eyebrows or numbers.
- Document page (`/resume`): Long Document, print-first. Must print as dark ink on light paper.
- Tool page (`/grader`): Workbench: the tool is the page; results below the form.
- Offer pages (`/clips`): **Narrative Workflow**: the process as numbered stages on the same wire as the homepage map,
  then pricing, spec, FAQ (`<details>`, mirrored as FAQPage JSON-LD), and one closing CTA.

## Theme (tokens in `tokens.css`)
- Paper `oklch(15% 0.012 165)`, raised surfaces `paper-2` / `paper-3` (lighter = higher).
- Ink `oklch(95% 0.008 165)`, body text `muted` `oklch(80% 0.010 165)`, labels `neutral` `oklch(66% 0.012 165)`.
- Accent: electric green `oklch(84% 0.17 152)`, Carson's Midnight Studio anchor. Highlighter only:
  links on hover, focus ring, the live dot, the primary button. Never a section fill.
- Status colours `--color-mid` / `--color-bad` exist for grader scores only.
- Print overrides live in `site.css` (`@media print`).

## Typography
- Display + body: **Geist** (700 for headings, 400 body), tight tracking on display.
- System layer: **Geist Mono**: nav, labels, prices, data, code.
- Outlier: **Instrument Serif**, roman only, in at most two slots per page: the wordmark, plus one moment
  (homepage footer line, résumé name, a page's single pull-quote, the grader's score).
- No italic headings anywhere.

## Spacing, motion
- 4 pt named scale in `tokens.css`; use the names.
- One entrance on the homepage (lanes ink on). Subpages: no scroll reveals.
- Easings `--ease-out` / `--ease-in` / `--ease-in-out`; reduced motion collapses to opacity.

## Shared chrome (in `site.css`; the homepage keeps an inline copy)
- Nav **N8 terminal command**: `~$ carson --clips --systems --hire --agents`. The flags link to homepage lanes;
  on a subpage the flag for its lane gets `is-here`. Wordmark in Instrument Serif, path crumb in mono.
- Homepage footer **Ft5 statement**; subpages use the compact **Ft2 inline** footer (`.foot-mini`).
- Buttons: pill, `btn--solid` (accent fill, one per view) and `btn--line`.

## Honesty rules (Carson's, 2026-11-30)
- No invented numbers. Every figure on the site is real, sourced, or retracted in place.
- Prices and links come from `carson.json`; `llms.txt`, the JSON-LD in `index.html` and `/api/mcp` mirror it.
  Change all of them together.
- Before listing a product as live, check it responds. Dead products stay off.
