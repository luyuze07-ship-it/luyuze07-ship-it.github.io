---
title: 一些简单几何体的构型空间
titleEn: Configuration spaces of simple solids
summary: 保留同一组几何条件，观察点的移动如何改变图形，以及哪些位置必须排除。
role: 高中研究
roleEn: High school research
summaryEn: Exploring how geometric figures can change under a fixed set of constraints.
cover: geometry.svg
order: 2
experiment: triangle
cv: false
tags: [几何, 数学研究]
---

一道几何题通常只画出一种情况。高中时，我尝试把满足同一组条件的所有图形放在一起研究，观察一个点移动时，哪些关系依然成立。

## 同一组条件下，图形可以怎么变？

举个例子，固定线段的两个端点，再让第三个点到这两个端点的距离始终相等。这个点可以在垂直平分线上移动。如果要求三个点组成一个三角形，就要去掉线段的中点。图上看似相邻的两种位置，有时无法在保持全部条件的情况下连续地变到一起。

## 试着让三角形翻到另一侧

在[互动实验室](/lab/?demo=triangle)里，底边固定为 6，把顶点到这条直线的有向距离记为 $h$。两条腰的长度都是 $\sqrt{9+h^2}$，面积是 $3|h|$。把 $h$ 从正数慢慢调到负数，会发现两边的图形都很好画，恰好在中间却构不成三角形。

这个小例子展示了构型空间里的一件事。哪怕只排除一个位置，也可能把一条连续的路径分成两段。

## 研究成果

2025 年 3 月，《一些简单几何体的构型空间》获得第44届北京青少年科技创新大赛青少年科技创新成果竞赛一等奖。

<!-- en -->

A geometry problem usually comes with a single diagram. In high school, I wanted to see all the figures that fit the same conditions. What would stay the same if I moved one point?

## How much freedom do the constraints leave?

Fix the endpoints of a line segment. A third point that stays equally far from both endpoints can move along the perpendicular bisector. If the three points must form a triangle, we have to exclude the midpoint of the segment. Two positions that look very close can now be impossible to connect without breaking a rule.

## Move the vertex across the base

In the [interactive example](/lab/?demo=triangle), the base is six units long. Let $h$ be the signed distance from the vertex to the line through the base. The two equal sides each have length $\sqrt{9+h^2}$ and the area is $3|h|$. Drag the vertex until $h$ changes from positive to negative. There is a triangle on either side, but it disappears at zero.

This is one way to picture a configuration space. Excluding a single position can split a continuous path into two parts.

## Recognition

In March 2025, my project *Configuration Spaces of Simple Solids* won first prize in the student research category at the 44th Beijing Youth Science Creation Competition.
