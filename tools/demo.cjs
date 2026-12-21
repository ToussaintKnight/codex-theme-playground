/* Generate only a static Pages tree. Embed catalog values, never local editor state. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), out=path.join(root,'dist/site');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const palettes=[...require('../data/palettes.json')].sort((a,b)=>Number(a.id)-Number(b.id));
const m=require('../src/model.js')({themes:require('../data/themes.json'),fonts:{},palettes});
const text=require('../demo/labels.json');
const repo='https://github.com/ToussaintKnight/codex-theme-playground';
const site='https://toussaintknight.github.io/codex-theme-playground/';
const version=read('VERSION').trim();
const catalog=read('docs/PALETTES.md').match(/^codex-theme-v1:.*$/gm);
assert.equal(palettes.length,72);
assert.equal(catalog.length,palettes.length*2);
fs.mkdirSync(out,{recursive:true});
const save=(name,content)=>fs.writeFileSync(path.join(out,name),content);
for(const [lang,labels] of Object.entries(text)){
  const zh=lang==='zh-CN',url=site+(zh?'zh-CN.html':''),other=zh?'./':'zh-CN.html';
  const pairs=palettes.map(p=>{
    const pair={id:p.id,name:zh?p.zhName:p.name};
    for(const mode of m.modes){
      const value=m.palette(m.defaults(mode),p),theme=value.theme,code=m.encode(value);
      assert(catalog.includes(code));
      pair[mode]={theme,code,ratio:m.ratio(theme.ink,theme.surface).toFixed(1)};
    }
    return pair;
  });
  const data=JSON.stringify({pairs,labels,site:url,other}).replace(/</g,'\\u003c');
  const script=read('demo/preview.js')+'\npreview('+data+');\n';
  const hash=crypto.createHash('sha256').update(script).digest('base64');
  const download=repo+'/releases/download/v'+version+'/Codex-Theme-Playground'+(zh?'.zh-CN':'')+'.html';
  const args={...labels,sitePath:site+'zh-CN.html',imageUrl:site+'social-preview.png',lang,version,script,hash,style:read('demo/style.css'),repo,site,url,download,
    security:zh?'SECURITY.zh-CN.md':'SECURITY.md',other,otherLang:zh?'en':'zh-CN'};
  const html=read('demo/index.html').replace(/@([a-zA-Z]+)/g,(_,key)=>{
    assert(Object.hasOwn(args,key),key);
    return ['style','script'].includes(key)?args[key]:args[key].replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  });
  save(zh?'zh-CN.html':'index.html',html);
}
save('social-preview.png',fs.readFileSync(path.join(root,'docs/assets/social-preview.png')));
save('.nojekyll','');
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  [site,site+'zh-CN.html'].map(u=>'  <url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('Demo verified against',catalog.length,'codes in each language');
