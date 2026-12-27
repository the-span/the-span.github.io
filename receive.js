import {locale,remember,localize,home} from './language.js?v=2'
import {places} from './places.js'
import {artID,decode,encode,scene} from './postcards.js'
import {decorate} from './post.js?v=3'
import {icon} from './icons.js'
import * as audio from './audio.js'
const $=s=>document.querySelector(s)
let lang=locale(),volume=32
try{
 const prefs=JSON.parse(localStorage.getItem('the-span.soundscapes.1'))
 if(Number.isInteger(prefs?.volume)&&prefs.volume>=0&&prefs.volume<=100)volume=prefs.volume
}catch{}
const id=Number(document.body.dataset.view)
let mix,invalid=false,playing=false,notice=''
try{
 mix=decode(location.hash.slice(1))
 if(artID(mix)!==id)throw Error()
}catch{invalid=true;mix=scene(id)}
const messages={
 loading:['Tuning in…','Загружаем звуки…'],error:['Unable to load audio. Try again.','Звук не загрузился. Попробуй ещё раз.'],
 interrupted:['Press play to resume.','Нажми «Слушать», чтобы продолжить.'],
 partial:['Some layers did not load. Pause and play to retry.','Часть звуков не загрузилась. Нажми паузу и включи снова.'],
 silent:['Turn up the volume to listen.','Прибавь громкость, чтобы послушать.']
}
const w=(en,ru)=>lang?ru:en
const play=$('#listen'),level=$('#loudness')
function controls(){
 play.innerHTML=icon(playing?'pause':'play')
 play.append(playing?w('Pause','Пауза'):w('Listen','Слушать'))
 level.style.setProperty('--v',volume+'%')
 level.value=volume
 level.setAttribute('aria-valuetext',volume+'%')
 $('#info').textContent=invalid?w('This link is incomplete. Ask for the full postcard link, including the part after #.','Ссылка неполная. Попроси прислать её целиком, вместе с частью после #.'):messages[notice]?.[lang]||''
}
function language(n){
 lang=n;localize(n)
 $('.brand').href=home(n);$('#studio').href=home(n)+'studio/'

 $('#kind').textContent=w('A sound postcard','Звуковая открытка')
 document.title=$('#kind').textContent+' · '+places[mix.place][0][lang]+' · The Span'
 decorate($('.postprint'),mix,n,mix.note)
 level.setAttribute('aria-label',w('Volume','Громкость'))
 $('#edit').textContent=invalid?w('Open Soundscapes','Открыть Фонотеку'):w('Open this mix in Soundscapes','Открыть этот микс в Фонотеке')
 $('#edit').href=home(n)+(invalid?'#soundscapes':'#mix='+encode(mix))
 $('#take').textContent=w('Save to my shelf','Сохранить на полку')
 $('#take').hidden=invalid
 if(!invalid)$('#take').href=home(n)+'#keep='+encode(mix)
 $('#studio').textContent=w('The studio','Студия')
 $('.listenbar').hidden=invalid
 controls()
}
function pause(){playing=false;audio.stop();notice='';controls()}
play.onclick=async()=>{
 if(invalid)return
 if(playing)return pause()
 if(!volume){notice='silent';controls();level.focus();return}
 playing=true;controls()
 try{await audio.begin(mix.levels,volume,s=>{
  if(playing&&(!s||s==='partial'))counted('listen')
  if(s==='error'||s==='interrupted')pause()
  notice=s;controls()
 })}catch{pause();notice='error';controls()}
}
level.oninput=()=>{volume=+level.value;notice='';audio.update(mix.levels,volume);controls()}
window.addEventListener('pagehide',pause)
window.addEventListener('hashchange',()=>location.reload())
document.addEventListener('keydown',e=>{
 if(e.code==='Space'&&!e.target.closest('button,input,a')&&!e.repeat&&!invalid){e.preventDefault();play.click()}
})
document.querySelectorAll('[data-lang]').forEach((el,i)=>el.onclick=()=>{remember(i);language(i)})
language(lang)
document.documentElement.classList.remove('translating')

function counted(kind,scene=null){window.dispatchEvent(new CustomEvent("span-action",{detail:{kind,scene}}))}
