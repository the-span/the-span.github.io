// The Listening Room · Soundscapes · MIT
import {places,verses} from './places.js'
import {hourNames,seasonNames,artID} from './postcards.js'
import {icon} from './icons.js'

const phases=['dawn','sun','dusk','moon'], seasons=['flower','sun','leaf','snow']
// Curves for the twelve existing channels. A silent track always stays silent.
const colour=[
 [1,.93,1,.85],[.62,1,.84,.48],[1,.38,.84,.22],[.74,.65,1,.84],
 [.55,.4,.92,1],[.8,1,.94,.52],[.72,1,.82,.38],[.65,.83,.97,1],
 [.55,.6,.93,1],[1,.72,.28,.05],[.7,1,.86,.54],[.18,.06,.65,1]
]
const weather={1:[.78,.65,1,.96],3:[.9,.68,1,.48],4:[.72,.45,.9,1],9:[1,.87,.49,.2],11:[.5,1,.4,.1]}
const ease=x=>x*x*(3-2*x)
export function mixAt(levels,season,phase,alive){
 if(!alive)return levels.slice()
 const i=Math.floor(phase),next=(i+1)%4,f=ease(phase-i)
 return levels.map((value,k)=>{
  const a=colour[k],air=weather[k]?.[season]??1
  const factor=air*(a[i]*(1-f)+a[next]*f)
  return value*(.18+.82*factor)
 })
}
export function listeningRoom({state,word,t,label,slider,original,focus,modal,toggle,volume,drift,mute,update,playing,deadline}){
 const $=id=>document.getElementById(id)
 const art=$('watercolours'),panel=$('roomSettings'),tempo=$('roomTempo'),season=$('roomSeason'),full=$('fillScreen')
 const source='the-span.room.1',motion=matchMedia('(prefers-reduced-motion: reduce)')
 const speeds=[1,20,60,120,0]
 let minutes=motion.matches?0:60,alive=true
 try{
  const v=JSON.parse(localStorage.getItem(source))
  if(speeds.includes(v?.minutes)&&typeof v.alive==='boolean'){minutes=v.minutes;alive=v.alive}
 }catch{}
 const save=()=>{try{localStorage.setItem(source,JSON.stringify({minutes,alive}))}catch{}}
 let place,s,h,phase,base,first,run=false,stamp,loop,hide,sequence=0,scene=-1,noticeEnd,screenOwned=false,focusBefore
 const dayLength=()=>word(['One day in ','День за '])
 const speed=n=>n?n+' '+t('mins'):word(['Still light','Свет на паузе'])
 const arc=$('hours'),buttons=phases.map((key,i)=>{
  const b=document.createElement('button')
  b.innerHTML=icon(key)+'<span></span>'
  b.onclick=()=>{jump(i);settings(false)}
  arc.append(b);return b
 })
 function levels(){return mixAt(base,s,phase,alive)}
 function refreshSound(time=.4){if(playing())update(time)}
 function paint(duration){
  const id=artID({place,light:first?null:[s,h]})
  if(scene===id)return
  const seq=++sequence,img=new Image()
  scene=id
  img.alt='';img.src='/views/'+id+'.jpg'
  img.decode().then(()=>{
   if(seq!==sequence||!focus.open)return
   const frame=document.createElement('div')
   const previous=art.lastElementChild
   frame.style.setProperty('--wash','url("'+img.src+'")')
   frame.append(img)
   art.append(frame)
   // Fade over the opaque previous frame, never through an empty background.
   if(previous&&duration&&!motion.matches&&frame.animate){
    const transition=frame.animate([{opacity:0},{opacity:1}],{duration,easing:'ease-in-out'})
    transition.onfinish=()=>{while(frame.previousElementSibling)frame.previousElementSibling.remove()}
   }else art.replaceChildren(frame)
   if(minutes&&seq===sequence){
    const next=new Image()
    next.src='/views/'+artID({place,light:[s,(h+1)%4]})+'.jpg'
   }
  }).catch(()=>{if(seq===sequence){scene=-1;notice('art')}})
 }
 function show(){
  $('focusTitle').textContent=word(places[place][0])
  $('roomVerse').textContent=word(first?places[place][1]:verses[place*4+s])
  season.innerHTML=icon(seasons[s])+'<span>'+word(seasonNames[s])+' · '+word(hourNames[h])+'</span><b>⌄</b>'
  tempo.innerHTML=icon('clock')+'<span>'+(minutes?dayLength():'')+speed(minutes)+'</span><b>⌄</b>'
  buttons.forEach((b,i)=>{
   b.lastChild.textContent=word(hourNames[i])
   b.setAttribute('aria-pressed',String(i===h))
  })
  const info=word(['Light and sound','Свет и звук'])
  for(const a of [tempo,season])label(a,a.querySelector('span').textContent+' · '+info)
  art.dataset.hour=h;art.removeAttribute('aria-hidden');art.setAttribute('role','img')
  art.setAttribute('aria-label',[$('focusTitle').textContent,word(seasonNames[s]),word(hourNames[h])].join(' · '))
  position()
 }
 function position(){
  const f=phase/4
  arc.parentElement.style.setProperty('--pos',(f*100).toFixed(2)+'%')
 }
 function advance(){
  const time=performance.now(),delta=time-stamp
  stamp=time
  if(!run||!minutes||!focus.open)return
  const next=(phase+4*delta/(60000*minutes))%4
  phase=next
  if(h!==Math.floor(next)){
   h=Math.floor(next);first=false
   show();paint(Math.min(14000,minutes*1600))
  }else if(!document.hidden)position()
  if(!document.hidden&&scene===-1)paint(500)
  if(alive)drift(levels(),minutes===1 ? .7 : 2)
 }
 function playChanged(on){
  if(!focus.open)return
  run=on;stamp=performance.now()
  wake()
 }
 function jump(index){
  first=false;h=phase=index;stamp=performance.now()
  show();paint(850);refreshSound();wake()
 }
 function move(step){
  place=(place+8+step)%8
  base=(place===state.place?state.levels:places[place][2]).slice()
  first=false;show();paint(560);refreshSound();wake()
 }
 function drawVolume(){
  if(!focus.open)return
  slider($('roomVolume'),state.volume)
  const b=$('roomMute')
  b.innerHTML=icon(state.volume?'volume':'mute');label(b,t(state.volume?'mute':'unmute'))
 }
 function clock(end){
  if(!focus.open)return
  const seconds=Math.max(0,Math.ceil((end-Date.now())/1000))
  const v=seconds?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):t('sleep')
  const timer=$('roomClock')
  if(timer.lastElementChild.textContent===v)return
  timer.lastElementChild.textContent=v
  label(timer,end?t('remain')+' '+v:t('sleep'))
 }
 function notice(key){
  if(!focus.open)return
  clearTimeout(noticeEnd)
  $('roomNotice').textContent=key?t(key):''
  if(key){wake();noticeEnd=setTimeout(()=>$('roomNotice').textContent='',6000)}
 }
 function settings(open,from){
  panel.hidden=!open
  ;[season,tempo].forEach(b=>b.setAttribute('aria-expanded',String(open)))
  if(open){
   focusBefore=from||tempo
   panel.replaceChildren()
   const button=(container,title,selected,action)=>{
    const b=document.createElement('button')
    b.textContent=title
    if(selected!=null)b.setAttribute('aria-pressed',String(selected))
    b.onclick=action;container.append(b)
    return b
   }
   function group(name,list,selected,choose){
    const title=document.createElement('h3'),grid=document.createElement('div')
    title.textContent=name;panel.append(title,grid)
    list.forEach((text,i)=>button(grid,text,selected===i,()=>{choose(i);settings(false)}))
   }
   const done=button(panel,'',null,()=>settings(false))
   done.innerHTML=icon('close');label(done,t('close'))
   group(t('season'),seasonNames.map(word),s,i=>{s=i;jump(h)})
   group(word(['Length of a day','Длина дня']),speeds.map(speed),speeds.indexOf(minutes),i=>{
    minutes=speeds[i];save();stamp=performance.now();show()
   })
   const sound=button(panel,word(['Let the sounds follow the light','Звуки меняются вместе со светом']),alive,()=>{
    alive=!alive;save();sound.setAttribute('aria-pressed',String(alive));refreshSound()
   })
   sound.className='followSun'
   const hint=document.createElement('p')
   hint.textContent=word(['Time moves while you listen. Muted sounds stay silent. Your original mix returns when you leave.','День идёт, пока звучит акварель. Выключенные звуки не включатся сами. При выходе вернётся твой исходный микс.'])
   panel.append(hint)
   panel.querySelectorAll('div')[from===season?0:1].querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }else if(panel.contains(document.activeElement))focusBefore?.focus({preventScroll:true})
  wake()
 }
 function wake(){
  clearTimeout(hide)
  if(!focus.open)return
  focus.classList.remove('quiet')
  if(run&&panel.hidden&&!modal.open)hide=setTimeout(()=>{
   if(!focus.querySelector('button:focus-visible,input:focus-visible'))focus.classList.add('quiet')
  },4400)
 }
 function flip(){
  if(!panel.hidden){settings(false);return}
  if(focus.classList.contains('quiet'))wake()
  else{clearTimeout(hide);focus.focus({preventScroll:true});focus.classList.add('quiet')}
 }
 function screenInfo(){
  const on=!!document.fullscreenElement
  full.innerHTML=icon(on?'shrink':'expand')
  label(full,on?word(['Exit full screen','Выйти из полного экрана']):word(['Full screen','На весь экран']))
  if(!on)screenOwned=false
 }
 full.hidden=!document.fullscreenEnabled
 full.onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else{await document.documentElement.requestFullscreen();screenOwned=true}
  }catch{full.hidden=true}
 }
 document.addEventListener('fullscreenchange',screenInfo)
 function open(){
  if(focus.open||modal.open)return
  place=state.place;base=state.levels.slice();first=!state.light
  ;[s,h]=state.light||original[place]
  phase=h;scene=-1;panel.hidden=true;focus.showModal();focus.focus({preventScroll:true})
  run=playing();stamp=performance.now()
  screenInfo();show();paint(0);drawVolume();clock(deadline())
  settings(false);refreshSound();wake()
  loop=setInterval(advance,1000)
 }
 function leave(){
  if(!focus.open)return
  if(modal.open)modal.close()
  focus.close()
 }
 focus.onclose=()=>{
  clearInterval(loop);clearTimeout(hide);clearTimeout(noticeEnd)
  run=false;sequence++;art.replaceChildren();$('roomNotice').textContent=''
  if(screenOwned&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  screenOwned=false
  if(location.hash==='#listening-room')history.replaceState(null,'',location.pathname+location.search+'#soundscapes')
  if(playing())update(.45)
 }
 focus.oncancel=e=>{if(!panel.hidden){e.preventDefault();settings(false)}}
 focus.onpointermove=e=>{if(e.pointerType==='mouse')wake()}
 focus.onfocusin=wake
 focus.onpointerdown=e=>{
  if(!panel.hidden&&e.target.closest('.roomChrome button,.roomChrome input')&&!e.target.closest('#roomSeason,#roomTempo'))settings(false)
  if(e.target.closest('button,input'))wake()
 }
 art.onclick=flip
 focus.querySelector('.roomChrome').onclick=e=>{if(!e.target.closest('button,input'))flip()}
 for(const b of [season,tempo])b.onclick=()=>settings(panel.hidden,b)
 $('roomVolume').oninput=e=>volume(+e.target.value)
 $('roomMute').onclick=mute
 $('roomNext').onclick=()=>move(1);$('roomPrev').onclick=()=>move(-1)
 $('exitFocus').onclick=leave
 document.addEventListener('visibilitychange',()=>{if(focus.open)advance()})
 function key(e){
  if(e.code==='KeyH'&&panel.hidden){flip();return}
  wake()
  if(e.code==='KeyI')leave()
  if(e.code==='KeyJ')settings(panel.hidden)
  if(e.code==='KeyF'&&!full.hidden)full.click()
  if(!panel.hidden)return
  if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();toggle()}
  if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();move(e.code==='ArrowRight'?1:-1)}
 }
 return {open,leave,key,levels,playChanged,volume:drawVolume,clock,wake,notice}
}
