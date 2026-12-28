// Adapted from the gain ramps and soft clipper in Soundscapes Mixer.c.
import {tracks} from './places.js'
const lengths=[31,43,59,37,29,47,23,12,79,53,41,33]
const files=new Map()
let ctx,master,fade,limiter,timeout,active=false
let target=[],gain=0,deadline=0,notify=()=>{},generation=0
function curve(){
 const a=new Float32Array(4097)
 for(let i=0;i<a.length;i++){
   const x=(i/2048-1)*12,v=Math.abs(x)
   a[i]=v<=.66?x:Math.sign(x)*(.66+.29*(v-.66)/(v-.37))
 }
 return a
}
function init(){
 if(ctx)return
 ctx=new AudioContext({sampleRate:24000})
 master=ctx.createGain();fade=ctx.createGain();limiter=ctx.createWaveShaper()
 limiter.curve=curve()
 master.gain.value=0
 master.connect(fade).connect(limiter).connect(ctx.destination)
 ctx.onstatechange=()=>{if(active&&ctx.state==='interrupted')notify('interrupted')}
}
async function load(i){
 const name=tracks[i][0]
 const types=document.createElement('audio').canPlayType('audio/ogg; codecs="opus"')?['ogg','m4a']:['m4a','ogg']
 for(const ext of types){
  try{
   const res=await fetch('/sound/'+name+'.'+ext,{signal:AbortSignal.timeout(24000)})
   if(!res.ok)continue
   const buf=await ctx.decodeAudioData(await res.arrayBuffer())
   if(Math.abs(buf.duration-lengths[i])>.25)continue
   const source=ctx.createBufferSource(),node=ctx.createGain()
   source.buffer=buf;source.loop=true;source.loopEnd=Math.min(buf.duration,lengths[i])
   if(ext==='m4a'&&buf.duration-lengths[i]>.085){
     source.loopStart=2112/24000;source.loopEnd=Math.min(buf.duration,lengths[i]+source.loopStart)
   }
   node.gain.value=0
   source.connect(node).connect(master);source.start(0,source.loopStart)
   return node
  }catch{}
 }
 throw Error(name)
}
const set=(param,value,time)=>param.setTargetAtTime(value,ctx.currentTime,time)
function fill(time){
 const request=++generation
 const wanted=target.filter(x=>x>0).length
 let pending=0,ready=0,failed=0
 function status(){
  if(!active||request!==generation)return
  notify(pending>0?(ready?'':'loading'):failed?(ready?'partial':'error'):wanted&&gain?'':'silent')
 }
 target.forEach((value,i)=>{
   let entry=files.get(i)
   if(!value&&!entry)return
   if(!entry){
     entry={};files.set(i,entry)
     entry.promise=load(i).then(node=>{entry.node=node;return node},e=>{files.delete(i);throw e})
   }
   if(entry.node){set(entry.node.gain,value/100,time);if(value)ready++}
   else {
    if(value)pending++
    entry.promise.then(node=>{
     if(value){ready++;pending--}
     if(request===generation&&active)set(node.gain,target[i]/100,.13)
     status()
    },()=>{if(value){pending--;failed++}status()})
   }
 })
 status()
}
function schedule(){
 if(!ctx)return
 const p=fade.gain,t=ctx.currentTime
 const sec=deadline?Math.max(0,(deadline-Date.now())/1000):Infinity
 p.cancelScheduledValues(t);p.setValueAtTime(Math.min(1,sec/10),t)
 if(deadline){if(sec>10)p.setValueAtTime(1,t+sec-10);p.linearRampToValueAtTime(0,t+sec)}
}
export function timer(when){deadline=when;schedule()}
export async function begin(levels,volume,cb){
 notify=cb;init();clearTimeout(timeout);active=true
 const ready=ctx.resume()
 schedule();update(levels,volume,.13)
 await ready
}
export function update(levels,volume,time=.02){
 target=levels.slice();gain=volume
 if(!active)return
 set(master.gain,volume/1200,.028)
 fill(time)
}
export function stop(){
 active=false;generation++
 if(ctx){
  set(master.gain,0,.014)
  timeout=setTimeout(()=>{if(!active)ctx.suspend().catch(()=>{})},120)
 }
}

// Time of day can only attenuate existing voices. Never start a new load,
// invalidate an in-flight decode, or emit another playback event for a ramp.
export function drift(levels,time){
 if(!active)return
 target=levels.slice()
 levels.forEach((value,i)=>{
  const voice=files.get(i)?.node
  if(voice&&value>0)set(voice.gain,value/100,time)
 })
}
