import {parse} from 'yaml';
import {read, profile as p, url, img, escape as e} from './content.mjs';
import {tr, more, links, ext, knot, tagLabel} from './common.mjs';
import {icon, pixel} from './icons.mjs';
import { checkPublicFiles } from './public-files.mjs';

export const journey = parse(read('content/experience.yml'));
export const honors = parse(read('content/honors.yml'));
export const interests = parse(read('content/interests.yml'));
const github = url(p.github);
const ids = new Set();
for (const d of journey) {
  if (!/^[a-z0-9-]+$/.test(d.id || '') || ids.has(d.id) || !d.title || !d.period || !d.type)
    throw new Error('请核对经历条目的 id、时间、分类和标题，id 必须唯一 ' + d.id);
  ids.add(d.id);
}
const certIds = new Set();
for(const d of honors) {
  if (!/^[a-z0-9-]+$/.test(d.id || '') || certIds.has(d.id) || !ids.has(d.event) || !d.title || !d.distinction || !d.period || !d.type)
    throw new Error('请核对证书的 id、关联经历、标题、奖项、时间和分类 '+d.id);
  if (d.photo && !/^awards\/[^/\\]+\.webp$/.test(d.photo)) throw new Error('请使用 assets/img/awards/ 下的证书公开副本 '+d.id);
  certIds.add(d.id);
}
checkPublicFiles(honors.filter(d=>d.photo).map(d=>'assets/img/'+d.photo),honors);
for (const d of journey) {
  if (d.cvCertificates && (!Array.isArray(d.cvCertificates) || d.cvCertificates.some(id=>!certIds.has(id))))
    throw new Error('简历关联的证书不存在 '+d.id);
}
const markerIcon = d => d.icon || (d.distinction ? 'award' : d.type==='教育' ? 'school' : d.type==='项目' ? 'laptop' : 'star');
const resumeLink = `<a class="btn" href="/resume/">${icon('file')}${tr('个人简历','Résumé')}</a>`;
const period = d => tr(d.period,d.periodEn);
const distinction = d => d.distinction ? `<div class="award">${pixel('award')}${tr(d.distinction,d.distinctionEn)}</div>` : '';
const githubLink = `<a class="btn" href="${e(github)}" ${ext}>${icon('github')} GitHub ${icon('external')}</a>`;
const email = p.email ? `<a href="mailto:${e(p.email)}">${icon('mail')}${e(p.email)}</a>` : '';

export function highlights() {
  const featured = journey.filter(d=>d.highlight);
  if (!featured.length) return '';
  return `<section class="shelf milestones">
    <div class="heading"><h2>${pixel('experience')}${tr('我的经历','My journey')}</h2>
      <div class="actions">${more('/honors/','荣誉证书','Honors')}${more('/experience/','完整时间线','Full timeline')}</div></div>
    <ol class="trail">${featured.map(d=>`<li><a href="/experience/#${d.id}">
      <span class="marker">${pixel(markerIcon(d))}</span>
      <div><small>${period(d)}</small><h3>${tr(d.highlight,d.highlightEn)} ${icon('arrow')}</h3>
      <p>${tr(d.caption || d.distinction || d.title,d.captionEn || d.distinctionEn || d.titleEn)}</p></div>
    </a></li>`).join('')}</ol>
  </section>`;
}

function materials(d) {
  return (d.photos||[]).map(photo=>`<figure><a class="zoom" href="${e(img(photo.src))}"><img loading="lazy" alt="${e(photo.alt)}" src="${e(img(photo.src))}"></a>
    <figcaption>${tr(photo.alt,photo.altEn)}</figcaption></figure>`).join('');
}

const photoTitle = (d,en=false) => en ? (d.titleEn||d.title)+' · '+(d.distinctionEn||d.distinction) : d.title+' · '+d.distinction;
const photoAttrs = d => `data-photo-title="${e(photoTitle(d))}" data-photo-en="${e(photoTitle(d,true))}"`;
const certificateLink = d => `href="/honors/#${d.id}"` + (d.photo ? ` data-proof="${e(img(d.photo))}" ${photoAttrs(d)}` : '');
export function proof(d) {
  return d.photo ? `<a class="more proof" ${certificateLink(d)}>
    ${icon('file')}${tr('查看证书','View certificate')}</a>` : '';
}

export function awards() {
  const types = new Map(honors.map(d=>[d.type,d.typeEn]));
  return `<div class="wrap page honors">
    <div class="section-top"><h1>${pixel('award')}${tr('荣誉与证书','Honors & certificates')}</h1>
      ${more('/experience/','经历时间线','Timeline')}</div>
    <p class="honors-note">${tr('按证书落款标注时间。点开照片可以放大查看，编号、二维码和签名已遮挡。','Dates refer to the certificates. Open a photo to zoom in. Numbers, QR codes and signatures are redacted.')}</p>
    <div class="filters" role="group" aria-label="证书分类">
      <button data-tag="" aria-pressed="true">${tr('全部','All')} ${honors.length}</button>
      ${[...types].map(([zh,en])=>`<button data-tag="${e(zh)}" aria-pressed="false">${tr(zh,en)}</button>`).join('')}
    </div>
    <div class="cards honors-grid">${honors.map(d=>`<article class="honor card" id="${d.id}" data-tags="${e(JSON.stringify([d.type]))}">
      ${d.photo ? `<a class="zoom proof-frame" href="${e(img(d.photo))}" ${photoAttrs(d)}>
        <img src="${e(img(d.photo))}" alt="${e(photoTitle(d))}" data-alt-en="${e(photoTitle(d,true))}" loading="lazy">${icon('search')}
      </a>`:''}
      <div class="card-copy">
        <div class="period">${period(d)}<span class="kind">${tr(d.type,d.typeEn)}</span></div>
        <h2>${tr(d.title,d.titleEn)}</h2>
        ${distinction(d)}
        <p>${tr(d.description,d.descriptionEn)}</p>
        <div class="actions">
          ${more('/experience/#'+d.event,'对应经历','View journey')}
          ${d.project ? more('/projects/'+d.project+'/','相关项目','Project'):''}
        </div>
      </div>
    </article>`).join('')}</div>
  </div>`;
}

export function experience() {
  const types = new Map(journey.map(d=>[d.type,d.typeEn]));
  return `<div class="wrap page journey">
    <div class="section-top"><h1>${pixel('experience')}${tr('我的经历','My journey')}</h1>${resumeLink}</div>
    <img class="campus" src="/assets/img/campus.webp" width="2172" height="724" alt="像素插画，学生和黑猫沿校园小路走向书桌" data-alt-en="Pixel art of a student and a black cat crossing campus together">
    <div class="history">
      <div class="history-tools">
        <h2>${tr('时间线','Timeline')}</h2>
        <div class="filters" role="group" aria-label="经历分类">
          <button data-tag="" aria-pressed="true">${tr('全部经历','All')}</button>
          ${[...types].map(([zh,en])=>`<button data-tag="${e(zh)}" aria-pressed="false">${tr(zh,en)}</button>`).join('')}
        </div>
        <button class="more reverse" hidden>${tr('最新在前','Newest first')}</button>
      </div>
      <ol class="events">${journey.map(d=>`<li id="${d.id}" data-tags="${e(JSON.stringify([d.type]))}">
        <span class="marker">${pixel(markerIcon(d))}</span>
        <article>
          <div class="period">${period(d)} <span class="kind">${tr(d.type,d.typeEn)}</span></div>
          <h2>${tr(d.title,d.titleEn)} <a href="#${d.id}" aria-label="定位到这段经历">#</a></h2>
          ${distinction(d)}
          ${d.text ? `<p>${tr(d.text,d.textEn)}</p>`:''}
          ${materials(d)}
          <div class="actions">${honors.filter(item=>item.event===d.id).map(proof).join('')}${links(d.links)}</div>
        </article>
      </li>`).join('')}</ol>
    </div>
    ${contact()}
  </div>`;
}

export function contact(){
  return `<section class="contact" id="contact">
    <div><h2>${tr('和我交流','Get in touch')}</h2>
    <p>${tr('欢迎通过邮件交流研究、项目合作和实习机会。网站反馈也可以在 GitHub 公开留言。','Email me about research, projects or internships. You can also leave public feedback on GitHub.')}</p>
    ${email?`<div class="mail-row">${email}<button class="plain copy-email" hidden data-email="${e(p.email)}" aria-label="复制邮箱">${icon('copy')}</button></div>`:''}
    </div>
    <div class="contact-links">${githubLink}
      ${p.feedback?`<a href="${e(url(p.feedback))}" class="more" ${ext}>${tr('公开留言','Public feedback')} ${icon('external')}</a>`:''}
    </div>
  </section>`;
}

export function profile(){
  return `<div class="wrap page profile">
    <section class="about">
      <div><h1>${pixel('star')}${tr('关于我','About me')}</h1>
        <p class="school">${icon('cap')}<span>${tr(p.school,p.schoolEn)} <b>·</b> ${tr(p.major,p.majorEn)}</span></p>
        <div class="prose">${p.about.map((v,i)=>`<p>${tr(v,p.aboutEn?.[i])}</p>`).join('')}</div>
        <div class="tags">${p.interests.map((v,i)=>tr(v,p.interestsEn?.[i])).join('')}</div>
        <div class="actions">${resumeLink}${more('/experience/','了解我的经历','My journey')}</div>
      </div>
      ${knot()}
    </section>
    <section class="shelf focus" id="interests">
      <div class="heading"><h2>${pixel('lab')}${tr('我在探索的问题','Questions I’m exploring')}</h2></div>
      <div class="topics">${interests.map(d=>`<article><h3>${tr(d.title,d.titleEn)}</h3><p>${tr(d.question,d.questionEn)}</p>
        <div class="tags">${d.tools.map(t=>`<span>${tagLabel(t)}</span>`).join('')}</div>
        <div class="actions">${links(d.links)}</div></article>`).join('')}
      </div>
    </section>
    ${contact()}
  </div>`;
}

function cvGroup(zh, en, entries, render){
  return entries.length?`<section><h2>${tr(zh,en)}</h2>${entries.map(render).join('')}</section>`:'';
}

export function resume(projects, pdf = null) {
  const education = journey.filter(d=>d.resume==='教育经历').reverse();
  const awards = journey.filter(d=>d.resume==='研学').reverse();
  const activities = journey.filter(d=>d.resume==='实践经历' && !d.distinction).reverse();
  const cvEvent = d=>`<article><h3><a href="/experience/#${d.id}">${tr(d.title,d.titleEn)}</a><small>${period(d)}</small></h3>
    ${d.note?`<p>${tr(d.note,d.noteEn)}</p>`:''}</article>`;
  return `<div class="wrap page resume">
    <div class="cv-tools">${more('/experience/','完整经历','Full timeline')}
      <div class="actions">
        <button type="button" id="print" hidden class="more">${icon('print')}${pdf ? tr('打印','Print') : tr('打印 / 保存 PDF','Print / Save PDF')}</button>
        ${pdf ? `<a class="btn primary cv-download" download href="${e(pdf.zh)}" data-zh-url="${e(pdf.zh)}" data-en-url="${e(pdf.en)}">${icon('download')}${tr('下载 PDF','Download PDF')}</a>` : ''}
      </div>
    </div>
    <article class="paper">
      <div class="cv-heading">
        <div><h1>${e(p.name)} <small>${e(p.nameEn)}</small></h1>
          <p>${tr(p.school,p.schoolEn)} · ${tr(p.major,p.majorEn)}</p>
        </div>
        <div class="cv-links">
          ${email}
          <a href="${e(url(p.website))}">${new URL(p.website).hostname}</a>
          <a href="${e(github)}">${icon('github')}${e(new URL(p.github).pathname.slice(1))}</a>
        </div>
      </div>
      <p class="cv-intro">${tr(p.cvIntro || p.intro,p.cvIntroEn || p.introEn)}</p>
      ${cvGroup('教育经历','Education',education,cvEvent)}
      ${cvGroup('研究与荣誉','Research & honors',awards,d=>{
        const cert=honors.find(item=>item.event===d.id);
        const multiple = d.cvCertificates?.length;
        const target = cert && !multiple ? certificateLink(cert) : `href="/experience/#${d.id}"`;
        const dates = multiple ? d.cvCertificates.map(id=>{
          const item=honors.find(h=>h.id===id);
          return `<a class="cv-year" ${certificateLink(item)}>${e(item.period.slice(0,4))}</a>`;
        }).join(' · ') : period(d);
        return `<article><h3><a ${target}>${tr(d.cvTitle || d.title,d.cvTitleEn || d.titleEn)} ${icon('external')}</a><small>${dates}</small></h3>
         ${d.note ? `<p>${tr(d.note,d.noteEn)}</p>`:''}</article>`;
      })}
      ${cvGroup('实践经历','Experience',activities,cvEvent)}
      ${cvGroup('项目选集','Selected projects',projects.filter(d=>d.cv!==false),d=>
        `<article><h3><a href="${d.path}">${tr(d.title,d.titleEn)} ${icon('external')}</a><small>${tr(d.tags.join(' · '),d.cvTagsEn?.join(' · '))}</small></h3>
         <p>${tr(d.cv || d.summary,d.cvEn || d.summaryEn)}</p>
         ${d.cvExtra?`<p>${tr(d.cvExtra,d.cvExtraEn)}</p>`:''}</article>`)}
      ${cvGroup('学习与兴趣','Skills & interests', [p],data=>`<p>${data.interests.map((v,i)=>tr(v,data.interestsEn?.[i])).join(' · ')}</p>`)}
    </article>
  </div>`;
}
