# Datasets

A dataset is two files with the same name (its **id**): a CSV of the records and a JSON file that describes them. A tile picture (`<id>.jpg`) is optional. Levels can only use datasets that are already in AI Studio's list.

## The CSV

- One header line, then one record per line. UTF-8, no formulas, no blank lines.
- Every record has a value in every field. How AI Studio handles a blank cell isn't confirmed.
- The **Dataset** tab shows the first 100 records. Larger files still train, but students can't see every record. <span class="status tested">Tested</span>
- A categorical field with more than 50 categories is treated as unusable for training.
- Put test records last if levels will use **Reserve the last rows for testing**. See [Test records](test-records.md).
- Name features in plain words, with units in the name ("Price ($)"). Students see the field names exactly as written.

## The metadata JSON

The **[Dataset JSON maker](tools/dataset-json-maker.md)** builds this file from a CSV.

```json
{
  "name": "zoo",
  "card": {
    "description": "What the records are and where they come from.",
    "source": "Who collected them, with a link if public.",
    "lastUpdated": "2026",
    "context": {
      "createdBy": "Who made the dataset",
      "potentialUses": "What students could predict with it.",
      "potentialMisuses": "What it shouldn't be used for, and why."
    }
  },
  "defaultLabelColumn": "Venomous",
  "defaultIdColumn": "Animal Name",
  "fields": [
    {"id": "Animal Name", "type": "categorical", "description": "What is the animal's name?"},
    {"id": "Hair", "type": "categorical", "description": "Does the animal have hair?"},
    {"id": "Legs", "type": "numerical", "description": "How many legs does the animal have?"}
  ]
}
```

| Key | Notes |
|---|---|
| `name` | Usually the dataset id. Without it, the **About this data** panel shows no description or uses. |
| `card` | `description` and `source`, plus `context` with `potentialUses` and `potentialMisuses`. Students read this text, so write it at their reading level. |
| `fields` | One entry for every field in the CSV, in any order, each with `id` (exactly the CSV header), `type` and `description`. |
| `type` | `categorical` or `numerical`. A number field like "Number of Legs" can be either. Categorical splits by category; numerical splits at a number. See [How the tree is built](reference/how-the-tree-is-built.md). |
| `defaultLabelColumn` | Optional. The label a level locks when it locks the label without naming one. |
| `defaultIdColumn` | Optional. The field that names each record in the table and cards. |

A numerical **label** makes a regression tree that predicts a number. A prediction then counts as correct when it's within 5 percent of the label's range. Use a categorical label for classification lessons.

## Getting a dataset into AI Studio today <span class="status tested">Tested</span>

An engineer adds it with a pull request. Send them:

1. The CSV and the metadata JSON, both named with the dataset id (`<id>.csv`, `<id>.json`).
2. The name to show on the dataset tile, if students will pick from the list.
3. The tile picture, if any.
4. Whether it's a replacement for a dataset that's already in AI Studio, and which one.

The engineer adds the files to `apps/static/skins/ailab/datasets/` and an entry to the dataset manifest, with the record count. A test checks that the count matches the CSV.

!!! warning "Replacing a dataset changes every level that uses it"
    A dataset is shared by every level that names its id, including levels in the older AI Lab. Students who already trained keep their saved test records if every saved record number still exists, even when those are no longer the last records. To change one lesson's data without touching another, ask for a new id.

## Testing a CSV before the pull request <span class="status tested">Tested</span>

1. On your own test level, set **Dataset** to **None: students choose one or upload a CSV**.
2. Open the level as a student and click **Upload CSV**.
3. Train and check the tree. Uploaded data has no metadata, so field types are guessed and there are no descriptions.

This setup is for development only. Set the real dataset before students use the level.

## Coming: a dataset manager in Level Builder <span class="status no">Not available</span>

On 2026-11-30 AI Studio merged the first step toward letting levelbuilders save, edit and delete datasets themselves, without an engineer's pull request. So far it only stores the files; there is no screen yet. The rules it checks so far:

- A dataset needs an id, a name and at least 2 records.
- The CSV must be under 5 MB.
- The metadata must be a JSON object, and its fields must match the CSV header.

The [Dataset JSON maker](tools/dataset-json-maker.md) checks these too.
