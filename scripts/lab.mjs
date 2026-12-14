import { parse } from 'yaml';
import { read, escape as e } from './content.mjs';
import { tr, links, knot } from './common.mjs';
import { pixel, icon } from './icons.mjs';

export const experiments = parse(read('content/lab.yml'));
export const labUrl = id => '/lab/?demo=' + encodeURIComponent(id);

function triangle() {
  return `<div class="bench shape-bench">
    <svg viewBox="0 0 420 316" role="img" aria-label="PA = PB" id="triangle">
      <defs><pattern id="mesh" width="32" height="32" x="18" y="30" patternUnits="userSpaceOnUse">
        <path d="M0 32V0H32" fill="none" stroke="var(--rule)" stroke-width="1.15"/>
      </pattern></defs>
      <rect width="420" height="316" fill="url(#mesh)"/>
      <path d="M18 158H402M210 8V308" stroke="currentColor" stroke-dasharray="4 4" opacity=".62"/>
      <path id="polygon" d="M114 158L210 62L306 158Z" stroke="currentColor" stroke-linejoin="round" stroke-width="3"/>
      <path d="M210 146h12v12" stroke="currentColor" fill="none" id="right-angle"/>
      <g stroke="currentColor" stroke-width="2" fill="#ff8054"><circle cx="114" cy="158" r="6"/><circle cx="306" cy="158" r="6"/></g>
      <text x="84" y="165">A</text><text x="325" y="165">B</text>
      <g id="moving-point" transform="translate(210 62)">
        <circle r="19" fill="var(--accent)" opacity=".33"/>
        <circle r="9" fill="var(--accent)" stroke="currentColor" stroke-width="2.5"/>
        <text x="23" y="6">P</text>
      </g>
    </svg>
    <div class="measures"><span>PA = PB = <b id="distance"></b></span><span>${tr('面积','Area')} = <b id="area"></b></span></div>
    <div class="lab-control"><label for="height">h = <output id="value-h" for="height">3</output></label>
      <input type="range" id="height" min="-4" max="4" step="0.1" value="3">
      <button data-height="0">${tr('移到中点','Midpoint')}</button>
      <button data-height="3">${tr('重置','Reset')}</button>
    </div>
    <p class="bench-note" id="position" aria-live="polite"></p>
  </div>`;
}

function recursion(){
  const cells = [0,1,'×',0,1,1,0,0,0];
  return `<div class="bench steps-bench">
    <div class="trace-grid">${cells.map((v,i)=>`<button type="button" data-cell="${i}" ${i===2?'disabled':''}><span>${v}</span><small></small></button>`).join('')}</div>
    <label class="mark-cell"><input type="checkbox" id="flag">${tr('标记中心格，展开时跳过','Skip the center cell')}</label>
    <div class="lab-control">
      <button id="step-back">${tr('上一步','Back')}</button>
      <button id="step-next">${tr('下一步','Step')}</button>
      <button id="step-all">${tr('全部展开','Run all')}</button>
      <button id="step-reset">${tr('重置','Reset')}</button>
    </div>
    <p class="bench-note" id="progress" aria-live="polite"></p>
  </div>`;
}

function feedback(){
  return `<div class="bench review-bench">
    <div class="worksheet">
      <b>${tr('纸上的解题步骤','Handwritten steps')}</b>
      <ol><li>−(x − 2) = 3</li><li>−x + 2 = 3</li><li>−x = 1</li><li>x = −1</li></ol>
    </div>
    <div class="ocr-panel">
      <b>${tr('识别到的第一行','First line read by OCR')}</b>
      <p id="equation">−x − 2 = 3</p>
      <button id="compare">${tr('核对括号','Compare parentheses')}</button>
    </div>
    <p class="bench-note" id="ocr-result" aria-live="polite"></p>
  </div>`;
}
const demos = {triangle, recursion, feedback, knot};

export function lab(){
  return `<div class="wrap page lab">
    <h1>${pixel('lab')}${tr('互动实验室','Lab')}</h1>
    <div class="lab-options" role="group" aria-label="选择实验">${experiments.map(d=>
      `<a href="${labUrl(d.id)}" data-choice="${e(d.id)}">${tr(d.label,d.labelEn)}</a>`
    ).join('')}</div>
    <noscript>请启用 JavaScript 操作下方的实验，或从文字链接阅读相关项目和笔记。</noscript>
    ${experiments.map(d=>`<section class="experiment" data-lab="${e(d.id)}">
      <div class="lab-intro">
        <h2>${tr(d.question,d.questionEn)}</h2>
        <p>${tr(d.lead,d.leadEn)}</p>
        <details><summary>${tr('看看原理','How it works')}</summary><p>${tr(d.insight,d.insightEn)}</p></details>
        <div class="actions">${links(d.links)}</div>
      </div>
      ${demos[d.id]()}
    </section>`).join('')}
    <button class="more next-experiment" hidden>${tr('下一个实验','Next experiment')} ${icon('arrow')}</button>
    <script defer src="/assets/lab.js"></script>
  </div>`;
}
