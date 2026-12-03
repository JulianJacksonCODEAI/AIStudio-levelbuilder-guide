# Make a level

1. Go to `https://levelbuilder-studio.code.org/levels/new` and click **Build an AI Lab level** (Level Builder still calls it AI Lab). <span class="status tested">Tested</span>
2. Type the level's name in **Name**. <span class="status tested">Tested</span>
3. In **[EXPERIMENTAL] Lab 2**, tick **Enable Lab 2**. **Mode** and **Dynamic Instructions** switch to AI Studio's settings right away, so you can set up the whole level before the first save. Without it, the level runs the older AI Lab. <span class="status tested">Tested</span>

    [![The EXPERIMENTAL Lab 2 section of the edit page, with Enable Lab 2 ticked](images/levelbuilder/enable-lab2.png){ .screenshot width="635" height="152" }](images/levelbuilder/enable-lab2.png)

4. In **Mode**, choose the **Dataset**, then set **Trainer** to **Decision tree** under **Other Mode Configurations**. A new level starts on **k-nearest neighbors**. See [Level settings](level-settings.md) for every field. <span class="status tested">Tested</span>
5. In **Dynamic Instructions**, fill in the **Dataset screen** and **Testing screen** boxes. See [Instructions](instructions.md).
6. Click **Save and publish your completed work**. If the save bar says "There was an error - scroll to the bottom to see", the reason is at the bottom of the page. [When a save is blocked](level-settings.md#when-a-save-is-blocked) lists each one. <span class="status tested">Tested</span>
7. Open the level with a fresh student account and check it. See [Test your level](test-your-level.md).

!!! tip "Use your own test level"
    Try every change on a test level of your own before you touch a level that students or reviewers use.

## What a level can and can't do

Everything a level can do is a field on [Level settings](level-settings.md). What it can't do yet, such as letting students edit records or load two datasets, is on [Limits](reference/limits.md).
