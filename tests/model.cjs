const fs=require('node:fs'),assert=require('node:assert/strict');
const data={themes:require('../data/themes.json'),fonts:require('../data/fonts.json'),palettes:require('../data/palettes.json')};
const m=require('../src/model.js')(data);
let n=0,faces=0,invalid=0,total={light:0,dark:0};
const check=d=>{
  const s=m.encode(d);
  assert.deepEqual(m.decode(s),d);assert.deepEqual(m.decode('codex-theme-v1:'+encodeURIComponent(JSON.stringify(d))),d);
};
for(let v of m.modes){
  const d=m.initial()[v];
  check(d);
  for(let p of data.palettes){
    const x=m.palette(d,p);assert.deepEqual(x.theme.fonts,d.theme.fonts);
    assert.deepEqual(x.theme.semanticColors,d.theme.semanticColors);check(x);n++;
  }
  for(let [k,p] of Object.entries(data.themes))if(p[v]){check(m.preset(d,k));total[v]++}
  else assert.throws(()=>m.preset(d,k));
}
const d=m.initial().dark;
for(const [k,fam] of Object.entries(data.fonts))fam.forEach((f,i)=>{
  for(const slot of m.slots){
    m.setFont(d.theme,slot,k,i);assert.equal(d.theme.fonts[slot+'Face'].postscriptName,f[2]);
  }
  check(d);faces++;
});
const raw=m.decode(fs.readFileSync(__dirname+'/previous.txt','utf8'));check(raw);
for(const x of ['x','{}','codex-theme-v1:%xx','codex-theme-v1:{"__proto__":{}}',...[
 d=>d.variant='day',d=>d.codeThemeId='proof',d=>d.codeThemeId='constructor',
 d=>d.theme.accent='red',d=>d.theme.contrast=1.5,d=>d.theme.contrast=101,d=>d.theme.contrast=-1,
 d=>delete d.theme.fonts.ui,d=>d.theme.fonts.codeFace={},d=>d.theme.surface='<br>',
 d=>d.theme.opaqueWindows=1,d=>d.theme.semanticColors.skill='##000000',
 d=>d.theme.ink=['#abcdef'],d=>delete d.theme.fonts.code,d=>d.theme.fonts.ui='</style>'
].map(fn=>{const x=m.initial().dark;fn(x);return JSON.stringify(x)})]){
  assert.throws(()=>m.decode(x),x);invalid++
}
assert.equal(m.match(m.initial().dark).id,'34');
assert.equal(m.match(m.initial().light).id,'06');
assert.equal(m.ratio('#ffffff','#000000'),21);
console.log(JSON.stringify({paletteVariants:n,desktopPresets:total,themeNames:Object.keys(data.themes).length,fontFamilies:Object.keys(data.fonts).length,faces,invalidRejected:invalid,oldThemeRoundTrip:true},null,2))
const path=require('node:path');
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8');
const sample=m.encode(m.palette(m.defaults('dark'), data.palettes.find(p=>p.id==='34')));
for(const name of ['README.md','README.zh-CN.md']){
  const text=read(name);
  assert.deepEqual(text.match(/^codex-theme-v1:.*$/gm),[sample],name);
  assert(text.includes('releases/download/v'+read('VERSION').trim()+'/'));
}
const catalog=read('docs/PALETTES.md').match(/^codex-theme-v1:.*$/gm);
assert.equal(catalog.length,n);
assert.equal(new Set(catalog).size,n);
for(const code of catalog)assert.equal(m.encode(m.decode(code)),code);
console.log('Catalog and two quick starts verified.');
