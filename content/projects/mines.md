---
title: Java 扫雷
titleEn: Minesweeper in Java
summary: 用递归和鼠标事件实现翻格与标记
summaryEn: Recursion and mouse events in Swing
cover: mines.svg
order: 4
tags: [Java, Swing, 递归]
post: flood-fill
---

点开一个空白格，为什么旁边一大片格子会跟着翻开？我用 Java 的二维数组记录棋盘和格子状态，再用递归检查周围八个方向。

## 鼠标和棋盘状态

每次先记录已经翻开的格子，避免走回头路。右键标记的格子也会被跳过。遇到数字时，当前格会显示数字，展开到这里就停下了。
