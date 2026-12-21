'use strict';
const M=themeModel(DATA), clone=M.clone, storageKey='codex-theme-playground.local.2';
const media=matchMedia('(prefers-color-scheme: dark)');
const systemMode=()=>media.matches?'dark':'light';
const bridge=window.webkit?.messageHandlers?.studio;
const request=async (op,params={})=>{
 if(!bridge)throw Error('请用本机 Codex Theme Playground.app 打开。');
 const reply=await bridge.postMessage({op,...params});
 if(reply?.error)throw Error(reply.error); return reply;
};
let state=M.initial(),original=M.initial(),saved=[],undo=[],redo=[],view='settings',scene='chat',advanced=true,query='theme',clean=false,comparing=false,gesture=null,dialogCancel=null,toastTimer,glassControls;
let messages={chat:[],code:[],page:[],new:[]},drafts={},scrolls={settings:0},editing=null;
let modal=$('#modal'),body=$('#body'),main=$('#main');
const current=(s=state)=>s.mode==='system'?systemMode():s.mode;
const active=(s=state)=>s[current(s)];
function notice(msg){
  if(modal.open){let t=$('#status');if(!t){t=document.createElement('p');t.id='status';t.setAttribute('role','status');body.append(t)}t.textContent=msg;t.className='warn';t.scrollIntoView({block:'nearest'});return}
  const el=$('#toast');el.textContent=msg;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,3200);
}
function readStore(){
 try{
   const x=JSON.parse(localStorage.getItem(storageKey)||'null');
   if(!x){if(systemMode()==='dark')state.mode=original.mode='system';return;}
   if(!M.validState(x.state)||!M.validState(x.original))throw Error();
   state=x.state;original=x.original;saved=x.saved.filter(z=>M.validState(z.state)).slice(0,36);
   undo=(x.undo||[]).filter(z=>M.validState(z.state)).slice(-20);
 }catch{notice('未能读取上次草稿，已打开截图方案。')}
}
function persist(){
 try{
   const payload={state,original,saved,undo:undo.slice(-20)};
   localStorage.setItem(storageKey,JSON.stringify(payload));return true;
 }catch{notice('本地保存失败，请先复制主题码。');return false}
}
function remember(before,label){
 if(JSON.stringify(before)===JSON.stringify(state))return;
 undo.push({state:before,label}); if(undo.length>80)undo.shift(); redo=[];persist();
}
function change(label,mutate,full=true){
  finishGesture();const before=clone(state);
  try{mutate(state,active());if(!M.validState(state))throw Error('请检查输入值。');remember(before,label)}
  catch(e){state=before;notice(e.message)}
  if(full)render();else paint(state);
}
function finishGesture(){
 if(!gesture)return;
 const {before,label}=gesture;gesture=null;remember(before,label);refreshTools();
}
function historyMove(back){
 finishGesture();const from=back?undo:redo,to=back?redo:undo;
 if(!from.length)return;
 const x=from.pop();to.push({state:clone(state),label:x.label});state=clone(x.state);
 render();persist();notice((back?'已撤销 · ':'已重做 · ')+x.label);
}
function foreground(c){return M.ratio(c,'#000000')>M.ratio(c,'#ffffff')?'#000000':'#ffffff'}
function renderFont(t,k,prefix){
 const {family,face}=faceOf(t.fonts,k);
 const def=k==='code'?'ui-monospace, Menlo, monospace':'-apple-system, system-ui, sans-serif';
 const allowed=/^(ui-monospace|system-ui|sans-serif|serif|monospace)$/;
 const normal=family==='System'?def:(allowed.test(family)?family:JSON.stringify(family))+', '+def;
 const style=document.documentElement.style;
 const post=face?.[2];
 if(post&&document.fonts&&typeof FontFace!=='undefined'&&!loaded.has(post)){
   try{const font=new FontFace('Studio '+post,'local('+JSON.stringify(post)+')');document.fonts.add(font);font.load().catch(()=>{});loaded.add(post)}catch{}
 }
 const wt=face?([100,100,200,300,400,400,500,500,600,700,800,800,900,900,900,900][face[3]]||400):400;
 style.setProperty('--'+prefix+'f',(post?JSON.stringify('Studio '+post)+', ':'')+normal);
 style.setProperty('--'+(prefix==='ui'?'':prefix)+'weight',post?'400':String(wt));
 style.setProperty('--'+(prefix==='ui'?'f':prefix)+'style',post?'normal':face?.[4]?'italic':'normal');
}
const loaded=new Set();
function paint(s){
 const d=active(s),t=d.theme,style=document.documentElement.style,ratio=M.ratio(t.ink,t.surface),a=t.accent;
 style.colorScheme=current(s);style.setProperty('--cursor',s.pointer?'pointer':'default');
 const c=t.contrast;
 const vars={ink:t.ink,surface:t.surface,accent:a,on:foreground(a),link:M.ratio(a,t.surface)>=2.35?a:t.ink,added:t.semanticColors.diffAdded,removed:t.semanticColors.diffRemoved,skill:t.semanticColors.skill,
  ui:s.ui+'px',code:s.code+'px',content:s.content+'px',soft:(42+c*.30)+'%',hair:(3+c*.092)+'%',bubble:(7+c*.14)+'%'};
 for(const [k,v] of Object.entries(vars))style.setProperty('--'+k,v);
 renderFont(t,'ui','ui');renderFont(t,'content','c');renderFont(t,'code','m');
 document.body.classList.toggle('rescue',ratio<3);
 document.body.classList.toggle('nosmooth',!s.smooth);
 document.body.classList.toggle('reduced',s.motion==='On'||s.motion==='System'&&matchMedia('(prefers-reduced-motion:reduce)').matches);
 $('#side').classList.toggle('solid',!!t.opaqueWindows||matchMedia('(prefers-reduced-transparency:reduce)').matches);
 $('#side').style.setProperty('--fp-corner','0px');
 const pal=M.match(d);
 $('#paletteName').innerHTML='<span class="chips">'+[t.surface,t.ink,t.accent].map(dot).join('')+'</span><span class="clip">'+(pal?pal.id+' '+esc(pal.zhName):'自选配色')+'</span>'+icon('down');
 $('#sample').innerHTML='<div class="sampleHeader"><span>'+esc(DATA.themes[d.codeThemeId].label)+' · '+(current(s)==='dark'?'Dark':'Light')+'</span><span>'+ratio.toFixed(1)+'∶1</span></div><div class="bubble">看看现在的效果</div><p>Quiet mornings · 一页微光</p><pre><span class="kw">const</span> ink = <span class="st">"'+t.ink+'"</span></pre>';
 if($('#contrast')){$('#contrast').style.setProperty('--val',c+'%');$('#contrast').value=c;if(document.activeElement!==$('#contrastValue'))$('#contrastValue').value=c}
 if($('#quickContrast')){
   $('#quickContrast').value=c;$('#quickContrast').style.setProperty('--val',c+'%');$('#quick output').textContent=c;
   $$('[data-quick]').forEach(el=>el.querySelector('.dot').style.setProperty('--swatch',t[el.dataset.color]));
 }
 for(const b of $$('.tint')){
   const k=b.dataset.color,val=t[k]||t.semanticColors[k]; b.innerHTML=dot(val)+'<span>'+val.toUpperCase()+'</span>';
 }
 if($('#article')&&view==='preview')$('#article').innerHTML=article(s,d);
}
function refreshTools(){
 $('[data-do=undo]').disabled=!undo.length;
 $('[data-do=redo]').disabled=!redo.length;
 $('#viewButton').textContent=view==='settings'?'预览对话':'返回设置';
 $('#utility').hidden=clean;$('#restoreUI').hidden=!clean;
}
const scrollKey=()=>view==='settings'?'settings':scene;
function render(s=state){
 const y=main.scrollTop;
 document.body.classList.toggle('chatMode',view==='preview');
 const leftY=$('#sidebar').scrollTop;$('#sidebar').innerHTML=side(view,query,s);$('#sidebar').scrollTop=leftY;
 $('#settings').hidden=view!=='settings';$('#preview').hidden=view==='settings';
 if(view==='settings')$('#settings').innerHTML=settings(s,active(s),current(s));else $('#preview').innerHTML=preview(s,active(s));
 paint(s);refreshTools();main.scrollTop=y;
}
function navigatorTo(dest,which=scene){
 scrolls[scrollKey()]=main.scrollTop;scene=which;view=dest;render();main.scrollTop=scrolls[scrollKey()]||0;
 document.body.classList.remove('openNav');
}
function compare(on){
 if(modal.open||on===comparing)return;
 comparing=on;$('#compare').textContent=on?'正在看原样':'按住看原样';
 render(on?original:state);
}
function hide(cancel=true){
 const revert=dialogCancel;dialogCancel=null;
 if(modal.open)modal.close();
 if(cancel&&revert)revert();
 modal.className='utility';modal.removeAttribute('style');body.innerHTML='';$('#wall').classList.remove('demo');
}
function show(title,html,cls=''){
 hide();$('#toast').hidden=true;$('#heading').textContent=title;modal.className='utility '+cls;
 body.innerHTML=html;modal.showModal();body.scrollTop=0;
}
function library(history=false){
 const rows=history?[...undo].reverse():saved;
 const list=rows.map((x,i)=>{
   const d=active(x.state),t=d.theme;
   return '<div class="bar">'+btn(history?'recall':'load','<span class="chip" style="background:'+t.surface+';color:'+t.ink+'">Aa '+dot(t.accent)+'</span><span>'+esc(history?'撤销「'+x.label+'」前':x.label)+'<br><small>'+current(x.state)+' · '+esc(DATA.themes[d.codeThemeId].label)+' · '+t.surface+'</small></span>','saved grow','data-id="'+i+'"')+(history?'':btn('del','移除','','data-id="'+i+'"'))+'</div>';
 }).join('');
 show('我的方案','<div class="bar">'+btn('library','收藏',history?'':'active')+btn('history','历史',history?'active':'')+'<span class="spacer"></span>'+btn('save','收藏当前方案','outline')+'</div>'+list+(rows.length?'':'<p>还没有记录。调好后按 ⌘S 收藏，深色和浅色会一起保存。</p>')+'<div class="line">'+btn('baseline','把当前方案设为对比原样','outline')+' '+btn('reset','恢复截图配色','outline')+'</div>');
}
function save(){
 const d=active(),pal=M.match(d);
 show('收藏方案','<p>同时保存深色、浅色、字号和预览选项。最多 36 份，保存在本机。</p><div class="bar"><input class="grow" id="saveName" maxlength="46" value="'+esc((pal?.zhName||DATA.themes[d.codeThemeId].label)+' · '+(saved.length+1))+'">'+btn('store','收藏','primary')+'</div>');
 $('#saveName').select();
}
function showColors(tab='palette',filter=''){
 const d=active(),v=d.variant;
 show(tab==='palette'?'配色库 · '+(v==='dark'?'深色':'浅色'):'Theme · '+(v==='dark'?'Dark':'Light'),
 '<div class="bar">'+[['themes','客户端预设'],['palette','72 套配色'],['syntax','仅代码主题']].map(([k,l])=>btn(k,l,k===tab?'active':'')).join('')+'</div>'+
 '<p>'+({themes:'选用对应模式的预设，联动预设指定的颜色、字体和侧栏。',palette:'仅更换三种主色。保留字体、对比度和代码主题。',syntax:'只更换导出码的 codeThemeId，保留已调好的其他设置。语法预览使用当前语义色。'})[tab]+'</p>'+
 '<div class="bar"><input id="filter" class="grow" type="search" placeholder="搜索编号或名称">'+(tab==='palette'?btn('random','随机试试','outline'):'')+'</div><div class="options" id="options"></div>');
 const items=tab==='palette'?DATA.palettes.slice().sort((a,b)=>a.id.localeCompare(b.id)).map(p=>({id:p.id,label:p.zhName,other:p.name,t:M.palette(d,p).theme,chosen:p.id===M.match(d)?.id})):
 Object.entries(DATA.themes).filter(([,p])=>p[v]).map(([id,p])=>({id,label:p.label,other:id,t:M.preset(d,id).theme,chosen:id===d.codeThemeId}));
 function list(){
   const q=$('#filter').value.toLowerCase().trim();
   $('#options').innerHTML=items.filter(x=>(x.id+' '+x.label+' '+x.other).toLowerCase().includes(q)).map(({id,label,other,t,chosen})=>
     btn('choose','<span class="pick"><span class="bigText">Aa</span><span class="n">'+(chosen?'✓':tab==='palette'?id:dot(t.accent))+'</span></span><span class="name">'+esc(label)+'</span>','card'+(chosen?' sel':''),'data-tab="'+tab+'" data-id="'+id+'" title="'+esc(other)+' · '+t.surface+' · '+t.ink+' · '+t.accent+'" style="--b:'+t.surface+';--c:'+t.ink+';--a:'+t.accent+'"')).join('')||'<p>没有匹配的方案</p>';
 }
 $('#filter').value=filter;$('#filter').oninput=list; list();$('#filter').focus();
}
function fonts(k,faces=false){
 const f=active().theme.fonts,info=faceOf(f,k);
 const labels={ui:'界面',content:'正文',code:'代码'};
 show(labels[k]+(faces?'字形 · '+info.family:'字体'),(faces?'':'<div class="bar"><input type="search" id="fontQuery" class="grow" placeholder="搜索字体">'+btn('fontFilter','中文','','data-filter="6"')+btn('fontFilter','等宽','','data-filter="5"')+'</div>')+
 '<input id="specimen" value="Quiet light · 字里行间" maxlength="48" aria-label="试写样本"><div class="fontList" id="fontList"></div><p>以本机可用字形显示，缺字可能由系统字体补齐。</p>');
 let filter='';
 const list=()=>{
  const q=$('#fontQuery')?.value.trim().toLowerCase()||'';
  const names=faces?info.faces.map((z,i)=>[z[0],info.family,i,z]):['System',...Object.keys(DATA.fonts)].filter(n=>n.toLowerCase().includes(q)&&(!filter||DATA.fonts[n]?.some(a=>a[+filter]))).map(n=>[n,n,null,null]);
  const box=$('#fontList');box.innerHTML=names.map(([name,family,i,z])=>{
   const sel=faces?(info.face?i===info.i:name==='Regular'):family===info.family;
   return btn('setFont','<span>'+(sel?'✓ ':'')+esc(name)+'</span><article>'+esc($('#specimen').value)+'</article>','fontBtn'+(sel?' chosen':''),'data-key="'+k+'" data-name="'+esc(family)+'" '+(faces?'data-id="'+i+'"':''));
  }).join('')||'<p>没有匹配字体</p>';
  [...box.querySelectorAll('article')].forEach((el,i)=>{
    let [,n,,z]=names[i];el.style.fontFamily=n==='System'?'system-ui':JSON.stringify(n);
    if(z){el.style.fontWeight=z[3]>=8?'700':'400';el.style.fontStyle=z[4]?'italic':'normal';
      if(typeof FontFace!=='undefined'){try{const name='Studio '+z[2];if(!loaded.has(z[2])){const ff=new FontFace(name,'local('+JSON.stringify(z[2])+')');document.fonts.add(ff);ff.load().catch(()=>{});loaded.add(z[2])}el.style.fontFamily=JSON.stringify(name)+','+el.style.fontFamily;el.style.fontWeight='400';el.style.fontStyle='normal'}catch{}}
  }});
 };
 if(!faces){$('#fontQuery').oninput=list;$('#fontQuery').focus();$$('[data-do=fontFilter]').forEach(b=>b.onclick=()=>{
  filter=b.dataset.filter===filter?'':b.dataset.filter;
  $$('[data-do=fontFilter]').forEach(x=>x.classList.toggle('active',x.dataset.filter===filter));list()})}
 $('#specimen').oninput=()=>$$('.fontBtn article').forEach(a=>a.textContent=$('#specimen').value);
 list();$('.fontBtn.chosen')?.scrollIntoView({block:'nearest'});
}
function rgbToHsv(x){
 const [r,g,b]=x.slice(1).match(/../g).map(v=>parseInt(v,16)/255);
 const v=Math.max(r,g,b),d=v-Math.min(r,g,b);
 return [d?60*((v===r?(g-b)/d+6:v===g?(b-r)/d+2:(r-g)/d+4)%6):0,v?d/v:0,v];
}
function hsvToHex(h,s,v){
 return '#'+[5,3,1].map(n=>{const k=(n+h/60)%6;return Math.round((v-v*s*Math.max(0,Math.min(k,4-k,1)))*255).toString(16).padStart(2,'0')}).join('').toUpperCase();
}
function picker(key,b){
 const before=clone(state),d=active(),t=d.theme,host=Object.hasOwn(t.semanticColors,key)?t.semanticColors:t;
 let [h,s,v]=rgbToHsv(host[key]);
 const starts=host[key],bounds=b.getBoundingClientRect();
 const label=({accent:'Accent',surface:'Background',ink:'Foreground',diffAdded:'Added lines',diffRemoved:'Removed lines',skill:'Skills'})[key];
 const swatches=[starts,'#8bb0f5','#a5d6bc','#d0de99','#f7cf8d','#ec9688','#d5b3f1','#ffffff','#171819'];
 show(label,'<div id="xy" role="group" tabindex="0" aria-label="方向键调饱和度与明度"><i id="knob"></i></div><input type="range" id="hue" min="0" max="360" aria-label="色相"><div class="bar">'+swatches.map(c=>btn('swatch','','sw','data-hex="'+c+'" style="--x:'+c+'" title="'+c+'"')).join('')+'</div>'+
 '<div class="bar"><span id="chosenColor"></span><input id="hex" maxlength="7" aria-label="HEX" spellcheck="false"><span id="ratio"></span></div><div class="bar">'+btn('close','取消')+'<span class="spacer"></span>'+btn('done','完成','primary')+'</div>','pickColor');
 const clamp=(x,max=1)=>Math.max(0,Math.min(max,x));
 const pos=(x,y)=>{modal.style.left=clamp(x,innerWidth-modal.offsetWidth-24)+12+'px';modal.style.top=clamp(y-33,innerHeight-modal.offsetHeight-57)+45+'px'};
 pos(bounds.left<modal.offsetWidth+50?bounds.right+4:bounds.left-modal.offsetWidth-35,bounds.top-90);
 const header=$('#modal header');header.style.cursor='move';
 header.onpointerdown=e=>{if(e.target.closest('button'))return;const r=modal.getBoundingClientRect();header.setPointerCapture(e.pointerId);const dx=e.clientX-r.left,dy=e.clientY-r.top;header.onpointermove=ev=>pos(ev.clientX-dx-12,ev.clientY-dy-12)};
 header.onlostpointercapture=()=>header.onpointermove=null;
 const xy=$('#xy'),hex=$('#hex');
 const display=(val,keep=false)=>{
  if(!keep)hex.value=val.toUpperCase();
  $('#xy').style.setProperty('--hue',h);$('#knob').style.left=s*100+'%';$('#knob').style.top=(1-v)*100+'%';$('#hue').value=h;
  $('#chosenColor').innerHTML=dot(val);$('#ratio').textContent=M.ratio(key==='surface'?t.ink:val,t.surface).toFixed(2)+'∶1';$('[data-do=done]').disabled=false;
 };
 const update=(val=hsvToHex(h,s,v),keep=false)=>{host[key]=val;if(key==='accent')t.accentSource='custom';display(val,keep);paint(state)};
 const move=e=>{const r=xy.getBoundingClientRect();s=clamp((e.clientX-r.left)/r.width);v=1-clamp((e.clientY-r.top)/r.height);update()};
 xy.onpointerdown=e=>{xy.setPointerCapture(e.pointerId);move(e)};xy.onpointermove=e=>{if(xy.hasPointerCapture(e.pointerId))move(e)};
 xy.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();const step=e.shiftKey ? .1 : .01;s=clamp(s+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')));v=clamp(v+step*((e.key==='ArrowUp')-(e.key==='ArrowDown')));update()};
 $('#hue').oninput=e=>{h=Number(e.target.value);update()};
 hex.oninput=()=>{const val='#'+hex.value.trim().replace(/^#/,'');if(!M.hex.test(val)){$('[data-do=done]').disabled=true;$('#ratio').textContent='六位色值';return} [h,s,v]=rgbToHsv(val);update(val.toUpperCase(),true)};
 $$('[data-do=swatch]').forEach(x=>x.onclick=()=>{[h,s,v]=rgbToHsv(x.dataset.hex);update(x.dataset.hex)});
 const tidy=()=>{header.onpointerdown=header.onpointermove=null;header.style.cursor=''};
 dialogCancel=()=>{tidy();state=before;render()};
 $('[data-do=done]').onclick=()=>{tidy();hide(false);remember(before,label);render()};
 display(starts);
}
function importDialog(){
 show('Import theme','<p>粘贴主题码只替换对应模式，保留另一模式与字号。读取本机则同时载入已有的深浅主题、模式和字号。</p><div class="bar"><textarea id="inputCode" spellcheck="false" maxlength="50000" placeholder="codex-theme-v1:…"></textarea></div><div class="bar">'+btn('read','读取本机当前主题','outline')+'<span class="spacer"></span>'+btn('close','取消')+btn('accept','在模拟器中试用','primary','disabled')+'</div><p id="importInfo"></p>');
 const box=$('#inputCode'),info=$('#importInfo'),ok=$('[data-do=accept]');
 const test=()=>{ok.disabled=true;try{const d=M.decode(box.value);info.textContent=DATA.themes[d.codeThemeId].label+' · '+d.variant+' · '+d.theme.surface+' / '+d.theme.ink+' / '+d.theme.accent;ok.disabled=false}catch(e){info.textContent=box.value?e.message:''}};
 box.oninput=test;box.focus();ok.onclick=()=>{const q=M.decode(box.value);hide();change('导入 '+q.variant,s=>{s[q.variant]=q;s.mode=q.variant});notice('已导入模拟器 · '+q.variant)};
}
function showMaterial(){
 if(active().theme.opaqueWindows)return notice('请先打开 Translucent sidebar。');
 if(matchMedia('(prefers-reduced-transparency:reduce)').matches)return notice('系统启用了降低透明度，当前使用实底。');
 show('玻璃外观','<p>临时放入有纹理的模拟背景以便检查磨砂。细调保存在本机，ChatGPT 只接收透明开关。</p><div id="material"></div><div class="bar">'+btn('close','完成','primary')+'</div>');
 $('#wall').classList.add('demo');$('#material').append(glassHost);
}
function themeSummary(d){
 const t=d.theme;
 return '<div class="infoBox"><div class="bar"><strong>'+esc(DATA.themes[d.codeThemeId].label)+'　'+(d.variant==='dark'?'深色 Dark':'浅色 Light')+'</strong><span class="spacer"></span>'+[t.surface,t.ink,t.accent].map(x=>dot(x)+esc(x.toUpperCase())).join('　')+'</div><p>'+M.slots.map((k,i)=>['界面','正文','代码'][i]+' '+esc(t.fonts[k+'Face']?.fullName||M.fontName(t.fonts,k))).join('　')+'</p><p>对比度 '+t.contrast+'　'+(t.opaqueWindows?'不透明':'半透明')+'侧栏　文本对比 '+M.ratio(t.ink,t.surface).toFixed(2)+'∶1</p></div>';
}
function applyDialog(){
 const d=clone(active()),code=M.encode(d),dark=d.variant==='dark',ratio=M.ratio(d.theme.ink,d.theme.surface);
 const bad=ratio<1.5;
 show('应用到 ChatGPT',themeSummary(d)+(ratio<4.5?'<p class="warn">'+(bad?'正文与背景过于接近，已暂停直接应用。请先调整。':'文字与背景对比较低，建议先看一下长对话。')+'</p>':'')+
 '<h3>直接应用到此 Mac</h3><p>只修改'+(dark?'深色':'浅色')+'主题和对应的代码配色。下一步会列出改动并要求确认，先备份再保存。写入后需完全退出并重开 Codex（ChatGPT 桌面端），主题才会生效。</p>'+
 '<label><input type="checkbox" id="includeSizes">同时写入全局字号 · 界面 '+state.ui+' / 正文 '+state.content+' / 代码 '+state.code+' px</label>'+
 '<label><input type="checkbox" id="setMode">把颜色模式也切到 '+(dark?'Dark':'Light')+'，关闭跟随系统</label>'+
 '<div class="bar">'+btn('restore','恢复上一次应用','outline')+'<span class="spacer"></span>'+btn('direct','检查并应用…','primary',bad?'disabled':'')+'</div>'+
 '<div class="line"><h3>用客户端的 Import theme 导入</h3><p>复制后在 Settings → Appearance 选 '+(dark?'Dark':'Light')+'，在 Theme 行点击向下箭头，按 ⌘V，再点 Import theme。字号、玻璃细调和其他界面偏好不随主题码导入。</p></div>'+
 '<div class="bar">'+btn('copy','复制主题码','outline')+btn('transfer','复制并打开设置 ↗','outline')+'</div>'+
 '<details><summary>查看完整主题码</summary><textarea readonly id="outputCode" spellcheck="false">'+esc(code)+'</textarea></details><p id="status" role="status"></p>');
 editing=d;
}
let busy=false;
async function commit(restore){
 if(busy)return;
 busy=true;
 const btns=$$('#modal button,#modal input').filter(x=>!x.disabled);btns.forEach(x=>x.disabled=true);
 try{
  const payload=restore?{}:{theme:editing,sizes:$('#includeSizes').checked?Object.fromEntries(M.slots.map(k=>[k,state[k]])):null,mode:$('#setMode').checked};
  const result=await request(restore?'restore':'apply',payload);
  if(result.cancelled){notice('已取消，未写入配置。');return}
  if(result.saved){
    show(restore?'外观已恢复':'主题已写入',
      '<div id="restartGuide" role="status">'+
      '<strong>完全退出并重开客户端后，主题才会生效</strong>'+
      '<p>请先保存工作，等正在运行的任务完成。</p>'+
      '<p>切回 <b>Codex（ChatGPT 桌面端）</b>，按 <kbd>⌘Q</kbd> 完全退出，再重新打开。</p>'+
      '<p>仅刷新页面或关闭窗口不会生效。模拟器可以保持打开。</p></div>'+
      '<div class="bar"><small class="grow">'+esc(result.message)+'</small>'+btn('close','知道了','primary','autofocus')+'</div>',
      'restartNotice');
  }else notice(result.message||'未写入。');
 }catch(e){notice(e.message)}finally{busy=false;btns.forEach(x=>x.disabled=false);if(modal.open&&$('[data-do=direct]')&&M.ratio(editing.theme.surface,editing.theme.ink)<1.5)$('[data-do=direct]').disabled=true}
}
async function copyTheme(launch=false){
 const d=modal.open&&$('#outputCode')?editing:active();
 try{await request('copy',{text:M.encode(d)});notice('已复制 '+d.variant+' 主题码。请在相同模式的 Theme 行导入。');if(launch)await request('settings')}
 catch(e){if(!$('#outputCode'))applyDialog();$('#outputCode').parentElement.open=true;$('#outputCode').select();notice('请按 ⌘C 复制，再到 ChatGPT 设置 → Appearance 导入。')}
}
async function act(action,b){
 const {key,value,id,tab}=b?.dataset||{};
 if(busy||comparing)return;
 switch(action){
 case 'undo':case 'redo':historyMove(action==='undo');break;
 case 'nav':document.body.classList.toggle('openNav');break;
 case 'clean':clean=!clean;refreshTools();break;
 case 'advanced':advanced=!advanced;$('#advanced').hidden=!advanced;b.setAttribute('aria-expanded',advanced);b.innerHTML='Advanced '+icon(advanced?'down':'right');break;
 case 'reset':hide();change('恢复截图方案',()=>{state=M.initial()});notice('已恢复截图方案 · 可撤销');break;
 case 'defaults':change('恢复默认',s=>{const v=current();s[v]=M.defaults(v);Object.assign(s,{ui:14,content:15,code:12,motion:'System',smart:true,wide:false,stream:false,marker:'Color',pointer:false,spell:true,smooth:true,dock:0})});break;
 case 'toggle':change(key,(s,d)=>{if(key==='glass')d.theme.opaqueWindows=!d.theme.opaqueWindows;else s[key]=!s[key]});break;
 case 'mode':change('颜色模式',s=>s.mode=value); break;
 case 'segment':change(key,s=>{if(key==='variant')s.mode=value.toLowerCase();else s[key]=value});break;
 case 'dock':change('图标预览',s=>s.dock=+id);notice('仅预览图标样式，系统 Dock 不会改变。');break;
 case 'view':navigatorTo(view==='settings'?'preview':'settings');break;
 case 'scene':navigatorTo('preview',key);break;
 case 'new':messages.new=[];drafts.new='';navigatorTo('preview','new');$('#message').focus();break;
 case 'send':{
   const x=$('#message').value.trim();if(!x)break;
   messages[scene].push(x);drafts[scene]='';$('#message').value='';$('#article').innerHTML=article(state,active());main.scrollTop=main.scrollHeight;$('#message').focus();break;
 }
 case 'copycode':await request('copy',{text:$('#typeSample').textContent});notice('已复制示例代码');break;
 case 'clear':query='';$('#find').value='';$('#results').innerHTML=searchResults('');$('#find').focus();break;
 case 'jump':{
   if(key==='data'){notice('此处仅模拟外观，不会修改数据与隐私设置。');break}
   if(M.modes.includes(key))change('颜色模式',s=>s.mode=key);
   if(!advanced){advanced=true;render()}
   const target=$('#row-'+(M.modes.includes(key)?'theme':key));document.body.classList.remove('openNav');
   if(target){target.scrollIntoView({block:'center'});if(!document.body.classList.contains('reduced'))target.animate([{backgroundColor:'var(--hover)'},{backgroundColor:'transparent'}],{duration:650})}
   break;
 }
 case 'close':hide();break;
 case 'themes':case 'palette':case 'syntax':showColors(action);break;
 case 'random':{
   hide(); const options=DATA.palettes.filter(p=>p.id!==M.match(active())?.id),p=options[Math.floor(Math.random()*options.length)];
   change(p.zhName,s=>{const v=current();s[v]=M.palette(s[v],p)});notice(p.id+' · '+p.zhName);break;
 }
 case 'choose':{
   hide();change(tab==='palette'?'配色 '+id:DATA.themes[id].label,(s,d)=>{
     if(tab==='syntax')d.codeThemeId=id;
     else s[current()]=tab==='palette'?M.palette(d,DATA.palettes.find(p=>p.id===id)):M.preset(d,id);
   });break;
 }
 case 'color':picker(b.dataset.color,b);break;
 case 'accent':{
   const list=[['Blue','#408cf8'],['Green','#28a677'],['Yellow','#dfae38'],['Pink','#ee7aae'],['Orange','#f5853c'],['Purple','#a187f4'],['Neutral',current()==='dark'?'#ffffff':'#171717']];
   show('Accent','<p>选择基础色或自定色值。保存为自定义色，不改账户强调色偏好。</p><div class="bar">'+list.map(([k,x])=>btn('accentPreset',dot(x)+k,'outline','data-value="'+x+'"')).join('')+btn('custom','Custom…','outline')+'</div>');break;
 }
 case 'accentPreset':hide();change('强调色',(s,d)=>Object.assign(d.theme,{accent:value,accentSource:'custom'}));break;
 case 'custom':hide();picker('accent',$('[data-color=accent]'));break;
 case 'material':showMaterial();break;
 case 'font':case 'face':fonts(key,action==='face');break;
 case 'setFont':hide();change('字体 '+b.dataset.name,(_,d)=>M.setFont(d.theme,key,b.dataset.name,id===undefined?undefined:+id));break;
 case 'library':case 'history':library(action==='history');break;
 case 'save':save();break;
 case 'store':{
   const label=$('#saveName').value.trim();if(!label)return notice('请填写名称。');
   if(saved.length>=36)return notice('收藏已满，请先移除一份。');
   saved.unshift({label,state:clone(state)});hide();if(persist())notice('已收藏「'+label+'」');break;
 }
 case 'del':{
   if(!b.dataset.armed){b.textContent='确认移除';b.dataset.armed='1';break}
   saved.splice(+id,1);persist();library();break;
 }
 case 'baseline':original=clone(state);persist();hide();notice('已设为对比原样。');break;
 case 'recall':case 'load':{
   const z=action==='load'?saved[+id]:[...undo].reverse()[+id];hide();change('取回方案',()=>state=clone(z.state));break;
 }
 case 'import':importDialog();break;
 case 'read':{
   const x=await request('read');if(!x.dark&&!x.light)throw Error('没有可读的自定义主题，请粘贴客户端复制的主题码。');
   const next=clone(state);for(const v of M.modes)if(x[v])next[v]=M.validate(x[v]);Object.assign(next,x.prefs);
   if(!M.validState(next))throw Error('此版本的本机配置需要使用主题码导入。');
   hide();change('读取本机',()=>state=next);notice('已载入本机主题和字号 · 可撤销');break;
 }
 case 'copy':case 'transfer':await copyTheme(action==='transfer');break;
 case 'apply':applyDialog();break;
 case 'direct':case 'restore':await commit(action==='restore');break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 act(b.dataset.do,b).catch(err=>notice(err.message));
});
document.addEventListener('input',e=>{
 const x=e.target;
 if(x.id==='find'){$('#results').innerHTML=searchResults(query=x.value);return}
 if(x.id==='message'){
   if(state.smart&&!e.isComposing&&x.selectionStart===x.value.length)x.value=x.value.replace(/\.\.\.$/,'…').replace(/-->$/,'→').replace(/->$/,'→').replace(/<=$/,'≤').replace(/>=$/,'≥').replace(/--$/,'—');
   drafts[scene]=x.value;return
 }
 if(x.dataset.size||['contrast','contrastValue','quickContrast'].includes(x.id)){
  const k=x.dataset.size,val=x.valueAsNumber;
  if(!x.validity.valid||!Number.isInteger(val))return;
  if(!gesture)gesture={label:k?k+' 字号':'对比度',before:clone(state)};
  if(k)state[k]=val;else active().theme.contrast=val;
  paint(state);
 }
});
function endInput(e){
 const x=e.target;
 if(x.dataset.size||['contrast','contrastValue','quickContrast'].includes(x.id)){
   finishGesture();x.value=x.dataset.size?state[x.dataset.size]:active().theme.contrast;
 }
}
document.addEventListener('change',endInput);document.addEventListener('focusout',endInput);
$('#compare').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);compare(true)};
$('#compare').onlostpointercapture=()=>compare(false);
window.addEventListener('blur',()=>compare(false));
modal.addEventListener('cancel',e=>{e.preventDefault();if(!busy)hide()});
modal.addEventListener('click',e=>{if(e.target!==modal||busy)return;const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide()});
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 const x=e.target,cmd=e.metaKey||e.ctrlKey,key=e.key.toLowerCase();
 if(e.key==='Enter'&&x.id==='message'&&!e.shiftKey){e.preventDefault();act('send');return}
 if(e.key==='Enter'&&(x.dataset.size||x.id==='contrastValue')){x.blur();return}
 if(e.key==='Enter'&&x.id==='saveName'){act('store');return}
 if(e.key==='Enter'&&x.id==='hex'){$('[data-do=done]').click();return}
 if(e.key==='Enter'&&x.id==='find'){$('#results button')?.click();return}
 if(modal.open||busy)return;
 if(e.key==='Escape'){clean=false;refreshTools();document.body.classList.remove('openNav');if(view!=='settings')navigatorTo('settings');return}
 if((e.key===' '&&x.id==='compare')||(!cmd&&key==='o'&&!x.matches('input,textarea'))){e.preventDefault();compare(true);return}
 if(!cmd)return;
 if(x.matches('input,textarea')&&['z','c','x','v','a'].includes(key))return;
 const a={z:e.shiftKey?'redo':'undo',s:'save',r:'random',i:'import',p:'view','\\':'clean',',':'view',Enter:'apply',f:'find'}[e.key==='Enter'?e.key:key];
 if(a){e.preventDefault();if(a==='find'){if(view!=='settings')navigatorTo('settings');if(innerWidth<=780)document.body.classList.add('openNav');$('#find').select()}else act(a)}
});
document.addEventListener('keyup',e=>{if(e.key===' '||e.key.toLowerCase()==='o')compare(false)});
media.addEventListener('change',()=>{if(state.mode==='system'&&!busy){if(modal.open)hide();render()}});
window.addEventListener('pagehide',()=>{if(dialogCancel)dialogCancel();finishGesture()});
$$('[data-icon]').forEach(x=>{x.innerHTML=icon(x.dataset.icon);if(x.title)x.setAttribute('aria-label',x.title)});
const glassHost=document.createElement('div');
FrostedPanel.apply($('#glass'),{cornerRadius:0});
glassControls=FrostedPanelSettings.mount(glassHost,{target:$('#glass'),storageKey:'frosted:codex-theme-playground:sidebar:v1',defaults:{tint:'#34352b',transparency:73,blur:95,grain:5,grainSize:9,highlight:0}});
readStore();render();document.body.dataset.ready='true';
