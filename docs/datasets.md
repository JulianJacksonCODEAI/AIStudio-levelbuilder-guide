# Datasets <span class="status tested">Tested</span>

A dataset is a CSV of records plus a JSON file that describes it. Levels can only use datasets that are already in the **Dataset** list on the edit page.

## The CSV

- One header line, then one record per line. No formulas, no blank lines.
- Fill every cell. A record with an empty cell is dropped when the CSV loads.
- The **Dataset** tab shows the first 100 records. Larger files still train.
- A categorical field with more than 50 categories can't be used to train. It isn't offered under **Using** or **Predict**. A field with exactly 50 is.
- Put test records last if the level will reserve the last rows for testing. See [Test records](test-records.md).
- Name fields in plain words, with units in the name ("Price ($)"). Students see the names exactly as written.

## The JSON

The [Dataset JSON maker](tools/dataset-json-maker.md) builds it from your CSV. It holds:

- **About this data:** a description, the source, when it was last updated, who made it, what it could be used for and what it shouldn't be used for. Students read this text, so write it at their reading level.
- **Each field:** its exact header name, whether it's categorical or numerical, and a description written as a question ("Does the animal have hair?").
- **A default label and a default ID field**, both optional.

A number field like "Number of Legs" can be categorical or numerical. Categorical splits by category; numerical splits at a number. A numerical label makes the tree predict numbers, which counts a prediction as right when it's within 5 percent of the label's range (exactly 5 percent off still counts). Use a categorical label for most lessons.

## Testing a CSV before it's in AI Studio

1. On your own test level, set **Dataset** to **None: students choose one or upload a CSV** and save.
2. Open the level as a student and click **Upload CSV**.
3. Pick the label and features, train, and check the tree.

An uploaded CSV has no JSON, so field types are guessed and there are no descriptions. Set the real dataset before anyone else uses the level.

## Getting a dataset into AI Studio

An engineer adds it. Send them:

1. The CSV and its JSON, both named with the dataset's id (for example `zoo-animals.csv` and `zoo-animals.json`).
2. The name students should see in the **Dataset** list.
3. A tile picture, if any.
4. Whether it replaces a dataset that's already in AI Studio, and which one.

!!! warning "Replacing a dataset changes every level that uses it"
    Every level that uses a dataset gets the new version. To change one lesson's data without touching another, ask for a dataset with a new id. <span class="status unverified">Not yet tested</span>

## Coming: adding datasets yourself <span class="status no">Not available</span> { #coming-adding-datasets-yourself }

Level Builder is getting a way to save, edit and delete datasets without an engineer. When it arrives it will check that each dataset has an id and a name, at least 2 records, a CSV under 5 MB, and JSON fields that match the CSV header. The Dataset JSON maker checks these already.
