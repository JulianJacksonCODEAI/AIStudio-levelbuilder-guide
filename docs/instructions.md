# Instructions

An AI Studio level has no single instructions box. It has **one set of instructions for each screen**, and the Instructions panel switches set when the student switches tab. <span class="status tested">Tested</span>

| Screen | Key | Shows on | Default text |
|---|---|---|---|
| Dataset | `datasetView` | the **Dataset** tab | "Choose one column to predict, and one or more columns to help make the prediction." |
| Testing | `results` | the **Testing** tab | "Review the results." |

The level stores them in its `dynamic_instructions` property, as `{"datasetView": "…", "results": "…"}`. A blank set shows the default text, translated when a translation exists. Other screens, such as the dataset picker, always show their built-in text. <span class="status unverified">Not yet tested</span>

## Writing them

- Write both sets. Each covers only what students do on that tab.
- Start both sets with the same goal line, so students know the task on either tab.
- A level with **Hide training and testing** needs only the Dataset set.
- Put anything students need while they work (the records to enter, where to record answers) in these instructions, not in a separate level. Students can't see two levels at once.
- Use the screen's exact names in bold: **Predict**, **Using**, **Train model**, **Make a prediction**, **Replay**, **Dataset**, **Testing**.

## On the lesson plan page

Lab 2 AI Studio levels write their own long instructions for lesson plans and lesson pages: a line for each screen saying what its instructions say. Any long instructions stored on the level are deleted when you save it. <span class="status unverified">Not yet tested</span>

Since 2026-11-05 the panel opens on **Instructions** instead of the Backpack tab.
