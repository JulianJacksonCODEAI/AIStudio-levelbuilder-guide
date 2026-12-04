# Lessons learned <span class="status tested">Tested</span>

What the curriculum team ran into while building AI Studio levels and datasets, and what to do about each one. They're in the order you'll meet them: setting up the level, its dataset, test records, the tree, then checking your changes. Each lesson starts with what to do, then why, and links to the page with the details.

<details class="info" markdown>
<summary>How to read the status labels</summary>

| Label | Meaning |
|---|---|
| <span class="status tested">Tested</span> | Tried in Level Builder or as a student, and it did what the page says. |
| <span class="status unverified">Not yet tested</span> | Expected from how AI Studio works, but not tried yet. Try it on your own test level first. |
| <span class="status no">Not available</span> | Not in AI Studio yet. |

A label next to a page's title covers the whole page. A section or line that differs has its own label.

</details>

## Setting up the level

**Pick Decision tree.**
Set **Trainer** to **Decision tree**. A new level starts on **k-nearest neighbors**, a different way to predict that makes no tree.

**When a save fails, scroll to the bottom.**
Look at the bottom of the edit page for the reason. The save bar only says "There was an error - scroll to the bottom to see". See [When a save is blocked](level-settings.md#when-a-save-is-blocked).

**Write both instruction boxes.**
Fill in the **Dataset screen** and **Testing screen** boxes. Each tab shows its own box, and a blank one shows default text. See [Instructions](instructions.md).

**Leave the card view off for sort and filter tasks.**
Leave **Show the dataset as cards instead of a table by default** unticked when students sort or filter. It opens record cards, and sorting happens in the table.

**In pairs, only one partner has the work.**
Plan how both partners record their results. Only the partner who trains has the work in AI Studio; the other sees nothing.

## Datasets

**Students can't edit records.**
Build a separate dataset for each version of the data a lesson shows: records added or removed, or a new feature.

**The Dataset tab shows only the first 100 records.**
Keep the file to 100 records or fewer when students need to see every record. Larger files still train, but test records at the end of the file don't show in the table. The header says so: "150 rows (Showing first 100)".

**Fill every cell.**
Check the CSV for empty cells before you upload it. AI Studio drops any record with an empty cell and says how many it removed ("3 rows removed because they contained empty cells."). A dropped record can change which records are the test records.

**New datasets need an engineer for now.**
Send the CSV and its JSON to an engineer, who adds them to the **Dataset** list. The [Dataset JSON maker](tools/dataset-json-maker.md) builds the JSON. A way to add datasets yourself in Level Builder is coming.

**Replacing a dataset changes every level that uses it.** <span class="status unverified">Not yet tested</span>
Ask for a dataset with a new id when you want to change one lesson's data without touching another.

**Upload CSV is for your own test level only.**
Use **None: students choose one or upload a CSV** only to try a CSV before it's in AI Studio. Level Builder warns that it's for development only.

## Test records

**Every student needs to see the same tree and accuracy.**
Tick **Reserve the last rows for testing instead of random rows**. With random test records, each student gets a different set, so trees and accuracy can't match a key. See [Test records](test-records.md).

**Put the test records last in the CSV.**
With the last rows reserved, the last records in the file are the test records: 10 percent of them, rounded up, unless **Test on** says otherwise.

**A category that only appears in test records can't be picked.**
Make sure every category in the test records also appears in a training record. **Make a prediction** only offers categories found in the training records.

**Accuracy only counts test records.**
When a key shows accuracy, the ✔ and ✖ counts on each leaf or the results list, count only the test records. The **Dataset** tab shows every record, test records included.

## Getting the tree you want

**You expected a deeper tree but got one question.**
Add test records that only the deeper tree gets right. AI Studio tries several depths and keeps the one that gets the most test records right. When every depth scores the same, it keeps the one-question tree, even if the training records support a second question. See [Why your tree looks the way it does](reference/why-your-tree.md).

**A feature with three or more categories splits in an odd way.**
Reorder the records so the categories first appear in the order you want them grouped. AI Studio groups categories in the order they first appear in the file. With Sunny, Cloudy, Rainy in that order, it takes two questions to separate Cloudy; with Cloudy first, it takes one. See the two trees in [Why your tree looks the way it does](reference/why-your-tree.md).

**Setting Maximum tree depth added a pointless question.**
Leave **Maximum tree depth** blank, or check the tree after you set it. A forced depth can add a question whose two answers give the same label.

**Check the tree in AI Studio before you write the lesson.**
Upload the CSV on your own test level and train it. AI Studio decides, not a spreadsheet or a prediction. See [Datasets](datasets.md).

## Checking your changes

**You changed a level, but it still shows the old tree.**
Click **Start over** and train again. A pretrained level has no **Start over**, so open it with a student account that has never opened it. AI Studio saves each student's work on each level, you included, and reopens it. See [Test your level](test-your-level.md).

**You changed Test on, but a student's test records didn't change.**
Click **Start over** or use a fresh account; either one picks new test records. A student's saved work keeps the test records it first used, even when they train a new label or feature set. See [Test records](test-records.md).

**A level where students choose the dataset reopens at the dataset list.**
Set a dataset on the level when students need to come back to their tree. With **None: students choose one or upload a CSV**, saved work doesn't remember which dataset was picked, so a returning student starts from the dataset list, and an uploaded CSV has to be uploaded again. With a dataset set on the level, AI Studio rebuilds the student's last tree.

**Pretrained levels have no Start over.**
Test a pretrained level with a fresh account. With **Pretrain the model** on, students can't retrain or start over.
