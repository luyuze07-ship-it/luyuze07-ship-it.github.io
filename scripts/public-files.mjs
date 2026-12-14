import { readFileSync, lstatSync } from 'node:fs';

// WebP 只允许一张已经合并遮挡层的静态图片，排除拍摄信息、内嵌缩略图等附加数据。
export function checkCertificate(bytes, name) {
  const fail = () => { throw new Error('请把证书另存为不含元数据的静态 WebP 副本，并检查遮挡区域。' + name); };
  if (bytes.length<20 || bytes.toString('ascii',0,4)!=='RIFF' || bytes.toString('ascii',8,12)!=='WEBP' ||
      bytes.readUInt32LE(4)+8!==bytes.length) fail();
  let images=0, pos=12;
  while (pos+8<=bytes.length) {
    const tag=bytes.toString('ascii',pos,pos+4);
    const length=bytes.readUInt32LE(pos+4);
    if (tag==='VP8 ' || tag==='VP8L') images++;
    else if (tag!=='VP8X' && tag!=='ICCP') fail();
    pos+=8+length+(length%2);
  }
  if (pos!==bytes.length || images!==1) fail();
}

export function checkPublicFiles(paths, honors) {
  const approved = new Set(honors.filter(d=>d.photo).map(d=>'assets/img/'+d.photo));
  for (const name of paths) {
    if (/\.(docx?|pages)$/i.test(name) || /(^|\/)(private|drafts)\//i.test(name))
      throw new Error('请将私人文档移出发布范围。'+name);
    if (!name.startsWith('assets/img/awards/')) continue;
    if (!approved.has(name) || !lstatSync(name).isFile())
      throw new Error('发现未在 content/honors.yml 中列出的证书文件，请检查公开范围。'+name);
    checkCertificate(readFileSync(name),name);
  }
}
