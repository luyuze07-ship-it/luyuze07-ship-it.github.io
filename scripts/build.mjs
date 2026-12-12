import { mkdirSync, writeFileSync, readdirSync, copyFileSync, existsSync, unlinkSync } from 'node:fs';
import { dirname } from 'node:path';
import { read, entries } from './content.mjs';
import { about, detail, home, listing, layout } from './views.mjs';

const posts = entries('blog'), projects = entries('projects');
const pages = new Map();
const generated = '<!-- Generated from content/ by npm run build -->';
function page(path, html) {
  if (pages.has(path)) throw new Error('重复的页面路径 ' + path);
  pages.set(path, html.replace('<!doctype html>', '<!doctype html>\n' + generated).replace(/^[ \t]+$/gm,''));
}
page('index.html',home(posts,projects));
page('about/index.html',about());
page('404.html',layout('404','404','<div class="wrap page"><h1>404</h1><p>没有找到这个页面。</p><a class="btn primary" href="/">回到首页</a></div>'));
for (const [section, list] of [['blog',posts],['projects',projects]]) {
  page(section + '/index.html', listing(section,list));
  list.forEach((d,i)=>page(section + '/' + d.slug + '/index.html',detail(d,list.length>1?list[(i+1)%list.length]:null)));
}
for(const [path,html] of pages){
  for(const [,raw] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
    const target = decodeURIComponent(raw.split(/[?#]/)[0]).slice(1);
    if (!target || target.startsWith('assets/katex/')) continue;
    if (!(target.startsWith('assets/') ? existsSync(target) : pages.has(target.replace(/\/$/, '/index.html')))) {
      throw new Error(path+' 中有失效的本地链接或图片 '+raw);
    }
  }
}
function save(file,text){
  mkdirSync(dirname(file), {recursive:true});
  if (!existsSync(file) || read(file)!==text) writeFileSync(file,text);
}
for(const [path,html] of pages) save(path,html);
save('assets/search.json',JSON.stringify([...posts,...projects].map(
  ({title,summary,tags,section,path,search})=>({title,summary,tags,section,path,search})
)));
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
