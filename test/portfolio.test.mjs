import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { article, entries, profile } from '../scripts/content.mjs';
import { awards, experience, honors, journey, resume } from '../scripts/portfolio.mjs';
import { detail } from '../scripts/views.mjs';
import { experiments, labUrl } from '../scripts/lab.mjs';
import { checkCertificate, checkPublicFiles } from '../scripts/public-files.mjs';
import { feed, searchIndex, sitemap } from '../scripts/indexes.mjs';

const projects=entries('projects'), posts=entries('blog');

test('双语正文共用同一套目录锚点，两个语言版本都能被搜索',()=>{
  const source='# 示例\n正文\n\n## 第一节\n中文段落\n\n<!-- en -->\nExample\n\n## First\nEnglish paragraph';
  const item=article(source,'example.md','blog');
  assert.doesNotMatch(item.html,/English paragraph/);
  assert.match(item.htmlEn,/English paragraph/);
  assert.match(item.search,/中文段落.*English paragraph/);
  assert.equal(item.toc[0].titleEn,'First');
  const html=detail(item);
  assert.equal(html.match(/id="part-1"/g).length,1);
  assert.match(html,/data-part="part-1"/);
  assert.throws(()=>article(source+'\n## Extra','example.md','blog'),/二级标题/);
});

test('经历、简历及项目上的证书能回到时间线与荣誉页',()=>{
  const timeline=experience(), gallery=awards(), cv=resume(projects);
  assert.equal(new Set(journey.map(d=>d.id)).size,journey.length);
  assert.equal(new Set(honors.map(d=>d.id)).size,honors.length);
  for(const d of honors){
    assert.ok(gallery.includes('href="/experience/#'+d.event+'"'));
    assert.ok(timeline.includes('id="'+d.event+'"'));
    if(d.photo) assert.ok(timeline.includes('href="/honors/#'+d.id+'"'));
    if(d.project) {
      const item=projects.find(p=>p.slug===d.project);
      assert.ok(item);
      if(d.photo) assert.ok(detail(item).includes('href="/honors/#'+d.id+'"'));
    }
  }
  for(const id of journey.flatMap(d=>d.cvCertificates || [])) assert.ok(cv.includes('href="/honors/#'+id+'"'));
  if(profile.email) assert.ok(cv.includes('href="mailto:'+profile.email+'"'));
  assert.doesNotMatch(cv,/<img /);
});

test('发布检查排除私稿、未登记证书和带附加信息的图片',()=>{
  assert.throws(()=>checkPublicFiles(['content/drafts/sample.md'],honors),/私人/);
  assert.throws(()=>checkPublicFiles(['assets/sample.docx'],honors),/私人/);
  assert.throws(()=>checkPublicFiles(['assets/img/awards/test.webp'],[]),/未在/);
  assert.throws(()=>checkCertificate(Buffer.alloc(0),'test'),/证书/);
  for(const d of honors.filter(d=>d.photo)){
    const path='assets/img/'+d.photo;
    const photo=readFileSync(path);
    assert.doesNotThrow(()=>checkCertificate(photo,path));
    const withMetadata=Buffer.concat([photo,Buffer.from('EXIF'),Buffer.alloc(12)]);
    withMetadata.writeUInt32LE(withMetadata.length-8,4);
    assert.throws(()=>checkCertificate(withMetadata,path),/证书/);
    assert.throws(()=>checkCertificate(photo.subarray(0,-1),path),/证书/);
  }
});

test('搜索覆盖公开内容，RSS 保留文章次序，站点地图排除错误页',()=>{
  const index = JSON.parse(searchIndex(posts,projects));
  const paths = index.map(d=>d.path);
  assert.equal(new Set(paths).size,paths.length);
  for(const d of [...posts,...projects]) assert.ok(paths.includes(d.path));
  for(const d of journey) assert.ok(paths.includes('/experience/#'+d.id));
  for(const d of honors) assert.ok(paths.includes('/honors/#'+d.id));
  for(const d of experiments) assert.ok(paths.includes(labUrl(d.id)));
  assert.ok(paths.includes('/resume/'));
  assert.ok(paths.includes('/about/#contact'));
  const rss=feed(posts);
  assert.deepEqual(Array.from(rss.matchAll(/<guid>([^<]+)<\/guid>/g),m=>m[1]),posts.map(d=>new URL(d.path,profile.website).href));
  const map=sitemap(new Map([['index.html',''],['honors/index.html',''],['404.html','']]));
  assert.ok(map.includes('<loc>'+profile.website+'/honors/</loc>'));
  assert.doesNotMatch(map,/404/);
});
