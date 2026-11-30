# Level settings

The AI Studio section of the edit page writes one JSON object, the level's `mode`. Each field below sets one key. The **[Settings builder](tools/settings-builder.md)** lets you try a combination and checks it against every rule on this page.

Field names were seen on the edit page on 2026-11-23 <span class="status tested">Tested</span>. What each key does comes from the lab's code and README <span class="status unverified">Not yet tested</span> unless the row says otherwise.

## Fields

<div class="key-table" markdown>

| Field on the edit page | Key | What it does |
|---|---|---|
| **Dataset** | <code id="datasets">datasets</code> | The one dataset the level loads. The level skips the dataset picker. Pick **None: students choose one or upload a CSV** to show the picker and **Upload CSV**; the edit page marks that as for development only. <span class="status tested">Tested</span> |
| **Trainer** | <code id="trainer">trainer</code> | `decisionTree` or `knn` (k-nearest neighbors). A new level starts on `knn`. |
| **Maximum tree depth** | <code id="hyperparameters">hyperparameters</code> | `{"maxDepth": n}`. Leave it blank and AI Studio tries several depths and keeps the most accurate. See [How the tree is built](reference/how-the-tree-is-built.md). <span class="status tested">Tested</span> |
| **Label** | <code id="label">label</code> | The field students start with under **Predict**. |
| **Lock the label** | <code id="hideSelectLabel">hideSelectLabel</code> | Students can't change the label. With no **Label** set, it locks the dataset's default label. |
| **Features** | <code id="features">features</code> | The fields students start with under **Using**. |
| **Lock the features** | <code id="lockFeatures">lockFeatures</code> | Students can't change the features. |
| **ID column** | <code id="idColumn">idColumn</code> | The field that names each record in the table and cards. Starts on the dataset's default. `null` turns it off. It can't be the label or a feature. <span class="status tested">Tested</span> |
| **Pretrain the model** | <code id="pretrained">pretrained</code> | Trains the tree when the level loads. Students can't change the fields, retrain or start over. |
| (name not recorded) | <code id="hideDatasetView">hideDatasetView</code> | Opens on the results with no way back to the records. Needs **Pretrain the model**. |
| **Hide training and testing** | <code id="hideTestingView">hideTestingView</code> | Students only explore the records. No tree. |
| **Required accuracy (%)** | <code id="requireAccuracy">requireAccuracy</code> | 0 to 100. Students can't continue until they train a tree at least this accurate. Blank means no requirement. |
| **Test on** | <code id="testRows">testRows</code> | `{"percent": p}` or `{"count": n}`. Blank means 10 percent. See [Test records](test-records.md). <span class="status tested">Tested</span> |
| **Reserve the last rows for testing instead of random rows** | <code id="reserveLastRows">reserveLastRows</code> | Tests on the last records instead of a random set. Every student gets the same tree and accuracy. |
| **Disable clicking and highlighting columns in the data table** | <code id="hideColumnClicking">hideColumnClicking</code> | Students can't click a field to inspect it. |
| **Show the dataset as cards instead of a table by default** | <code id="defaultCardView">defaultCardView</code> | Opens the records as cards. Leave it off for sort and filter tasks, which happen in the table. |
| **Hide the save model step** | <code id="hideSave">hideSave</code> | No effect yet: Lab 2 can't save models. |

</div>

## Rules Level Builder enforces

Level Builder won't save a level that breaks one of these. The messages are the ones Level Builder shows.

| Rule | Message |
|---|---|
| At most one dataset, and it must already be in AI Studio | "must select no more than one known dataset." |
| Label, features, locks, ID column and pretraining need a dataset | "must select a dataset to choose, lock, or pretrain on its columns." |
| The ID column can't be the label or a feature | "cannot use the id column as the label or a feature." |
| Required accuracy is 0 to 100 | "must have a required accuracy from 0 to 100." |
| Test on is a whole number of at least 1, or a percent above 0 and below 100 | "must test on a whole number of rows of at least 1, or a percentage of rows above 0 and below 100." |
| Pretrained levels set a label and at least one other feature | "must choose a label and features when pretrained." |
| Pretrained levels lock the label and the features | "must lock the label and features when pretrained." |
| Pretrained levels test on the last records | "must test on the last rows when pretrained." |
| Pretrained levels can't require an accuracy | "cannot require an accuracy when pretrained." |
| Hiding the dataset view needs pretraining | "cannot hide the dataset view unless pretrained." |
| Pretrained levels can't hide training and testing | "cannot hide the testing view when pretrained." |
| A level that hides training and testing can't require an accuracy | "cannot require an accuracy when the testing view is hidden." |

## What the edit page changes for you

- **Pretrain the model** ticks **Lock the label**, **Lock the features** and **Reserve the last rows for testing**, and clears **Required accuracy** and **Hide training and testing**. Turning pretraining off puts back what you had before, within the same editing session.
- **Hide training and testing** clears **Required accuracy**, **Hide the save model step**, **Maximum tree depth** and **Test on**.
- Choosing a different **Dataset** clears **Label**, **Features** and **ID column**.
- Changing **Trainer** clears **Maximum tree depth**.
- Keys and values AI Studio doesn't read are dropped the next time you save.

## A returning student's choices

**Label** and **Features** are only where a new project starts. A student who already trained keeps their own choice unless the level locks it. See [Test your level](test-your-level.md).
