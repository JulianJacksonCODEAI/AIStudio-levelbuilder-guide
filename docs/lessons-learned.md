# Lessons learned

What the curriculum team ran into while building AI Studio levels and datasets, and what to do about each one. Each lesson links to the page with the details.

<details class="info" markdown>
<summary>How to read the status labels</summary>

| Label | Meaning |
|---|---|
| <span class="status tested">Tested</span> | Tried in Level Builder or as a student, and it did what the page says. |
| <span class="status unverified">Not yet tested</span> | Expected from how AI Studio works, but not tried yet. Try it on your own test level first. |
| <span class="status no">Not available</span> | Not in AI Studio yet. |

</details>

## Checking your changes

**You changed a level, but it still shows the old tree.** <span class="status tested">Tested</span>
AI Studio saves each student's work on each level, you included, and reopens it. To see your change, do one of these:

- Open the level with a student account that has never opened it.
- Click **Start over** (not offered on pretrained levels).
- Train a label and feature set you haven't trained on that level before.

See [Test your level](test-your-level.md).

**You changed Test on, but a student's test records didn't change.** <span class="status tested">Tested</span>
A student's saved work keeps the test records it first used, even when they train a new label or feature set. **Start over** or a fresh account picks new ones. See [Test records](test-records.md).

**A level where students choose the dataset reopens at the dataset list.** <span class="status tested">Tested</span>
With **None: students choose one or upload a CSV**, saved work doesn't remember which dataset was picked, so a student who comes back starts from the dataset list, and an uploaded CSV has to be uploaded again. With a dataset set on the level, AI Studio rebuilds the student's last tree.

**Pretrained levels have no Start over.** <span class="status tested">Tested</span>
With **Pretrain the model** on, students can't retrain or start over, so test a pretrained level with a fresh account.

## Test records

**Every student needs to see the same tree and accuracy.** <span class="status tested">Tested</span>
Tick **Reserve the last rows for testing instead of random rows**. With random test records, each student gets a different set, so trees and accuracy can't match a key. See [Test records](test-records.md).

**Put the test records last in the CSV.** <span class="status tested">Tested</span>
With the last rows reserved, the last records in the file are the test records: 10 percent of them, rounded up, unless **Test on** says otherwise.

**A category that only appears in test records can't be picked.** <span class="status tested">Tested</span>
**Make a prediction** only offers categories found in the training records. Make sure every category in the test records also appears in a training record.

**Accuracy only counts test records.** <span class="status tested">Tested</span>
So do the ✔ and ✖ counts on each leaf, and the results list. The **Dataset** tab shows every record, test records included.

## Getting the tree you want

**You expected a deeper tree but got one question.** <span class="status tested">Tested</span>
AI Studio tries several depths and keeps the one that gets the most test records right. When every depth scores the same, it keeps the one-question tree, even if the training records support a second question. Add test records that only the deeper tree gets right. See [Why your tree looks the way it does](reference/why-your-tree.md).

**A feature with three or more categories splits in an odd way.** <span class="status tested">Tested</span>
AI Studio groups categories in the order they first appear in the file. With Sunny, Cloudy, Rainy in that order, it takes two questions to separate Cloudy; with Cloudy first, it takes one. To control which categories go together, reorder the records.

**Setting Maximum tree depth added a pointless question.** <span class="status tested">Tested</span>
A forced depth can add a question whose two answers give the same label. Check the tree after setting it, or leave the box blank.

**Check the tree in AI Studio before you write the lesson.** <span class="status tested">Tested</span>
Upload the CSV on your own test level and train it. AI Studio decides, not a spreadsheet or a prediction. See [Datasets](datasets.md).

## Datasets

**Students can't edit records.** <span class="status tested">Tested</span>
To show a change to the data (add records, remove records, a new feature), build a separate dataset for each version.

**The Dataset tab shows only the first 100 records.** <span class="status tested">Tested</span>
Larger files still train, but students can't scroll to every record, and test records at the end of the file don't show there. The header says so: "150 rows (Showing first 100)".

**Fill every cell.** <span class="status tested">Tested</span>
AI Studio drops any record with an empty cell and says how many it removed ("3 rows removed because they contained empty cells."). A dropped record can change which records are the test records.

**New datasets need an engineer for now.** <span class="status tested">Tested</span>
Send the CSV and its JSON to an engineer, who adds them to the **Dataset** list. The [Dataset JSON maker](tools/dataset-json-maker.md) builds the JSON. A way to add datasets yourself in Level Builder is coming.

**Replacing a dataset changes every level that uses it.** <span class="status unverified">Not yet tested</span>
To change one lesson's data without touching another, ask for a dataset with a new id.

**Upload CSV is for your own test level only.** <span class="status tested">Tested</span>
Choosing **None: students choose one or upload a CSV** lets you try a CSV before it's in AI Studio. Level Builder warns that it's for development only.

## Setting up the level

**Pick Decision tree.** <span class="status tested">Tested</span>
A new level's **Trainer** starts as **k-nearest neighbors**, which makes no tree. Set it to **Decision tree**.

**When a save fails, scroll to the bottom.** <span class="status tested">Tested</span>
The save bar only says "There was an error - scroll to the bottom to see". The reason is at the bottom of the edit page. See [When a save is blocked](level-settings.md#when-a-save-is-blocked).

**Write both instruction boxes.** <span class="status tested">Tested</span>
Each level has one box for the **Dataset** screen and one for the **Testing** screen. A blank box shows default text. See [Instructions](instructions.md).

**Leave the card view off for sort and filter tasks.** <span class="status tested">Tested</span>
**Show the dataset as cards instead of a table by default** opens record cards. Sorting happens in the table.

**In pairs, only one partner has the work.** <span class="status tested">Tested</span>
The other partner sees nothing in AI Studio, so plan how both partners record their results.
