# Student screens

What students see in an AI Studio decision tree level, with the screen's exact names. Use these names in bold in instructions and slides. Rows marked <span class="status tested">Tested</span> were seen between 2026-10-15 and 2026-11-23. AI Studio follows the student's light or dark theme (since 2026-11-04).

## Layout <span class="status tested">Tested</span>

- The **Instructions** panel on the left, with the instructions for the current tab. A **Backpack** tab sits beside it.
- The workspace, with two tabs: **Dataset** and **Testing**, plus **Start over**.

## Dataset tab <span class="status tested">Tested</span>

| Part | What it does |
|---|---|
| Header | The dataset name and record count, for example "Dataset • 20 rows". With a filter on, "10 of 20 rows". |
| **Table** / **Cards** | Switches between a table (one record per line) and stacked record cards titled "Row n", features in blue and the label last in pink. |
| **Filter** | FILTER BY COLUMN: pick a field, tick categories, then **Done (n)**. The filter shows as a chip ("Hair: Yes ×"). **Clear filter** removes it. |
| Sort button on each field heading | Sorts the records by that field. |
| Clicking a field | Opens **COLUMN ANALYSIS**: the field's description, **Type**, **Values**, **Most Common**, **Least Common** and a **Distribution** chart. Off when the level disables clicking columns. |
| Test records | The table lists every record, test records included. Since 2026-11-20 test records are marked <span class="status unverified">Not yet tested</span>. Only the first 100 records show. |

## Train panel <span class="status tested">Tested</span>

- **Predict**: the label. Lists every field unless the level locks the label.
- **Using**: the features, with **Select All** and **Done**.
- A summary line, "Predict [label] based on [features]", and the **Train model** button.

## Testing tab <span class="status tested">Tested</span>

| Part | What it does |
|---|---|
| Header | "Predict **label** based on **features**", the **Accuracy** badge (test records only) and **All results**. |
| Tree | Each question shows the feature and how many test records reach it. Branches show categories. Each leaf shows the label, a green ✔ count and a red ✖ count of test records. Zoom in, zoom out and fit buttons, plus a mini map. |
| Question details | Clicking a question lists the records that reach it (since 2026-10-15). <span class="status unverified">Not yet tested</span> |
| **Make a prediction** | One dropdown per feature, **Predict** and **Random**. Shows "AI predicts **category**" with numbered path steps, lights up the path on the tree, and has **Replay**. Dropdowns only offer categories found in the training records. |

## Results <span class="status tested">Tested</span>

- **Scorecard** and **All results** tabs.
- **Scorecard** lists only the test records, with **Correct (n)** and **Incorrect (n)**, **Filter** (by any field, the label or **AI predicts**), sort buttons and **Expand columns** to show fields that weren't used for training.
- **All results** lists every tree trained this session ("Predict X based on A, B") with its accuracy, so students can compare.
- **Back to Testing** returns to the tree.

## Backpack <span class="status unverified">Not yet tested</span>

Since 2026-11-04 students can save the tree as a PNG picture to their Backpack and use it in other labs. Not offered when signed out.

## Not in AI Studio yet <span class="status no">Not available</span>

- Editing, adding, deleting or relabeling records
- Comparing two trees side by side
- Saving a test case and running it again after retraining
- Saving a trained model for App Lab
