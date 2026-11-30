# AI Studio Level Builder Guide

This guide shows curriculum writers how to build **AI Studio** decision tree levels and datasets in Code.org Level Builder. AI Studio is the new name for AI Lab. The lab's code, its pull requests and some Level Builder screens still say AI Lab or `ailab`.

Facts marked **Tested** were seen in Level Builder or the student view between **2026-10-15 and 2026-11-23**. Facts from the lab's code and its README were read on **2026-11-30**. AI Studio changes every week, so check [Limits and changes](reference/limits-and-changes.md) before relying on a detail.

## How to read the status labels

| Label | Meaning |
|---|---|
| <span class="status tested">Tested</span> | Tried in Level Builder or the student view, and it did what the page says. |
| <span class="status untested">Check by hand</span> | Seen once, but the exact screen or button name wasn't recorded. |
| <span class="status unverified">Not yet tested</span> | Comes from the lab's code or a pull request. Try it on your own test level first. |
| <span class="status no">Not available</span> | Not in AI Studio yet. |

## Words this guide uses

AI Studio's screens say *row* and *column*. This guide says:

| This guide | Means | On AI Studio's screens |
|---|---|---|
| **record** | one entry in a dataset: the features and label for one item | row |
| **field** | one heading in the CSV, and everything under it | column |
| **feature** | a field the model trains on | column under **Using** |
| **label** | the field the model predicts | column under **Predict** |
| **category** | one option inside a categorical field (Yes, No, Sunny) | value |
| **test records** | records held back from training and used to grade the model | test rows |

Exact button and setting names keep the screen's wording, for example **Reserve the last rows for testing instead of random rows**.

## Start here

- New to AI Studio levels? Read **[Make a level](make-a-level.md)**, then **[Level settings](level-settings.md)**.
- Planning a dataset? Read **[Datasets](datasets.md)** and **[How the tree is built](reference/how-the-tree-is-built.md)**, then check it with the **[Tree preview](tools/tree-preview.md)**.
- Need every student to see the same tree and accuracy? See **[Test records](test-records.md)**.
- Level shows an old tree after you changed it? See **[Test your level](test-your-level.md)**.

## Tools

These run in your browser. Nothing you paste leaves your computer.

| Tool | Use it to |
|---|---|
| [Settings builder](tools/settings-builder.md) | Pick level settings and get the Level Builder fields and `mode` JSON, with every rule checked as you go. |
| [Test-record calculator](tools/test-record-calculator.md) | See how many records AI Studio tests on and which ones they are. |
| [Tree preview](tools/tree-preview.md) | Paste a CSV and see the tree AI Studio should build. A prediction: AI Studio decides. |
| [Dataset JSON maker](tools/dataset-json-maker.md) | Turn a CSV into the metadata JSON and manifest entry a dataset needs. |

## Questions

For anything this guide does not cover, ask the Student Learning team. The Sprite Lab 2 guide covers Sprite Lab 2 levels: [Sprite Lab 2 Level Builder Guide](https://julianjacksoncodeai.github.io/SL2-levelbuilder-guide/).
