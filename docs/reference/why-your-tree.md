# Why your tree looks the way it does <span class="status tested">Tested</span>

These rules explain the tree students see, so you can design a dataset that produces the tree a lesson needs. They match what the team saw while building datasets, but AI Studio is the final word: always upload the dataset and train it.

## 1. Categories line up in file order

AI Studio puts each feature's categories in the order they first appear in the file, test records included. Each question splits that line in two. So:

- A Yes/No feature splits into Yes and No, as you'd expect.
- A feature with three or more categories splits by file order, not by meaning. With Sunny, Cloudy, Rainy in that order, one question can separate Sunny from Cloudy and Rainy, or Sunny and Cloudy from Rainy, but never Cloudy from Sunny and Rainy. To separate Cloudy, AI Studio asks about Weather twice.
- To control the groups, reorder the records so the categories first appear in the order you want. With Cloudy first, one question separates Cloudy from Rainy and Sunny.
- The branches name the categories on each side, such as **Sunny** and **Cloudy or Rainy**.
- A numerical feature splits at a number, such as "Price ($) < 4.5".

## 2. Each question is the best split, with one catch <span class="status unverified">Not yet tested</span> { #2-each-question-is-the-best-split-with-one-catch }

At each question, AI Studio picks the feature that best separates the labels. If two tie, the one listed first under **Using** wins.

The catch: a Yes/No feature can be skipped even when it's the best split. It happens when the records just before and just after the change from one category to the other (in file order) have the same label. If a feature you expected never shows up, try reordering records or changing a neighboring record's label.

## 3. When the tree stops <span class="status unverified">Not yet tested</span> { #3-when-the-tree-stops }

A group of records becomes a leaf when:

- it has 3 records or fewer,
- the best question would barely improve it, or
- the tree has reached its depth.

A leaf predicts the most common label among its training records. A tie goes to the label that appears first in the file.

## 4. The test records pick the depth

With **Maximum tree depth** blank, AI Studio builds trees 1, 2, 3, 5 and 8 questions deep and keeps the one that gets the most test records right. A tie keeps the shallower tree. So:

- If every depth gets the same score, students see a one-question tree, even when the training records support a second question. Add test records that only the deeper tree gets right.
- With no test records, AI Studio builds only the one-question tree. <span class="status unverified">Not yet tested</span>

With **Maximum tree depth** set, AI Studio builds only that depth. A forced depth can add a question whose two answers give the same label, so check the tree before you set it.

## 5. How a prediction is graded <span class="status unverified">Not yet tested</span> { #5-how-a-prediction-is-graded }

- A category prediction is right when it matches the label exactly.
- A number prediction is right when it's within 5 percent of the label's range.
