---
title: 我的像素书桌
titleEn: My pixel desk
summary: 用 Markdown 写双语笔记，把几何、递归和批改反馈做成可以动手验证的实验。
summaryEn: A bilingual Markdown notebook with interactive examples of geometry, recursion and AI feedback.
role: 个人网站
roleEn: Personal website
order: 4
experiment: knot
cv: 用 Markdown 管理双语文章和项目，自动生成静态页面、站内搜索索引和简历。设计四个互动实验，用 Canvas 绘制可旋转的空间曲线。
cvEn: Built a bilingual Markdown site that generates static pages, a search index and a résumé. Added four interactive experiments, including 3D curves rendered with Canvas.
tags: [JavaScript, Canvas]
repo: https://github.com/luyuze07-ship-it/luyuze07-ship-it.github.io
demo: https://luyuze07-ship-it.github.io/
post: trefoil
screenshots:
  - src: home.webp
    alt: 首页的像素书桌和经历时间线
    altEn: The pixel desk and highlights from my timeline
  - src: notes.webp
    alt: 三叶结笔记中的公式和文章目录
    altEn: Equations and navigation in the trefoil article
  - src: dark.webp
    alt: 深色模式下的交互式三叶结
    altEn: The interactive trefoil in dark mode
---

读到三叶结的参数方程时，我想把图转到侧面看看。读到递归代码时，我又想知道下一步会访问哪个格子。我把这些可以动手试的问题和学习笔记放在了同一个网站里。

## 从 Markdown 到网页

我用 Markdown 写文章和项目介绍，在本地保存就能看到排版。发布时，脚本检查链接，生成静态页面、搜索索引和 RSS 订阅源，再把更新推送到 GitHub Pages。

同一段经历也可以出现在不同位置。比如青创项目在[时间线](/experience/#configurations)里讲研究缘起，在[简历](/resume/)里浓缩成一行，点开还能查看[获奖证书](/honors/#beijing)。

## 把图形放进笔记里

[关于我](/about/) 里的三叶结可以拖动旋转。按左右按钮，还可以切换到环面和八字结。图形由浏览器直接绘制，旋转后会按新的深度排列各个面片。

[互动实验室](/lab/)里的每个实验都有独立链接。比如打开[递归展开](/lab/?demo=recursion)，可以对照 Java 代码逐格播放，也可以先标记中心格再看结果。

<!-- en -->

When I read the equations for a trefoil knot, I want to turn it sideways. When I read a recursive function, I want to know which cell it visits next. This site puts those questions and their interactive examples next to my notes.

## From Markdown to a website

I write posts and project descriptions in Markdown and preview the layout as soon as I save. The publishing script checks links, builds static pages, a search index and an RSS feed, then pushes the update to GitHub Pages.

An experience can appear in several places. The [timeline](/experience/#configurations) explains my geometry project, the [résumé](/resume/) condenses it into a short entry, and a link opens the [award certificate](/honors/#beijing).

## Putting a diagram inside a note

Drag the trefoil on the [About page](/about/) to rotate it. Use the arrows to switch to a torus or a figure-eight knot. The browser draws the shapes directly and sorts their faces by depth after each rotation.

Each example in the [lab](/lab/) has its own link. In the [recursion demo](/lab/?demo=recursion), you can step through the grid alongside the Java code, flag the center cell and see how the result changes.
