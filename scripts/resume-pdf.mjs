import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { read, profile, escape as e } from './content.mjs';

// 只有与打印内容、版式相符的文件才会在页面上显示下载入口。
export async function resumeFiles(content, preview) {
  const styles = ['assets/site.css','assets/portfolio.css'].map(read).join('\n');
  const document = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
    <base href="${e(profile.website)}/"><title>${e(profile.name)} · 个人简历</title>
    <style>${styles}</style></head><body>${content}</body></html>`;
  const revision = createHash('sha256').update(document).update(read('scripts/resume-pdf.mjs')).digest('hex').slice(0,16);
  const files = {zh:'assets/cv/Lu-Yuze-CV-zh.pdf', en:'assets/cv/Lu-Yuze-CV-en.pdf'};
  const version = 'assets/cv/revision.txt';
  const links = {zh:'/'+files.zh+'?v='+revision, en:'/'+files.en+'?v='+revision};
  if (existsSync(version) && read(version).trim()===revision && Object.values(files).every(existsSync)) return links;
  if (preview) return null;

  const { chromium } = await import('playwright-core');
  const browser = await chromium.launch({channel:'chrome', headless:true});
  try {
    const page = await browser.newPage({offline:true});
    await page.setContent(document);
    const options = {format:'A4',printBackground:true,preferCSSPageSize:true,tagged:true};
    const zh = await page.pdf(options);
    await page.evaluate(name=>{
      document.documentElement.lang='en';
      document.title = name + ' · Résumé';
      for(const item of document.querySelectorAll('[data-en]')) item.textContent = item.dataset.en;
      for(const link of document.querySelectorAll('a[href]')) {
        const url=new URL(link.href);
        if (url.origin!==new URL(document.baseURI).origin) continue;
        url.searchParams.set('lang','en');
        link.href=url.href;
      }
    },profile.nameEn);
    const en = await page.pdf(options);
    mkdirSync('assets/cv',{recursive:true});
    writeFileSync(files.zh,zh);
    writeFileSync(files.en,en);
    writeFileSync(version,revision+'\n');
    return links;
  } finally {
    await browser.close();
  }
}
