// An explicit language choice applies to all studio pages. The shelf has its own older preference.
const key='the-span.locale'
export function locale(){
 try{
  const chosen=localStorage.getItem(key)
  if(chosen==='en'||chosen==='ru')return Number(chosen==='ru')
  const legacy=JSON.parse(localStorage.getItem('the-span.soundscapes.1'))?.lang
  if(legacy===1||legacy===0)return legacy
 }catch{}
 return Number(navigator.language.toLowerCase().startsWith('ru'))
}
export function remember(n){try{localStorage.setItem(key,n?'ru':'en')}catch{}}
