# AI Studio Level Builder Guide

How to build AI Studio (formerly AI Lab) decision tree levels and datasets in Code.org Level Builder, with four in-browser tools: a settings builder, a test-record calculator, a tree preview and a dataset JSON maker.

Live site: https://julianjacksoncodeai.github.io/AIStudio-levelbuilder-guide/

Sister site: [Sprite Lab 2 Level Builder Guide](https://julianjacksoncodeai.github.io/SL2-levelbuilder-guide/). Both use the same setup, checks and status labels.

## Edit a page

Pages are Markdown files in `docs/`. The sidebar order is set in `zensical.toml` (`nav`).

## Preview locally

```
pip install zensical
zensical serve
```

## Publish

Every push to `main` builds the site with GitHub Actions (`.github/workflows/docs.yml`) and deploys it to GitHub Pages.

## Checks on every pull request

| Workflow | Job | Fails when |
|---|---|---|
| Privacy check | Secrets (Gitleaks) | A key, token or password is in any commit. |
| Privacy check | Private CodeAI information | A file has an internal link (Google Docs or Drive, Slack, Notion, Figma), a Level Builder URL with a real level ID, a `@code.org` email, or a private name. |
| CI | Build (strict) | The site build has any warning, such as a broken internal link or missing image. |
| CI | Markdown lint | A page has broken Markdown. Rules are in `.markdownlint.yaml`. |
| CI | Link check | An outside link is dead. |

Private names live in the repository secret `PRIVATE_TERMS` (one per line), never in the repo. Copy the same list the Sprite Lab 2 guide uses. To excuse a safe match, add a regular expression to `.privacy-allow.txt`.

Run the privacy check locally with `python scripts/privacy_scan.py`.

## The tools

| File | What it holds |
|---|---|
| `docs/javascripts/ailab-tree.js` | The tree engine: a copy of AI Studio's decision tree trainer (ml-cart 2.1.1 as AI Studio calls it). Ported from the curriculum team's `simulate.js`; checked against it on three course datasets on 2026-11-30 (same depths, trees and accuracy). |
| `docs/javascripts/ailab-tools.js` | The four tools. Each fills the `<div data-aist-tool="…">` on its page. The save rules and messages copy `dashboard/app/models/levels/ailab.rb`. |
| `docs/stylesheets/tools.css` | Tool styles, light and dark. |

When AI Studio's trainer or save rules change, update these files and the matching guide pages, then change the `?v=` dates in `zensical.toml`.
