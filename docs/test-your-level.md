# Test your level

## Why a level can look unchanged <span class="status tested">Tested</span>

AI Studio saves each student's project for each level: their label, features, depth setting, test records and past results. When they come back, it rebuilds their last tree from that project. So after you change a level's data or settings, anyone who already opened it, you included, can still see the old tree and test records.

To see your change:

- Open the level with a student account that has never opened it, or
- Train a label and feature set your project hasn't trained before, or
- Click **Start over** (not offered on pretrained levels).

A saved project also keeps its depth for a label and feature set it already trained. To test a new **Maximum tree depth**, use a fresh account or a new feature set. It keeps its test records too, even after you change **Test on** or add records: see [Test records](test-records.md).

Since 2026-11-24, a level with **Hide training and testing** ignores saved trees, so it always opens on the records. Turning training back on brings the student's tree back. <span class="status unverified">Not yet tested</span>

## Before you ask anyone to test

| Check | How |
|---|---|
| The settings save without an error | Level Builder names any broken rule when you save. [Level settings](level-settings.md) lists them. |
| The dataset is in AI Studio, with the exact id | The **Dataset** dropdown lists it. |
| The test records are the ones you planned | [Test records](test-records.md): a percent is rounded up, and one record always stays for training |
| The tree is the one the lesson needs | Upload the CSV on a test level and train it. See [Datasets](datasets.md). |
| Both instruction sets are written | [Instructions](instructions.md) |
| Student text matches the screen | Button and tab names in bold, exactly as shown |

## Play it as a student

1. Open the level with a fresh student account.
2. Check the starting tab and view (table or cards) match the slides.
3. Train every option a student can pick, and check each tree.
4. With **Required accuracy**, check that **Continue** unlocks only at that accuracy.
5. Use **Make a prediction** for each test case the lesson uses, and check the path.
6. Look for placeholder text in both instruction sets.
