/* The catalog and the editor use the same color tuples and v1 encoder. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const data = {themes:require('../data/themes.json'), palettes:require('../data/palettes.json'), fonts:require('../data/fonts.json')};
const m = require('../src/model.js')(data);
const palettes = [...data.palettes].sort((a,b)=>Number(a.id)-Number(b.id));
const safe = x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const save=(file,lines)=>fs.writeFileSync(path.join(__dirname,'../docs',file),lines.join('\n')+'\n');
const intro=[
  '# '+palettes.length+' palettes · 深浅配色库','',
  '[Playground](../README.md) · [中文版](../README.zh-CN.md) · [JSON](../data/palettes.json)','',
  'Choose a number, open its disclosure and copy a single line. In the desktop app go to **Settings → Appearance**. Match the mode, then import on the **Theme** row. Save your previous code first.','',
  '按编号展开下方条目，复制一个模式下的整行主题码。先保存原码，在桌面端 **Settings → Appearance** 选择相同模式，再从 **Theme** 行导入。','',
  'These samples use system fonts and the Codex code preset. Use the palette picker in the playground to keep your own fonts and syntax theme.','',
  '示例统一使用系统字体和 Codex 代码预设。如需保留原来的字体和语法配色，请在模拟器里切换配色。','',
  '![Light and dark samples, numbered in reading order](assets/palettes.svg)',''
];
const cards=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 '+(Math.ceil(palettes.length/4)*106)+'" width="1000" role="img" aria-label="Paired dark and light palettes">',
'<style>text{font:500 15px Arial,sans-serif} .sample{font: bold 28px Georgia,serif} .idx{font:14px monospace}</style>'];
const unique = new Set();
for(const [index,p] of palettes.entries()){
  assert.match(p.id,/^\d{2,3}$/);
  assert.match(p.name,/^[A-Za-z0-9 &'-]+$/);
  assert(!unique.has(p.id));unique.add(p.id);
  assert.equal(typeof p.zhName,'string');assert(!/[<>\n]/.test(p.zhName));
  const [bg,ink,accent]=p.dark, [paper,pen,mark]=p.light;
  assert(p.light.length===3 && p.dark.length===3);
  assert([...p.light,...p.dark].every(x=>m.hex.test(x)));
  const name=safe(p.name);
  cards.push('<g transform="translate('+(index%4*250+5)+' '+(Math.floor(index/4)*106+5)+')"><title>'+p.id+' '+name+'</title>',
    '<rect width="240" height="96" rx="12" fill="'+bg+'"/><path d="M152 0h76q12 0 12 12v43h-88z" fill="'+paper+'"/>',
    '<text x="14" y="38" class="sample" fill="'+accent+'">Aa</text><text x="134" y="34" text-anchor="end" class="idx" fill="'+ink+'">'+p.id+'</text>',
    '<text x="168" y="38" class="sample" fill="'+mark+'">Aa</text><circle cx="220" cy="29" r="5" fill="'+pen+'"/>',
    '<text x="14" y="79" fill="'+ink+'">'+name+'</text><rect width="239" height="95" x=".5" y=".5" rx="12" stroke="#888" stroke-opacity=".25" fill="none"/></g>');
  if(index%12===0)intro.push('## '+p.id+' – '+palettes[Math.min(index+11,palettes.length-1)].id,'');
  intro.push('<details><summary>'+p.id+' · '+name+' · '+safe(p.zhName)+'</summary>','');
  for(const v of m.modes){
    const theme=m.palette(m.defaults(v),p), code=m.encode(theme);
    assert.deepEqual(m.decode(code),theme);
    const demo='https://toussaintknight.github.io/codex-theme-playground/#'+p.id+'-'+v;
    intro.push((v==='dark'?'**Dark · 深色**':'**Light · 浅色**')+' · [Preview · 试色]('+demo+')','','```text',code,'```','');
  }
  intro.push('</details>','');
}
cards.push('</svg>');
save('assets/palettes.svg',cards);
save('PALETTES.md',intro.slice(0,-1));
console.log('Catalog:',unique.size,'pairs,',unique.size*2,'round trips');
