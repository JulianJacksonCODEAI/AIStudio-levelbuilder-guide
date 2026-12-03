# Why your tree looks the way it does <span class="status tested">Tested</span>

These rules explain the tree students see, so you can design a dataset that produces the tree a lesson needs. They match what the team saw while building datasets, but AI Studio is the final word: always upload the dataset and train it.

## 1. Categories line up in file order

AI Studio puts each feature's categories in the order they first appear in the file, test records included. Each question splits that line in two. So:

- A Yes/No feature splits into Yes and No, as you'd expect.
- A feature with three or more categories splits by file order, not by meaning. With Sunny, Cloudy, Rainy in that order, one question can separate Sunny from Cloudy and Rainy, or Sunny and Cloudy from Rainy, but never Cloudy from Sunny and Rainy. To separate Cloudy, AI Studio asks about Weather twice.
- To control the groups, reorder the records so the categories first appear in the order you want. With Cloudy first, one question separates Cloudy from Rainy and Sunny.
- The branches name the categories on each side, such as **Sunny** and **Cloudy or Rainy**.
- A numerical feature splits at a number, such as "Price ($) < 4.5".

The same records in two orders, from the team's test on 2026-12-01. Each leaf shows the label the tree predicts.

<div class="tree-pair" markdown="0">
<figure>
<svg viewBox="0 0 320 232" role="img" aria-labelledby="tree-sunny-first">
<title id="tree-sunny-first">Sunny first: Weather? splits Sunny (predicts Yes) from Cloudy or Rainy, which needs a second Weather? question: Cloudy predicts No, Rainy predicts Yes.</title>
<line class="tree-line" x1="140" y1="42" x2="70" y2="104"/>
<line class="tree-line" x1="180" y1="42" x2="235" y2="104"/>
<line class="tree-line" x1="220" y1="138" x2="195" y2="196"/>
<line class="tree-line" x1="250" y1="138" x2="280" y2="196"/>
<rect class="tree-q" x="105" y="8" width="110" height="34" rx="8"/>
<text class="tree-text" x="160" y="30">Weather?</text>
<text class="tree-branch" x="100" y="74" text-anchor="end">Sunny</text>
<text class="tree-branch" x="214" y="74">Cloudy or Rainy</text>
<rect class="tree-leaf" x="35" y="104" width="70" height="30" rx="15"/>
<text class="tree-text" x="70" y="124">Yes</text>
<rect class="tree-q" x="180" y="104" width="110" height="34" rx="8"/>
<text class="tree-text" x="235" y="126">Weather?</text>
<text class="tree-branch" x="202" y="170" text-anchor="end">Cloudy</text>
<text class="tree-branch" x="270" y="170">Rainy</text>
<rect class="tree-leaf" x="165" y="196" width="60" height="30" rx="15"/>
<text class="tree-text" x="195" y="216">No</text>
<rect class="tree-leaf" x="250" y="196" width="60" height="30" rx="15"/>
<text class="tree-text" x="280" y="216">Yes</text>
</svg>
<figcaption><strong>Sunny, Cloudy, Rainy</strong> in the file. One question can't separate Cloudy, so AI Studio asks about Weather twice.</figcaption>
</figure>
<figure>
<svg viewBox="0 0 320 142" role="img" aria-labelledby="tree-cloudy-first">
<title id="tree-cloudy-first">Cloudy first: one Weather? question splits Cloudy (predicts No) from Rainy or Sunny (predicts Yes).</title>
<line class="tree-line" x1="140" y1="42" x2="70" y2="104"/>
<line class="tree-line" x1="180" y1="42" x2="240" y2="104"/>
<rect class="tree-q" x="105" y="8" width="110" height="34" rx="8"/>
<text class="tree-text" x="160" y="30">Weather?</text>
<text class="tree-branch" x="100" y="74" text-anchor="end">Cloudy</text>
<text class="tree-branch" x="216" y="74">Rainy or Sunny</text>
<rect class="tree-leaf" x="35" y="104" width="70" height="30" rx="15"/>
<text class="tree-text" x="70" y="124">No</text>
<rect class="tree-leaf" x="205" y="104" width="70" height="30" rx="15"/>
<text class="tree-text" x="240" y="124">Yes</text>
</svg>
<figcaption><strong>Cloudy first</strong> in the file. One question separates Cloudy.</figcaption>
</figure>
</div>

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
