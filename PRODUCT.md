# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **CodeAI curriculum writers (primary).** They build AI Studio decision tree levels and datasets in Code.org Level Builder. They're comfortable with docs and spreadsheets but aren't engineers. They usually arrive mid-task, with Level Builder or AI Studio open beside the guide: a save just failed, a level still shows an old tree, a tree came out with one question, or they need to check a setting before writing a lesson.
- **Engineers who add datasets.** A writer can't add a dataset to AI Studio yet, so an engineer adds it. The engineer receives the CSV, its JSON and the dataset-list entry that the Dataset JSON maker produces, and needs them to be correct and complete.

## Product Purpose

The guide shows how to build AI Studio levels and datasets in Level Builder, and passes on what the curriculum team learned doing it. Success means writers build and fix levels on their own, without asking the Student Learning team or an engineer.

## Positioning

Every fact comes from trying it in Level Builder or AI Studio, and says so. A status label tells the reader whether the fact was tested, not yet tested, or isn't available. The lessons come from building real lessons' levels and datasets, not from AI Studio's code or plans.

## Operating Context

- AI Studio is the new name for AI Lab. Some Level Builder screens still say AI Lab, and AI Studio changes every week, so the guide tells writers to try anything important on their own test level first.
- Writers open the guide beside Level Builder while they set up a level, and come back to it when something looks wrong.
- New datasets reach AI Studio through an engineer: the writer sends the CSV, its JSON and the dataset-list entry. A way for writers to add datasets themselves in Level Builder is coming.
- The guide is a public static site (Zensical on GitHub Pages). Every pull request runs a privacy check that blocks internal links, real level IDs, work email addresses and private names, plus a strict build, Markdown lint, a link check and a secrets scan. Changes reach the live site only through a pull request.
- A sister site, the Sprite Lab 2 Level Builder Guide, shares the same setup, checks and status labels.

## Capabilities and Constraints

- Pages: Home, Lessons learned, how-to pages (Make a level, Level settings, Instructions, Test records, Datasets, Test your level), reference pages (Why your tree looks the way it does, Student screens, Limits), and one tool.
- The Dataset JSON maker builds a dataset's JSON and dataset-list entry from a pasted or opened CSV, and checks it as it goes. Everything runs in the reader's browser; nothing pasted leaves it.
- **Status labels are binding.** Every fact carries how it's known: **Tested** (tried in Level Builder or as a student, and it did what the page says), **Not yet tested** (expected, not tried), or **Not available** (not in AI Studio yet). A Tested label on a page title covers the whole page; a section or line that differs carries its own label. A label moves to Tested only after a recorded test.
- Terms: the guide says record, field, feature, label, category and test records where AI Studio's screens say row and column. Exact button, tab and setting names keep the screen's wording, in bold.

## Brand Commitments

- Name: AI Studio Level Builder Guide.
- CodeAI logo (white) in the header: `docs/images/brand/codeai-logo-white.png`.

## Evidence on Hand

- Hands-on test passes on a test level, recorded outside this repository; they are the evidence behind each Tested label.
- Six 2x screenshots from a test level, with usernames and level names cropped out: `docs/images/levelbuilder/`, `docs/images/ai-studio/`.
- Two drawn trees on Why your tree, from test CSVs uploaded on a test level.
- No usage data, reader feedback, testimonials or adoption numbers exist. Don't invent any.

## Product Principles

1. **Writers can fix it themselves.** Every page helps a writer act without asking for help: what to do first, then why, and where the details are.
2. **Say how each fact is known.** A fact is Tested only after someone tried it. When AI Studio changes or a test hasn't happened, the label says so.
3. **Engineers get finished files.** The dataset path ends with a CSV, JSON and dataset-list entry an engineer can add with no back-and-forth.
4. **Public and safe.** Nothing internal goes on the site: no internal links, real level IDs, work email addresses or private names.
