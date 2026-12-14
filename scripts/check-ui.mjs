import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { entries, profile } from './content.mjs';
import { journey, honors } from './portfolio.mjs';
import { experiments, labUrl } from './lab.mjs';

// 对运行着的预览服务，或者传入的线上地址做只读检查。
const origin = new URL(process.argv[2] || 'http://127.0.0.1:4173/').origin;
const posts = entries('blog'), projects = entries('projects');
const paths = ['/', '/about/', '/resume/', '/experience/', '/honors/', '/projects/', '/blog/',
  ...[...posts,...projects].map(d=>d.path), ...experiments.map(d=>labUrl(d.id))];
const browser = await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
const faults = [];
const remote = new URL(origin).protocol==='https:';
async function newPage(options = {}) {
  const page = await browser.newPage({viewport:{width:1340,height:900},reducedMotion:'reduce',...options});
  page.on('pageerror',error=>faults.push([page.url(), error.message]));
  page.on('response',res=>{if(res.status()>=400) faults.push([res.url(),res.status()]);});
  page.setDefaultTimeout(remote ? 24000 : 5500);
  return page;
}
async function navigate(page, path){
  const response=await page.goto(origin+path);
  assert.equal(response.status(),200,path);
  await page.evaluate(async()=>{
    await document.fonts.ready;
    const images=Array.from(document.images);
    await Promise.all(images.map(img=>{img.loading='eager';return img.decode();}));
  });
}
async function layoutTest(width){
  const page=await newPage({viewport:{width,height:850},hasTouch:width<600,isMobile:width<600});
  try {
    for(const path of paths){
      await navigate(page,path);
      await page.locator('#theme').click();
      for(const lang of ['zh-CN','en']){
        if(await page.locator('html').getAttribute('lang')!==lang)await page.locator('#language').click();
        const issues=await page.evaluate(()=>{
          const problems=[];
          if(document.documentElement.scrollWidth>innerWidth+1)problems.push('页面溢出');
          if(document.querySelectorAll('h1').length!==1)problems.push('页面标题');
          const ids=Array.from(document.querySelectorAll('[id]'),e=>e.id);
          if(new Set(ids).size!==ids.length)problems.push('页面锚点重复');
          const article=document.querySelector('.reader .prose[lang="en"]');
          if(article) {
            const body=document.querySelector('.reader .prose:not([hidden])');
            if(body?.lang!==document.documentElement.lang)problems.push('文章语言');
            for(const a of document.querySelectorAll('.index a[href^="#part-"]')){
              if(!body?.querySelector(a.hash))problems.push('目录失效 '+a.hash);
            }
          }
          for(const el of document.querySelectorAll('nav a, .tools button, .btn, button, .cv-links a, .shortcuts a, .role, .tags a')){
            const rect=el.getBoundingClientRect();
            if(rect.width && (rect.x < -2 || rect.right>innerWidth+2 || el.scrollWidth>el.clientWidth+5))problems.push(el.outerHTML.slice(0,70));
          }
          const nav=document.querySelector('#nav').getBoundingClientRect();
          if(nav.width && (nav.left<document.querySelector('.logo').getBoundingClientRect().right || nav.right>document.querySelector('.tools').getBoundingClientRect().left))problems.push('导航重叠');
          return problems;
        });
        if(issues.length) faults.push([path,width,lang,...issues]);
      }
    }
    console.log('布局通过检查',width,paths.length,'条路径');
  } finally {await page.close();}
}

async function checkCertificates(){
  const page=await newPage({viewport:{width:375,height:780},hasTouch:true,isMobile:true});
  const click=s=>page.locator(s).first().click();
  const certificates=honors.filter(d=>d.photo);
  const show=async (entry,en=false)=>{
    const image=page.locator('#photo[open] img');
    await image.evaluate(img=>img.decode());
    assert.equal(new URL(await image.evaluate(img=>img.src)).pathname,'/assets/img/'+encodeURI(entry.photo));
    const caption=await page.locator('#photo-caption').textContent();
    assert.ok(caption.includes(en && entry.titleEn ? entry.titleEn : entry.title));
    assert.ok(await page.locator('#photo').evaluate(el=>{
      const box=el.getBoundingClientRect();
      return box.x>=0 && box.y>=0 && box.right<=innerWidth+1 && box.bottom<=innerHeight+1;
    }));
  };
  try {
    await navigate(page,'/honors/');
    assert.equal(await page.locator('.proof-frame').count(),certificates.length);
    for(const entry of certificates){
      await click('#'+entry.id+' .zoom');
      await show(entry);
      await click('#photo img');
      assert.ok(await page.locator('.photo-frame.enlarged').count());
      await click('#photo [data-close]');
    }
    const group=certificates.filter(d=>d.type===certificates[0]?.type);
    if(group.length){
      await click('[data-tag="'+group[0].type+'"]');
      await page.reload();
      assert.equal(await page.locator('.proof-frame:visible').count(),group.length);
      await click('#language');
      await click('.proof-frame:visible');
      await show(group[0],true);
      await page.keyboard.press('ArrowLeft');
      await show(group.at(-1),true);
      assert.equal(await page.locator('#photo-counter').textContent(),group.length+' / '+group.length);
      await page.keyboard.press('Escape');
    }
    await navigate(page,'/resume/?lang=en');
    for(const link of await page.locator('.paper a[data-proof]').all()){
      const id=(await link.getAttribute('href')).split('#')[1];
      await link.click();
      await show(certificates.find(d=>d.id===id),true);
      await page.keyboard.press('Escape');
    }
    const sample=certificates.find(d=>d.project);
    if (sample) {
      await navigate(page,'/experience/?lang=zh#'+sample.event);
      await click('#'+sample.event+' .proof');
      await show(sample);
      await page.keyboard.press('Escape');
      await navigate(page,'/projects/'+sample.project+'/');
      await click('.proof[href="/honors/#'+sample.id+'"]');
      await show(sample);
      await page.keyboard.press('Escape');
    }
    console.log('证书检查完成',certificates.length,'张，涵盖分类、放大、切换、简历、经历和项目');
  } finally {await page.close();}
}

async function interactionTest(){
  const page=await newPage();
  const go=path=>navigate(page,path);
  const one=s=>page.locator(s).first();
  const click=s=>one(s).click();
  const contents=s=>one(s).textContent();
  const visible=selector=>page.locator(selector+':visible').count();
  await go('/');
  await click('.intro a[href="/resume/"]');
  await page.waitForURL('**/resume/');
  if (profile.email) assert.equal(await one('.cv-links a[href^="mailto:"]').getAttribute('href'),'mailto:'+profile.email);
  for(const lang of ['zh','en']){
    if (lang==='en') await click('#language');
    const download = one('.cv-download');
    if(await download.count()){
      assert.match(await download.getAttribute('href'),new RegExp(lang+'[.]pdf'));
      const file=await page.request.get(new URL(await download.getAttribute('href'),origin).href);
      assert.equal(file.status(),200);
      assert.equal((await file.body()).subarray(0,5).toString(),'%PDF-');
    } else if(remote) assert.fail('线上简历缺少 PDF');
  }
  await click('#language');
  await go('/experience/');
  const type=journey[0].type;
  await click('.filters [data-tag="'+type+'"]');
  assert.equal(await visible('.events li'),journey.filter(d=>d.type===type).length);
  await click('.reverse');
  await page.reload();
  assert.equal(await one('.events li:visible').getAttribute('id'),journey.filter(d=>d.type===type).at(-1).id);
  await click('.filters [data-tag=""]');
  assert.equal(await visible('.events li'),journey.length);
  await page.keyboard.press('Control+k');
  await page.fill('#query',journey[0].title);
  await page.waitForSelector('#results a');
  assert.equal(await one('#results a').getAttribute('href'),'/experience/#'+journey[0].id);
  await page.keyboard.press('Enter');
  await page.waitForURL('**/experience/#'+journey[0].id);
  await go('/projects/');
  await click('[data-view="rows"]');
  assert.ok(await visible('.cards.rows'));
  await go('/blog/');
  assert.ok(await visible('.cards.rows'));
  await click('[data-view="cards"]');
  const tag=posts.find(d=>d.tags.length)?.tags[0];
  if(tag){
    await click('[data-tag="'+tag+'"]');
    await page.reload();
    assert.equal(await visible('.post'),posts.filter(d=>d.tags.includes(tag)).length);
  }
  if (posts.length) {
    await go(posts[0].path);
    await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
    await page.waitForFunction(()=>document.querySelector('.read-progress').value>.99);
  }
  await go('/lab/');
  await click('[data-height="0"]');
  assert.equal(await contents('#area'),'0.0');
  assert.equal(await contents('#distance'),'3.00');
  await page.locator('#height').focus();
  await page.keyboard.press('Home');
  assert.equal(await contents('#area'),'12.0');
  assert.equal(await contents('#distance'),'5.00');
  await click('[data-choice="recursion"]');
  await click('#step-next');
  assert.equal(await visible('.visited'),2);
  await click('#step-back');
  await click('#step-all');
  assert.equal(await visible('.visited'),8);
  await click('#flag');await click('#step-all');
  assert.equal(await visible('.visited'),7);
  await click('[data-cell="1"]');
  assert.equal(await visible('.visited'),1);
  assert.ok(await one('#step-next').isDisabled());
  await click('.next-experiment');
  await click('#compare');
  assert.match(await contents('#equation'),/\(/);
  await click('#language');
  assert.match(await contents('#ocr-result'),/right/);
  await click('[data-choice="knot"]');
  await click('#next');
  assert.match(await contents('#caption'),/Torus/);
  const before=await one('canvas').evaluate(c=>c.toDataURL());
  await one('canvas').press('ArrowRight');
  await page.waitForFunction(before=>document.querySelector('canvas').toDataURL()!==before,before);
  await page.goBack();
  assert.ok(await visible('#compare'));
  await click('#language');
  const gallery=projects.find(d=>d.shots.length);
  if(gallery) {
    await go(gallery.path);await click('.zoom');
    await page.waitForSelector('#photo[open] img');await page.keyboard.press('Escape');
  }
  await page.setViewportSize({width:375,height:780});
  await click('#menu'); await click('nav a[href="/projects/"]');
  await page.waitForURL('**/projects/');
  if(projects.some(d=>d.video)){
    await click('.video-badge');
    await page.waitForSelector('video');
    if(await visible('.play')) await click('.play');
    else await page.locator('video').evaluate(v=>v.play());
    await page.waitForFunction(()=>document.querySelector('video').currentTime>0.1);
    const buttons=page.locator('[data-seek]');
    if(await buttons.count()){
      const chapter=buttons.last(), seek=Number(await chapter.getAttribute('data-seek'));
      await chapter.click();
      await page.waitForFunction(t=>{
        const v=document.querySelector('video');
        return v.readyState>=2 && v.currentTime>=t && !v.paused;
      },seek);
    }
  }
  console.log('交互检查完成，涵盖简历、时间线、搜索、文章、实验、视频和截图');
  await page.close();
}

try {
  await Promise.all([checkCertificates(),interactionTest()]);
  const widths=remote?[390,1360]:[320,375,390,600,720,761,820,860,1024,1280,1440];
  for(let i=0;i<widths.length;i+=3)await Promise.all(widths.slice(i,i+3).map(layoutTest));
  assert.deepEqual(faults,[]);
  console.log('浏览器检查通过',origin);
}finally{
  await browser.close();
}
