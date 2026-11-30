# Tree preview

Paste a dataset, pick the label and features, and see the tree AI Studio should build when it tests on the **last** records. The preview follows the rules in [How the tree is built](../reference/how-the-tree-is-built.md).

!!! warning "A prediction: AI Studio decides"
    This copies AI Studio's trainer as read from its code. It can be wrong, and AI Studio can change. Always train the dataset in AI Studio before a lesson relies on a tree. Random test records can't be previewed, because each student gets a different set.

<div class="aist-tool" data-aist-tool="tree-preview" markdown="0"><p class="aist-noscript">This tool needs JavaScript.</p></div>

## Reading the warnings

| Warning | What to do |
|---|---|
| **Skipped** | A feature would split better but the records on each side of its split share a label, so ml-cart can't use it. Reorder records, or change the label of a neighboring record. |
| **Near tie** | Two features split almost equally well. A small data change could swap them. On a test record's path, make the gap bigger. |
| **Every depth scores the same** | AI Studio keeps the one-question tree. Change the test records or training records so a deeper tree does better. |
| **Category only in test records** | **Make a prediction** won't offer it, and the tree can't have learned a split for it. Add a training record with it. |
