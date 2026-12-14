import { escape as e, profile as p } from './content.mjs';
import { experiments, labUrl } from './lab.mjs';
import { journey, interests, honors } from './portfolio.mjs';
import { tagEnglish } from './common.mjs';

const absolute = path => e(new URL(path,p.website).href);
const xml = '<?xml version="1.0" encoding="utf-8"?>';

export function feed(posts) {
  return `${xml}
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${e(p.name)}的学习笔记</title>
  <link>${absolute('/blog/')}</link>
  <atom:link href="${absolute('/feed.xml')}" rel="self" type="application/rss+xml"/>
  <language>zh-CN</language>
  <description>${e(p.intro)}</description>
  ${posts.map(d=>`<item>
    <title>${e(d.title)}</title>
    <description>${e(d.summary)}</description>
    <link>${absolute(d.path)}</link>
    <guid>${absolute(d.path)}</guid>
    ${d.date?`<pubDate>${new Date(d.date+'T00:00:00+08:00').toUTCString()}</pubDate>`:''}
    ${d.tags.map(t=>`<category>${e(t)}</category>`).join('')}
  </item>`).join('\n  ')}
</channel>
</rss>
`;
}

export function sitemap(pages) {
  const urls = [...pages.keys()].filter(name=>name.endsWith('index.html'))
    .map(name=>`  <url><loc>${absolute('/'+name.slice(0,-10))}</loc></url>`);
  return `${xml}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}

export function searchIndex(posts, projects) {
  const items = [
    ...[...posts,...projects].map(({title,titleEn,summary,summaryEn,role,roleEn,tags,section,path,search,video})=>
      ({title,titleEn,tags:[...new Set([...tags,...tags.map(tagEnglish)])],section,path,search:[summary,summaryEn,role,roleEn,video?'演示 视频 video':'',search].join(' ')})),
    ...journey.map(d=>({
      title: d.title + ' · ' + d.period, titleEn: d.titleEn ? d.titleEn + ' · ' + (d.periodEn||d.period) : null,
      section:'experience', path:'/experience/#'+d.id, tags:[d.period,d.type],
      search: [d.distinction,d.distinctionEn,d.text,d.textEn,d.typeEn,d.note].join(' ')
    })),
    ...honors.map(d=>({
      title: d.title+' · '+d.distinction, titleEn: (d.titleEn||d.title) + ' · ' + (d.distinctionEn||d.distinction),
      section:'honors', path:'/honors/#'+d.id, tags:[d.period,d.type,'证书','Certificate'],
      search:[d.description,d.descriptionEn,d.typeEn].join(' ')
    })),
    ...experiments.map(d=>({
      title:d.label, titleEn:d.labelEn, section:'lab', path:labUrl(d.id),
      search:[d.question,d.questionEn,d.insight,d.insightEn,d.lead,d.leadEn].join(' ')
    })),
    {title:'个人简历',titleEn:'Résumé',section:'about',path:'/resume/',search:'个人经历 教育 获奖 技能 实习 申请 简历 CV resume PDF 打印'},
    {title:'联系我',titleEn:'Contact',section:'about',path:'/about/#contact',search:'联系 email 邮箱 GitHub 合作 交流 反馈 留言'},
    {title:'关于我',titleEn:'About me',section:'about',path:'/about/',
      search:[p.name,p.nameEn,p.school,p.schoolEn,p.major,p.majorEn,...p.about,...p.aboutEn,...p.interests,...interests.flatMap(d=>[d.question,d.questionEn])].join(' ')}
  ];
  return JSON.stringify(items);
}
