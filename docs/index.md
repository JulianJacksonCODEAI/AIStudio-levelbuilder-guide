# AI Studio Level Builder Guide

This guide shows curriculum writers how to build **AI Studio** decision tree levels and datasets in Code.org Level Builder, and passes on what the curriculum team learned along the way. AI Studio is the new name for AI Lab; some Level Builder screens still say AI Lab.

Everything here is something you can see or click in Level Builder or AI Studio. AI Studio changes every week, so try anything important on your own test level first.

## Start here

- **[Lessons learned](lessons-learned.md):** the problems we ran into and what to do about them. Read this first.
- New to AI Studio levels? Read **[Make a level](make-a-level.md)**, then **[Level settings](level-settings.md)**.
- Planning a dataset? Read **[Datasets](datasets.md)** and **[Why your tree looks the way it does](reference/why-your-tree.md)**, then upload the CSV on a test level to see its tree.
- Writing a dataset's JSON? The **[Dataset JSON maker](tools/dataset-json-maker.md)** builds it from your CSV, in your browser.

## Something went wrong?

- The save bar says "There was an error - scroll to the bottom to see": **[When a save is blocked](level-settings.md#when-a-save-is-blocked)**.
- The level still shows the old tree after you changed it: **[Test your level](test-your-level.md)**.
- The tree has one question when you expected more: **[The test records pick the depth](reference/why-your-tree.md#4-the-test-records-pick-the-depth)**.
- AI Studio says rows were removed when the CSV loaded: **[Fill every cell](datasets.md#the-csv)**.

<details class="info" markdown>
<summary>How to read the status labels</summary>

| Label | Meaning |
|---|---|
| <span class="status tested">Tested</span> | Tried in Level Builder or as a student, and it did what the page says. |
| <span class="status unverified">Not yet tested</span> | Expected from how AI Studio works, but not tried yet. Try it on your own test level first. |
| <span class="status no">Not available</span> | Not in AI Studio yet. |

A label next to a page's title covers the whole page. A section or line that differs has its own label.

</details>

## Words this guide uses

AI Studio's screens say *row* and *column*. This guide says:

| This guide | Means | On AI Studio's screens |
|---|---|---|
| **record** | one entry in a dataset: the features and label for one item | row |
| **field** | one heading in the CSV, and everything under it | column |
| **feature** | a field the tree trains on | column under **Using** |
| **label** | the field the tree predicts | column under **Predict** |
| **category** | one option inside a categorical field (Yes, No, Sunny) | value |
| **test records** | records held back from training and used to grade the tree | test rows |

Exact button and setting names keep the screen's wording, for example **Reserve the last rows for testing instead of random rows**.

## Questions

For anything this guide does not cover, ask the Student Learning team. The Sprite Lab 2 guide covers Sprite Lab 2 levels: [Sprite Lab 2 Level Builder Guide](https://julianjacksoncodeai.github.io/SL2-levelbuilder-guide/).
