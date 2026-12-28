import {locale} from './language.js?v=6'
import {greetings} from './postcards.js'
import {begin,update,stop} from './audio.js?v=2'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const ru=document.documentElement.lang==='ru',t=(en,russian)=>ru?russian:en
if(location.pathname.startsWith('/journal/')&&locale()){
 const to=new URL(location.href);to.pathname='/ru'+to.pathname
 location.replace(to)
}
for(const a of all('.editions a'))a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 try{localStorage.setItem('the-span.locale',a.lang)}catch{}
})
if($('article')){
 for(const el of all('[data-js]'))el.hidden=false
 const bar=$('.audio'),label=$('#now'),volume=$('#gain'),sounds=all('.sound')
 const mixes=sounds.map((_,i)=>greetings[0].levels.map((x,k)=>k===0||k===2&&i>=1||k===5&&i===2?x:0))
 let active=-1,epoch=0
 function indicate(i){
  active=i;bar.hidden=i<0
  sounds.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  label.textContent=i<0?'':sounds[i].children[1].textContent
 }
 function pause(){epoch++;stop();indicate(-1)}
 const feedback=$('#feedback')
 const warning=document.createElement('span')
 warning.setAttribute('role','status')
 warning.className='error'
 function status(code){
  const failed=['error','interrupted'].includes(code)
  if(failed||code==='partial'){
   if(active>=0)sounds[active].after(warning)
   if(failed)pause()
   warning.textContent=failed?t('Audio unavailable. Tap to try again.','Звук недоступен. Нажми ещё раз.'):t('Some sounds could not be loaded.','Не все звуки удалось загрузить.')
  }else warning.textContent=''
 }
 sounds.forEach((button,i)=>button.onclick=async()=>{
  if(i===active)return pause()
  const playing=active>=0,token=++epoch
  indicate(i)
  try{
   if(playing)update(mixes[i],+volume.value,.17)
   else await begin(mixes[i],+volume.value,status)
  }catch{if(token===epoch)status('error')}
 })
 $('#pause').onclick=pause
 volume.oninput=()=>{if(active>=0)update(mixes[active],+volume.value)}
 addEventListener('pagehide',pause)
 const scene=$('#daylight'),lights=all('[data-light]')
 let revision=0
 lights.forEach(b=>b.onclick=async()=>{
  const rev=++revision,img=new Image()
  img.src='/views/'+b.dataset.light+'.jpg'
  try{await img.decode()}catch{
   if(rev===revision){b.after(warning);warning.textContent=t('Try again.','Попробуй ещё раз.')}
   return
  }
  if(rev!==revision)return
  warning.textContent=''
  for(const a of lights)a.setAttribute('aria-pressed',String(a===b))
  scene.src=img.src;scene.alt=b.dataset.alt
 })
 const progress=$('.progress')
 function read(){
  const length=document.documentElement.scrollHeight-innerHeight
  progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,length)))+')'
 }
 addEventListener('scroll',read,{passive:true});addEventListener('resize',read);read()
 $('#share').onclick=async()=>{
  const href=location.origin+'/'+document.documentElement.lang+location.pathname.replace(/^\/(en|ru)\//,'/')
  try{await navigator.clipboard.writeText(href);feedback.textContent=t('Link copied','Ссылка скопирована')}
  catch{feedback.textContent=href}
  feedback.hidden=false
 }
}
