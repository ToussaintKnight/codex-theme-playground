/* The portable edition can copy a string on request. It has no native bridge. */
const busy=false;
async function request(op,params){
  if(op!=='copy')throw Error('Use the desktop edition for this action.');
  const text=params.text;
  try{if(navigator.clipboard){await navigator.clipboard.writeText(text);return}}catch{}
  const field=document.createElement('textarea');
  field.value=text;field.setAttribute('readonly','');field.style.cssText='position:fixed;top:5px;left:5px;opacity:.01';
  (modal.open?body:document.body).append(field);field.select();
  try{if(!document.execCommand('copy'))throw Error('Copy manually')}finally{field.remove()}
}
function applyDialog(){
  const d=clone(active());editing=d;
  show('导出主题',themeSummary(d)+
   '<p>复制后在客户端设置里打开 Appearance，选择 <strong>'+ (d.variant==='light'?'Light':'Dark')+'</strong>。点击 Theme 行的向下箭头，粘贴后选择 Import theme。</p>'+
   '<div class="bar">'+btn('copy','复制主题码','primary')+btn('close','返回预览','outline')+'</div>'+
   '<textarea id="outputCode" readonly aria-label="Theme code" spellcheck="false">'+esc(M.encode(d))+'</textarea>'+
   '<p>字号和玻璃细调不随主题码导入。请先保存旧主题码，以便恢复。</p><p>如导入后仍显示旧主题，请先保存工作，切回 Codex（ChatGPT 桌面端），按 ⌘Q 完全退出后再打开。仅刷新或关闭窗口无效。</p><p id="status" role="status"></p>');
  $('#outputCode').onclick=e=>e.currentTarget.select();
}
