# 卢禹泽的个人主页

[主页](https://luyuze07-ship-it.github.io/) · [博客](https://luyuze07-ship-it.github.io/blog/) · [项目](https://luyuze07-ship-it.github.io/projects/)

## 平时怎么用

1. 在 Mac 上双击 **本地预览.command**。首次使用会安装依赖，浏览器打开本地网址。保留终端窗口，保存文件后页面自动刷新。
2. 用 VS Code 等文本编辑器修改下面的源文件，检查预览。
3. 双击 **一键更新.command**。脚本会检查内容、生成页面、提交更改并推送到 `origin/main`。GitHub Pages 部署完成后，刷新线上页面。
4. 要关闭预览，在对应的终端窗口按 Ctrl+C。

| 想改的内容 | 打开这里 |
| --- | --- |
| 姓名、学校、简介、研究方向、GitHub 主页 | [content/profile.yml](content/profile.yml) |
| 写文章 | [content/posts/](content/posts/) |
| 添加项目、截图和仓库按钮 | [content/projects/](content/projects/) |
| 封面和正文图片 | [assets/img/](assets/img/) |
| 颜色与布局 | [assets/site.css](assets/site.css) |

**仓库和网页都是公开的。** 私人草稿放在根目录 `drafts/`，该目录已加入 Git 忽略清单。`content/` 下的源文件和 `assets/` 下的图片随更新一起发布。提交前请检查截图中的账号、密钥等信息。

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
- 界面和个人简介可切换中英文，项目和笔记可用 `titleEn`、`summaryEn` 补充英文标题和摘要。正文保留原文。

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

需要 Node.js 20 或更高版本、npm 和 Git。新设备首次使用时，先克隆仓库并登录有写入权限的 GitHub 账号。

~~~sh
npm ci
npm run dev
~~~

| 命令 | 用途 |
| --- | --- |
| `npm test` | 运行内容解析测试 |
| `npm run build` | 只在本地检查链接并生成静态页面 |
| `npm run publish:site` | 构建、提交并推送 main |

GitHub Pages 使用 `main` 分支根目录 `/`，`.nojekyll` 保证预生成文件直接提供服务。`index.html`、`404.html`、`blog/`、`projects/`、`about/`、`assets/search.json` 和 `assets/katex/` 由构建生成，请在源文件中修改内容。预览时使用终端显示的 HTTP 地址，直接双击 HTML 无法解析站点根路径。

推送失败时本地提交会保留。网络恢复后可再次双击更新。若提示登录失败，可在终端运行 `gh auth login` 并按提示授权 Git；若远程分支有新提交，先同步并解决冲突，再重新构建发布。脚本不会强制推送。
