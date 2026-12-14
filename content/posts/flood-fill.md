---
cover: flood-fill.webp
title: "Java 扫雷如何递归翻开一片？"
titleEn: How recursion opens a patch of cells in Java
summaryEn: Trace a nine-cell grid to see where expansion stops and why each cell must be marked first.
experiment: recursion
date: 2026-12-12
summary: "拿一张九宫格追踪递归调用，找出空白格的展开边界，顺便看看标记已访问的时机为什么重要。"
tags: ["Java", "递归", "算法"]
order: 2
---

写扫雷时，左键点开一个格子，界面上可能只多了一个数字，也可能一下子露出半张棋盘。把这两种情况放在同一个函数里，关键在于分清两个动作。第一个动作是翻开当前格，第二个动作是继续访问邻居。

## 在纸上走一遍

用一张只有一颗雷的棋盘试试。星号代表雷，数字是周围八个方向的雷数。游戏里显示为空白的格子，这里记作 0。

~~~text
       第 0 列   第 1 列   第 2 列
第 0 行    0         1         *
第 1 行    0         1         1
第 2 行    0         0         0
~~~

从左下角的 (2, 0) 开始。它周围没有雷，可以放心地翻开相邻格。(1, 0) 也是 0，能继续向外走。(1, 1) 是 1，翻开它就停下。如果沿着这个 1 继续扩展，下一步就可能碰到右上角的雷。

最后翻开的区域包括相连的空白格，以及紧挨着它们的一圈数字。单独点击一个数字时，只会翻开那一个格子。

## 先标记，再递归

下面这段方法负责展开安全区域。约定 count 是矩形整数数组，雷记为 -1。opened 和 flagged 是同样大小的布尔数组。直接点中雷的情况由外层的鼠标事件处理。

~~~java
void reveal(int row, int col) {
    if (row < 0 || row >= count.length ||
        col < 0 || col >= count[row].length) return;
    if (opened[row][col] || flagged[row][col]) return;
    if (count[row][col] == -1) return;

    opened[row][col] = true;
    if (count[row][col] > 0) return;

    for (int dr = -1; dr <= 1; dr++) {
        for (int dc = -1; dc <= 1; dc++) {
            if (dr == 0 && dc == 0) continue;
            reveal(row + dr, col + dc);
        }
    }
}
~~~

如果把标记已翻开的那一行挪到两个循环之后，两个相邻的空白格就能互相调用。第一个还在等第二个返回，第二个又把第一个当成了新格子。棋盘再小，也可能耗尽调用栈。

## 用三个点击检查边界

每次测试前先重置棋盘，按照上面的坐标核对结果。

| 操作 | 应该翻开的格数 |
| --- | ---: |
| 点中间的 1 | 1 |
| 点左下角的 0 | 8 |
| 给中间的 1 插旗，再点左下角 | 7 |

每个空白格最多向外扩展一次，每次只检查八个邻居。如果棋盘大到能形成一条很长的空白通道，即使没有重复访问，递归也可能太深。这时可以用 Java 的 ArrayDeque 保存待处理的格子，在入队时就做好标记。

<!-- en -->

One click in Minesweeper may reveal a single number or open half the board. The same function can handle both cases if we distinguish two actions. First, reveal the current cell. Then decide whether to visit its neighbors.

## Trace a small board on paper

Try a board with just one mine, shown as an asterisk. Each number counts the mines in the eight adjacent positions. A zero is a cell that would look blank in the game.

~~~text
       col 0   col 1   col 2
row 0    0       1       *
row 1    0       1       1
row 2    0       0       0
~~~

Start at the bottom left, at (2, 0). It has no adjacent mines, so we can reveal the neighbors. Cell (1, 0) is also a zero and the search continues from there. At (1, 1) we reveal a one and stop that branch. Continuing past the one could take us to the mine in the top right.

The result is a connected region of blank cells with a border of numbers. Clicking a number on its own reveals just that cell.

## Mark a cell before recursing

The method below opens a safe region. The rectangular integer array `count` uses −1 for a mine. The boolean arrays `opened` and `flagged` have the same dimensions. The mouse event handler deals with a direct click on a mine.

~~~java
void reveal(int row, int col) {
    if (row < 0 || row >= count.length ||
        col < 0 || col >= count[row].length) return;
    if (opened[row][col] || flagged[row][col]) return;
    if (count[row][col] == -1) return;

    opened[row][col] = true;
    if (count[row][col] > 0) return;

    for (int dr = -1; dr <= 1; dr++) {
        for (int dc = -1; dc <= 1; dc++) {
            if (dr == 0 && dc == 0) continue;
            reveal(row + dr, col + dc);
        }
    }
}
~~~

Move the line that marks a cell as open below the two loops and two adjacent zeros can call each other forever. The first cell is still waiting for the second to return. Meanwhile, the second treats the first as a new cell. Even a tiny board can exhaust the call stack.

## Check the boundaries with three clicks

Reset the board before each test and compare the number of revealed cells with the table.

| Action | Cells revealed |
| --- | ---: |
| Click the one in the center | 1 |
| Click the zero at the bottom left | 8 |
| Flag the center, then click the bottom left | 7 |

Each blank cell expands at most once and checks just eight neighbors. A long corridor of empty cells can still lead to very deep recursion. On a large board, I would store pending cells in a Java `ArrayDeque` and mark each cell as soon as it enters the queue.
