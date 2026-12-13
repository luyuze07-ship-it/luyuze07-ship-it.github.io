import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { article, entries, img, url } from '../scripts/content.mjs';
import { detail } from '../scripts/views.mjs';

test('普通 Markdown 从一级标题、首段和文件名提取信息，兼容 BOM 和 CRLF', () => {
  const slug = '2024-02-29-笔记';
  const post = article('\uFEFF# 示例\r\n\r\n**第一段**\r\n\r\n下一段', slug + '.md', 'blog');
  assert.equal(post.title, '示例');
  assert.equal(post.summary, '第一段');
  assert.equal(post.date, '2024-02-29');
  assert.equal(post.path, '/blog/' + encodeURIComponent(slug) + '/');
  assert.doesNotMatch(post.html, /<h1/);
  assert.equal(article('无标题', 'note.md', 'blog').title, 'note');
});

test('YAML 覆盖默认值，渲染公式、表格和代码，目录与二级标题对应', () => {
  const post = article(`---
title: 标题
summary: 简介
tags: [数学, 编程]
date: 2025-01-01
---
# 原标题

## 公式

$x^2$

$$
x + y
$$

| 列名 |
| --- |
| 值 |

## 示例

~~~js
const x = 1;
~~~

<script>alert(1)</script>`, '2024-10-01-note.md', 'blog');
  assert.equal(post.title, '标题');
  assert.equal(post.summary, '简介');
  assert.equal(post.date, '2025-01-01');
  assert.deepEqual(post.tags, ['数学', '编程']);
  assert.deepEqual(post.toc.map(item => item.title), ['公式', '示例']);
  for (const { id, title } of post.toc) assert.ok(post.html.includes(`<h2 id="${id}">${title}</h2>`));
  assert.match(post.html, /class="katex"/);
  assert.match(post.html, /class="katex-display"/);
  assert.match(post.html, /<td>值<\/td>/);
  assert.match(post.html, /hljs-keyword/);
  assert.match(post.html, /&lt;script&gt;/);
  assert.doesNotMatch(post.html, /<script>/);
});

test('项目支持两种截图格式，默认以首图为封面，保留仓库与演示链接', () => {
  const project = article(`---
title: 示例
repo: https://example.org/source
demo: https://example.org
screenshots:
  - https://example.org/1
  - src: https://example.org/2
    alt: 细节
---`, 'sample.md', 'projects');
  assert.deepEqual(project.shots, [
    { src: 'https://example.org/1', alt: '示例' },
    { src: 'https://example.org/2', alt: '细节' }
  ]);
  assert.equal(project.cover, project.shots[0].src);
  assert.equal(project.repo, 'https://example.org/source');
  assert.equal(project.demo, 'https://example.org/');
});

test('项目视频仅接受本地 MP4，章节必须提供有效秒数和标题', () => {
  const project = fields => article('---\n' + fields + '\n---', 'demo.md', 'projects');
  assert.throws(() => project('video: ../test.mp4'), /MP4/);
  assert.throws(() => project('video: missing-file.mp4'), /MP4/);
  assert.equal(project('title: 示例').video, null);
  for (const file of readdirSync('assets/video').filter(name=>/\.mp4$/i.test(name))) {
    const fields = 'video: ' + JSON.stringify(file);
    assert.throws(() => project(fields + '\nchapters: [{ at: -1, title: 开头 }]'), /章节/);
    const demo = project(fields + '\nchapters: [{ at: 65, title: 操作 }]');
    assert.equal(demo.video.src, '/assets/video/' + encodeURIComponent(file));
    const html = detail(demo);
    assert.match(html, /<video controls playsinline preload="none"/);
    assert.match(html, /data-seek="65"><b>1:05<\/b>操作/);
  }
});

test('拒绝错误日期、标签、未闭合的 YAML 和非法文件名', () => {
  for (const date of ['2025-02-29', '2024-04-31', '2024-1-1']) {
    assert.throws(() => article(`---\ndate: ${date}\n---`, 'note.md', 'blog'), /日期/);
  }
  assert.throws(() => article('---\ntags: Java\n---', 'note.md', 'blog'), /tags/);
  assert.throws(() => article('---\ntitle: 未结束', 'note.md', 'blog'), /YAML/);
  assert.throws(() => article('正文', 'a b.md', 'blog'), /文件名/);
});

test('链接限 HTTP(S)，本地图片只能位于 assets 下', () => {
  assert.equal(url('http://example.org/a b'), 'http://example.org/a%20b');
  assert.throws(() => url('javascript:alert(1)'), /http/);
  assert.throws(() => img('/package.json'), /图片/);
  assert.throws(() => img('../../package.json'), /图片/);
  for (const file of readdirSync('assets/img', { withFileTypes: true })) {
    if (!file.isFile()) continue;
    const path = '/assets/img/' + file.name;
    assert.equal(img(file.name), encodeURI(path));
    assert.equal(img(path), img(file.name));
  }
});

test('博客和项目索引覆盖各自目录中的 Markdown 文件，并按日期倒序、同日按 order 排序', () => {
  for (const [section, dir] of [['blog', 'posts'], ['projects', 'projects']]) {
    const items = entries(section);
    const names = readdirSync('content/' + dir).filter(name => name.endsWith('.md'));
    assert.deepEqual(items.map(item => item.slug + '.md').sort(), names.sort());
    items.forEach((item, i) => {
      assert.equal(item.section, section);
      if (!i) return;
      const prev = items[i - 1];
      assert.ok(prev.date >= item.date);
      if (prev.date === item.date) assert.ok((prev.order ?? 999) <= (item.order ?? 999));
    });
  }
});
