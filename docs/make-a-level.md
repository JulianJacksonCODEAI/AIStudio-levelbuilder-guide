# Make a level

1. Go to `https://levelbuilder-studio.code.org/levels/new` and click **Build an AI Lab level**. <span class="status tested">Tested</span>
2. Type the level's name in **Name**. <span class="status tested">Tested</span>
3. In **[EXPERIMENTAL] Lab 2**, tick **Enable Lab 2**. **Mode** and **Dynamic Instructions** switch to AI Studio's settings right away, so you can set up the whole level before the first save. Without it, the level runs the older AI Lab. <span class="status tested">Tested</span>
4. In **Mode**, choose the **Dataset**, then set **Trainer** to **Decision tree** under **Other Mode Configurations**. A new level starts on **k-nearest neighbors**. See [Level settings](level-settings.md) for every field. <span class="status tested">Tested</span>
5. In **Dynamic Instructions**, fill in the **Dataset screen** and **Testing screen** boxes. See [Instructions](instructions.md).
6. Click **Save and publish your completed work**. If the save bar says "There was an error - scroll to the bottom to see", the reason is at the bottom of the page. <span class="status tested">Tested</span>
7. Open the level with a fresh student account and check it. See [Test your level](test-your-level.md).

!!! tip "Use your own test level"
    Try every change on a test level of your own before you touch a level that students or reviewers use.

## What a level can and can't do

| A level can | A level can't |
|---|---|
| Load one dataset | Use more than one dataset |
| Lock the label and the features | Let students edit, add or delete records |
| Start with a trained tree (**Pretrain the model**) | Compare two trees side by side |
| Hide training and testing, so students only explore the records | Save a test case and run it again later |
| Require an accuracy before students continue | Save a trained model for App Lab |
| Set how many records are test records, and whether they're the last records or random | |
| Force a tree depth | |

To show a change to the data, build a separate dataset for each version. See [Datasets](datasets.md).
