import {locale,remember,localize,player,previewLink} from './language.js?v=2'
import {greetings,cardLink} from './postcards.js'
let lang=locale()
const buttons=document.querySelectorAll('[data-lang]')
function change(i){
 localize(i,'studio')
 document.querySelector('nav a').textContent=player[i]
 document.querySelectorAll('article').forEach((el,j)=>{
  el.hidden=i!==j
  el.querySelector('h2').id=i===j?'letter':''
  el.querySelector('[data-river]').href=previewLink(cardLink(greetings[0]),i)
 })

 document.querySelector('h1').textContent=i?'От чертежа к реке':'From Drawing Board to River'
 document.querySelector('#heading').textContent=i?'Письмо из студии':'A letter from the studio'
 document.querySelector('.bridge').alt=i?'Чертёж моста становится акварелью над рекой.':'An engineer’s drawing of a bridge turns into a watercolour over a river.'
 document.title=document.querySelector('h1').textContent+' · The Span'
 if(location.hash==='#letter')document.querySelector('#letter').scrollIntoView({behavior:'instant'})
}
buttons.forEach((b,i)=>b.onclick=()=>{remember(i);change(i)})
change(lang)
document.documentElement.classList.remove('translating')
