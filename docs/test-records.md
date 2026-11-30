# Test records

AI Studio holds some records back from training and grades the tree on them. These **test records** decide the accuracy, the ✔ and ✖ counts on each leaf, and how deep the tree grows. The **[Test-record calculator](tools/test-record-calculator.md)** shows which records they are.

## How many <span class="status tested">Tested</span>

| **Test on** | Test records |
|---|---|
| Blank | 10 percent of the records, rounded up |
| A percent, `p` | `p` percent of the records, rounded up |
| A number, `n` | `n` records |

AI Studio always keeps at least one record for training, so it never tests on every record.

| Records | Test records at 10 percent |
|---|---|
| 20 | 2 |
| 21 to 30 | 3 |
| 31 to 40 | 4 |
| 100 | 10 |

Seen 2026-11-23: a level's tree header read "6 test rows", with an accuracy of 66.67% (4 of 6). Setting **Test on** came in on 2026-11-19; before that, every level tested on 10 percent.

## Which ones

| **Reserve the last rows for testing instead of random rows** | Test records |
|---|---|
| On | The last records in the file. Every student gets the same test records, tree and accuracy. Pretrained levels must use this. |
| Off (the default) | A random set, picked the first time a student trains. |

With random test records, each student gets their own set. Since 2026-11-18 a student's set stays the same every time they retrain <span class="status unverified">Not yet tested</span>, so their accuracy only changes when their choices change. **Start over** picks a new set.

!!! warning "A saved project keeps its test records"
    The test records are saved in each student's project, in both modes. AI Studio keeps using them as long as every saved record number still exists in the dataset. So after you add records to a dataset, change **Test on**, or turn **Reserve the last rows for testing** on or off, a student who already trained keeps their old test records. Only **Start over**, or removing records so a saved record number no longer exists, makes AI Studio pick again. <span class="status unverified">Not yet tested</span>

!!! tip "Choose last records when the lesson needs one answer"
    Use **Reserve the last rows for testing** when slides, a guide or a key show a specific tree or accuracy. Random test records can't match a key, because each student's set differs.

## Where students see them

- The **Dataset** tab lists every record, test records included. Since 2026-11-20 it marks the test records <span class="status unverified">Not yet tested</span>.
- The results (**Scorecard**) list only the test records <span class="status tested">Tested</span>.
- The **Accuracy** badge counts only the test records (changed by 2026-11-23; it counted training records before) <span class="status tested">Tested</span>.

## Building a dataset for last-record testing

- Put the test records last in the CSV.
- Every test record's categories should also appear in the training records. **Make a prediction** only offers categories found in the training records <span class="status tested">Tested</span>.
- When you make versions of a dataset to show a change (add records, remove records, a new feature), keep the same test records, in the same order, at the end of every version. Then a change in accuracy comes from the change, not from new test records.
- Use the **[Tree preview](tools/tree-preview.md)** to check that the test records make AI Studio pick the tree you want. See [How the tree is built](reference/how-the-tree-is-built.md).
