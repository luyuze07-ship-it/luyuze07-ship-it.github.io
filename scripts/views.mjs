import { icon, pixel } from './icons.mjs';
import { escape as e, profile as p, url } from './content.mjs';
import { tr, more, ext, knot, tagLabel } from './common.mjs';
import { highlights, contact, profile, honors, proof } from './portfolio.mjs';
import { experiments, labUrl } from './lab.mjs';

const nav = [
  ['', '首页', 'Home'], ['experience', '经历', 'Journey'], ['honors', '荣誉', 'Honors'], ['projects', '项目', 'Projects'],
  ['lab', '实验室', 'Lab'], ['blog', '博客', 'Blog'], ['about', '关于我', 'About']
];
const cat = '<img src="/assets/cat.svg" width="38" height="35" alt="">';
const school = `<p class="school">${icon('cap')}<span>${tr(p.school,p.schoolEn)} <b>·</b> ${tr(p.major,p.majorEn)}</span></p>`;
export function layout(section, title, content, description = p.intro, options = {}) {
  const pageTitle = (title? title + ' · ' : '') + p.name + ' · ' + p.nameEn;
  const canonical = new URL(options.path || (section?'/' + section + '/':'/'),p.website).href;
  const enTitle = options.titleEn || nav.find(x=>x[0]===section)?.[2] || (section==='resume'?'Résumé':title);
  const preview = new URL(options.cover || '/assets/img/campus.webp',p.website).href;
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title data-en="${e(section?enTitle+' · '+p.nameEn:p.nameEn)}">${e(pageTitle)}</title>
  <meta name="description" content="${e(description)}">
  <meta name="author" content="${e(p.name)}">
  ${section==='404'?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${e(canonical)}">
  <meta property="og:title" content="${e(pageTitle)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:type" content="${options.article?'article':'website'}">
  <meta property="og:url" content="${e(canonical)}">
  <meta property="og:image" content="${e(preview)}">`}
  <link rel="alternate" type="application/rss+xml" href="/feed.xml" title="${e(p.name)}的博客">
  <link rel="icon" href="/assets/cat.svg">
  <script>try{document.documentElement.classList.toggle("dark",localStorage.getItem("yuze-theme")==="dark")}catch{}</script>
  ${content.includes('class="katex"') ? '<link rel="stylesheet" href="/assets/katex/katex.min.css">' : ''}
  <link rel="stylesheet" href="/assets/site.css">
  <link rel="stylesheet" href="/assets/portfolio.css">
  ${section==='lab'?'<link rel="stylesheet" href="/assets/lab.css">':''}
  <script defer src="/assets/site.js"></script>
</head>
<body id="top">
<a class="skip" href="#main">${tr('跳到正文','Skip to content')}</a>
<header class="header">
  <div class="wrap bar">
    <a href="/" class="logo">${cat}${e(p.nameEn)}</a>
    <nav id="nav" aria-label="主导航">${nav.map(([id,zh,en])=>`<a href="${id?'/'+id+'/':'/'}" ${id===section?'aria-current="page"':''}>${tr(zh,en)}</a>`).join('')}<a class="mobile-cv" href="/resume/" ${section==='resume'?'aria-current="page"':''}>${tr('简历','Résumé')}</a></nav>
    <div class="tools">
      <button class="find" id="find" aria-label="搜索" title="搜索">${icon('search')}<kbd>⌘ K</kbd></button>
      <button class="plain" id="language" aria-label="Switch to English">EN</button>
      <button class="plain" id="theme" aria-label="切换深色模式">${icon('moon')}${icon('sun')}</button>
      <button class="plain" id="menu" aria-label="展开导航" aria-controls="nav" aria-expanded="false">${icon('menu')}${icon('close')}</button>
    </div>
  </div>
</header>
<main id="main">${content}</main>
<footer class="wrap">
  <small>© 2026 ${e(p.nameEn)}</small>
  <div class="foot-links">
    <a href="/resume/">${tr('简历','Résumé')}</a>
    <a href="/about/#contact">${tr('联系我','Contact')}</a>
    <a href="${e(url(p.github))}" ${ext}>GitHub</a>
    <a href="/feed.xml">${icon('rss')} RSS</a>
  </div>
  <a class="more" href="#top">${tr('回到顶部','Back to top')} ${icon('arrow')}</a>
</footer>
<dialog id="search" data-index="/assets/search.json" aria-label="站内搜索">
  <div class="query">${icon('search')}<input id="query" type="search" placeholder="搜索文章、项目和标签…" aria-label="搜索内容" autocomplete="off" autofocus>
    <button class="plain" data-close aria-label="关闭">${icon('close')}</button>
  </div>
  <div id="results" aria-live="polite"></div>
</dialog>
<dialog id="photo" aria-label="查看大图">
  <div class="photo-bar">
    <button class="plain back" data-photo-step="-1" aria-label="上一张">${icon('arrow')}</button>
    <span id="photo-counter"></span>
    <button class="plain" data-photo-step="1" aria-label="下一张">${icon('arrow')}</button>
    <button class="plain" data-close aria-label="关闭">${icon('close')}</button>
  </div>
  <div class="photo-frame"></div><p id="photo-caption" aria-live="polite"></p>
</dialog>
<span id="notice" role="status"></span>
</body>
</html>\n`;
}

function lead(title, titleEn, section, link, linkEn) {
  return `<div class="heading"><h2>${pixel(section)}${tr(title,titleEn)}</h2>
  <a class="more" href="/${section}/">${tr(link,linkEn)} ${icon('arrow')}</a></div>`;
}
const label = (d, count = false) => `<div class="meta">${d.tags.length?`<span class="topic">${tagLabel(d.tags[0])}</span>`:''}
  ${d.date?`<time datetime="${d.date}">${icon('calendar')}${d.date.replaceAll('-','.')}</time>`:''}
  ${count?tr(Math.ceil(d.words / 400)+' 分钟阅读',Math.ceil(d.words / 400)+' min read'):''}</div>`;

function post(d) {
  return `<a class="post card" href="${d.path}" data-tags="${e(JSON.stringify(d.tags))}">
    <div class="thumb">${d.cover?`<img loading="lazy" src="${e(d.cover)}" alt="">`:pixel('blog')}</div>
    <div class="card-copy">${label(d)}
      <h3>${tr(d.title,d.titleEn)}</h3><p>${tr(d.summary,d.summaryEn)}</p>
    </div>
  </a>`;
}
function project(d){
  return `<article class="project card" data-tags="${e(JSON.stringify(d.tags))}">
    ${d.cover ? `<a href="${d.path}" class="preview" tabindex="-1" aria-hidden="true"><img loading="lazy" src="${e(d.cover)}" alt="">${d.video ? `<span class="video-badge">${tr('演示视频','Video demo')}</span>` : ''}</a>`:''}
    <div class="card-copy">
      ${d.role?`<small class="role">${tr(d.role,d.roleEn)}</small>`:''}
      <h3><a href="${d.path}">${tr(d.title,d.titleEn)} ${icon('arrow')}</a></h3>
      <p>${tr(d.summary,d.summaryEn)}</p>
      <div class="links"><div class="tags">${d.tags.map(t=>`<span>${tagLabel(t)}</span>`).join('')}</div>
      ${d.repo?`<a href="${e(d.repo)}" ${ext}>${icon('github')} ${tr('仓库','Repo')} ${icon('external')}</a>`:''}</div>
    </div>
  </article>`;
}
const grid = (list, fn) => list.length ? `<div class="cards ${fn===project?'projects':''}">${list.map(fn).join('')}</div>` : tr('暂时没有内容。','Nothing published yet.');

export function home(posts, projects) {
  return layout('', '', `<section class="splash">
    <div class="wrap hero">
      <div class="intro">
        <div class="hello"><span>&gt;_</span> HELLO, WORLD!</div>
        <h1>${tr('你好，我是','Hi, I’m ')}<strong>${tr(p.name,p.nameEn)}<svg viewBox="0 0 205 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 8Q85 -1 196 5L204 13Q103 9 0 19Z" fill="currentColor"/></svg></strong></h1>
        ${school}
        <p class="bio">${tr(p.intro,p.introEn)}</p>
        <div class="actions">
          <a class="btn primary" href="/projects/">${tr('查看项目','Projects')}${icon('arrow')}</a>
          <a class="btn" href="/resume/">${icon('file')}${tr('个人简历','Résumé')}</a>
          <a class="more" href="#contact">${tr('联系我','Contact')}</a>
        </div>
      </div>
      <div class="desk"><img src="/assets/img/desk.webp" width="1296" height="864" fetchpriority="high" alt="像素插画，书桌上有电脑、书和一只黑猫" data-alt-en="Pixel art of a student working at a desk with a laptop, books and a black cat"></div>
    </div>
  </section>
  <div class="wrap">
    ${highlights()}
    <section class="shelf">${lead('精选项目','Selected projects','projects','全部项目','All projects')}${grid(projects.slice(0,3),project)}</section>
    <section class="shelf lab-strip">
      ${lead('互动实验室','Lab','lab','进入实验室','Open lab')}
      <div class="shortcuts">${experiments.map(d=>`<a href="${labUrl(d.id)}">${tr(d.label,d.labelEn)}${icon('arrow')}</a>`).join('')}</div>
    </section>
    <section class="shelf">${lead('最新文章','Latest posts','blog','全部文章','All posts')}${grid(posts.slice(0,3),post)}</section>
    ${contact()}
  </div>`);
}

export function listing(section,list) {
  const isBlog = section==='blog';
  const tags = [...new Set(list.flatMap(d=>d.tags))];
  const title = isBlog?'博客':'项目';
  return layout(section, title, `<div class="wrap page listing">
    <div class="section-top">
      <h1>${pixel(section)}${tr(title,isBlog?'Blog':'Projects')}</h1>
      <div class="list-tools">
        ${isBlog?`<a href="/feed.xml">${icon('rss')}RSS</a>`:''}
        <button class="plain" data-view="cards" aria-pressed="true" aria-label="卡片视图" hidden>${icon('grid')}</button>
        <button class="plain" data-view="rows" aria-pressed="false" aria-label="列表视图" hidden>${icon('list')}</button>
      </div>
    </div>
    ${tags.length?`<div class="filters" role="group" aria-label="按标签筛选">
      <button data-tag="" aria-pressed="true">${tr('全部','All')} <span>${list.length}</span></button>
      ${tags.map(t=>`<button data-tag="${e(t)}" aria-pressed="false">${tagLabel(t)}</button>`).join('')}</div>`:''}
    ${grid(list,isBlog?post:project)}
  </div>`, isBlog?'关于几何、AI 和编程的学习笔记，含数学公式、代码和互动实验。':'个人项目与研究作品，包含技术细节、交互演示和项目视频。');
}
const back = (path,zh,en)=>`<a class="more back" href="${path}">${icon('arrow')} ${tr(zh,en)}</a>`;
function gallery(shots) {
  return shots.map(shot=>`<figure><a class="zoom" href="${e(shot.src)}"><img loading="lazy" src="${e(shot.src)}" alt="${e(shot.alt)}" data-alt-en="${e(shot.altEn||shot.alt)}"></a>
    <figcaption>${tr(shot.alt,shot.altEn)}</figcaption></figure>`).join('');
}
function player({src, poster, chapters}) {
  const timestamp = seconds => Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0');
  return `<div class="video-demo">
    <div class="movie">
      <video controls playsinline preload="none" aria-labelledby="video-title" src="${e(src)}"${poster ? ` poster="${e(poster)}"` : ''}>
        <a href="${e(src)}">${tr('打开演示视频','Open video')}</a>
      </video>
      <button class="play" hidden aria-label="播放演示视频"></button>
    </div>
    ${chapters.length ? `<div class="chapters" hidden>${chapters.map(c=>
      `<button data-seek="${c.at}"><b>${timestamp(c.at)}</b>${tr(c.title,c.titleEn)}</button>`
    ).join('')}</div>` : ''}
    <a class="more video-fallback" hidden href="${e(src)}" ${ext}>${tr('在新窗口打开视频','Open video in a new tab')} ${icon('external')}</a>
  </div>`;
}
export function detail(d, next, related = []) {
  const blog = d.section==='blog';
  const demo = experiments.find(x=>x.id===d.experiment);
  const toc = d.toc.map(t=>`<a href="#${t.id}">${tr(t.title,t.titleEn)}</a>`);
  if (d.video) toc.unshift(`<a href="#video-title">${tr('项目演示','Video demo')}</a>`);
  const more = blog?back('/blog/','全部文章','All posts'):back('/projects/','全部项目','All projects');
  return layout(d.section,d.title,`<div class="wrap page reader">
    ${blog?'<progress class="read-progress" aria-label="阅读进度" max="1" value="0"></progress>':''}
    <article>
      <div class="reader-tools">${more}
        <button class="more share" hidden>${icon('copy')} ${tr('分享链接','Copy link')}</button>
      </div>
      <h1>${tr(d.title,d.titleEn)}</h1>
      ${blog?label(d,true):`<div class="actions">${d.video?`<h2 id="video-title">${tr('项目演示','Video demo')}</h2>`:''}
        ${d.role?`<span class="role">${tr(d.role,d.roleEn)}</span>`:''}
        ${blog?'':honors.filter(h=>h.project===d.slug).map(proof).join('')}
        ${demo && !d.video ? `<a href="${labUrl(demo.id)}" class="btn primary">${tr('动手试试','Try it')} ${icon('arrow')}</a>`:''}
        ${d.repo?`<a href="${e(d.repo)}" class="btn primary" ${ext}>${icon('github')}${tr('项目仓库','Repository')} ${icon('external')}</a>`:''}
        ${d.demo?`<a href="${e(d.demo)}" class="btn" ${ext}>${tr('在线体验','Live demo')} ${icon('external')}</a>`:''}
        ${d.post?`<a class="more" href="/blog/${encodeURIComponent(d.post)}/">${tr('阅读笔记','Read post')}${icon('arrow')}</a>`:''}
      </div>`}
      ${d.video ? player(d.video) : !blog && !d.shots.length && d.cover?`<img class="project-illustration" src="${e(d.cover)}" alt="${e(d.title)}" data-alt-en="${e(d.titleEn||d.title)}">`:''}
      <div class="prose" lang="zh-CN">${d.html}</div>
      ${d.htmlEn ? `<div class="prose" lang="en" hidden>${d.htmlEn.replace(/<h2 id="/g,'<h2 data-part="')}</div>` : ''}
      ${d.interactive === 'knot' ? knot() : ''}
      ${gallery(d.shots)}
      ${demo || related.length ? `<div class="related">
        ${demo?`<a href="${labUrl(demo.id)}">${pixel('lab')}<span>${tr('互动实验','Experiment')} · ${tr(demo.label,demo.labelEn)}</span>${icon('arrow')}</a>`:''}
        ${related.map(x=>`<a href="${x.path}">${pixel('projects')}<span>${tr('相关项目','Project')} · ${tr(x.title,x.titleEn)}</span>${icon('arrow')}</a>`).join('')}
      </div>`:''}
      ${next?`<a class="next-item" href="${next.path}"><small>${blog?tr('下一篇','Next post'):tr('下一个项目','Next project')}</small>
        <strong>${tr(next.title,next.titleEn)} ${icon('arrow')}</strong></a>`:''}
    </article>
    <aside><div class="index">
      ${toc.length ? `<h2>${tr('本页目录','On this page')}</h2>${toc.join('')}` : ''}
      ${d.interactive === 'knot'?`<a href="#demo">${tr('交互演示','Interactive demo')}</a>`:''}
      <div class="tags">${d.tags.map(t=>`<a href="/${d.section}/?tag=${encodeURIComponent(t)}">${tagLabel(t)}</a>`).join('')}</div>
    </div></aside>
  </div>`,d.summary,{titleEn:d.titleEn, path:d.path, article:blog, cover:d.video?.poster || (d.cover?.endsWith('.svg') ? null : d.cover)});
}
export const about = () => layout('about','关于我',profile());
