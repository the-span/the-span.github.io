import {winter,words} from './winter-scenes.js'
import {locale,home,signature,localize} from './language.js?v=3'
import {encode,decode,artID,checkNote} from './postcards.js'
import {tracks} from './places.js'
import {icon} from './icons.js'
import * as audio from './audio.js'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const solo=Number(document.body.dataset.letter)>=0
let index=Math.max(0,Number(document.body.dataset.letter)),lang=locale()
const drafts=['','',''],levels=winter.map(m=>m.levels.slice())
let incoming='',invalid=false,playing=false,notice='',shareURL='',gain=34
const panel=$('#compose'),note=$('#note')
const w=k=>words[k][lang],current=()=>winter[index],mix=()=>({...current(),levels:levels[index]})
if(solo&&location.hash)try{
 const gift=decode(location.hash.slice(1))
 if(artID(gift)!==artID(current())||gift.levels.some((v,j)=>v&&!current().levels[j]))throw Error()
 incoming=gift.note;levels[index]=gift.levels.slice()
}catch{invalid=true}
function message(key=''){notice=key;$('#status').textContent=key?w(key):''}
function buttonState(){
 $('#listen').innerHTML=icon(playing?'pause':'play')
 $('#listen').append(w(playing?'pause':'play'))
}
function pause(){
 playing=false;audio.stop();buttonState();message()
}
async function toggle(){
 if(playing)return pause()
 if(!gain)return message('silent')
 if(!levels[index].some(Boolean))return message('missing')
 playing=true;buttonState()
 try{
  await audio.begin(levels[index],gain,s=>{
   if(playing&&(!s||s==='partial'))counted('listen')
  if(s==='error'||s==='interrupted')pause()
   message(s)
  })
 }catch{pause();message('error')}
}
function update(){
 if(!levels[index].some(Boolean)){pause();message('missing');return}
 if(playing)audio.update(levels[index],gain)
 else message()
}
function slider(el,x){
 el.value=x;el.style.setProperty('--v',x+'%');el.setAttribute('aria-valuetext',x+'%')
}
function layers(){
 const group=$('#layers');group.replaceChildren()
 current().levels.forEach((v,j)=>{
  if(!v)return
  const label=document.createElement('label'),input=document.createElement('input')
  label.innerHTML='<span><output></output></span>'
  label.firstChild.append(tracks[j][1][lang])
  input.type='range';input.min=0;input.max=100;input.setAttribute('aria-label',tracks[j][1][lang])
  const set=x=>{levels[index][j]=x;label.querySelector('output').value=x+'%';slider(input,x)}
  set(levels[index][j]);input.oninput=()=>{set(+input.value);update()}
  label.append(input);group.append(label)
 })
}
function render(){
 localize(lang)
 const m=current()
 for(const el of all('[data-w]'))el.textContent=w(el.dataset.w)
 $('.brand').href=$('footer a').href=home(lang)
 $('footer a:last-child').href=home(lang)+'studio/'
 $('#library').href=home(lang)+'#soundscapes'
 $('.all').href=home(lang)+'winter/'
 $('h1').textContent=solo?w('intro'):w('heading')
 $('footer em').textContent=signature[lang]
 document.title=(solo?m.title[lang]+' · ':'')+w('heading')+' · The Span'
 $('#folio').textContent='0'+(index+1)+'　/　03'
 $('#before').setAttribute('aria-label',lang?'Предыдущее письмо':'Previous letter')
 $('#after').setAttribute('aria-label',lang?'Следующее письмо':'Next letter')
 $('#scene').src=$('#proof').src='/winter/'+m.slug+'.jpg'
 $('#scene').alt=m.title[lang]
 $('#number').textContent='0'+(index+1)+'　·　'+m.hour[lang]
 $('#name').textContent=m.title[lang]
 $('#verse').textContent=incoming||m.line[lang]
 $('#bad').hidden=!invalid
 $('#sounds').textContent=m.sounds[lang]
 $('#write').innerHTML=icon('post');$('#write').append(w(solo?'reply':'write'))
 $('#volume').setAttribute('aria-label',w('volume'))
 $('#url').setAttribute('aria-label',w('url'))
 $('#close').setAttribute('aria-label',w('close'))
 $('#composeTitle').textContent=w('write')
 all('[data-index]').forEach((el,j)=>{
  el.setAttribute('aria-pressed',String(index===j))
  el.querySelector('span').textContent='0'+(j+1)+'　·　'+winter[j].hour[lang]
  el.querySelector('b').textContent=winter[j].title[lang]
 })
 for(const el of all('[data-lang]'))el.setAttribute('aria-current',el.lang===document.documentElement.lang?'page':'false')
 layers();buttonState();message(notice)
}
for(const a of all('[data-lang]')){
 a.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
  e.preventDefault();lang=Number(a.lang==='ru')
  try{localStorage.setItem('the-span.locale',a.lang)}catch{}
  history.replaceState(null,'',a.href);render()
 }
}
function turn(dir){
 if(solo||panel.open)return
 index=(index+dir+winter.length)%winter.length
 render();update()
}
$('#before').onclick=()=>turn(-1)
$('#after').onclick=()=>turn(1)
document.addEventListener('keydown',e=>{
 if(e.target.closest('input,textarea')||e.metaKey||e.altKey||e.ctrlKey||e.repeat)return
 if(e.key==='ArrowRight')turn(1)
 if(e.key==='ArrowLeft')turn(-1)
})
for(const el of all('[data-index]'))el.onclick=()=>{
 if(solo)return
 index=+el.dataset.index;render();update()
 $('.print').scrollIntoView({block:'center'})
}
$('#listen').onclick=toggle
$('#volume').oninput=e=>{gain=+e.target.value;slider(e.target,gain);update()}
$('#reset').onclick=()=>{levels[index]=current().levels.slice();layers();update()}
function refresh(){
 const value=note.value.trim(),ok=checkNote(value)
 drafts[index]=note.value
 $('#count').textContent=note.value.length+' / 100'
 $('#feedback').textContent=ok?'':w('bad');$('#url').hidden=true
 $('#copy').disabled=$('#share').disabled=!ok
 shareURL=ok?location.origin+'/winter/'+current().slug+'/#'+encode(mix(),value):''
 if(ok)$('#preview').href=home(lang)+'winter/'+current().slug+'/#'+encode(mix(),value)
 else $('#preview').removeAttribute('href')
}
$('#write').onclick=()=>{
 if(!levels[index].some(Boolean))return message('missing')
 note.value=drafts[index];note.placeholder=current().wish[lang];refresh()
 panel.showModal()
}
note.oninput=refresh
$('#suggest').onclick=()=>{note.value=current().wish[lang];refresh();note.focus()}
$('#close').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()}
function fallback(url){
 if(url!==shareURL)return
 const field=$('#url');field.value=url;field.hidden=false;field.focus();field.select()
 $('#feedback').textContent=w('manual')
}
$('#copy').onclick=async()=>{
 const url=shareURL,selected=current().slug
 try{await navigator.clipboard.writeText(url);counted('copy',selected);if(shareURL===url)$('#feedback').textContent=w('copied')}
 catch{fallback(url)}
}
if(navigator.share){
 $('#share').hidden=false
 $('#share').onclick=async()=>{
  const url=shareURL,selected=current().slug
  try{await navigator.share({title:document.title,url});counted('share',selected)}
  catch(e){if(e.name!=='AbortError')fallback(url)}
 }
}
window.addEventListener('pagehide',pause)
if(solo)window.addEventListener('hashchange',()=>location.reload())
slider($('#volume'),gain);render()

function counted(kind,scene=current().slug){window.dispatchEvent(new CustomEvent("span-action",{detail:{kind,scene}}))}
