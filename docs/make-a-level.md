# Make a level <span class="status untested">Check by hand</span>

An AI Studio level is an **AI Lab** level (level type `Ailab`) with Lab 2 turned on. Without Lab 2, the level runs the older AI Lab, which this guide doesn't cover.

1. Go to `https://levelbuilder-studio.code.org/levels/new` and make a new AI Lab level.
2. Save it once, then turn on Lab 2 for the level. This sets the level's `uses_lab2` property.
3. Fill in the AI Studio settings on the edit page. See [Level settings](level-settings.md).
4. Set **Trainer** to **Decision tree**. A new level starts on **k-nearest neighbors**.
5. Write the two instruction sets. See [Instructions](instructions.md).
6. Save, then open the level as a student and check it. See [Test your level](test-your-level.md).

The exact button names for steps 1 and 2 weren't recorded. If they differ, follow the edit page.

!!! tip "Use your own test level"
    Try every change on a test level of your own before you touch a level that students or reviewers use. A student who already opened a level keeps their saved project, so a change can look broken when it isn't.

## What a level can and can't do

| A level can | A level can't |
|---|---|
| Load one dataset, or let students pick one or upload a CSV (for development only) | Use more than one dataset |
| Lock the label and the features | Let students edit, add or delete records |
| Start with a trained tree (**Pretrain the model**) | Compare two trees side by side |
| Hide training and testing, so students only explore the records | Save a test case and run it again later |
| Require an accuracy before students continue | Save a trained model for App Lab (not yet in Lab 2) |
| Set how many records are test records, and whether they're the last records or random | |
| Force a tree depth | |

To show a change to the data, build a separate dataset for each version. See [Datasets](datasets.md).
