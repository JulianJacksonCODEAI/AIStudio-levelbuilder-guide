# Student screens <span class="status tested">Tested</span>

What students see in an AI Studio decision tree level, with the screen's exact names. Use these names in bold in instructions and slides. AI Studio follows the student's light or dark theme.

## Layout

- The **Instructions** panel on the left, with the instructions for the current tab, and a **Backpack** tab beside it.
- The workspace, with two tabs, **Dataset** and **Testing**, plus **Start over**.

## Dataset tab

[![The Dataset tab: Instructions on the left, the records in a table, and the Train panel with Predict, Using and the last training result](../images/ai-studio/dataset-tab.png){ .screenshot loading=lazy width="1025" height="718" }](../images/ai-studio/dataset-tab.png)

| Part | What it does |
|---|---|
| Header | The dataset name and record count, for example "Dataset • 20 rows". With a filter on, "10 of 20 rows". |
| **Table** / **Cards** | Switches between a table (one record per line) and stacked record cards titled "Row n", features in blue and the label last in pink. |
| **Filter** | FILTER BY COLUMN: pick a field, tick categories, then **Done (n)**. The filter shows as a chip ("Hair: Yes ×"). **Clear filter** removes it. |
| Sort button on each field heading | Sorts the records by that field. |
| Clicking a field | Opens **COLUMN ANALYSIS**: the field's description, **Type**, **Values**, **Most Common**, **Least Common** and a **Distribution** chart. Off when the level disables clicking columns. |
| Records | Every record shows, test records included, up to the first 100 (the header then says "150 rows (Showing first 100)"). After training, each test record has a thin grey bar by its number, and a **Test rows** key appears in the header. |

## Train panel

- **Predict**: the label. Lists every field unless the level locks the label.
- **Using**: the features, with **Select All** and **Done**.
- A summary line, "Predict [label] based on [features]", and the **Train model** button.

## Testing tab

[![The Testing tab: a one-question tree with check and cross counts on each leaf, and Make a prediction showing AI predicts Yes with its path lit up](../images/ai-studio/testing-tab.png){ .screenshot loading=lazy width="1025" height="718" }](../images/ai-studio/testing-tab.png)

| Part | What it does |
|---|---|
| Header | "Predict **label** based on **features**", the **Accuracy** badge (test records only) and **All results**. |
| Tree | Each question shows the feature and how many test records reach it. Branches show categories. Each leaf shows the label, a green ✔ count and a red ✖ count of test records. Zoom in, zoom out and fit buttons, plus a mini map. |
| Clicking a question | Opens a window named for the question ("Weather?") with **Test rows** and **Training rows** tabs, listing the records that reach it, plus **Filter**, **Expand columns** and **Back to Testing**. |
| **Make a prediction** | One dropdown per feature, **Predict** and **Random**. Shows "AI predicts **category**" with numbered path steps, lights up the path on the tree, and has **Replay**. Dropdowns only offer categories from the training records. |

## Results

- **Scorecard** and **All results** tabs.
- **Scorecard** lists only the test records, with **Correct (n)** and **Incorrect (n)**, **Filter** (by any field, the label or **AI predicts**), sort buttons and **Expand columns** to show fields that weren't used for training.
- **All results** lists every tree trained this session ("Predict X based on A, B") with its accuracy, so students can compare.
- **Back to Testing** returns to the tree.

## Saving the tree as a picture

The camera button above the zoom buttons is **Save image**. It offers **Save to device** and **Save to Backpack**. The **Backpack** tab on the left lists saved files, so students can use the picture in other labs.

Signed out, the camera button offers only **Save to device**. The **Backpack** tab is still on the left.

## Not in AI Studio yet

What students can't do yet, such as edit records or compare two trees side by side, is on [Limits](limits.md).
