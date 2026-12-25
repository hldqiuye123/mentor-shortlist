'use strict';
const links = [...document.querySelectorAll('.mail nav a')];
const copies = document.getElementById('copies');
const notice = document.getElementById('notice');
const nameState = document.getElementById('copy-state');
const shareButton=document.getElementById('share-template');
const shareState=document.getElementById('template-state');
const shareLink=document.getElementById('template-link');
let current, generation = 0;
function fit(){
  const fields = document.getElementById(current.hash.slice(1)).querySelectorAll('textarea');
  for(const field of fields){
    field.style.height='auto';
    field.style.height=Math.min(1100,field.scrollHeight+3)+'px';
  }
}
function clearNotice(){
  generation++;
  notice.textContent = nameState.textContent = '';
  shareState.textContent='';
  shareLink.hidden=true;
}
function selectDraft(){
  const found = links.find(a => a.hash === location.hash);
  current = found || current || links[0];
  for (const a of links){
    document.getElementById(a.hash.slice(1)).hidden = a !== current;
    if (a === current) a.setAttribute('aria-current','true');
    else a.removeAttribute('aria-current');
  }
  document.getElementById('back').href = current.hash;
  fit();
  clearNotice();
  if(found) document.getElementById('draft-top').scrollIntoView();
}
window.addEventListener('hashchange',selectDraft);
for(const a of links) a.addEventListener('click',event=>{
  if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  location.replace(a.hash);
  selectDraft();
});
selectDraft();
async function copy(field,label){
  clearNotice();
  const revision = generation;
  const output = field ? notice : nameState;
  let text = field ? field.value.trim() : 'ScholarReach';
  if(field && field.rows===2) text = text.replace(/[\r\n]+/g,' ');
  if(!text){
    output.textContent = label+'为空，请先填写。';
    field.focus();
    return;
  }
  const warning = /[\[\]［］]/.test(text) ? '发信前请替换方括号中的内容。' : '';
  try{
    await navigator.clipboard.writeText(text);
    if(revision===generation) output.textContent = field ? '已复制'+label+'。'+warning : '已复制，去微信搜一搜粘贴即可。';
  }catch{
    if(revision!==generation) return;
    output.textContent = field ? '请手动复制'+label+'。'+warning : '请手动复制：ScholarReach';
    if(field){field.focus();field.select()}
  }
}
document.querySelector('.mail').addEventListener('input',()=>{clearNotice();fit()});
window.addEventListener('resize',fit);
Array.from(copies.children).forEach((button,i)=>{
  button.onclick = ()=>copy(document.getElementById(current.hash.slice(1)).querySelectorAll('textarea')[i],i?'正文':'主题');
});
const copyName = document.getElementById('copy-name');
copyName.onclick = ()=>copy(null);
copies.hidden = copyName.hidden = false;
shareButton.hidden=false;
shareButton.onclick=async ()=>{
  clearNotice();
  const revision=generation;
  // Only share the published address and one of the four static tabs.
  const url=document.querySelector('link[rel="canonical"]').href+current.hash;
  if(navigator.share){
    try{
      await navigator.share({title:current.textContent+' · 英文套磁模板',url});
      return;
    }catch(error){
      if(error.name==='AbortError'||revision!==generation)return;
    }
  }
  try{
    await navigator.clipboard.writeText(url);
    if(revision===generation)shareState.textContent='已复制模板链接，不含你填写的内容。';
  }catch{
    if(revision!==generation)return;
    shareLink.value=url;
    shareLink.hidden=false;
    shareLink.select();
    shareState.textContent='请手动复制链接，不含你填写的内容。';
  }
};
