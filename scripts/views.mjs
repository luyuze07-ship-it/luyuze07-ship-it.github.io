import { icon, pixel } from './icons.mjs';
import { escape as e, profile as p, url } from './content.mjs';

const tr = (zh, en) => en ? `<span data-en="${e(en)}">${e(zh)}</span>` : e(zh);
const github = url(p.github);
const nav = [
  ['', '首页', 'Home'], ['blog', '博客', 'Blog'],
  ['projects', '项目', 'Projects'], ['about', '关于我', 'About']
];
const ext = 'target="_blank" rel="noopener noreferrer"';
const cat = '<img src="/assets/cat.svg" width="38" height="35" alt="">';
const socials = `<a class="btn" href="${e(github)}" ${ext}>${icon('github')}GitHub ${icon('external')}</a>`;
const school = `<p class="school">${icon('cap')}<span>${tr(p.school,p.schoolEn)} <b>·</b> ${tr(p.major,p.majorEn)}</span></p>`;
export function layout(section, title, content, description = p.intro) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title ? e(title)+' · ' : ''}${e(p.name)} · ${e(p.nameEn)}</title>
  <meta name="description" content="${e(description)}">
  <link rel="icon" href="/assets/cat.svg">
  <script>try{document.documentElement.classList.toggle("dark",localStorage.getItem("yuze-theme")==="dark")}catch{}</script>
  ${content.includes('class="katex"') ? '<link rel="stylesheet" href="/assets/katex/katex.min.css">' : ''}
  <link rel="stylesheet" href="/assets/site.css">
  <script defer src="/assets/site.js"></script>
</head>
<body id="top">
<header class="header">
  <div class="wrap bar">
    <a href="/" class="logo">${cat}${e(p.nameEn)}</a>
    <nav id="nav" aria-label="主导航">${nav.map(([id,zh,en])=>`<a href="${id?'/'+id+'/':'/'}" ${id===section?'aria-current="page"':''}>${tr(zh,en)}</a>`).join('')}</nav>
    <div class="tools">
      <button class="find" id="find" aria-label="搜索" title="搜索">${icon('search')}<kbd>⌘ K</kbd></button>
      <button class="plain" id="language" aria-label="Switch to English">EN</button>
      <button class="plain" id="theme" aria-label="切换深色模式">${icon('moon')}${icon('sun')}</button>
      <button class="plain" id="menu" aria-label="展开导航" aria-controls="nav" aria-expanded="false">${icon('menu')}${icon('close')}</button>
    </div>
  </div>
</header>
<main>${content}</main>
<footer class="wrap"><small>© 2026 ${e(p.nameEn)}</small><a class="more" href="#top">${tr('回到顶部','Back to top')} ${icon('arrow')}</a></footer>
<dialog id="search" aria-label="站内搜索">
  <div class="query">${icon('search')}<input id="query" type="search" placeholder="搜索文章、项目和标签…" aria-label="搜索内容" autocomplete="off" autofocus>
    <button class="plain" data-close aria-label="关闭">${icon('close')}</button>
  </div>
  <div id="results" aria-live="polite"></div>
</dialog>
<dialog id="photo" aria-label="查看大图"><button class="plain" data-close aria-label="关闭">${icon('close')}</button></dialog>
</body>
</html>\n`;
}

function lead(title, titleEn, section, link, linkEn) {
  return `<div class="heading"><h2>${pixel(section)}${tr(title,titleEn)}</h2>
  <a class="more" href="/${section}/">${tr(link,linkEn)} ${icon('arrow')}</a></div>`;
}
const label = (d, count = false) => `<div class="meta">${d.tags.length?`<span class="topic">${e(d.tags[0])}</span>`:''}
  ${d.date?`<time datetime="${d.date}">${icon('calendar')}${d.date.replaceAll('-','.')}</time>`:''}
  ${count?tr(Math.ceil(d.words / 400)+' 分钟阅读',Math.ceil(d.words / 400)+' min read'):''}</div>`;

function post(d) {
  return `<a class="post card" href="${d.path}" data-tags="${e(JSON.stringify(d.tags))}">
    <div class="thumb">${d.cover?`<img src="${e(d.cover)}" alt="">`:pixel('blog')}</div>
    <div class="card-copy">${label(d)}
      <h3>${tr(d.title,d.titleEn)}</h3><p>${tr(d.summary,d.summaryEn)}</p>
    </div>
  </a>`;
}
function project(d){
  return `<article class="project card" data-tags="${e(JSON.stringify(d.tags))}">
    ${d.cover ? `<a href="${d.path}" class="preview" tabindex="-1" aria-hidden="true"><img loading="lazy" src="${e(d.cover)}" alt="">${d.video ? `<span class="video-badge">${tr('演示视频','Video demo')}</span>` : ''}</a>`:''}
    <div class="card-copy">
      <h3><a href="${d.path}">${tr(d.title,d.titleEn)} ${icon('arrow')}</a></h3>
      <p>${tr(d.summary,d.summaryEn)}</p>
      <div class="links"><div class="tags">${d.tags.map(t=>`<span>${e(t)}</span>`).join('')}</div>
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
        <div class="actions"><a class="btn primary" href="/blog/">${tr('阅读博客','Read blog')}${icon('arrow')}</a>${socials}</div>
      </div>
      <div class="desk"><img src="/assets/img/desk.webp" width="1296" height="864" fetchpriority="high" alt="像素插画，书桌上有电脑、书和一只黑猫"></div>
    </div>
  </section>
  <div class="wrap">
    <section class="shelf">${lead('最新文章','Latest posts','blog','全部文章','All posts')}${grid(posts.slice(0,3),post)}</section>
    <section class="shelf">${lead('精选项目','Selected projects','projects','全部项目','All projects')}${grid(projects.slice(0,3),project)}</section>
  </div>`);
}

export function listing(section,list) {
  const isBlog = section==='blog';
  const tags = [...new Set(list.flatMap(d=>d.tags))];
  const title = isBlog?'博客':'项目';
  return layout(section, title, `<div class="wrap page">
    <h1>${pixel(section)}${tr(title,isBlog?'Blog':'Projects')}</h1>
    ${tags.length?`<div class="filters" role="group" aria-label="按标签筛选">
      <button data-tag="" aria-pressed="true">${tr('全部','All')} <span>${list.length}</span></button>
      ${tags.map(t=>`<button data-tag="${e(t)}" aria-pressed="false">${e(t)}</button>`).join('')}</div>`:''}
    ${grid(list,isBlog?post:project)}
  </div>`);
}
const back = (path,zh,en)=>`<a class="more back" href="${path}">${icon('arrow')} ${tr(zh,en)}</a>`;
function gallery(shots) {
  return shots.map(shot=>`<figure><a class="zoom" href="${e(shot.src)}"><img loading="lazy" src="${e(shot.src)}" alt="${e(shot.alt)}"></a>
    <figcaption>${e(shot.alt)}</figcaption></figure>`).join('');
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
function knot(){
  return `<figure class="stage" id="demo">
    <canvas width="1120" height="840" tabindex="0" id="knot" aria-label="拖动或用方向键旋转图形"></canvas>
    <figcaption>
      <button class="plain back" id="prev" aria-label="上一个图形">${icon('arrow')}</button>
      <span id="caption" aria-live="polite"></span>
      <button class="plain" id="next" aria-label="下一个图形">${icon('arrow')}</button>
    </figcaption>
    <small>${tr('拖动或用方向键旋转图形','Drag or use the arrow keys to rotate')}</small>
  </figure><script src="/assets/knot.js" defer></script>`;
}
export function detail(d, next) {
  const blog = d.section==='blog';
  const toc = d.toc.map(t=>`<a href="#${t.id}">${e(t.title)}</a>`);
  if (d.video) toc.unshift(`<a href="#video-title">${tr('项目演示','Video demo')}</a>`);
  const more = blog?back('/blog/','全部文章','All posts'):back('/projects/','全部项目','All projects');
  return layout(d.section,d.title,`<div class="wrap page reader">
    <article>
      ${more}
      <h1>${tr(d.title,d.titleEn)}</h1>
      ${blog?label(d,true):`<div class="actions">${d.video?`<h2 id="video-title">${tr('项目演示','Video demo')}</h2>`:''}
        ${d.repo?`<a href="${e(d.repo)}" class="btn primary" ${ext}>${icon('github')}${tr('项目仓库','Repository')} ${icon('external')}</a>`:''}
        ${d.demo?`<a href="${e(d.demo)}" class="btn" ${ext}>${tr('在线体验','Live demo')} ${icon('external')}</a>`:''}
        ${d.post?`<a class="more" href="/blog/${encodeURIComponent(d.post)}/">${tr('阅读笔记','Read post')}${icon('arrow')}</a>`:''}
      </div>`}
      ${d.video ? player(d.video) : !blog && !d.shots.length && d.cover?`<img class="project-illustration" src="${e(d.cover)}" alt="${e(d.title)}">`:''}
      <div class="prose" lang="zh-CN">${d.html}</div>
      ${d.interactive === 'knot' ? knot() : ''}
      ${gallery(d.shots)}
      ${next?`<a class="next-item" href="${next.path}"><small>${blog?tr('下一篇','Next post'):tr('下一个项目','Next project')}</small>
        <strong>${tr(next.title,next.titleEn)} ${icon('arrow')}</strong></a>`:''}
    </article>
    <aside><div class="index">
      ${toc.length ? `<h2>${tr('本页目录','On this page')}</h2>${toc.join('')}` : ''}
      ${d.interactive === 'knot'?`<a href="#demo">${tr('交互演示','Interactive demo')}</a>`:''}
      <div class="tags">${d.tags.map(t=>`<a href="/${d.section}/?tag=${encodeURIComponent(t)}">${e(t)}</a>`).join('')}</div>
    </div></aside>
  </div>`,d.summary);
}
export function about(){
  return layout('about','关于我',`<div class="wrap page about">
    <div><h1>${pixel('star')}${tr('关于我','About me')}</h1>
      ${school}
      <div class="prose">${p.about.map((v,i)=>`<p>${tr(v,p.aboutEn?.[i])}</p>`).join('')}</div>
      <div class="tags">${p.interests.map((v,i)=>tr(v,p.interestsEn?.[i])).join('')}</div>
      <div class="actions">${socials}<a class="more" href="/projects/">${tr('查看项目','Projects')} ${icon('arrow')}</a></div>
    </div>
    ${knot()}
  </div>`);
}
