import { mkdirSync, writeFileSync, readdirSync, copyFileSync, existsSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
import { read, entries, profile } from './content.mjs';
import { about, detail, home, listing, layout } from './views.mjs';
import { lab, experiments } from './lab.mjs';
import { experience, resume, awards } from './portfolio.mjs';
import { feed, sitemap, searchIndex } from './indexes.mjs';
import { resumeFiles } from './resume-pdf.mjs';
import { tr } from './common.mjs';

const posts = entries('blog'), projects = entries('projects');
const pages = new Map();
const generated = '<!-- Generated from content/ by npm run build -->';
function page(path, html) {
  if (pages.has(path)) throw new Error('重复的页面路径 ' + path);
  pages.set(path, html.replace('<!doctype html>', '<!doctype html>\n' + generated).replace(/^[ \t]+$/gm,''));
}
page('index.html',home(posts,projects));
page('about/index.html',about());
page('experience/index.html',layout('experience','我的经历',experience(),profile.name+'的教育经历、数学研究、竞赛获奖和项目实践。'));
page('honors/index.html',layout('honors','荣誉与证书',awards(),profile.name+'的竞赛获奖与数学培养经历。'));
const pdf = await resumeFiles(resume(projects),process.argv.includes('--preview'));
page('resume/index.html',layout('resume','个人简历',resume(projects,pdf),[profile.name,profile.school,profile.major,'教育经历、研究成果与项目选集'].join(' · ')));
page('lab/index.html',layout('lab','互动实验室',lab(),'动手探索几何构型、递归展开、作业识别和三维曲线。'));
page('404.html',layout('404','404',`<div class="wrap page lost"><h1>404</h1>
  <p>${tr('没有找到这个页面。','Page not found.')}</p>
  <div class="actions"><a class="btn primary" href="/">${tr('回到首页','Home')}</a>
    <a href="/projects/">${tr('查看项目','Projects')}</a><a href="/blog/">${tr('浏览笔记','Blog')}</a></div>
</div>`));
for (const [section, list] of [['blog',posts],['projects',projects]]) {
  page(section + '/index.html', listing(section,list));
  list.forEach((d,i)=>{
    if (d.experiment && !experiments.some(x=>x.id===d.experiment)) throw new Error(d.slug+' 关联了未知实验 '+d.experiment);
    const related = section==='blog' ? projects.filter(project=>project.post===d.slug) : [];
    page(section + '/' + d.slug + '/index.html',detail(d,list.length>1?list[(i+1)%list.length]:null,related));
  });
}
const generatedFiles = new Map([['feed.xml',feed(posts)], ['sitemap.xml',sitemap(pages)], ['assets/search.json',searchIndex(posts,projects)]]);
// 页面发布时同步刷新更新过的脚本、样式与索引，未变的资源仍可使用缓存。
const revisions = new Map();
function versioned(html) {
  return html.replace(/(src|href|data-index)="\/(assets\/[\w-]+\.(?:css|js|json))"/g,(_,attr,file)=>{
    if(!revisions.has(file)){
      const content=generatedFiles.get(file) ?? read(file);
      revisions.set(file,createHash('sha256').update(content).digest('hex').slice(0,12));
    }
    return `${attr}="/${file}?v=${revisions.get(file)}"`;
  });
}
for(const [path,html] of pages){
  for(const [,raw] of html.matchAll(/(?:src|href|poster)="([/#][^"]*)"/g)) {
    const link = new URL(raw,profile.website);
    const target = raw.startsWith('#') ? path : decodeURIComponent(link.pathname).slice(1);
    if (target.startsWith('assets/katex/') || generatedFiles.has(target)) continue;
    if (target.startsWith('assets/') && existsSync(target)) continue;
    const pageName = !target || target.endsWith('/') ? target+'index.html' : target;
    const destination = pages.get(pageName);
    const demo = link.searchParams.get('demo');
    if (!destination || (link.hash && !destination.includes(`id="${decodeURIComponent(link.hash.slice(1))}"`)) ||
        (demo && !experiments.some(x=>x.id===demo))) throw new Error(path+' 中有失效的本地链接或图片 '+raw);
  }
  pages.set(path,versioned(html));
}
function save(file,text){
  mkdirSync(dirname(file), {recursive:true});
  if (!existsSync(file) || read(file)!==text) writeFileSync(file,text);
}
for(const [path,html] of [...pages,...generatedFiles]) save(path,html);
const fonts = 'node_modules/katex/dist/fonts';
mkdirSync('assets/katex/fonts',{recursive:true});
for(const file of readdirSync(fonts).filter(f=>f.endsWith('.woff2'))) {
  copyFileSync(fonts+'/'+file,'assets/katex/fonts/'+file);
}
save('assets/katex/katex.min.css',read('node_modules/katex/dist/katex.min.css').replace(/,url\(fonts\/[^;}]*/g,''));
copyFileSync('node_modules/katex/LICENSE','assets/katex/LICENSE');

// 删除已撤稿页面，只处理本生成器写入的 index.html。
for(const section of ['blog','projects']){
  for(const dir of readdirSync(section,{withFileTypes:true}).filter(dir=>dir.isDirectory())) {
    const file = section+'/'+dir.name+'/index.html';
    if(!pages.has(file) && existsSync(file) && read(file).startsWith('<!doctype html>\n'+generated)) unlinkSync(file);
  }
}
console.log(`构建完成，${posts.length} 篇笔记，${projects.length} 个项目，${pages.size} 个静态页面。`);
