import {locale,remember} from './language.js'
import {compose} from './post.js'
import {cardLink,greetings,decode,hourNames as hours,seasonNames as seasons} from './postcards.js'
import {places,tracks,verses} from './places.js'
import {icon} from './icons.js'
import * as audio from './audio.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const dict={
 mail:['Postcards','Открытки'],post:['Postcard','Открытка'],postTitle:['Sound postcards','Звуковые открытки'],
 station:['The Span · Post office','Почта The Span'],feedback:['Write to the studio','Написать в студию'],
 send:['Send someone a little time by the river. Choose the light, mix the sounds and add a few words. Or open one of these two postcards from the studio.','Подари кому-нибудь несколько минут у реки. Выбери свет, настрой звук и напиши пару слов. А для начала открой одну из двух открыток из студии.'],
 make:['Make a postcard','Создать открытку'],tune:['Mix the sounds','Настроить звук'],
 badCard:['This postcard link is incomplete.','Ссылка на открытку неполная.'],
 imported:['Postcard ready. Press Play to listen.','Открытка готова. Нажми «Слушать».'],
 about:['The studio','Студия'],mission:['Thoughtfully crafted digital tools for a quieter, more meaningful life.','Цифровые инструменты, созданные с вниманием к более спокойной и осмысленной жизни.'],
 start:['Listen to Soundscapes','Слушать Soundscapes'],tagline:['The quiet places we carry within.','Тихие места, которые мы носим в себе.'],
 sleep:['Timer','Таймер'],shelf:['My records','Полка'],save:['Save','Сохранить'],mix:['Sound mixer','Звуки'],reset:['Reset','Сбросить'],
 play:['Play','Слушать'],pause:['Pause','Пауза'],focus:['View painting','Созерцание'],prev:['Previous place','Предыдущее место'],next:['Next place','Следующее место'],
 close:['Close','Закрыть'],mute:['Mute','Выключить звук'],unmute:['Unmute','Включить звук'],volume:['Volume','Громкость'],light:['Time & season','Время и сезон'],
 original:['Original','Оригинал'],help:['Listening guide','Как слушать'],source:['Open source','Открытый код'],mac:['Mac source release','Исходники для Мака'],
 hour:['Time of day','Время суток'],season:['Season','Время года'],done:['Done','Готово'],cancel:['Cancel timer','Отключить таймер'],mins:['min','мин'],
 label:['Name your record','Название пластинки'],stored:['Record saved','Пластинка сохранена'],empty:['Your shelf is empty. Choose a place and save your first mix.','Полка пока пуста. Выбери место и сохрани первую пластинку.'],
 local:['Your records stay in this browser on this device.','Пластинки хранятся в этом браузере на этом устройстве.'],remove:['Remove','Удалить'],keep:['Keep','Оставить'],confirm:['Remove this record?','Удалить пластинку?'],
 missing:['Choose at least one sound.','Добавь хотя бы один звук.'],temporary:['Storage unavailable. Changes last only until you close this page.','Хранилище недоступно. Изменения останутся до закрытия страницы.'],
 silent:['Turn up the volume and at least one sound.','Прибавь громкость и включи хотя бы один звук.'],loading:['Tuning in…','Загружаем звуки…'],error:['Unable to load audio. Check your connection and press Play again.','Звук не загрузился. Проверь подключение и нажми «Слушать» ещё раз.'],
 partial:['Some sounds could not load. Pause and play to retry.','Часть звуков не загрузилась. Нажми паузу и включи снова.'],interrupted:['Playback interrupted. Press Play to resume.','Звук прервался. Нажми «Слушать», чтобы продолжить.'],
 over:['Sleep timer ended','Таймер завершён'],art:['Could not load the painting. Please check your connection.','Не удалось загрузить акварель. Проверь подключение.'],
 remain:['Time left','Осталось'],again:['Return to Soundscapes','К проигрывателю'],
}
const original=[[0,0],[2,2],[1,1],[1,2],[0,0],[3,2],[1,3],[2,2]]
const storage='the-span.soundscapes.1'
let state={place:0,levels:places[0][2].slice(),volume:32,light:null,records:[],lang:navigator.language.toLowerCase().startsWith('ru')?1:0,chosen:null}
const inRange=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
const valid=m=>m&&inRange(m.place,7)&&Array.isArray(m.levels)&&m.levels.length===12&&m.levels.every(x=>Number.isFinite(x)&&x>=0&&x<=100)&&(m.light===null||Array.isArray(m.light)&&m.light.length===2&&m.light.every(x=>inRange(x,3)))
let blocked=false,playing=false,deadline=0,msg='',msgTimer,hideTimer,lastVolume=32
try{
 const raw=localStorage.getItem(storage)
 if(raw){
  const v=JSON.parse(raw)
  if(!valid(v)||!Array.isArray(v.records)||!inRange(v.lang,1)||!inRange(v.volume,100)||!v.records.every(m=>valid(m)&&typeof m.name==='string'&&m.name.length<=48&&typeof m.id==='string'))throw Error()
  state=v
 }
}catch{blocked=true}
let back=state.levels.map(x=>x||54)
const word=pair=>pair[state.lang],t=k=>word(dict[k])
function message(key,hold=false){
 clearTimeout(msgTimer);msg=key;$('#message').textContent=key?t(key):''
 if(key&&!hold)msgTimer=setTimeout(()=>message(''),4500)
}
function persist(){
 if(blocked)return
 try{localStorage.setItem(storage,JSON.stringify(state))}catch{blocked=true;message('temporary',true)}
}
const modal=$('#modal'),content=$('#content'),focus=$('#immersion')
const press=(b,on)=>b.setAttribute('aria-pressed',String(on))
function label(b,str){b.setAttribute('aria-label',str);b.title=str}
function slider(el,x){el.value=Math.round(x);el.style.setProperty('--v',el.value+'%');el.setAttribute('aria-valuetext',el.value+'%')}
function formatLight(l){return l?word(seasons[l[0]])+' · '+word(hours[l[1]]):t('original')}
function setLanguage(l){
 state.lang=l;document.documentElement.lang=l?'ru':'en'
 for(const a of all('[data-lang]'))press(a,a.lang===document.documentElement.lang)
 for(const a of all('[data-t]'))a.textContent=t(a.dataset.t)
 for(const a of all('[data-label]'))label(a,t(a.dataset.label))
 for(const a of all('[data-icon]')){a.querySelector('.ic')?.remove();a.insertAdjacentHTML('afterbegin',icon(a.dataset.icon))}
 all('.place span').forEach((a,i)=>a.textContent=word(places[i][0]))
 all('.track').forEach((a,i)=>{a.querySelector('span').textContent=word(tracks[i][1]);label(a.querySelector('input'),word(tracks[i][1]))})
 all('.examples a').forEach((a,i)=>{
  const m=greetings[i];a.href=cardLink(m);a.querySelector('span').textContent=word(m.name)
 })
 if(msg)message(msg);render();tick()
}
// The same 34 two-by-two plates and joining edges as the native app.
const plates=new Map(),paintIds=new WeakMap()
function paint(canvas,place,l){
 const key=l?'P'+(1+(place>>2))+'S'+l[0]+'T'+l[1]:'Plate'+(1+(place>>2))
 const request=key+'-'+place
 if(paintIds.get(canvas)===request)return
 paintIds.set(canvas,request)
 if(!plates.has(key)){
  const img=new Image()
  img.src='art/'+key+'.webp'
  plates.set(key,img.decode().then(()=>img))
  if(plates.size>7)plates.delete(plates.keys().next().value)
 }
 plates.get(key).then(img=>{
  if(paintIds.get(canvas)!==request)return
  const w=Math.floor(img.naturalWidth/2)-(l&&img.naturalWidth%2===0?1:0)
  const h=Math.floor(img.naturalHeight/2)-(['P2S2T1','P2S0T3'].includes(key)?1:0)
  const x=place%2?img.naturalWidth-w:0,y=place%4>=2?img.naturalHeight-h:0
  const disk=canvas.id==='label',small=canvas.dataset.small
  canvas.width=disk?136:small?354:w;canvas.height=disk?136:small?177:h
  const c=canvas.getContext('2d');c.imageSmoothingQuality='high'
  c.drawImage(img,x+(disk?(w-h)/2:0),y,disk?h:w,h,0,0,canvas.width,canvas.height)
 }).catch(()=>{plates.delete(key);paintIds.delete(canvas);message('art')})
}
function applyLight(next,old){
 const a=state.levels,i=state.place
 if(!next){for(const k of [1,2,3,4,8,9,11])a[k]=places[i][2][k];return}
 const [s,h]=next
 if(h!==old?.[1]){
  a[2]=[25,0,24,0][h];if(i!==5)a[4]=[12,0,40,10][h];a[8]=[8,0,30,18][h]
 }
 if(s!==old?.[0]){a[1]=[18,12,34,41][s];a[3]=[44,0,56,0][s]}
 if(i===5)a[4]=h===1&&!s?0:[42,29,62,74][s]
 a[9]=[58,35,14,0][h]*[1,.82,.30,.14][s]
 a[11]=[0,3,24,58][h]*[.22,1,.24,0][s]
}
function select(i,rec=null){
 state.place=i;state.chosen=rec?.id??null
 state.levels=(rec?rec.levels:places[i][2]).slice()
 if(rec)state.light=rec.light?.slice()??null
 else if(state.light)applyLight(state.light)
 back=state.levels.map(x=>x||54)
 render();sync(.39)
}
function step(n){select((state.place+n+8)%8)}
function sync(time=.019){audio.update(state.levels,state.volume,time);persist()}
function showPlay(){
 document.body.classList.toggle('playing',playing)
 for(const id of ['#play','#focusPlay']){
  const b=$(id),key=playing?'pause':'play';label(b,t(key));b.innerHTML=icon(key)
 }
 $('#start span').textContent=t(playing?'again':'start')
 $('#start svg').outerHTML=icon(playing?'volume':'play')
}
function volumes(){
 slider($('#master'),state.volume)
 const muted=!state.volume
 $('#mute').innerHTML=icon(muted?'mute':'volume');label($('#mute'),t(muted?'unmute':'mute'))
 all('.track').forEach((a,i)=>{
  const x=state.levels[i];slider(a.querySelector('input'),x)
  a.querySelector('output').value=Math.round(x)+'%'
  const b=a.querySelector('button');press(b,x>0)
  b.title=word(tracks[i][1])+' · '+t(x?'mute':'unmute')
 })
}
function render(){
 const i=state.place,l=state.light,rec=state.records.find(r=>r.id===state.chosen)
 const title=word(places[i][0])
 $('#place').textContent=rec?.name||title;$('#focusTitle').textContent=title
 $('#verse').textContent=rec?title:word(l?verses[i*4+l[0]]:places[i][1])
 $('#season').textContent=l?formatLight(l):t('light')
 $('#light svg').outerHTML=icon(l?['dawn','sun','dusk','moon'][l[1]]:'sun')
 for(const el of [$('#land'),$('#label'),...(focus.open?[$('#big')]:[])])paint(el,i,l)
 all('.place').forEach((a,n)=>{press(a,n===i);paint(a.querySelector('canvas'),n,l)})
 volumes();showPlay()
}
function pause(){playing=false;audio.stop();showPlay();message('')}
async function toggle(){
 if(playing)return pause()
 if(!state.volume||!state.levels.some(Boolean)){message('silent');return}
 if(deadline&&Date.now()>=deadline)setTimer(0)
 playing=true;showPlay()
 try{await audio.begin(state.levels,state.volume,status=>{
  if(status==='error'||status==='interrupted')pause()
  if(status||['loading','silent','partial'].includes(msg))message(status,true)
 })}catch{pause();message('error',true)}
}
function tick(){
 if(!deadline)return
 const sec=Math.max(0,Math.ceil((deadline-Date.now())/1000))
 if(sec===0){setTimer(0);pause();message('over');return}
 $('#sleeper span').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
 label($('#sleeper'),t('remain')+' '+$('#sleeper span').textContent)
}
function setTimer(minutes){
 deadline=minutes?Date.now()+minutes*60000:0
 audio.timer(deadline);$('#sleeper span').textContent=t('sleep');label($('#sleeper'),t('sleep'));tick()
}
setInterval(tick,500);document.addEventListener('visibilitychange',tick)
window.addEventListener('pagehide',()=>{pause();setTimer(0)})
function volume(v){state.volume=v;if(v)lastVolume=v;volumes();sync()}
$('#mute').onclick=()=>volume(state.volume?0:lastVolume)
$('#master').oninput=e=>volume(+e.target.value)
for(const [i,[name]] of tracks.entries()){
 const el=document.createElement('div');el.className='track'
 el.innerHTML='<div><button>'+icon(name)+'<span></span></button><output></output></div><input type="range" min="0" max="100" step="1">'
 const change=x=>{if(state.levels[i]>0)back[i]=state.levels[i];state.levels[i]=x;volumes();sync()}
 el.querySelector('input').oninput=e=>change(+e.target.value)
 el.querySelector('button').onclick=()=>change(state.levels[i]?0:back[i])
 $('#tracks').append(el)
}
places.forEach((p,i)=>{
 const b=document.createElement('button');b.className='place'
 b.innerHTML='<canvas data-small="1" width="354" height="177"></canvas><span></span>'
 b.onclick=()=>select(i);$('#places').append(b)
})
$('#reset').onclick=()=>{const r=state.records.find(m=>m.id===state.chosen);if(!r)state.light=null;select(state.place,r)}
$('#start').onclick=()=>{if(!playing)toggle();if(location.hash!=='#soundscapes')location.hash='soundscapes';$('#soundscapes').scrollIntoView()}
$('#play').onclick=$('#focusPlay').onclick=toggle
for(const b of all('[data-lang]'))b.onclick=()=>{setLanguage(b.lang==='ru'?1:0);remember(state.lang);persist()}
for(const b of all('[data-step]'))b.onclick=()=>step(+b.dataset.step)
function wake(){clearTimeout(hideTimer);focus.classList.remove('hide');if(focus.open&&!modal.open)hideTimer=setTimeout(()=>focus.classList.add('hide'),3200)}
$('#picture').onclick=()=>{
 focus.showModal();focus.focus();render();wake()
}
$('#exitFocus').onclick=()=>focus.close()
focus.onpointermove=focus.onpointerdown=wake
focus.onclose=()=>clearTimeout(hideTimer)
modal.onclose=wake
function closeModal(){modal.close()}
$('#close').onclick=closeModal
modal.onclick=e=>{
 const r=modal.getBoundingClientRect()
 if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeModal()
}
function button(text,action,cls='pick'){
 const b=document.createElement('button');b.textContent=text;b.className=cls;b.onclick=action;return b
}
function lightPicker(){
 content.innerHTML='<canvas class="preview"></canvas><h4>'+t('hour')+'</h4><div class="grid"></div><h4>'+t('season')+'</h4><div class="grid"></div><div class="inline"><button id="original">'+t('original')+'</button><button class="primary">'+t('done')+'</button></div>'
 const refresh=()=>{
  paint($('.preview'),state.place,state.light)
  all('#content .grid').forEach((grid,j)=>[...grid.children].forEach((b,k)=>press(b,state.light?.[1-j]===k)))
  $('#original').disabled=!state.light
 }
 const apply=next=>{applyLight(next,state.light);state.light=next;render();sync(.24);refresh()}
 const symbols=[['dawn','sun','dusk','moon'],['flower','sun','leaf','snow']]
 all('#content .grid').forEach((grid,j)=>{
  ;(j?seasons:hours).forEach((pair,k)=>{
   const b=button(word(pair),()=>{const l=(state.light||original[state.place]).slice();l[1-j]=k;apply(l)})
   b.insertAdjacentHTML('afterbegin',icon(symbols[j][k]));grid.append(b)
  })
 })
 $('#original').onclick=()=>apply(null);$('#content .primary').onclick=closeModal;refresh()
}
function save(){
 if(!state.levels.some(Boolean)){content.textContent=t('missing');return}
 if(blocked){content.textContent=t('temporary');return}
 content.innerHTML='<form><label for="recordName">'+t('label')+'</label><input id="recordName" maxlength="48" autocomplete="off" required autofocus><p><small>'+t('local')+'</small></p><button class="primary">'+t('save')+'</button></form>'
 const field=$('#recordName')
 field.value=word(places[state.place][0])+(state.light?' · '+formatLight(state.light):'')
 content.firstChild.onsubmit=e=>{
  e.preventDefault();const name=field.value.trim();if(!name){field.focus();return}
  const record={id:Date.now().toString(36),name,place:state.place,light:state.light?.slice()??null,levels:state.levels.slice()}
  state.records.unshift(record);state.chosen=record.id;persist();render();closeModal();message(temporaryKey())
 }
 requestAnimationFrame(()=>{field.focus();field.select()})
}
function temporaryKey(){return blocked?'temporary':'stored'}
function shelf(){
 if(!state.records.length)content.textContent=t('empty')
 state.records.forEach(r=>{
  const row=document.createElement('div');row.className='album'
  const play=button('',()=>{select(r.place,r);closeModal()},'load')
  const pic=document.createElement('canvas');pic.dataset.small='1';paint(pic,r.place,r.light)
  const name=document.createElement('span');name.textContent=r.name
  const subtitle=document.createElement('small');subtitle.textContent=word(places[r.place][0])+' · '+formatLight(r.light)
  name.append(subtitle);play.append(pic,name)
  const remove=button('',()=>{
   row.replaceChildren()
   const question=document.createElement('span');question.textContent=t('confirm')+' '+r.name
   question.style.overflowWrap='anywhere'
   row.append(question,button(t('keep'),()=>openDialog('shelf'),''),button(t('remove'),()=>{
    state.records=state.records.filter(m=>m.id!==r.id)
    if(state.chosen===r.id)state.chosen=null
    persist();render();openDialog('shelf')
   },''))
  },'remove')
  remove.innerHTML=icon('close');label(remove,t('remove')+' '+r.name)
  row.append(play,remove);content.append(row)
 })
 const foot=document.createElement('p');foot.textContent=t(blocked?'temporary':'local');content.append(foot)
}
function sleep(){
 content.innerHTML='<p>'+word(['The sound fades over the final ten seconds. The clock keeps running while paused.','Звук плавно стихнет за последние десять секунд. На паузе таймер продолжит отсчёт.'])+'</p><div class="grid"></div>'
 for(const n of [1,5,10,15,20,30,45,60])$('#content .grid').append(button(n+' '+t('mins'),()=>{setTimer(n);closeModal()}))
 if(deadline)content.append(button(t('cancel'),()=>{setTimer(0);closeModal()},'primary'))
}
function openDialog(kind){
 content.replaceChildren();$('#modalName').textContent=t(kind)
 if(kind==='light')lightPicker()
 if(kind==='save')save()
 if(kind==='shelf')shelf()
 if(kind==='sleep')sleep()
 if(kind==='post')compose(content,state)
 if(kind==='help'){
  for(const pair of [
   ['Press play. Choose a place below the player. Tap a sound’s name to mute or restore it, or drag its slider.','Включи звук и выбери место под проигрывателем. Нажми на название звука, чтобы выключить или вернуть его. Ползунок меняет громкость.'],
   ['Choose the time and season to change the light and the mix. Tap the painting to hide the desk. Move the pointer or touch the screen to bring the controls back.','Выбери время и сезон, чтобы поменять свет и звучание. Нажми на акварель для созерцания. Коснись экрана или пошевели мышью, чтобы вернуть управление.'],
   ['Save keeps a new copy. Pick a record from your shelf to restore the mix. Your shelf stays in this browser, separate from the Mac app. Clearing site data removes it.','Сохранение создаёт новую пластинку. На полке можно вернуть её звук и акварель. Полка хранится в браузере отдельно от приложения для Мака. При очистке данных сайта она удалится.'],
   ['Postcard makes a link to this painting and mix. Add a short note if you wish. Anyone with the link can read it. Keep the entire link, including the part after #.','Открытка создаёт ссылку на акварель и микс. Можно добавить записку. Её прочитает любой, у кого есть ссылка. Копируй ссылку целиком, включая часть после #.'],
   ['Space plays or pauses. Left and right change places. J opens time and season, I shows the painting, S saves, L opens the shelf, T sets a timer. Esc closes the current view.','Пробел — запуск и пауза. Стрелки влево и вправо меняют место. J — время и сезон, I — созерцание, S — сохранить, L — полка, T — таймер. Esc — закрыть.'],
   ['Soundscapes needs a connection to load the artwork and sound. No microphone is used.','Для загрузки картин и звука нужен интернет. Микрофон не используется.']
  ]){const p=document.createElement('p');p.textContent=word(pair);content.append(p)}
  content.insertAdjacentHTML('beforeend','<a href="LICENSE.txt">Soundscapes · MIT</a>')
 }
 if(!modal.open)modal.showModal()
 wake()
}
for(const btn of all('[data-open]'))btn.onclick=()=>openDialog(btn.dataset.open)
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||modal.open||e.target.matches('input,textarea,select')||e.repeat)return
 if(focus.open)wake()
 if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();toggle()}
 if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();step(e.code==='ArrowRight'?1:-1)}
 if(e.code==='KeyI')focus.open?focus.close():$('#picture').click()
 const k={KeyJ:'light',KeyL:'shelf',KeyS:'save',KeyT:'sleep'}[e.code]
 if(k&&(!focus.open||k==='light'))openDialog(k)
})
setLanguage(locale())
if(blocked)message('temporary',true)

// A second tab may have saved a record while we were listening.
window.addEventListener('storage',e=>{
 if(e.key!==storage)return
 try{
  const records=e.newValue?JSON.parse(e.newValue).records:[]
  if(!Array.isArray(records)||!records.every(r=>valid(r)&&typeof r.name==='string'&&typeof r.id==='string'))return
  state.records=records
  if(!records.some(r=>r.id===state.chosen))state.chosen=null
  if(modal.open&&content.querySelector('.album'))openDialog('shelf')
 }catch{}
})
// A gift only becomes a record on the guest’s shelf after explicit confirmation.
// Import the sound, never the sender's note, volume, title or timer.
function gift(){
 if(!/^#(mix|keep)=/.test(location.hash))return
 const [action,token]=location.hash.split(/=(.*)/)
 history.replaceState(null,'','/#soundscapes')
 let m
 try{m=decode(token)}catch{message('badCard',true);return}
 pause();setTimer(0)
 state.place=m.place;state.chosen=null;state.light=m.light;state.levels=m.levels.slice()
 back=state.levels.map(x=>x||54)
 render()
 $('#soundscapes').scrollIntoView({behavior:'instant'})
 if(action==='#keep')openDialog('save')
 else message('imported')
}
window.addEventListener('hashchange',gift)
gift()
