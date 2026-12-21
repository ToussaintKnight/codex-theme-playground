const $1=x=>document.querySelector(x);
const checks={};function ok(k,v){if(!v)throw Error('FAILED '+k+' / '+JSON.stringify(window.__errors));checks[k]=true}
function click(k,attr=''){let x=$1('[data-do="'+k+'"]'+attr);if(!x||x.disabled)throw Error(k+attr+' missing or disabled');x.click()}
function input(selector,value,commit=false){const x=$1(selector);x.value=value;x.dispatchEvent(new Event('input',{bubbles:true}));if(commit)x.dispatchEvent(new Event('change',{bubbles:true}))}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const frame=()=>JSON.stringify(state);
const mode=v=>click('mode','[data-value="'+v+'"]');
const modalOpen=()=>document.querySelector('dialog').open;
const close=()=>$1('#modal [data-do=close]').click();
const select=(k,id)=>click(k,'[data-id="'+id+'"]');
const toggle=k=>click('toggle','[data-key="'+k+'"]');
if(round===1){
  ok('savedNameAfterReload',saved[0]?.label==='试用 A');
  ok('draftAfterReload',state.ui===13&&state.dark.theme.accent==='#123456');
  ok('glassAfterReload',glassControls.getSettings().grain===46);click('material');$1('.fp-settings-reset').click();
  ok('glassReset',glassControls.getSettings().grain===5&&state.ui===13);close();
  ok('noJavascriptErrors',!window.__errors.length);return {checks,errors:window.__errors};
}
try {
 ok('ready',document.body.dataset.ready==='true');ok('start',state.dark.theme.surface==='#1B1E11'&&state.ui===16);
 const start=frame();
 mode('light');ok('light',active().theme.surface==='#F8F0E5');mode('system');ok('followsSystem',current()===systemMode());
 mode('dark');toggle('split');click('segment','[data-value="Light"]');ok('split',current()==='light'&&!!$1('.split'));mode('dark');toggle('split');
 click('palette');ok('72',document.querySelectorAll('#options .card').length===72);
 input('#filter','黄铜');ok('filterChinese',!!$1('[data-id="34"]'));input('#filter','');select('choose','09');ok('palette',M.match(active()).id==='09');
 click('undo');ok('undo',M.match(active()).id==='34');click('redo');ok('redo',M.match(active()).id==='09');
 click('themes');ok('28themes',document.querySelectorAll('#options .card').length===28);select('choose','github');ok('github',active().codeThemeId==='github');
 click('reset');const before=frame();click('color','[data-color=accent]');input('#hex','123456');ok('live',active().theme.accent==='#123456'&&document.documentElement.style.getPropertyValue('--accent')==='#123456');
 input('#hex','#GZ');ok('badHexDisabled',$1('[data-do=done]').disabled);
 close();ok('cancelRestores',frame()===before);
 const count=undo.length;click('color','[data-color=accent]');input('#hue','222');input('#hex','#123456');click('done');
 ok('oneEdit',undo.length===count+1&&active().theme.accent==='#123456');compare(true);ok('compare',document.documentElement.style.getPropertyValue('--accent')==='#D0DE99');compare(false);
 ok('compareBack',document.documentElement.style.getPropertyValue('--accent')==='#123456');
 mode('light');ok('otherUntouched',active().theme.accent==='#873C50');mode('dark');
 input('#contrast',0,true);ok('contrast0',active().theme.contrast===0);input('#contrastValue',100,true);ok('contrast100',active().theme.contrast===100);
 toggle('glass');ok('opaque',active().theme.opaqueWindows&&$1('#side').classList.contains('solid'));toggle('glass');
 for(const k of ['ui','code','content']){
  click('font','[data-key="'+k+'"]');input('#fontQuery','Times New Roman');click('setFont','[data-name="Times New Roman"]');
  click('face','[data-key="'+k+'"]');select('setFont','1');ok(k+'Italic',active().theme.fonts[k+'Face'].postscriptName==='TimesNewRomanPS-ItalicMT');
 }
 click('font','[data-key="code"]');click('setFont','[data-name="System"]');ok('noOldFace',!active().theme.fonts.codeFace&&active().theme.fonts.code===null);
 input('[data-size=ui]',13,true);input('[data-size=content]',23,true);input('[data-size=code]',14,true);
 ok('sizes',state.ui===13&&state.content===23&&state.code===14);
 input('[data-size=ui]',60,true);ok('range',state.ui===13);
 click('advanced');ok('collapse',$1('#advanced').hidden);click('advanced');
 input('#find','contrast');click('jump','[data-key=contrast]');ok('jump',main.scrollTop>0);
 mode('dark');toggle('stream');toggle('wide');click('segment','[data-value="+/−"]');
 click('view');input('#quickContrast',72,true);ok('livePreviewContrast',active().theme.contrast===72&&$1('#quick output').textContent==='72');click('color','[data-quick][data-color=ink]');input('#hex','#FFFFFF');ok('quickLive',active().theme.ink==='#FFFFFF');close();ok('chat',!$1('#preview').hidden&&$1('#article').innerText.includes('••••••'));
 input('#message','<img src=x> 试写');click('send');ok('safeTyping',$1('#article').textContent.includes('<img src=x>')&&!$1('#article img'));
 click('scene','[data-key=code]');ok('diff',!!$1('.marks'));click('scene','[data-key=page]');ok('wide',$1('#article').classList.contains('wide'));
 click('view');ok('keptScroll',main.scrollTop>0);
 click('save');input('#saveName','试用 A');click('store');ok('saved',saved[0].label==='试用 A');
 const desired=frame();click('random');click('library');select('load','0');ok('loaded',frame()===desired);
 click('import');input('#inputCode','codex-theme-v1:{');ok('badCode',$1('[data-do=accept]').disabled);
 const target=M.initial().light;target.theme.ink='#121212';input('#inputCode',M.encode(target));click('accept');ok('autoVariant',current()==='light'&&active().theme.ink==='#121212'&&state.dark.theme.accent==='#123456');click('undo');
 click('apply');ok('exportFields',M.decode($1('#outputCode').value).theme.accent==='#123456'&&!$1('#outputCode').value.includes('FontSize'));click('copy');await wait(120);
 ok('copied',$1('#status').textContent.includes('已复制'));click('direct');await wait(150);ok('cancelNative',$1('#status').textContent.includes('已取消')&&frame()===desired);close();
 click('material');glassControls.setSettings({grain:46});ok('glassPersist',glassControls.getSettings().grain===46);close();
 click('clean');ok('focusMode',$1('#utility').hidden);click('clean');ok('restoreTools',!$1('#utility').hidden);
 ok('cleanConsole',!window.__errors.length);
 return {checks,reload:true,errors:window.__errors};
} catch(e){return {fail:String(e),stack:e.stack,checks,errors:window.__errors};}
