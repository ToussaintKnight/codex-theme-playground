'use strict';
const paths={
 back:'M20 12H4m7-7-7 7 7 7',arrow:'M5 19 19 5M6 5h13v13',down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',
 search:'M16.5 16.5 21 21M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 sun:'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0 M12 2v1.5M12 20.5V22M2 12h1.5M20.5 12H22M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 shield:'M4 5 12 2l8 3v7q0 6-8 10-8-4-8-10z',
 close:'M6 6l12 12M6 18 18 6',copy:'M8 7V6q0-3 3-3h7q3 0 3 3v7q0 3-3 3h-1M3 11q0-3 3-3h7q3 0 3 3v7q0 3-3 3H6q-3 0-3-3z',
 import:'M12 3v12m-5-5 5 5 5-5M4 13v4q0 3 3 3h10q3 0 3-3v-4',
 dice:'M3 7q0-4 4-4h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4zM8 8h.5M8 16h.5M16 16h.5M16 8h.5m-4.5 4h.5',
 bookmark:'M5 6q0-3 3-3h8q3 0 3 3v15l-7-5-7 5z',
 history:'M3 5v5h5M3.5 10a9 9 0 1 1 1.8 8M12 7v5l3 2',
 undo:'M4 9h10a6 6 0 0 1 0 12h-4M9 4 4 9l5 5',redo:'M20 9H10a6 6 0 0 0 0 12h4m1-17 5 5-5 5',
 reset:'M4 4v6h6M4 10a8.5 8.5 0 1 1 .9 6',focus:'M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4m0 6v4q0 2-2 2h-4m-6 0H5q-2 0-2-2v-4',
 side:'M3 6q0-3 3-3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3zM9 3v18',
 plus:'M12 4v16M4 12h16',send:'M12 20V4m-7 7 7-7 7 7',code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
 check:'m4 12 5 5 11-11',edit:'m4 20 5-1L21 7l-4-4L5 15zM14 6l4 4',
 chat:'M5 18a9 9 0 1 1 4 2.5L3 22z',page:'M5 3h10l4 4v14H5zM8 11h8m-8 5h6',
 folder:'M3 6q0-2 2-2h5l3 3h6q2 0 2 2v9q0 2-2 2H5q-2 0-2-2z'
};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" aria-hidden="true">'+(k==='clear'?'<circle cx="12" cy="12" r="11" fill="currentColor" stroke="none"/><path d="M9 9l6 6m-6 0 6-6" stroke="var(--surface)" stroke-width="2.4"/>':'<path d="'+paths[k]+'"/>')+'</svg>';
const btn=(act,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-do="'+act+'" '+attrs+'>'+body+'</button>';
const dot=color=>'<i class="dot" style="--swatch:'+color+'"></i>';
const quiet=(act,ic,title)=>btn(act,icon(ic),'quiet','title="'+title+'" aria-label="'+title+'" data-icon="'+ic+'"');
const pill=(act,str,extra='',attrs='')=>btn(act,'<span class="clip">'+esc(str)+'</span>'+icon('down'),'pill '+extra,attrs);
const segment=(key,items,current)=>'<div class="segment">'+items.map(x=>btn('segment',x,'','aria-pressed="'+(current===x)+'" data-key="'+key+'" data-value="'+x+'"')).join('')+'</div>';
const toggle=(s,k,label)=>btn('toggle','','switch','role="switch" aria-label="'+label+'" aria-checked="'+!!s[k]+'" data-key="'+k+'"');
const row=(id,label,help,control,cls='')=>'<div class="row '+cls+'" id="row-'+id+'"><div class="label">'+label+'<p>'+help+'</p></div><div class="control '+(id==='mode'?'modes':'')+'">'+control+'</div></div>';
function mini(value,s){
  const demo=type=>'<div class="miniBox '+type+'"><b>☼</b><em><i></i><i></i><i></i><i></i><i></i><span></span></em></div>';
  return btn('mode',value==='system'?demo('')+demo('night half'):demo(value==='dark'?'night':''),'mini','data-value="'+value+'" title="'+value+'" aria-label="'+value+'" aria-pressed="'+(value===s.mode)+'"');
}
function tint(key,v){
  return btn('color',dot(v)+'<span>'+v.toUpperCase()+'</span>','pill tint','data-color="'+key+'" aria-label="调整 '+key+' '+v+'"');
}
function faceOf(f,k){
  const family=M.fontName(f,k),faces=DATA.fonts[family]||[],i=faces.findIndex(z=>z[2]===f[k+'Face']?.postscriptName);
  return {family,faces,i,face:faces[i]};
}
function fontControl(f,k,part='both'){
  const {family,face,faces}=faceOf(f,k),name=face?.[0]||f[k+'Face']?.fullName?.slice(family.length).trim()||'Regular';
  return (part==='face'?'':pill('font',family,'','data-key="'+k+'" title="'+esc(family)+'"'))+(part==='family'?'':pill('face',name,'','data-key="'+k+'" '+(faces.length?'':'disabled')));
}
function settings(s,d,v){
  const t=d.theme,f=t.fonts;
  const fontRow=(k,title,text)=>row(k,title,text,fontControl(f,k),'wrap');
  const more=(k,l,h,c='')=>row(k,l,h,toggle(s,k,l),c);
  const title=s.split?(v==='dark'?'Dark theme':'Light theme'):'Theme';
  const tabs=s.split?'<div class="split">'+segment('variant',['Light','Dark'],v==='dark'?'Dark':'Light')+'</div>':'';
  return '<h1>Appearance</h1><p class="subtitle">Choose the colors and fonts you see in the app</p>'+
    '<div class="sectionName">Visual style<span class="spacer"></span>'+tabs+'</div>'+
    row('mode','Color mode','Use light or dark colors, or follow your system setting',['system','light','dark'].map(x=>mini(x,s)).join(''),'mode')+
    row('theme',title,'Start with a preset, then adjust its colors and fonts',
      quiet('import','import','Import '+v+' theme · 导入到模拟器')+quiet('copy','copy','Copy '+v+' theme · 复制主题码')+
      btn('themes','<b class="faceMark">Aa</b><span class="clip">'+esc(DATA.themes[d.codeThemeId].label)+'</span><span class="spacer"></span>'+icon('down'),'pill neutral','id="themeButton"'),'wrap')+
    row('accent','Accent','Set the color for highlights and selected controls',pill('accent',t.accentSource==='chatgpt'?'Default':'Custom','neutral')+tint('accent',t.accent))+
    row('surface','Background','Set the color behind app content',tint('surface',t.surface))+
    row('ink','Foreground','Choose the main text color',tint('ink',t.ink))+
    row('font','Font','Set the font for menus and controls',fontControl(f,'ui','family'),'end')+
    '<div class="advHead">'+btn('advanced','Advanced '+icon(advanced?'down':'right'),'','aria-expanded="'+advanced+'" aria-controls="advanced"')+btn('defaults','Reset to default')+'</div>'+
    '<div id="advanced" '+(advanced?'':'hidden')+'>'+
    M.slots.map((k,i)=>row(k+'Size',['UI','Content','Code'][i]+' font size','Adjust the base size used for '+['ChatGPT','pages','code across chats and diffs'][i],
      '<input class="num" aria-label="'+k+' font size" data-size="'+k+'" type="number" step="1" min="'+M.sizes[k][0]+'" max="'+M.sizes[k][1]+'" value="'+s[k]+'"><span class="unit">px</span>','big'+(i===2?' end':''))).join('')+
    row('motion','Reduce motion','Reduce animations or match your system',segment('motion',['System','On','Off'],s.motion),'big pad')+
    more('split','Separate light and dark modes','Choose a theme, colors, and font for each','big end')+
    row('ui','UI font style','Adjust the weight and style of interface text',fontControl(f,'ui','face'),'begin')+
    fontRow('content','Content font','Set the font for chat messages and pages')+
    fontRow('code','Code font','Set the font for code')+
    row('translucent','Translucent sidebar','Let the background show through the sidebar',toggle({glass:!t.opaqueWindows},'glass','Translucent sidebar'))+
    row('contrast','Contrast','Adjust how strongly text and controls stand out from the background',
    '<input type="range" id="contrast" min="0" max="100" value="'+t.contrast+'" aria-label="Contrast"><input id="contrastValue" value="'+t.contrast+'" type="number" min="0" max="100" aria-label="Contrast value">','end')+
    more('smart','Smart punctuation','Automatically format quotes, dashes, ellipses, arrows, and math symbols as you type','begin')+
    more('wide','Full width pages','Use the full page width, just for you','big end')+
    more('stream','Streamer Mode','Hide sensitive settings and mask passwords, API keys, emails, IP addresses, and phone numbers in threads','begin spaced')+
    row('marker','Diff markers','Show changes using colors or +/− markers',segment('marker',['Color','+/−'],s.marker),'big')+
    more('pointer','Use pointer cursors','Change the cursor to a pointer when hovering over interactive elements','big')+
    more('spell','Spell check','Underline misspelled words as you type','big')+
    row('dock','Dock icon','Choose the icon the app will use in the dock',['sun','code','chat'].map((ic,i)=>btn('dock','<i>'+icon(ic)+'</i>','dock','data-id="'+i+'" aria-label="预览图标 '+(i+1)+'" aria-pressed="'+(s.dock===i)+'"')).join(''),'big')+
    more('smooth','Font smoothing','Use native macOS font anti-aliasing','big end')+
    '<div class="extra">模拟器工具 · 独立调节语义色与侧栏材质</div>'+
    row('diffAdded','Added lines','新增行和代码字符串',tint('diffAdded',t.semanticColors.diffAdded))+
    row('diffRemoved','Removed lines','删除行',tint('diffRemoved',t.semanticColors.diffRemoved))+
    row('skill','Skills','技能名与关键字',tint('skill',t.semanticColors.skill))+
    row('glass','侧栏材质','本地预览 · 主题码只携带半透明开关',btn('material','玻璃外观 '+icon('right'),'pill'))+
    '<div class="extra">输入、隐私遮罩、页面宽度与 Dock 图标仅在样例中演示。请勿输入敏感资料。</div></div>';
}
function searchResults(q){
  const a=[['Theme','theme'],['Dark theme','dark'],['Light theme','light'],['Improve the model for everyone','data'],['Separate light and dark modes','split']];
  const other=[['Accent · 强调色','accent'],['Background · 背景','surface'],['Foreground · 文字颜色','ink'],['Font · 字体','font'],['UI font size · 字号','uiSize'],['Content font size · 字号','contentSize'],['Code font size · 字号','codeSize'],['Reduce motion','motion'],['UI font style · 字形','ui'],['Content font · 字体','content'],['Code font · 字体','code'],['Translucent sidebar · 透明侧栏','translucent'],['Contrast · 对比度','contrast'],['Smart punctuation','smart'],['Full width pages','wide'],['Streamer Mode','stream'],['Diff markers','marker'],['Use pointer cursors','pointer'],['Spell check','spell'],['Dock icon','dock'],['Font smoothing','smooth'],['Added lines · 增删色','diffAdded'],['Skills · 语义色','skill'],['玻璃外观','glass']];
  const query=q.trim().toLowerCase();
  const results=query==='theme'||query==='主题'?a:[...a,...other].filter(([l])=>l.toLowerCase().includes(query));
  return results.map(([l,k])=>btn('jump',icon(k==='data'?'shield':'sun')+'<span>'+l+'<small>'+(k==='data'?'Data controls':'Appearance')+'</small></span>','result','data-key="'+k+'"')).join('')||'<div class="group">没有匹配项 · 试试 font 或 contrast</div>';
}
function quick(s){
  const t=active(s).theme;
  return '<div class="utility" id="quick"><div class="fast quickMode">'+btn('themes',esc(DATA.themes[active(s).codeThemeId].label)+' ∨','familyName')+segment('variant',['Light','Dark'],current(s)==='dark'?'Dark':'Light')+'</div>'+
    '<div class="fast">'+['accent','surface','ink'].map((k,i)=>btn('color',dot(t[k])+['强调','背景','文字'][i],'','data-color="'+k+'" data-quick="1"')).join('')+'</div>'+
    '<div class="fast fonts">'+M.slots.map((k,i)=>btn('font',['界面字体','正文字体','代码字体'][i]+'<small>'+esc(M.fontName(t.fonts,k))+'</small>','','data-key="'+k+'"')).join('')+'</div>'+
    '<label>对比度<input id="quickContrast" type="range" min="0" max="100" value="'+t.contrast+'"><output>'+t.contrast+'</output></label></div>';
}
function side(view,q,s){
  if(view==='settings')return btn('view',icon('back')+'Back to app','back')+'<div class="find focus">'+icon('search')+'<input value="'+esc(q)+'" id="find" placeholder="Search settings" aria-label="Search settings">'+quiet('clear','clear','清空搜索')+'</div><div id="results">'+searchResults(q)+'</div>';
  return btn('new',icon('edit')+'New chat','back')+btn('view',icon('sun')+'Settings · Appearance')+
    '<div class="group">Projects</div>'+btn('scene',icon('folder')+'Theme Studio','','data-key="chat"')+
    [['chat','chat','试读一段中英对话'],['code','code','Review changes'],['page','page','Reading notes']].map(([k,ic,t])=>btn('scene',icon(ic)+t,scene===k?'current':'','data-key="'+k+'"')).join('')+quick(s);
}
function codeBlock(d){
 const t=d.theme;
 return '<div class="block"><header>TypeScript '+quiet('copycode','copy','复制示例代码')+'</header><pre id="typeSample"><span class="kw">const</span> theme <span class="op">=</span> {\n  surface: <span class="st">"'+t.surface+'"</span>,\n  accent:  <span class="st">"'+t.accent+'"</span>,\n  contrast: <span class="op">'+t.contrast+'</span>\n};</pre></div>';
}
function diffBlock(d,s){
 const mark=s.marker!== 'Color';
 return '<div class="block"><header>src/theme.ts <span><b class="st">+1</b>　<b class="rm">−1</b></span></header><pre class="'+(mark?'marks':'')+'">  <span class="kw">export const</span> colors = {\n<span class="diffLine old"><b class="rm">'+(mark?'−':' ')+'</b>   accent: "#8F9B72",</span><span class="diffLine new"><b class="st">'+(mark?'+':' ')+'</b>   accent: "'+d.theme.accent+'",</span>  };</pre></div>';
}
function article(s,d){
  const head=scene==='code'?'<div class="bubble">Review the changes in theme.ts</div><h2>Review changes</h2><p>1 file changed　<span class="st">+1</span>　<span class="rm">−1</span></p>'+diffBlock(d,s)+'<h3>Updated file</h3>'+codeBlock(d):
  scene==='page'?'<h2>Notes on light · 光线笔记</h2><p>The most revealing part of a room is often the light around its edges.</p><hr><h3>一扇朝北的窗</h3><p>清晨的光从窗纱间漏下来。木桌边缘投下一条很轻的影子，昨日读了一半的书，还摊在那一页。</p><p>试读时，先看一整行文字，再停在 <b>粗体</b> 与 <i>斜体之间</i>。一行能放多少字，决定了视线多久需要返回左边。</p><p>0123456789 · Aa Bb Qq — “Quiet mornings”</p>':
  scene==='new'?'<h2>What can I help with?</h2><p>在下方试写一段话，检查气泡与输入框的效果。</p>':
  '<div class="bubble">帮我看看这套颜色在长对话里的效果。</div><h2>先看一段正文</h2><p>夜深了，窗外还有一点风。换一套配色，看看能否轻松分清正文、次要说明和 <span class="op">高亮文字</span>。在小字号下也试试 <b>加粗</b> 和 <i>italic</i>。</p><p>Small details matter. The quick brown fox jumps over the lazy dog.</p>'+codeBlock(d)+'<h3>代码审阅</h3>'+diffBlock(d,s);
  const text=x=>esc(s.stream?x.replace(/[\w.+-]+@[\w.-]+\.[a-z]+|(?:\d{1,3}\.){3}\d{1,3}|\d{7,}/ig,'••••••'):x);
  return head+'<p class="hint">'+text('studio@example.test')+' · '+esc(DATA.themes[d.codeThemeId].label)+' · '+s.content+' px</p>'+
    messages[scene].map(m=>'<div class="bubble">'+text(m)+'</div><p>'+text(m)+'</p>').join('');
}
function preview(s,d){
  return '<div class="previewTop">'+btn('view',icon('back')+' Appearance')+'<div class="tabs">'+[['chat','对话'],['code','代码'],['page','页面']].map(([k,l])=>btn('scene',l,scene===k?'chosen':'','data-key="'+k+'"')).join('')+'</div></div>'+
    '<div id="article" class="'+(scene==='page'&&s.wide?'wide':'')+'">'+article(s,d)+'</div>'+
    '<div class="composer"><div class="compose"><textarea rows="2" spellcheck="'+s.spell+'" id="message" placeholder="Ask anything" aria-label="试写内容">'+esc(drafts[scene]||'')+'</textarea><div class="bar">'+quiet('new','plus','新建试写')+'<span>Codex</span><span class="spacer"></span><span>Local preview</span>'+quiet('send','send','预览消息').replace('class="quiet"','class="primary"')+'</div></div><div class="caption">仅在本机试排 · 用同一段话对比双方文字 · 切换场景保留本次输入</div></div>';
}
