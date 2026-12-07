# Test your level <span class="status tested">Tested</span>

## Why a level can look unchanged

AI Studio saves each student's work on each level, you included: their label, features, tree depth, test records and past results. When they come back, it rebuilds their last tree. So after you change a level's data or settings, anyone who already opened it can still see the old tree.

To see your change, try these in order:

1. **Start over**, the quickest. Click **Start over** and train again. It wipes your trained model and training history on that level. Pretrained levels don't have it.
2. **A fresh account**, for pretrained levels. Open the level with a student account that has never opened it. This works on every level.
3. **A new label and feature set**, for a quick look at new data. Train one you haven't trained on that level before. It still uses your old test records, so it won't show a **Test on** change.

Saved work also keeps its depth for a label and feature set it already trained.

On a level whose **Dataset** is **None**, saved work doesn't remember the dataset, so the level reopens at the dataset list.

## Before you ask anyone to test

| Check | How |
|---|---|
| The level saves | Level Builder names any broken rule when you click **Save and publish your completed work**. [When a save is blocked](level-settings.md#when-a-save-is-blocked) lists them. |
| The dataset is the right one | It's picked in the **Dataset** list. |
| The test records are the ones you planned | [Test records](test-records.md): a percent is rounded up, and one record always stays for training. |
| The tree is the one the lesson needs | Upload the CSV on a test level and train it. See [Datasets](datasets.md). |
| Both instruction boxes are written | [Instructions](instructions.md) |
| Student text matches the screen | Button and tab names in bold, exactly as shown |

## Play it as a student

1. Open the level with a fresh student account.
2. Check the starting tab and view (table or cards) match the slides.
3. Train every option a student can pick, and check each tree.
4. With **Required accuracy**, check that **Continue** unlocks only at that accuracy. Reload the page first: after **Start over** the button can stay on until you do.
5. Use **Make a prediction** for each test case the lesson uses, and check the path.
6. Look for placeholder text in both instruction boxes.
