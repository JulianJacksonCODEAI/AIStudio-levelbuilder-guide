# Limits

What AI Studio can't do yet, so you can plan around it.

<details class="info" markdown>
<summary>How to read the status labels</summary>

| Label | Meaning |
|---|---|
| <span class="status tested">Tested</span> | Tried in Level Builder or as a student, and it did what the page says. |
| <span class="status unverified">Not yet tested</span> | Expected from how AI Studio works, but not tried yet. Try it on your own test level first. |
| <span class="status no">Not available</span> | Not in AI Studio yet. |

A label next to a page's title covers the whole page. A section or line that differs has its own label.

</details>

| Limit | Status |
|---|---|
| Students can't edit, add, delete or relabel records. Build a separate dataset for each version a lesson needs. | <span class="status tested">Tested</span> |
| A level loads one dataset. | <span class="status tested">Tested</span> |
| New datasets need an engineer until Level Builder can add them. | <span class="status tested">Tested</span> |
| The **Dataset** tab shows the first 100 records, so test records at the end of a bigger file don't show there. | <span class="status tested">Tested</span> |
| No side-by-side tree comparison. **All results** lists each tree's accuracy. | <span class="status tested">Tested</span> |
| A test case can't be saved and run again after retraining. | <span class="status tested">Tested</span> |
| Trained models can't be saved for App Lab, so **Hide the save model step** does nothing. | <span class="status unverified">Not yet tested</span> |
| Records with an empty cell are dropped when the CSV loads. Fill every cell. | <span class="status tested">Tested</span> |
| On a level where students choose the dataset, saved work doesn't remember the dataset, so a returning student starts from the dataset list. | <span class="status tested">Tested</span> |
| **Upload CSV** is for development only. | <span class="status tested">Tested</span> |
| In pairs, only the partner who trains has the work in AI Studio. | <span class="status tested">Tested</span> |

## AI Studio and the older AI Lab

A level runs AI Studio when **Enable Lab 2** is ticked in **[EXPERIMENTAL] Lab 2** on the edit page. Without it, the level runs the older AI Lab.

| Older AI Lab | AI Studio |
|---|---|
| One long instructions box | One instruction box per screen; the lesson plan's long instructions are written for you |
| Always tests on the last 10 percent of records | Random or last records, as a number or a percent |
| Students could save a model for App Lab | Not yet |

Both use the same datasets, so a dataset change reaches both.
