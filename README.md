# 卢禹泽的个人主页

[主页](https://luyuze07-ship-it.github.io/) · [经历](https://luyuze07-ship-it.github.io/experience/) · [荣誉](https://luyuze07-ship-it.github.io/honors/) · [项目](https://luyuze07-ship-it.github.io/projects/) · [实验室](https://luyuze07-ship-it.github.io/lab/) · [博客](https://luyuze07-ship-it.github.io/blog/) · [中文简历](https://luyuze07-ship-it.github.io/resume/?lang=zh) · [English CV](https://luyuze07-ship-it.github.io/resume/?lang=en)

## 平时怎么用

1. 在 Mac 上双击 **本地预览.command**。首次使用会安装依赖，浏览器打开本地网址。保留终端窗口，保存文件后页面自动刷新。
2. 用 VS Code 等文本编辑器修改下面的源文件，检查预览。
3. 双击 **一键更新.command**。脚本会检查内容、生成页面、提交更改并推送到 `origin/main`。GitHub Pages 部署完成后，刷新线上页面。
4. 要关闭预览，在对应的终端窗口按 Ctrl+C。

| 想改的内容 | 打开这里 |
| --- | --- |
| 姓名、学校、专业、简介、公开邮箱、GitHub、简历开头 | [content/profile.yml](content/profile.yml) |
| 时间线、首页的几段代表经历、简历中的教育和获奖信息 | [content/experience.yml](content/experience.yml) |
| 荣誉和证书的文字、照片及其关联经历 | [content/honors.yml](content/honors.yml) |
| 关于我页面的问题与学习方向 | [content/interests.yml](content/interests.yml) |
| 写文章 | [content/posts/](content/posts/) |
| 项目、截图、视频、仓库按钮和简历中的项目介绍 | [content/projects/](content/projects/) |
| 互动实验的说明、原理和延伸链接 | [content/lab.yml](content/lab.yml) |
| 封面和正文图片 | [assets/img/](assets/img/) |
| 配色和布局 | [全站](assets/site.css) · [经历、荣誉与简历](assets/portfolio.css) · [实验室](assets/lab.css) |

**仓库和网页都是公开的。** 源文件、未在页面引用的媒体和提交历史都可能被人看到。请将私人文件和证书原件保存在仓库外，未发布的草稿可放在已忽略的 `drafts/`。发布前检查文字、图片和视频中的个人信息。页面上隐藏的内容仍可能出现在源文件中。

## 新增一段经历

按发生顺序在 `content/experience.yml` 增加一项。复制相似的已有条目最方便。下面是一个演示格式的例子。

~~~yaml
- id: new-notes
  period: "2026.12"
  type: 项目
  typeEn: Project
  title: 整理学习笔记
  titleEn: Organizing my notes
  text: 用一张九宫格演示递归展开的顺序。
  textEn: I used a small grid to illustrate the order of recursive calls.
  links:
    - { href: '/lab/?demo=recursion', title: 打开实验, titleEn: Try it }
~~~

每个 `id` 需要唯一，使用小写英文字母、连字符或数字。可以用 `/experience/#new-notes` 直接分享这段经历。给代表经历添加 `highlight` 和 `caption` 后，首页会显示短标题和一句话介绍。按页面需要选填以下字段。

| 操作 | 填写内容 |
| --- | --- |
| 标明获奖结果 | 在经历里填写 `distinction` |
| 收录到简历 | `resume` 填 `教育经历`、`研学` 或 `实践经历`。`note` 填简历专用的简短说明，`cvTitle` 可缩短获奖名称 |
| 同一奖项有多张证书 | 用 `cvCertificates: [math-2024, math-2025]` 将简历中的年份分别链接到证书 |
| 显示在首页 | 给 `highlight`、`caption` 也配上 `highlightEn`、`captionEn` |

### 证书照片

1. 先在仓库外复制原图，用不透明色块遮住编号、印章编号、二维码、签名等敏感部分。合并图层、清除拍摄信息后另存为静态 WebP，放大检查导出的副本。
2. 将确认可公开的副本放入 `assets/img/awards/`。在 `content/honors.yml` 复制一项，换成新 `id`，填写 `title`、`period`、`type`、`distinction` 和 `description`。日期用引号，按证书落款填写。
3. `photo` 写 `awards/文件名.webp`，`event` 填时间线中对应的 `id`，`project` 可选填关联项目的文件名（去掉 `.md`）。证书会出现在相应的经历和项目中。
4. 一键更新会检查该目录的新图片是否已登记，构建会检查证书格式和嵌入信息。程序无法判断照片上的字是否遮好，仍需逐张检查。删除证书时也要移走图片并检查关联链接。

### 简历、英文版和联系方式

简历从个人资料、经历和项目自动生成。在 `/resume/` 切换语言即可下载对应的 PDF，也可以直接打印。简历改动后，预览中会暂时隐藏过期的 PDF 下载按钮。运行 `npm run build` 或双击一键更新时，会用本机 Google Chrome 离线重新导出两种语言的简历，完成后刷新预览即可。

公开邮箱统一在 `content/profile.yml` 的 `email` 中修改。`feedback` 指向公开留言的 GitHub Issues，删除对应字段可关闭入口。需要分享英文页面时，可在网址后加 `?lang=en`，已有查询参数时加 `&lang=en`。

## 新增一篇博客

在 `content/posts/` 新建 `2026-12-12-notes.md`。只写 Markdown 也可以，第一行 `# 标题` 会成为标题，日期可以从文件名开头读取。想自定义卡片时，参考下面的完整格式。

~~~markdown
---
title: 第一次画参数曲线
date: 2026-12-12
summary: 用一个圆理解参数和坐标的关系。
tags: [数学可视化, Canvas]
cover: trefoil.webp
---

取一个角度 $t$，点的坐标是 $(\cos t, \sin t)$。

## 从圆开始

![图形示例](/assets/img/trefoil.webp)

```js
const point = t => [Math.cos(t), Math.sin(t)];
```
~~~

- 文件名决定网址。支持中英文、数字、短横线、点和下划线，首字符用字母、汉字或数字。发布后保持文件名稳定，旧链接就能继续访问。
- 日期较新的内容排在前面，未写日期的排在末尾。日期相同时，`order` 数字小的在前。首页各显示前三条。
- 正文支持二级标题目录、表格、围栏代码高亮、行内公式 `$...$` 与独占一行的 `$$` 公式块。使用本地图片时，正文路径从 `/assets/img/` 开始。原始 HTML 会作为文字展示。
- `cover` 可省略。`tags` 是标签数组，第一项显示在卡片上。使用 `interactive: knot` 可以插入可旋转的数学图形。
- 移走或删除文章时，一并检查项目里的 `post` 引用。下一次构建会移除对应的旧页面。

## 新增项目或补充截图

复制 [homepage.md](content/projects/homepage.md) 并改名。将截图放进 `assets/img/`。下面的示例可以直接用于现有项目的文件头，记得改成对应的真实仓库和截图。

~~~yaml
---
title: 我的像素书桌
summary: 用 Markdown 写笔记，用 Canvas 画三叶结
order: 1
tags: [JavaScript, Canvas]
repo: https://github.com/luyuze07-ship-it/luyuze07-ship-it.github.io
demo: https://luyuze07-ship-it.github.io/
screenshots:
  - src: home.webp
    alt: 首页的像素书桌
  - src: dark.webp
    alt: 深色模式下的几何图形
post: trefoil
---

这里用 Markdown 介绍项目功能、原理和做项目时遇到的问题。
~~~

- `repo`、`demo`、`screenshots`、`post` 均可省略。仓库和演示使用完整的 HTTP 或 HTTPS 链接，`post` 填关联笔记的文件名，去掉 `.md`。
- 有 `cover` 时沿用封面图，删掉该行就会自动使用第一张截图。点击截图可查看大图。没有公开仓库时，页面自动隐藏仓库按钮。
- `role` 记录个人分工。`cv` 是简历中的项目介绍，`cvExtra` 可以补充一段结果。若只在项目页展示，可写 `cv: false`。
- `experiment` 可以填 `triangle`、`recursion`、`feedback` 或 `knot`，把项目、文章和互动实验连起来。
- 中英文项目和笔记共用一个 Markdown 文件。`titleEn`、`summaryEn`、`roleEn`、`cvEn` 和截图的 `altEn` 分别提供译文。中文正文后单独写一行 `<!-- en -->`，然后写英文正文。两边的 `##` 二级标题需要一一对应，以便切换语言时保留目录定位。只写中文也能照常发布。

### 添加演示视频

把可公开的 MP4 放进 `assets/video/`，在项目 Markdown 文件头加入 `video`。可参考 [AI 智能作业批改器](content/projects/grader.md)。

~~~yaml
video: grader.mp4
poster: grader-demo.webp
chapters:
  - { at: 39, title: 教师批改, titleEn: Grading }
  - { at: 142, title: 学生自查, titleEn: Self-check }
~~~

`poster` 是播放前显示的图片，放在 `assets/img/`。列表卡片继续使用 `cover`。`chapters` 中的 `at` 是从开头算起的秒数。封面和章节都可省略。视频与网页会一起公开发布。

## 命令行和部署

需要 Node.js 22.12 或更高版本、npm 和 Git。导出简历与浏览器测试还会使用本机安装的 Google Chrome。新设备首次使用时，先克隆仓库并登录有写入权限的 GitHub 账号。

~~~sh
npm ci
npm run dev
~~~

| 命令 | 用途 |
| --- | --- |
| `npm test` | 检查 Markdown、双语目录、证书、简历、搜索和订阅 |
| `npm run build` | 只在本地检查资源和链接、生成静态页面、更新 PDF |
| `npm run test:ui` | 先打开本地预览，再测试不同屏幕、语言和交互。默认地址为 `http://127.0.0.1:4173/` |
| `npm run test:ui -- https://luyuze07-ship-it.github.io` | 发布后只读检查线上网站 |
| `npm run publish:site` | 构建、提交并推送 main |

GitHub Pages 使用 `main` 分支根目录 `/`，`.nojekyll` 保证预生成文件直接提供服务。所有页面的 HTML、`feed.xml`、`sitemap.xml`、`assets/search.json`、`assets/cv/` 和 `assets/katex/` 均由构建生成，请在源文件中修改内容。预览时使用终端显示的 HTTP 地址，直接双击 HTML 无法解析站点根路径。

推送失败时本地提交会保留。网络恢复后可再次双击更新。若提示登录失败，可在终端运行 `gh auth login` 并按提示授权 Git。若远程分支有新提交，先同步并解决冲突，再重新构建发布。脚本不会强制推送。
