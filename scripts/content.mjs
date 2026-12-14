import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, extname, resolve } from 'node:path';
import { parse } from 'yaml';
import MarkdownIt from 'markdown-it';
import { katex } from '@mdit/plugin-katex';
import hljs from 'highlight.js';

export const read = path => readFileSync(path, 'utf8');
export const profile = parse(read('content/profile.yml'));
const md = new MarkdownIt({
  html: false,
  highlight(code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(code, {language: lang, ignoreIllegals: true}).value;
    }
    return '';
  }
}).use(katex, {throwOnError: true, trust: false});
export const escape = text => md.utils.escapeHtml(String(text));
const heading = md.renderer.rules.heading_open;
md.renderer.rules.heading_open = (tokens, i, options, env, renderer) => {
  const token = tokens[i];
  if (token.tag === 'h2') {
    const id = 'part-' + (env.toc.length + 1);
    token.attrSet('id', id);
    env.toc.push({id, title: tokens[i + 1].content});
  }
  return heading ? heading(tokens, i, options, env, renderer) : renderer.renderToken(tokens, i, options);
};

export function url(value) {
  if (!/^https?:\/\//i.test(value)) throw new Error('链接应为完整的 http(s) 地址 ' + value);
  return new URL(value).href;
}

export function img(value) {
  if (/^https?:\/\//i.test(value)) return url(value);
  // 封面和截图可以只写 assets/img 下的文件名。
  const path = value.startsWith('/') ? value : '/assets/img/' + value;
  if (!resolve('.' + path).startsWith(resolve('assets') + '/') || !existsSync('.' + path)) {
    throw new Error('找不到图片 ' + path);
  }
  return encodeURI(path);
}

function projectVideo(data) {
  if (!data.video) return null;
  const file = data.video;
  if (typeof file !== 'string' || !/^[^/\\?#]+\.mp4$/i.test(file) ||
      !statSync('assets/video/' + file, {throwIfNoEntry:false})?.isFile()) {
    throw new Error('请检查 assets/video 下的 MP4 文件名 ' + file);
  }
  const chapters = data.chapters ?? [];
  if (!Array.isArray(chapters) || chapters.some(c =>
    !Number.isInteger(c?.at) || c.at < 0 || !c.title)) {
    throw new Error('视频章节需要起始秒数 at 和标题 title');
  }
  return {src: '/assets/video/' + encodeURIComponent(file), poster: data.poster ? img(data.poster) : null, chapters};
}

export function article(raw, file, section) {
  const slug = basename(file, extname(file));
  if (!/^[\p{L}\p{N}][\p{L}\p{N}._-]*$/u.test(slug)) throw new Error('文件名请使用中英文、数字、短横线或下划线');
  const source = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const front = source.match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (!front && source.startsWith('---\n')) throw new Error('开头的 YAML 需要用单独一行 --- 结束');
  const data = front ? parse(front[1]) : {};
  const body = source.slice(front?.[0].length || 0).trim();
  const h1 = body.match(/^#\s+(.+)(?:\n|$)/);
  const [markdown, translation] = body.slice(h1?.[0].length || 0).trim().split(/\n<!-- en -->\n/);
  const title = data.title || h1?.[1] || slug;
  const date = String(data.date || slug.match(/^\d{4}-\d{2}-\d{2}/)?.[0] || '');
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0,10) !== date)) throw new Error('日期应为 YYYY-MM-DD');
  const tags = data.tags ?? [];
  if (!Array.isArray(tags) || tags.some(t => typeof t !== 'string')) throw new Error('tags 需要用数组，例如 [Java, 算法]');
  const env = {toc: []};
  const html = md.render(markdown, env);
  const english = {toc: []};
  const htmlEn = translation ? md.render(translation,english) : '';
  if (translation && env.toc.length!==english.toc.length)
    throw new Error('中英文正文的二级标题应一一对应，请核对 <!-- en --> 两边的标题。');
  env.toc.forEach((item,i)=>item.titleEn=english.toc[i]?.title);
  const summary = data.summary || markdown.split('\n')[0].replace(/[*_#`]/g, '').slice(0, 80);
  const shots = (data.screenshots || []).map(shot => typeof shot === 'string'
    ? {src: img(shot), alt: title} : {src: img(shot.src), alt: shot.alt || title, ...(shot.altEn && {altEn:shot.altEn})});
  const cover = data.cover ? img(data.cover) : shots[0]?.src;
  return {
    ...data, title, summary, cover, shots, date, tags, html, htmlEn, toc: env.toc, slug, section,
    video: section === 'projects' ? projectVideo(data) : null,
    repo: data.repo ? url(data.repo) : null,
    demo: data.demo ? url(data.demo) : null,
    path: `/${section}/${encodeURIComponent(slug)}/`,
    words: markdown.replace(/\s/g, '').length,
    search: [markdown,translation].filter(Boolean).map(s=>s.replace(/\s+/g,' ').slice(0,15000)).join(' ')
  };
}

export function entries(section) {
  const directory = section === 'blog' ? 'content/posts' : 'content/projects';
  return readdirSync(directory)
    .filter(name => name.endsWith('.md'))
    .map(file => {
      try { return article(read(directory + '/' + file), file, section); }
      catch (error) { throw new Error(directory + '/' + file + '\n' + error.message); }
    })
    .sort((a,b) => b.date.localeCompare(a.date) || (a.order ?? 999) - (b.order ?? 999) || a.slug.localeCompare(b.slug));
}
