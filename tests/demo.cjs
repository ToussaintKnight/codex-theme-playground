'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const crypto=require('node:crypto'),vm=require('node:vm');
const src=path.join(__dirname,'..'),folder=path.join(src,'dist/site');
const read=f=>fs.readFileSync(path.join(src,f),'utf8');
const catalog=read('docs/PALETTES.md').match(/^codex-theme-v1:.*$/gm);
assert.deepEqual(fs.readdirSync(folder).sort(),['.nojekyll','index.html','sitemap.xml','social-preview.png','zh-CN.html']);
for(const file of ['index.html','zh-CN.html']){
  const html=read('dist/site/'+file);
  assert.equal((html.match(/<script/g)||[]).length,1);
  const script=html.match(/<script>([\s\S]+)<\/script>/)[1];
  const hash=crypto.createHash('sha256').update(script).digest('base64');
  assert(html.includes("script-src 'sha256-"+hash+"'"));
  assert(html.includes("connect-src 'none'"));
  assert(!/(fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|messageHandlers|document\.cookie|indexedDB|<iframe|<form|<script src)/.test(html));
  new vm.Script(script);
  const data=JSON.parse(script.trim().split('\n').at(-1).slice(8,-2));
  assert.equal(data.pairs.length,72);
  assert.deepEqual(data.pairs.flatMap(p=>[p.dark.code,p.light.code]),catalog);
  assert(html.includes('releases/download/v'+read('VERSION').trim()+'/'));
  assert(html.includes('href="'+data.site+'"'));
  for(const p of data.pairs){
    for(const v of ['dark','light']){
      const d=JSON.parse(p[v].code.slice('codex-theme-v1:'.length));
      assert.equal(d.variant,v);assert.deepEqual(d.theme,p[v].theme);
      assert(read('docs/PALETTES.md').includes('/#'+p.id+'-'+v+')'));
    }
  }
  console.log(file,'matches 144 gallery codes and inline script hash');
}
