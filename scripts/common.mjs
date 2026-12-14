import { escape as e } from './content.mjs';
import { icon } from './icons.mjs';

export const tr = (zh, en) => en ? `<span data-en="${e(en)}">${e(zh)}</span>` : e(zh);
const translatedTags = {'几何':'Geometry','数学研究':'Math research','数学可视化':'Math visualization','算法':'Algorithms','递归':'Recursion','人工智能':'AI','教育':'Education','智能体':'Agents'};
export const tagLabel = tag => tr(tag, translatedTags[tag]);
export const tagEnglish = tag => translatedTags[tag] || tag;
export const ext = 'target="_blank" rel="noopener noreferrer"';
export const more = (href, zh, en) => `<a class="more" href="${e(href)}">${tr(zh,en)} ${icon('arrow')}</a>`;
export const links = (items = []) => items.map(({href, title, titleEn}) => {
  const remote = href.startsWith('https://');
  if (!remote && !/^\/(?![\\/])/.test(href)) throw new Error('请使用以 / 开头的站内链接或 https:// 链接 '+href);
  return `<a class="more" href="${e(href)}" ${remote ? ext : ''}>${tr(title,titleEn)} ${icon(remote ? 'external' : 'arrow')}</a>`;
}).join('');
export function knot(){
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
