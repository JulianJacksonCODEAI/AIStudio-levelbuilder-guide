# How the tree is built <span class="status unverified">Not yet tested</span>

AI Studio trains its decision trees with [ml-cart](https://github.com/mljs/decision-tree-cart) 2.1.1. This page explains the rules that decide which tree students see, so you can design a dataset that produces the tree a lesson needs. They come from the lab's code (read 2026-10-23 and 2026-11-30). The [Tree preview](../tools/tree-preview.md) follows the same rules, but AI Studio is the final word: always train the dataset in AI Studio too.

## 1. Categories become numbers

The tree only works with numbers, so AI Studio numbers each categorical feature's categories **in the order they first appear in the file**, test records included. The first category is 0, the next new one is 1, and so on.

Every question splits at a number: "is it below 1.5?". So:

- A Yes/No feature splits into its two categories, as you'd expect.
- A feature with three or more categories splits by **file order**, not by meaning. With Sunny, Cloudy, Rainy in that order, one question can separate Sunny from Cloudy + Rainy, or Sunny + Cloudy from Rainy, but never Cloudy from Sunny + Rainy.
- To control the groups, reorder the records so the categories first appear in the order you want.
- A numerical feature splits at a number between two values, such as "Price ($) < 4.5".

## 2. Each question is the best split, with one catch

At each question, AI Studio tries every feature and keeps the split that separates the labels best (the biggest drop in Gini impurity). If two features tie, the one listed first wins.

The catch: ml-cart only tries a split point between two neighboring records, in sorted order, that have **different labels**. Records with the same category stay in file order. So a Yes/No feature is **skipped** at a question when the last record (in file order) with its first category and the first record with its second category have the same label, even if it's the best split. The Tree preview flags this as "skipped".

## 3. When the tree stops

A group of records becomes a leaf when:

- it has 3 records or fewer,
- the best split gains 0.01 or less, or gains exactly as much as the split above it, or
- the tree has reached its depth limit.

A leaf predicts the most common label among its training records. A tie goes to the label that appears first in the file.

## 4. The test records pick the depth

With **Maximum tree depth** blank, AI Studio builds five trees, with depth limits of 1, 2, 3, 5 and 8. It keeps the one that gets the most **test records** right. A tie keeps the shallower tree. So:

- If every depth gets the same test score, students see a one-question tree. Change the test records or the training records so the deeper tree does better.
- If there are no test records, AI Studio builds only the depth 1 tree.

With **Maximum tree depth** set, AI Studio builds only that depth <span class="status tested">Tested</span>. A forced depth can add a question whose two answers give the same label (No and No), so check the tree before you set it.

## 5. How a prediction is graded

- A categorical prediction is correct when it matches the label exactly.
- A numerical prediction (a regression tree) is correct when it's within 5 percent of the label's range.

## k-nearest neighbors

With **Trainer** set to k-nearest neighbors, there is no tree. Without a set `k`, AI Studio tries several values and keeps the most accurate on the test records, the same way it picks a depth.
