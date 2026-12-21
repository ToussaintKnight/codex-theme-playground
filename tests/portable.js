const result={errors:window.__errors};
function check(name,value){if(!value)throw Error(name);result[name]=true}
try{
  check("ready",document.body.dataset.ready==="true");
  const text=(s,t)=>{s.value=t;s.dispatchEvent(new Event('input',{bubbles:true}))};
  const click=selector=>document.querySelector(selector).click();
  check("noNative",!bridge&&document.querySelectorAll('script[src]').length===0);
  click('[data-do=palette]');
  check("library",document.querySelectorAll('.card').length===72);
  click('[data-id="09"]');
  check('pick',M.match(active()).id==='09');
  click('[data-do=import]');check("noRead",!document.querySelector('[data-do=read]'));
  text(document.querySelector('#inputCode'),M.encode(M.initial().light));click('[data-do=accept]');
  check('imported',current()==='light');click('[data-do=undo]');
  click('[data-do=view]');click('[data-key=code][data-do=scene]');
  check('diff',!!document.querySelector('.diffLine'));
  click('[data-do=apply]');
  check('copyable',M.decode(document.querySelector('#outputCode').value).theme.surface===active().theme.surface);
  check('relaunchHint',document.querySelector('#body').textContent.includes('⌘Q')&&!document.querySelector('#restartGuide'));
  check('safe',!document.querySelector('[data-do=direct]'));
  click('#modal [data-do=close]');
  check('noClip',document.body.scrollWidth<=innerWidth&&document.querySelector('#main').scrollWidth<=document.querySelector('#main').clientWidth);
  const rail=document.querySelector('#side').getBoundingClientRect();
  check('railFit',[...document.querySelectorAll('#side button,#side output')].every(el=>el.getBoundingClientRect().right<=rail.right+1));
  result.lang=document.documentElement.lang;
}catch(e){result.fail=String(e);result.where=e.stack}
return result;
