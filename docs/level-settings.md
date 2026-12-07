# Level settings <span class="status tested">Tested</span>

Everything below is in the **Mode** section of the level's edit page. Field names and the edit page's own descriptions were checked in Level Builder on 2026-12-01, and every setting below was tried as a student on 2026-12-07.

!!! tip "Most levels need only three settings"
    1. **Dataset**: the dataset students start with.
    2. **Trainer**: **Decision tree**. A new level starts on k-nearest neighbors.
    3. **Reserve the last rows for testing instead of random rows**: tick it when slides, a guide or a key show a specific tree or accuracy.

The rest are optional. The three are marked **Set this** in the tables below.

## Mode

[![The Mode section of the edit page: Dataset, Pretrain the model, Hide training and testing, Label, Features and ID column](images/levelbuilder/mode-section.png){ .screenshot loading=lazy width="635" height="565" }](images/levelbuilder/mode-section.png)

| Field | What it does |
|---|---|
| **Dataset** | **Set this.** The dataset students start with. **None: students choose one or upload a CSV** is for your own testing only; Level Builder warns that it isn't ready for real levels. |
| **Pretrain the model** | Students start with a tree already trained on the label and features below. They can't change those fields, train again or start over. It tests on the last rows and can't require an accuracy. |
| **Hide training and testing so students only explore the dataset** | Students only see the records: no **Dataset** and **Testing** tabs, no **Train** panel, no tree. |
| **Label** | The field students start with under **Predict**. |
| **Lock the label so students cannot change it** | Students can't pick a different label. **Predict** is greyed out. |
| **Features** | The fields students start with under **Using**. |
| **Lock the features so students cannot change them** | Students can't change the features. **Using** is greyed out. |
| **ID column** | The field that names each record in the table and cards. **None: number the rows** numbers them instead. It can't be the label or a feature. |

**Label**, **Features** and **ID column** need a dataset first. A returning student keeps their own label and features unless you lock them.

## Other Mode Configurations

[![Other Mode Configurations: Trainer set to Decision tree, Maximum tree depth, Required accuracy, Test on, and the four check boxes](images/levelbuilder/other-mode-configurations.png){ .screenshot loading=lazy width="624" height="586" }](images/levelbuilder/other-mode-configurations.png)

| Field | What it does |
|---|---|
| **Trainer** | **Set this.** Choose **Decision tree**. A new level starts on **k-nearest neighbors**, which makes no tree. |
| **Maximum tree depth** | Leave blank and AI Studio picks the most accurate depth. A set depth can add a question whose two answers give the same label, so check the tree. |
| **Required accuracy (%)** | Students can't continue until their tree reaches this accuracy. The continue button (**Finish** on a level that isn't in a lesson) stays greyed out, and the instructions say "Train a model with at least [number]% accuracy to continue." Leave blank for no requirement. |
| **Test on** | **A percentage of the rows** or **A number of rows**, with the amount in **Number of rows to test on**. Blank means 10 percent. One record always stays for training. See [Test records](test-records.md). |
| **Hide the save model step** | Has no effect in AI Studio yet. Students see no save model step with it on or off. |
| **Show the dataset as cards instead of a table by default** | Opens the records as cards. Leave it off for sort and filter tasks. |
| **Disable clicking and highlighting columns in the data table** | Students can't click a field to see its details. |
| **Reserve the last rows for testing instead of random rows** | **Set this** when slides, a guide or a key show a tree or accuracy. Tests on the last records in the file, so every student gets the same tree and accuracy. |

<details class="info" id="when-a-save-is-blocked" markdown>
<summary>When a save is blocked</summary>

The edit page stops most mistakes before you save (see "What the edit page changes for you" below). These are the ones you can still make:

| You did this | What you see |
|---|---|
| Made the **ID column** the label or a feature | Under the field: 'Students cannot choose "[field]" in this dataset.' After you save, the save bar says "There was an error - scroll to the bottom to see", and the bottom of the page says "Couldn't create level: mode: cannot use the id column as the label or a feature." |
| Turned on **Pretrain the model** with no features | The save doesn't go through: "Choose a label and features to train the model on." Under **Features**: "Choose the features to lock." |
| Typed a **Required accuracy** over 100 | "Value must be less than or equal to 100." |
| Set **Test on** to a number of rows that isn't a whole number of at least 1 | "Enter a whole number of at least 1." |
| Set **Test on** to a percentage that isn't above 0 and below 100 | "Enter a number above 0 and below 100." |

Another message? Copy the exact text from the bottom of the edit page and ask the Student Learning team.

[![The bottom of the edit page after a blocked save: a yellow box says "Couldn't create level: mode: cannot use the id column as the label or a feature." and the save bar says "There was an error - scroll to the bottom to see"](images/levelbuilder/save-error.png){ .screenshot loading=lazy width="790" height="266" }](images/levelbuilder/save-error.png)

</details>

<details class="info" markdown>
<summary>What the edit page changes for you</summary>

- With **Dataset** set to **None**, **Label**, **Features**, **ID column**, **Pretrain the model** and the locks are greyed out.
- Ticking **Pretrain the model** ticks both locks and **Reserve the last rows for testing**, fills in **Label** with the dataset's default, clears and greys out **Required accuracy**, and greys out **Hide training and testing**. Unticking it puts back what you had.
- Ticking **Hide training and testing** clears and greys out **Required accuracy**, **Maximum tree depth**, **Test on** and **Hide the save model step**.
- Choosing a different **Dataset** clears **Label**, **Features** and **ID column**.
- Changing **Trainer** clears **Maximum tree depth**.

</details>
