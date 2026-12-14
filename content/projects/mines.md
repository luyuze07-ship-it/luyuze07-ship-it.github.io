---
title: Java 扫雷
titleEn: Minesweeper in Java
summary: 用鼠标事件驱动翻格和标记，借助递归展开空白区域，避免重复访问。
role: 编程实践
roleEn: Programming
summaryEn: Recursion and mouse events in Swing
cover: mines.svg
order: 3
experiment: recursion
cv: 用二维数组记录棋盘状态，按鼠标事件翻格与标记。递归搜索八个方向，遇到数字停止展开。
cvEn: Uses arrays to track state, mouse events to reveal or mark cells, and recursive traversal to expand empty regions.
cvTagsEn: [Java, Swing, Recursion]
tags: [Java, Swing, 递归]
post: flood-fill
---

点开一个空白格，为什么旁边一大片格子会跟着翻开？我用 Java 的二维数组记录棋盘和格子状态，再用递归检查周围八个方向。

## 鼠标和棋盘状态

每次先记录已经翻开的格子，避免走回头路。右键标记的格子也会被跳过。遇到数字时，当前格会显示数字，展开到这里就停下了。

## 怎样检查递归边界

取一个九宫格，把右上角设为障碍。从左下角展开，应该访问其余八格。接着标记中心格，从同一个位置出发，应该只访问七格。最后单独点开数字格，这次只会访问它自己。

在[递归演示](/lab/?demo=recursion)里可以按这三种情况一步步运行。格子角上的小数字记录访问顺序，中央的大数字表示这个格子的值。

<!-- en -->

Why does a single click sometimes reveal a whole patch of cells? I used two-dimensional arrays in Java to keep track of the board, then used recursion to check the eight neighbors of each empty cell.

## Mouse events and board state

The program marks a cell as open before visiting its neighbors, so it can skip cells it has already seen. It also skips cells the player has flagged with a right click. When it reaches a numbered cell, it reveals the number and stops that branch of the search.

## Three boundary tests

Start with a three-by-three grid and block the top right cell. Starting from the bottom left should visit all eight remaining cells. Flag the center and start from the same corner to visit seven. Finally, click a numbered cell on its own. It should be the only cell that opens.

You can run all three cases in the [recursion demo](/lab/?demo=recursion). The small number in a corner marks the order of the visit. The large number in the middle is the cell’s value.
