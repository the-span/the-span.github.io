import {previewLink} from './language.js?v=2'
import {places,verses} from './places.js'
import {artID,cardLink,checkNote,hourNames,seasonNames} from './postcards.js'
import {icon} from './icons.js'
export function decorate(container,m,lang,note=''){
 const i=m.place,l=m.light
 const title=places[i][0][lang]
 const line=l?[seasonNames[l[0]][lang],hourNames[l[1]][lang]].join(' · '):places[i][1][lang]
 container.innerHTML='<img class="view" width="886" height="443"><div class="dispatch"><div><span class="dateline"></span><strong></strong><div class="inscription" dir="auto"></div></div><img class="seal" alt="" src="/seal.svg"></div>'
 const img=container.querySelector('.view')
 img.src='/views/'+artID(m)+'.jpg';img.alt=title+' · '+line
 container.querySelector('strong').textContent=title
 container.querySelector('.dateline').textContent=line
 container.querySelector('.inscription').textContent=note||(l?verses[i*4+l[0]][lang]:'')
}
export function compose(root,state){
 const w=(en,ru)=>state.lang?ru:en
 if(!state.levels.some(Boolean)){root.textContent=w('Add a sound before making a postcard.','Для открытки выбери хотя бы один звук.');return}
 root.innerHTML='<div class="postprint"></div><label class="salute" for="greeting"></label><input id="greeting" type="text" maxlength="100" autocomplete="off" dir="auto"><p class="disclosure"></p><div class="dispatchActions"></div><div class="poststatus" role="status"></div><input id="urlCopy" type="text" readonly hidden><a id="openPreview" target="_blank" rel="noopener noreferrer"></a>'
 const q=s=>root.querySelector(s),field=q('#greeting'),status=q('.poststatus'),fallback=q('#urlCopy')
 q('.salute').textContent=w('A few words, if you like','Пара слов, если хочется')
 field.placeholder=w('I saved you a seat by the water.','Я оставил тебе место у воды.')
 q('.disclosure').textContent=w('Anyone with the link can see your note and hear this mix. Your record shelf stays private.','По ссылке будут доступны записка и этот микс. Твоя полка останется личной.')
 fallback.setAttribute('aria-label',w('Postcard link','Ссылка на открытку'))
 const preview=q('#openPreview')
 preview.textContent=w('Preview in a new tab','Предпросмотр в новой вкладке')
 decorate(q('.postprint'),state,state.lang)
 const ins=q('.inscription'),verse=ins.textContent
 const add=(name,caption,fn)=>{
  const b=document.createElement('button');b.innerHTML=icon(name);b.append(caption);b.onclick=fn
  q('.dispatchActions').append(b);return b
 }
 let shareURL
 function manual(url){
  if(!url||url!==shareURL)return
  fallback.hidden=false;fallback.value=url;fallback.focus();fallback.select()
  status.textContent=w('Select the link and copy it.','Выдели ссылку и скопируй её.')
 }
 const copy=add('copy',w('Copy link','Скопировать ссылку'),async()=>{
  const url=shareURL,selected=artID(state)
  try{
   await navigator.clipboard.writeText(url);counted('copy',selected)
   if(url===shareURL){status.textContent=w('Link copied','Ссылка скопирована');status.scrollIntoView({block:'nearest'})}
  }catch{manual(url)}
 })
 copy.className='primary'
 if(navigator.share)add('share',w('Share','Поделиться'),async()=>{
  const url=shareURL,selected=artID(state)
  try{await navigator.share({title:w('A sound postcard · The Span','Звуковая открытка · The Span'),url});counted('share',selected)}
  catch(e){if(e.name!=='AbortError')manual(url)}
 })
 field.oninput=()=>{
  const v=field.value.trim(),ok=checkNote(v)
  ins.textContent=v||verse;fallback.hidden=true;status.textContent=ok?'':w('Please use plain text.','Используй простой текст.')
  shareURL=ok?cardLink(state,v):null
  if(ok)preview.href=previewLink(shareURL,state.lang)
  else preview.removeAttribute('href')
  for(const b of root.querySelectorAll('button'))b.disabled=!ok
 }
 field.oninput()
}

function counted(kind,scene=artID(state)){window.dispatchEvent(new CustomEvent("span-action",{detail:{kind,scene}}))}
