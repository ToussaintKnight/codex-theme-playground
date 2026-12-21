const box=id=>{const el=document.querySelector(id);if(!el)return null;const {x,y,width,height}=el.getBoundingClientRect();return [x,y,width,height]};
const list=['#side','h1','#settings','.sectionName','#row-mode','#row-theme','#themeButton','#row-ink','.advHead','#row-uiSize','#row-contentSize','#row-codeSize','#row-motion','#row-contrast','#row-smooth','#row-font .pill','#sample','#utility'];
await document.fonts.ready;
const sidebar=document.querySelector('#side');
const clipped=[...sidebar.querySelectorAll('button,input,output')].filter(b=>b.getBoundingClientRect().right>sidebar.getBoundingClientRect().right+1).map(b=>b.getAttribute('data-do')||b.id);

return {clipped,ready:document.body.dataset.ready||false,errors:window.__errors,viewport:[innerWidth,innerHeight],elements:Object.fromEntries(list.map(s=>[s,box(s)])),overflow:[document.body.scrollWidth-innerWidth,document.querySelector('#main').scrollWidth-document.querySelector('#main').clientWidth]};
