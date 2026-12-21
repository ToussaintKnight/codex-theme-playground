'use strict';
function preview({pairs,labels,site,other}){
  const el=id=>document.getElementById(id);
  const perPage=12, pages=Math.ceil(pairs.length/perPage);
  let index,mode,page,revision=0;
  function colors(element,theme){
    for(const [name,value] of Object.entries({bg:theme.surface,type:theme.ink,ac:theme.accent,added:theme.semanticColors.diffAdded,removed:theme.semanticColors.diffRemoved})){
      element.style.setProperty('--'+name,value);
    }
  }
  function fragment(){return '#'+pairs[index].id+'-'+mode}
  function readHash(){
    const match=/^#(\d{2,3})-(dark|light)$/.exec(location.hash);
    const i=match?pairs.findIndex(p=>p.id===match[1]):-1;
    select(i<0?pairs.findIndex(p=>p.id==='34'):i,i<0?'dark':match[2],false);
  }
  function drawPage(){
    el('count').textContent=(page+1)+' / '+pages;
    const grid=el('palettes');
    const tiles=pairs.slice(page*perPage,page*perPage+perPage).map((pair,j)=>{
      const i=page*perPage+j;
      const tile=document.createElement('button');
      const text=document.createElement('b'),number=document.createElement('small');
      text.textContent='Aa';number.textContent=pair.id;
      tile.append(text,number);tile.className='tile';
      tile.title=pair.id+' · '+pair.name;
      tile.setAttribute('aria-label',tile.title);
      tile.setAttribute('aria-pressed',i===index);
      colors(tile,pair[mode].theme);
      tile.onclick=()=>{select(i,mode);grid.children[j].focus({preventScroll:true})};
      return tile;
    });
    grid.replaceChildren(...tiles);
  }
  function select(i,v,write=true){
    index=(i+pairs.length)%pairs.length;
    mode=v;page=Math.floor(index/perPage);revision++;
    const pair=pairs[index],{theme,ratio}=pair[mode];
    colors(el('viewer'),theme);
    for(const key of ['light','dark'])el(key).setAttribute('aria-pressed',mode===key);
    el('number').textContent='Nº '+pair.id;
    el('name').textContent=pair.name;
    el('accent').textContent='"'+theme.accent+'"';
    el('ratio').textContent=labels.contrast+' '+ratio+'∶1';
    el('chips').replaceChildren(...[theme.surface,theme.ink,theme.accent].map(value=>{
      const chip=document.createElement('i');chip.style.background=value;chip.title=value;return chip;
    }));
    el('language').setAttribute('href',other+fragment());
    el('status').textContent=labels.hint;
    el('manual').hidden=true;el('manual').value='';
    if(write)history.replaceState(null,'',fragment());
    drawPage();
  }
  async function copy(link){
    const value=link?site+fragment():pairs[index][mode].code;
    const current=++revision;
    el('manual').hidden=true;
    try{
      await navigator.clipboard.writeText(value);
      if(current===revision)el('status').textContent=link?labels.linkCopied:labels.copied;
    }catch{
      if(current!==revision)return;
      el('status').textContent=labels.fallback;
      const box=el('manual');box.hidden=false;box.value=value;box.focus();box.select();
    }
  }
  for(const key of ['light','dark'])el(key).onclick=()=>select(index,key);
  el('prev').onclick=()=>{page=(page+pages-1)%pages;drawPage()};
  el('next').onclick=()=>{page=(page+1)%pages;drawPage()};
  el('shuffle').onclick=()=>select(index+1+Math.floor(Math.random()*(pairs.length-1)),mode);
  el('copy').onclick=()=>copy(false);
  el('share').onclick=()=>copy(true);
  window.addEventListener('keydown',event=>{
    if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||event.target===el('manual'))return;
    if(!['ArrowRight','ArrowLeft'].includes(event.key))return;
    event.preventDefault();
    const fromTile=event.target.classList.contains('tile');
    select(index+(event.key==='ArrowRight'?1:-1),mode);
    if(fromTile)el('palettes').children[index%perPage].focus({preventScroll:true});
  });
  window.addEventListener('hashchange',readHash);
  readHash();
}
