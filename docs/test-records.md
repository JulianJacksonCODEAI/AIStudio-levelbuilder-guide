# Test records

AI Studio holds some records back from training and grades the tree on them. These **test records** decide the accuracy, the ✔ and ✖ counts on each leaf, and how deep the tree grows.

## How many <span class="status tested">Tested</span>

Set it with **Test on** under **Other Mode Configurations**:

| **Test on** | Test records |
|---|---|
| Blank | 10 percent of the records, rounded up |
| **A percentage of the rows** | that percent of the records, rounded up |
| **A number of rows** | that many records |

AI Studio always keeps at least one record for training.

| Records | Test records at 10 percent |
|---|---|
| 20 | 2 |
| 21 to 30 | 3 |
| 31 to 40 | 4 |
| 100 | 10 |

## Which ones

| **Reserve the last rows for testing instead of random rows** | Test records |
|---|---|
| Ticked | The last records in the file. Every student gets the same test records, tree and accuracy. **Pretrain the model** needs this. |
| Not ticked | A random set, picked the first time a student trains. It stays the same when they retrain, until **Start over**. |

Use the last rows when slides, a guide or a key show a specific tree or accuracy. Random test records can't match a key.

!!! warning "Saved work keeps its test records"
    A student who already trained keeps the test records they first got, even after you change **Test on**, and even when they train a new label or feature set. **Start over** or a fresh account picks again. <span class="status tested">Tested</span>

## Where students see them <span class="status tested">Tested</span>

- The **Dataset** tab lists every record, test records included, up to the first 100. After training, each test record has a thin grey bar by its number.
- The results (**Scorecard**) list only the test records.
- **Accuracy** counts only the test records.

## Building a dataset for last-record testing

- Put the test records last in the CSV.
- Every category in the test records should also appear in a training record. **Make a prediction** only offers categories from the training records.
- When you make versions of a dataset (more records, fewer records, a new feature), keep the same test records, in the same order, at the end of every version. Then a change in accuracy comes from the change, not from new test records.
- Upload the CSV on a test level to check the tree. See [Datasets](datasets.md), and [Why your tree looks the way it does](reference/why-your-tree.md).
