// Permanent public addresses. Keep IDs and audio track order stable across releases.
export const locations=['river','library','atelier','lighthouse','glasshouse','cabin','observatory','pier']
const seasons=['spring','summer','autumn','winter'],hours=['dawn','day','dusk','night']
export const seasonNames=[['Spring','Весна'],['Summer','Лето'],['Autumn','Осень'],['Winter','Зима']]
export const hourNames=[['Dawn','Рассвет'],['Day','День'],['Dusk','Сумерки'],['Night','Ночь']]
export const artID=({place,light})=>place*17+(light?1+4*light[0]+light[1]:0)
export function scene(id){
 if(!Number.isInteger(id)||id<0||id>=136)throw Error('Unknown view')
 const n=id%17-1
 return {place:Math.floor(id/17),light:n<0?null:[n>>2,n%4]}
}
export function address({place,light}){
 return '/postcards/'+locations[place]+(light?'-'+seasons[light[0]]+'-'+hours[light[1]]:'')+'/'
}
export const checkNote=s=>typeof s==='string'&&s.length<=100&&!/[\p{Cc}\p{Cs}\u202A-\u202E\u2066-\u2069]/u.test(s)
function b64(bytes){return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')}
// Levels in hundredths of one percent preserve the exact seasonal multipliers.
// Volume, library, record title, locale and timer never enter the link.
export function encode(m,note=''){
 const id=artID(m)
 if(address(scene(id))!==address(m)||m.levels.length!==12||!m.levels.every(n=>Number.isFinite(n)&&n>=0&&n<=100)||!m.levels.some(n=>n>=.005)||!checkNote(note))throw Error('Invalid card')
 const words=new TextEncoder().encode(note.trim()),bytes=new Uint8Array(27+words.length),v=new DataView(bytes.buffer)
 bytes[0]=id
 m.levels.forEach((n,i)=>v.setUint16(1+i*2,Math.round(n*100)))
 v.setUint16(25,words.length);bytes.set(words,27)
 return 'v1.'+b64(bytes)
}
export function decode(s){
 if(typeof s!=='string'||!/^v1\.[A-Za-z0-9_-]{36,436}$/.test(s))throw Error('Invalid link')
 const bytes=Uint8Array.from(atob(s.slice(3).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0)),v=new DataView(bytes.buffer)
 if(bytes.length!==27+v.getUint16(25))throw Error('Incomplete link')
 const m={...scene(bytes[0]),levels:Array.from({length:12},(_,i)=>v.getUint16(1+i*2)/100)}
 const note=new TextDecoder('utf-8',{fatal:true}).decode(bytes.slice(27))
 if(encode(m,note)!==s)throw Error('Invalid card')
 return {...m,note}
}
export const cardLink=(m,note='')=>new URL(address(m)+'#'+encode(m,note),location.origin).href
export const greetings=[
 {place:0,light:[0,0],levels:[52,0,14,0,0,32,0,0,0,0,0,0],name:['A library by the river','Библиотека у воды']},
 {place:2,light:[2,2],levels:[0,0,0,34,0,0,48,12,0,0,0,0],name:['The last light in the studio','Последний свет в мастерской']}
]
