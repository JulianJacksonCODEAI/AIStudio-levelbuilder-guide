# Limits and changes

## Limits

| Limit | Status |
|---|---|
| Students can't edit, add, delete or relabel records. Build a separate dataset for each version a lesson needs. | <span class="status tested">Tested</span> |
| A level loads one dataset. | <span class="status tested">Tested</span> |
| New datasets need an engineer's pull request until the dataset manager has a screen. | <span class="status tested">Tested</span> |
| The **Dataset** tab shows the first 100 records. | <span class="status tested">Tested</span> |
| No side-by-side tree comparison. **All results** lists each tree's accuracy. | <span class="status tested">Tested</span> |
| Lab 2 can't save a trained model for App Lab, so **Hide the save model step** has no effect. | <span class="status unverified">Not yet tested</span> |
| How blank cells train isn't confirmed. Fill every cell. | <span class="status unverified">Not yet tested</span> |
| Uploaded CSVs aren't moderated, so **Upload CSV** is for development only. | <span class="status unverified">Not yet tested</span> |
| In pairs, only the partner who trains has the work in AI Studio. | <span class="status tested">Tested</span> |

## AI Studio and the older AI Lab

| Older AI Lab | AI Studio (Lab 2) |
|---|---|
| Runs when the level's Lab 2 setting is off | Runs when the level's `uses_lab2` property is on |
| A separate package inside the old lab frame | Part of the Lab 2 framework |
| One long instructions box | One instruction set per screen; long instructions are written for you |
| Last 10 percent of records always tested | Random or last records, sized by count or percent |
| Students could save a model for App Lab | Not yet |

Both read the same dataset files, so changing a dataset changes it in both.

## Changes

Merged pull requests in the [code-dot-org repository](https://github.com/code-dot-org/code-dot-org) that change what curriculum writers or students see. Newest first.

| Merged | Change | Pull request |
|---|---|---|
| 2026-11-30 | First step of a dataset manager for levelbuilders: datasets can be stored without an engineer's pull request. No screen yet. | 77311 |
| 2026-11-25 | The lab's README rewritten: settings, rules and how to add a dataset | 77361 |
| 2026-11-24 | Levels that hide training and testing ignore saved trees | 77328 |
| 2026-11-20 | Test records marked in the Dataset view | 77220 |
| 2026-11-19 | **Test on**: a count or percent of test records | 77159 |
| 2026-11-18 | A student's random test records stay the same across retrains | 76098 |
| 2026-11-09 | Layout fixes to the Test and Train panels | 76827, 76824 |
| 2026-11-05 | The panel opens on **Instructions**, not Backpack | 76741 |
| 2026-11-04 | Follows the student's light or dark theme | 76688 |
| 2026-11-03 to 11-04 | Save the tree as a PNG to the Backpack | 76618, 76620, 76621 |
| 2026-11-02 | **Show the dataset as cards instead of a table by default** | 76599 |
| 2026-10-30 | Clearer loading progress and dataset load errors | 76461, 76466, 76400 |
| 2026-10-26 | Projects save; **Maximum tree depth** in Level Builder | 76322, 76363, 76383 |
| 2026-10-25 | **ID column** setting; ID shown in the table and cards | 76339, 76342 |
| 2026-10-22 to 10-23 | **Filter** on the dataset, cards, scorecard and question details; dataset tiles, uploaded CSV chip and **About this data** panel | 76229, 76294, 76295, 76320, 76249, 76250, 76251 |
| 2026-10-16 | Dataset picker and **Upload CSV** back, for development | 76109 |
| 2026-10-15 | Question details list the records that reach each question | 76078, 76079 |
| 2026-10-14 | Random test records by default; **Reserve the last rows for testing** required for pretrained levels | 76070 |
| 2026-10-07 | Mini map on the tree | 75843 |
| 2026-09-22 to 09-25 | Decision tree trainer and the drawn tree | 75434, 75506 |

Course datasets are added in their own pull requests (for example 76534 and 77088).

## Sources

- The lab's code and README: `apps/src/ailab/` and `apps/src/lab2/levelEditors/ailabMode/` in the [code-dot-org repository](https://github.com/code-dot-org/code-dot-org), plus the level model `dashboard/app/models/levels/ailab.rb`.
- The pull requests listed above.
- Curriculum team tests in Level Builder and the student view, 2026-10-15 to 2026-11-23.
