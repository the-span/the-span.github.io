import {locale} from './language.js?v=6'
const $=s=>document.querySelector(s),ru=document.documentElement.lang==='ru',t=(en,r)=>ru?r:en
if(location.pathname.startsWith('/midnight/')&&locale())location.replace('/ru/midnight/'+location.search+location.hash)
for(const link of document.querySelectorAll('nav a'))link.onclick=()=>{try{localStorage.setItem('the-span.locale',link.lang)}catch{}}
const snd=$('#sound'),prev=$('#preview'),skip=$('#skip'),main=$('main'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
let audio,master,enabled=false,soundError=false,trial=0,mode='',lastBeat=-Infinity,previousNow=Date.now(),target=new Date(2027,0,1).getTime()
const pad=n=>String(n).padStart(2,'0')
function soundUI(){
 snd.setAttribute('aria-pressed',String(enabled))
 $('#sound span').textContent=enabled?t('Mute','Без звука'):t('Sound on','Со звуком')
}
function resetBus(){
 if(!audio)return
 if(master){const old=master;old.gain.setTargetAtTime(0,audio.currentTime,.025);setTimeout(()=>old.disconnect(),250)}
 master=audio.createGain();master.gain.value=.46;master.connect(audio.destination)
}
// One mechanical escapement or one bronze bell. No soundtrack or remote player.
function strike(bell){
 if(!enabled||document.hidden||audio?.state!=='running')return
 const now=audio.currentTime
 const partials=bell?[[154,.24,5.6],[307,.27,4.7],[311,.12,4],[365,.14,3.8],[458,.09,2.4],[628,.08,2],[824,.045,1.3],[1232,.035,.68]]:[[860,.045,.045],[1760,.025,.023]]
 for(const [hz,level,life] of partials){
  const tone=audio.createOscillator(),gain=audio.createGain()
  tone.frequency.value=hz;gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(level,now+(bell ? .012 : .002))
  gain.gain.exponentialRampToValueAtTime(.00001,now+life)
  tone.connect(gain);gain.connect(master);tone.start();tone.stop(now+life)
 }
}
let river
function riverLevel(){
 if(river)river.gain.setTargetAtTime(enabled&&!document.hidden ? .25 : 0,audio.currentTime,.25)
}
async function riverSound(){
 if(river){riverLevel();return}
 for(const ext of ['ogg','m4a']){
  try{
   const res=await fetch('/sound/river.'+ext)
   if(!res.ok)continue
   const buf=await audio.decodeAudioData(await res.arrayBuffer())
   if(river)return
   const src=audio.createBufferSource()
   src.buffer=buf;src.loop=true
   river=audio.createGain();river.gain.value=0
   src.connect(river).connect(audio.destination);src.start();riverLevel();break
  }catch{}
 }
}
snd.onclick=async()=>{
 if(enabled){enabled=false;riverLevel();resetBus();soundUI();return}
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)()
  await audio.resume();resetBus();enabled=true;soundError=false;strike(false);riverSound()
 }catch{enabled=false;soundError=true}
 soundUI();mode='';refresh()
}
function play(ms){
 trial=ms?Date.now()+ms:0
 lastBeat=-Infinity;resetBus();refresh()
}
prev.onclick=()=>play(trial?0:60000)
skip.onclick=()=>{play(12000);prev.focus()}
skip.textContent=t('Last 12 seconds','К последним 12 секундам')
let elapsed=-100,animateArrival=false
function refresh(){
 const now=Date.now(),real=new Date(2027,0,1).getTime()
 if(real!==target){target=real;lastBeat=-Infinity}
 const live=now>=target-60000&&now<target+18000
 if(trial&&(live||(previousNow<target&&now>=target)||now<trial-61000)){trial=0;lastBeat=-Infinity;resetBus()}
 previousNow=now
 elapsed=(now-(trial||target))/1000
 const beat=Math.floor(elapsed),arrival=beat>=0,final=beat>=-60,preview=!!trial
 animateArrival=arrival&&beat<18
 const state=[arrival,final,preview,live,enabled,soundError].join()
 if(state!==mode){
  mode=state;main.classList.toggle('arrived',arrival)
  $('h1').textContent=arrival?t('Another year. Another span.','Ещё один год. Ещё один мост.'):t('Midnight','Полночь')
  $('#caption').textContent=arrival?'2027':preview?t('The last minute · Preview','Последняя минута · Просмотр'):t('Until 2027 · Your local time','До 2027 года · по твоему времени')
  prev.hidden=live;prev.textContent=preview?t('Back to now','К часам'):arrival?t('Relive midnight','Повторить полночь'):t('Preview midnight','Прожить минуту')
  $('#hint').textContent=soundError?t('Audio unavailable. The lights are still here.','Звук недоступен. Огни зажгутся и в тишине.'):
    arrival?t('A light on each bank of the Kama.','На обоих берегах Камы горит свет.'):
    final?enabled?t('Listen to the tower.','Слышишь, как идут часы?'):t('Turn on sound to hear the bells.','Включи звук, чтобы услышать бой часов.'):
    t('The tower wakes a minute before midnight.','За минуту до полуночи проснутся часы на башне.')
 }
 skip.hidden=!preview||beat>=-12
 const sec=Math.max(0,-beat),time=[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(pad).join(' : ')
 if($('#clock').textContent!==(arrival?'':time))$('#clock').textContent=arrival?'':time
 // No catch-up chimes if a sleeping tab wakes up late.
 if(beat>lastBeat){
  if(final&&beat<12&&elapsed-beat<.45)strike(arrival)
  lastBeat=beat
 }
}
const canvas=$('canvas'),art=$('#kama'),ctx=canvas.getContext('2d')
let w,h,s,x0,y0,particles=[]
function fit(){
 const r=main.getBoundingClientRect(),a=art.getBoundingClientRect(),d=Math.min(2,devicePixelRatio)
 w=r.width;h=r.height;s=a.width/1672;x0=a.left-r.left;y0=a.top-r.top
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 particles=Array.from({length:Math.min(290,Math.ceil(w*h/3700))},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28])
 render(performance.now())
}
const bridge=[[266,646],[393,624],[568,603],[728,595],[862,600],[1029,616],[1172,635],[1314,654]]
const windows=[[255,599],[294,607],[904,581],[1031,566],[1121,586],[1266,625],[1342,563],[1391,561],[1428,623],[1604,601]]
function light(x,y,r,k){
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#fffada');g.addColorStop(.08,'#ffde87');g.addColorStop(.25,'#ffb32f86');g.addColorStop(1,'#ff963000')
 ctx.globalAlpha=k;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
const clamp=v=>Math.min(1,Math.max(0,v))
function render(ms){
 const isStill=reduced.matches,tm=isStill?0:ms*.001
 ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(x0,y0);ctx.scale(s,s)
 ctx.globalCompositeOperation='lighter'
 light(1226,432,66,.23+.08*Math.sin(tm*2))
 for(const [i,[x,y]] of [...bridge,...windows].entries()){
  const power=isStill?Number(elapsed>=0):clamp((elapsed-(i<8?i:1+(i-8)*.81)) * 2.4)
  if(!power)continue
  light(x,y,i<8?44:25,power*(.92+.08*Math.sin(i+tm*3)))
  if(i>=8){ctx.globalAlpha=.78*power;ctx.fillStyle='#ffcb73';ctx.fillRect(x-2,y-5,4,10)}
  for(let j=0;j<20;j++){
   const shift=tm*1.6+i*7+j*j
   ctx.globalAlpha=power*(.35+.3*Math.sin(shift))*(1-j/25);ctx.fillStyle='#ffbd64'
   ctx.fillRect(x+Math.cos(shift)*9-7,704+Math.abs(x-790)*.075+j*6,13+7*Math.cos(j+tm),1.6)
  }
 }
 if(animateArrival&&!isStill)for(let i=0;i<116;i++){
  const age=elapsed-(i%12)*.87
  if(age<0||age>7)continue
  const [x,y]=bridge[i%8]
  light(x+Math.sin(i*17+age*.64)*age*13,y-age*(31+i%42),6+i%10,clamp(age)*clamp((7-age)*.4))
 }
 ctx.restore()
 if(!isStill){
  ctx.fillStyle='#fff9ed'
  for(const [x,y,v,a] of particles){
   const px=((x*w+tm*(4+v*5))%(w+50))+Math.sin(a+tm*.65)*16-20,py=(y*h+tm*(13+v*36))%(h+5)
   ctx.globalAlpha=.24+v*.49;ctx.beginPath();ctx.arc(px,py,.55+1.23*v*v,0,Math.PI*2);ctx.fill()
  }
  ctx.globalAlpha=1
 }
}
let timer
function update(){
 clearTimeout(timer);if(document.hidden)return
 const old=elapsed
 refresh()
 if(!reduced.matches||(old<0)!==(elapsed<0))render(performance.now())
 timer=setTimeout(update,reduced.matches?180:42)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetBus();riverLevel();update()})
window.addEventListener('pageshow',update);window.addEventListener('resize',fit)
art.addEventListener('load',fit);reduced.addEventListener('change',fit)
$('footer').hidden=false;soundUI();refresh();fit();update()
