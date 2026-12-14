---
cover: trefoil.webp
interactive: knot
title: "三叶结交叉处，哪段线在上面？"
titleEn: Which strand of the trefoil goes over?
summaryEn: Use a crossing with two distinct heights to understand how depth controls the drawing order.
experiment: knot
date: 2026-12-12
summary: "从一个有两个高度的交点出发，看看参数方程里的第三个坐标，怎样决定画布上的遮挡关系。"
tags: ["数学可视化", "Canvas", "JavaScript"]
order: 1
---

拿一根绳子打个单结，把两端接起来，摊在桌上。从正上方看，绳子有三处交叉。如果沿着绳子描一条等宽的黑线，三处交叉都会变成实心的「十」字。怎样才能让人看出哪一段绳子从上面穿过？

## 先找一个能验算的交点

下方的三叶结用下面这组参数方程描述。让 $t$ 从 $0$ 走到 $2\pi$，就沿着绳子的中心线走了一圈。

$$
\begin{aligned}
x &= \sin t + 2\sin(2t) \\
y &= \cos t - 2\cos(2t) \\
z &= -\sin(3t)
\end{aligned}
$$

先沿着 $z$ 轴从正方向往下看。把第一行展开，得到 $x=\sin t(1+4\cos t)$。当 $\cos t=-1/4$ 时，一圈里有两个时刻能让 $x=0$。代回第二行，两次的 $y$ 都等于 $3/2$。

这两个点落在画布的同一个位置，空间里的高度却分别是 $3\sqrt{15}/16$ 和 $-3\sqrt{15}/16$。有了这对数值，就能检查绘制顺序有没有写反。

## 把绳子切成短线段

下面的简化版假设画布是白底的，宽高各 600 像素。先用每段中点的高度近似整段的深度，按从远到近的顺序画。每次落笔前，先铺一条稍宽的白线，盖住下面那一小截黑线。

~~~js
const ctx = document.querySelector("canvas").getContext("2d");
const { sin, cos, PI } = Math;
const point = t => ({
  x: 300 + 85 * (sin(t) + 2 * sin(2 * t)),
  y: 300 - 85 * (cos(t) - 2 * cos(2 * t)),
  z: -sin(3 * t)
});

const step = 2 * PI / 360;
const pieces = Array.from({ length: 360 }, (_, i) => ({
  a: point(i * step),
  b: point((i + 1) * step),
  depth: point((i + 0.5) * step).z
}));

for (const { a, b } of pieces.sort((p, q) => p.depth - q.depth)) {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineCap = "butt";
  ctx.lineWidth = 11;
  ctx.strokeStyle = "white";
  ctx.stroke();
  ctx.lineCap = "round";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "black";
  ctx.stroke();
}
~~~

## 转动以后，再算一次

试着把排序里的减法倒过来，观察正中偏上的交点。原本被压住的那段线会翻到上面，尽管每个点在屏幕上的坐标都没变。

在下方的交互演示里，还可以拖动图形。转动时，先旋转三维坐标，再用旋转后的深度重新排序。为了画出绳子的粗细，程序沿中心线排了一圈圈小圆，连接相邻的圆得到许多小四边形。此时要排序的就换成了这些小面片。遇到面片互相穿插时，平均深度只能给出近似的先后顺序，这也是这种画法的局限。

<!-- en -->

Tie an overhand knot in a piece of string, join its ends and lay it on a table. From above, you can see three crossings. Trace the string with a black pen of constant width and each crossing becomes a solid X. How can a drawing tell us which strand goes over the other?

## Find a crossing we can check

These equations describe the trefoil below. As $t$ runs from $0$ to $2\pi$, we travel once around the centerline of the string.

$$
\begin{aligned}
x &= \sin t + 2\sin(2t) \\
y &= \cos t - 2\cos(2t) \\
z &= -\sin(3t)
\end{aligned}
$$

Look down the $z$ axis from the positive side. Expanding the first equation gives $x=\sin t(1+4\cos t)$. Two values of $t$ in one trip satisfy $\cos t=-1/4$, so both give $x=0$. Substitution into the second equation gives $y=3/2$ in both cases.

These points land on the same pixel, but their heights are $3\sqrt{15}/16$ and $-3\sqrt{15}/16$. That gives us a pair of numbers we can use to check the drawing order.

## Cut the string into short segments

This simplified version uses a white canvas measuring 600 by 600 pixels. Each segment takes its approximate depth from its midpoint. Draw from back to front. Just before drawing a black segment, lay down a slightly wider white line to cover the strand beneath it.

~~~js
const ctx = document.querySelector("canvas").getContext("2d");
const { sin, cos, PI } = Math;
const point = t => ({
  x: 300 + 85 * (sin(t) + 2 * sin(2 * t)),
  y: 300 - 85 * (cos(t) - 2 * cos(2 * t)),
  z: -sin(3 * t)
});

const step = 2 * PI / 360;
const pieces = Array.from({ length: 360 }, (_, i) => ({
  a: point(i * step),
  b: point((i + 1) * step),
  depth: point((i + 0.5) * step).z
}));

for (const { a, b } of pieces.sort((p, q) => p.depth - q.depth)) {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineCap = "butt";
  ctx.lineWidth = 11;
  ctx.strokeStyle = "white";
  ctx.stroke();
  ctx.lineCap = "round";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "black";
  ctx.stroke();
}
~~~

## Recalculate after every rotation

Reverse the subtraction in the sort function and look at the crossing just above the center. The strand that used to pass underneath now comes out on top. None of the screen coordinates have changed.

Drag the model below to see it from a different angle. The program rotates the 3D coordinates and sorts by the new depths. To give the string thickness, it places small circles along the centerline and connects neighboring circles with quadrilaterals. It then sorts those faces. When faces intersect, sorting by average depth gives only an approximate drawing order.
