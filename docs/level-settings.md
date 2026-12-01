# Level settings

Everything below is in the **Mode** section of the level's edit page. Field names were checked in Level Builder on 2026-12-01 <span class="status tested">Tested</span>.

## Mode

| Field | What it does |
|---|---|
| **Dataset** | The dataset students start with. **None: students choose one or upload a CSV** is for your own testing only; Level Builder warns that it isn't ready for real levels. |
| **Pretrain the model** | Students start with a tree already trained on the label and features below. They can't change those fields, train again or start over. It tests on the last rows and can't require an accuracy. |
| **Hide training and testing so students only explore the dataset** | Students only see the records. No tree. |
| **Label** | The field students start with under **Predict**. |
| **Lock the label so students cannot change it** | Students can't pick a different label. |
| **Features** | The fields students start with under **Using**. |
| **Lock the features so students cannot change them** | Students can't change the features. |
| **ID column** | The field that names each record in the table and cards. **None: number the rows** numbers them instead. It can't be the label or a feature. |

**Label**, **Features** and **ID column** need a dataset first. A returning student keeps their own label and features unless you lock them.

## Other Mode Configurations

| Field | What it does |
|---|---|
| **Trainer** | Choose **Decision tree**. **k-nearest neighbors** makes no tree. |
| **Maximum tree depth** | Leave blank and AI Studio picks the most accurate depth. A set depth can add a question whose two answers give the same label, so check the tree. |
| **Required accuracy (%)** | Students can't continue until their tree reaches this accuracy. Leave blank for no requirement. |
| **Test on** | **A percentage of the rows** or **A number of rows**, with the amount in **Number of rows to test on**. Blank means 10 percent. One record always stays for training. See [Test records](test-records.md). |
| **Hide the save model step** | Has no effect in AI Studio yet. |
| **Show the dataset as cards instead of a table by default** | Opens the records as cards. Leave it off for sort and filter tasks. |
| **Disable clicking and highlighting columns in the data table** | Students can't click a field to see its details. |
| **Reserve the last rows for testing instead of random rows** | Tests on the last records in the file, so every student gets the same tree and accuracy. |

## What Level Builder checks when you save

If a setting breaks a rule, Level Builder won't save and shows one of these messages <span class="status unverified">Not yet tested</span>:

| You did this | Level Builder says |
|---|---|
| Set a label, features or ID column with no dataset | "must select a dataset to choose, lock, or pretrain on its columns." |
| Made the ID column the label or a feature | "cannot use the id column as the label or a feature." |
| Turned on **Pretrain the model** without a label and features | "must choose a label and features when pretrained." |
| Turned on **Pretrain the model** without both locks | "must lock the label and features when pretrained." |
| Turned on **Pretrain the model** without reserving the last rows | "must test on the last rows when pretrained." |
| Turned on **Pretrain the model** with a required accuracy | "cannot require an accuracy when pretrained." |
| Required an accuracy while hiding training and testing | "cannot require an accuracy when the testing view is hidden." |
| Typed an accuracy outside 0 to 100 | "must have a required accuracy from 0 to 100." |
| Typed a test amount that isn't a whole number of at least 1, or a percent between 0 and 100 | "must test on a whole number of rows of at least 1, or a percentage of rows above 0 and below 100." |

## What the edit page changes for you <span class="status unverified">Not yet tested</span>

- Ticking **Pretrain the model** ticks both locks and **Reserve the last rows for testing**, and clears **Required accuracy** and **Hide training and testing**. Unticking it puts back what you had.
- Ticking **Hide training and testing** clears **Required accuracy**, **Maximum tree depth** and **Test on**.
- Choosing a different **Dataset** clears **Label**, **Features** and **ID column**.
- Changing **Trainer** clears **Maximum tree depth**.
