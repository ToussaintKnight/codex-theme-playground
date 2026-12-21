'use strict';
/* The interchange format contains one variant. Presentation preferences live separately. */
function themeModel({themes,palettes,fonts}) {
  const prefix='codex-theme-v1:', hex=/^#[0-9a-f]{6}$/i;
  const clone=x=>JSON.parse(JSON.stringify(x));
  const modes=['dark','light'], slots=['ui','content','code'];
  const sizes={ui:[11,16],content:[12,24],code:[8,24]};
  const base={
    dark:{accent:'#339cff',ink:'#ffffff',surface:'#181818',contrast:60,semanticColors:{diffAdded:'#40c977',diffRemoved:'#fa423e',skill:'#ad7bf9'}},
    light:{accent:'#339cff',ink:'#1a1c1f',surface:'#ffffff',contrast:45,semanticColors:{diffAdded:'#00a240',diffRemoved:'#ba2623',skill:'#924ff7'}}
  };
  const defaults=v=>({variant:v,codeThemeId:'codex',theme:{...clone(base[v]),accentSource:'custom',opaqueWindows:false,fonts:{code:null,ui:null}}});
  function initial(){
    const both={mode:'dark',split:false,ui:16,content:15,code:15,motion:'System',smart:true,wide:false,stream:false,marker:'Color',pointer:true,spell:true,smooth:true,dock:0};
    for(const v of modes){
      const [surface,ink,accent]=palettes.find(x=>x.id===(v==='dark'?'34':'06'))[v];
      both[v]={variant:v,codeThemeId:'rose-pine',theme:{surface,ink,accent,accentSource:'custom',opaqueWindows:false,contrast:68,
        fonts:{code:null,ui:'"Times New Roman"',content:'"Times New Roman"',uiFace:{family:'Times New Roman',fullName:'Times New Roman Bold',postscriptName:'TimesNewRomanPS-BoldMT'}},
        semanticColors:{diffAdded:'#9ccfd8',diffRemoved:'#908caa',skill:'#c4a7e7'}}};
    }
    return both;
  }
  const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const string=x=>typeof x==='string'&&x.length<=520&&!/[\x00-\x1f<>]/.test(x);
  function validate(d){
    function check(ok,s){if(!ok) throw Error(s)}
    check(object(d)&&modes.includes(d.variant),'主题需要指定 dark 或 light。');
    check(typeof d.codeThemeId==='string'&&Object.hasOwn(themes,d.codeThemeId)&&themes[d.codeThemeId][d.variant],'此模式没有对应的代码主题，请从相同模式重新复制。');
    const t=d.theme;
    check(object(t)&&object(t.fonts)&&object(t.semanticColors),'缺少 theme、字体或语义色。');
    check(t.accentSource===undefined||['custom','chatgpt'].includes(t.accentSource),'未知的强调色来源。');
    for(const key of ['surface','ink','accent','diffAdded','diffRemoved','skill']){
      const color=['surface','ink','accent'].includes(key)?t[key]:t.semanticColors[key];
      check(typeof color==='string'&&hex.test(color),key+' 必须是 # 加六位色值。');
    }
    check(Number.isInteger(t.contrast)&&t.contrast>=0&&t.contrast<=100,'对比度必须是 0 到 100 的整数。');
    check(typeof t.opaqueWindows==='boolean','缺少不透明度开关。');
    for(const slot of slots){
      let name=t.fonts[slot],face=t.fonts[slot+'Face'];
      check(name===null||string(name)||(slot==='content'&&name===undefined),'请检查 '+slot+' 字体。');
      if(face!==undefined)check(object(face)&&['family','fullName','postscriptName'].every(k=>string(face[k])),'请检查 '+slot+' 字形。');
    }
    return d;
  }
  function decode(input){
    let s=input.trim();
    if(!s||s.length>50000)throw Error('请粘贴完整的单份主题码。');
    if(s.startsWith(prefix))s=s.slice(prefix.length);
    else if(!s.startsWith('{'))throw Error('需要 codex-theme-v1: 主题码，或包含完整主题的 JSON。');
    let d;
    try{d=JSON.parse(s.startsWith('{')?s:decodeURIComponent(s),(k,v)=>{
      if(['__proto__','constructor','prototype'].includes(k)) throw Error(); return v;
    })}catch{throw Error('主题码不完整或格式错误，原方案未改动。')}
    return validate(d);
  }
  const encode=d=>prefix+JSON.stringify(validate(d));
  function preset(source,id){
    const d=clone(source),v=d.variant;
    if(!Object.hasOwn(themes,id)||!themes[id][v])throw Error('该预设不支持当前模式');
    if(id==='codex')return defaults(v);
    const data=clone(themes[id][v]),t=d.theme;
    if(data.fonts)for(const key of slots)if(Object.hasOwn(data.fonts,key)){
      t.fonts[key]=data.fonts[key];delete t.fonts[key+'Face'];
    }
    for(const key of ['accent','ink','surface','contrast','opaqueWindows'])if(data[key]!=null)t[key]=data[key];
    t.accentSource='custom';
    t.semanticColors={...base[v].semanticColors,...data.semanticColors};
    d.codeThemeId=id;
    return validate(d);
  }
  function palette(source,p){
    let d=clone(source);
    [d.theme.surface,d.theme.ink,d.theme.accent]=p[d.variant];
    d.theme.accentSource='custom';return validate(d);
  }
  function match(d){return palettes.find(p=>p[d.variant].every((x,i)=>x.toLowerCase()===d.theme[['surface','ink','accent'][i]].toLowerCase()))}
  function fontName(f,k){return (f[k+'Face']?.family||f[k]?.split(',')[0]?.trim().replace(/^["']|["']$/g,'')||'System')}
  function setFont(t,k,name,i){
    const f=t.fonts;delete f[k+'Face'];
    if(name==='System'){f[k]=null;return}
    const faces=fonts[name]; if(!Array.isArray(faces))return;
    f[k]=JSON.stringify(name);
    if(i!==undefined&&faces[i]){
      const [,fullName,postscriptName]=faces[i];
      f[k+'Face']={family:name,fullName,postscriptName};
    }
  }
  function luminance(c){
    return (c.slice(1).match(/../g)||[]).map(x=>parseInt(x,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,b,i)=>a+b*[.2126,.7152,.0722][i],0);
  }
  function ratio(a,b){let x=luminance(a)+.05,y=luminance(b)+.05;return Math.max(x,y)/Math.min(x,y)}
  function validState(s){
    if(!object(s)||!['dark','light','system'].includes(s.mode))return false;
    try{for(const v of modes)if(validate(s[v]).variant!==v)return false}catch{return false}
    return slots.every(k=>Number.isInteger(s[k])&&s[k]>=sizes[k][0]&&s[k]<=sizes[k][1])&&['System','On','Off'].includes(s.motion)&&['Color','+/−'].includes(s.marker);
  }
  return {initial,defaults,validate,encode,decode,preset,palette,match,fontName,setFont,clone,ratio,validState,sizes,hex,slots,modes};
}
if(typeof module!=='undefined')module.exports=themeModel;
