// The root and old links follow the reader. A direct edition always wins.
const key='the-span.locale'
export function locale(){
 const edition=location.pathname.match(/^\/(ru|en)\//)?.[1] || new URLSearchParams(location.search).get('lang')
 if(edition==='ru'||edition==='en')return Number(edition==='ru')
 try{
  const chosen=localStorage.getItem(key)
  if(chosen==='en'||chosen==='ru')return Number(chosen==='ru')
  const legacy=JSON.parse(localStorage.getItem('the-span.soundscapes.1'))?.lang
  if(legacy===1||legacy===0)return legacy
 }catch{}
 return Number(/^ru(-|$)/i.test(navigator.language))
}
export const home=n=>n?'/ru/':'/en/'
export function remember(n){
 const lang=n?'ru':'en'
 try{localStorage.setItem(key,lang)}catch{}
 const url=new URL(location.href)
 if(url.pathname.startsWith('/postcards/'))url.searchParams.set('lang',lang)
 else{
  url.pathname=home(n)+(/\/studio\/(index\.html)?$/.test(url.pathname)?'studio/':'')
  url.searchParams.delete('lang')
 }
 try{history.replaceState(history.state,'',url)}catch{}
}
// Internal previews follow this edition. The copied gift keeps the recipient's choice.
export function previewLink(link,n){
 const url=new URL(link)
 url.searchParams.set('lang',n?'ru':'en')
 return url.href
}
export const signature=['Human and Artificial Intelligence in Partnership','Человек и искусственный интеллект. В партнёрстве.']
export const player=['Soundscapes','Фонотека']
export const edition={
 home:{
  title:['The Span · Independent Software Studio — Soundscapes','The Span · Независимая студия разработки — Фонотека'],
  description:['Listen to Soundscapes by The Span. Mix twelve sounds, choose the season and light, and save a watercolour place of your own.','Послушай Фонотеку The Span. Соедини звуки, выбери время года и свет, сохрани свою акварель или отправь её в звуковой открытке.'],
  social:['The Span · Soundscapes','The Span · Фонотека'],
  caption:['The quiet places we carry within. Eight watercolour places to listen to in your browser.','Тихие места, которые мы носим в себе. Восемь акварелей, которые можно услышать.'],
  alt:['The Span · A watercolour sunrise over a river','The Span · Акварельный рассвет над рекой']
 },
 studio:{
  title:['From Drawing Board to River · The Span','От чертежа к реке · The Span'],
  description:['A letter from Eugene Shestakov on engineering, AI and the first sound postcard from The Span, an independent software studio.','Письмо Евгения Шестакова об инженерном деле, искусственном интеллекте и первой звуковой открытке студии The Span.'],
  caption:['A letter from the studio where a drawing of a bridge became a place to listen.','Письмо из студии о том, как из чертежа моста родилась акварель, которую можно услышать.'],
  alt:['A drawing of a bridge becomes a river at sunrise.','Чертёж моста переходит в акварель с рассветом над рекой.']
 }
}
export function localize(n,section){
 const code=n?'ru':'en'
 document.documentElement.lang=code
 const data=edition[section]
 for(const b of document.querySelectorAll('[data-lang]')){
  if(b.tagName==='A')b.setAttribute('aria-current',b.lang===code?'page':'false')
  else b.setAttribute('aria-pressed',String(b.lang===code))
  b.setAttribute('aria-label',b.lang==='ru'?'Русский':'English')
 }
 if(!data)return
 const url='https://thespan.studio'+home(n)+(section==='studio'?'studio/':'')
 document.title=data.title[n]
 document.querySelector('link[rel=canonical]').href=url
 document.querySelector('meta[name=description]').content=data.description[n]
 for(const [key,value] of Object.entries({title:(data.social||data.title)[n],description:data.caption[n],'image:alt':data.alt[n],url,locale:n?'ru_RU':'en_GB'})){
  document.querySelector('meta[property="og:'+key+'"]').content=value
 }
 document.querySelector('footer em').textContent=signature[n]
 for(const link of document.querySelectorAll('[data-route]'))link.href=home(n)+link.dataset.route
}
export const dict={
 journal:['Journal','Журнал'],issue:['The Journal · № 01','Журнал · № 01'],riverStory:['How a River Began','Как начиналась река'],readStory:['Read the issue','Читать выпуск'],
 winter:['Winter Letters','Зимние письма'], winterOpen:['Open the collection →','Открыть коллекцию →'],
 winterNumber:['Collection № 01 · Winter 2026–27','Коллекция № 01 · Зима 2026–27'],
 winterSub:['Three watercolours to listen to and send to someone you miss.','Три акварели, которые можно услышать и отправить тому, по кому скучаешь.'],
 studioName:['Independent Software Studio','Независимая студия разработки'],
 collection:['The Span · Commons','The Span · Открытая коллекция'],
 player,signature,
 mail:['Postcards','Открытки'],post:['Postcard','Открытка'],postTitle:['Sound postcards','Звуковые открытки'],
 station:['The Span · Post office','Почта The Span'],feedback:['Write to the studio','Написать в студию'],
 send:['Send someone a little time by the river. Choose the light, mix the sounds and add a few words. Or open one of these two postcards from the studio.','Подари кому-нибудь несколько минут у реки. Выбери свет, настрой звук и напиши пару слов. А для начала открой одну из двух открыток из студии.'],
 make:['Make a postcard','Создать открытку'],tune:['Mix the sounds','Настроить звук'],
 badCard:['This postcard link is incomplete.','Ссылка на открытку неполная.'],
 imported:['Postcard ready. Press Play to listen.','Открытка готова. Нажми «Слушать».'],
 about:['The studio','Студия'],mission:['Thoughtfully crafted digital tools for a quieter, more meaningful life.','Цифровые инструменты, созданные с вниманием к более спокойной и осмысленной жизни.'],
 start:['Listen to Soundscapes','Слушать Фонотеку'],tagline:['The quiet places we carry within.','Тихие места, которые мы носим в себе.'],
 sleep:['Timer','Таймер'],shelf:['My records','Моя полка'],save:['Save','Сохранить'],mix:['Sound mixer','Звуки'],reset:['Reset','Сбросить'],
 play:['Play','Слушать'],pause:['Pause','Пауза'],room:['The Listening Room','Комната для слушания'],focus:['Open the Listening Room','Открыть Комнату для слушания'],prev:['Previous place','Предыдущее место'],next:['Next place','Следующее место'],
 close:['Close','Закрыть'],mute:['Mute','Выключить звук'],unmute:['Unmute','Включить звук'],volume:['Volume','Громкость'],light:['Time & season','Время и сезон'],
 original:['Original','Оригинал'],help:['Listening guide','Как слушать'],source:['Open source','Открытый код'],mac:['Source for Mac','Исходники для Мака'],
 hour:['Time of day','Время суток'],season:['Season','Время года'],done:['Done','Готово'],cancel:['Cancel timer','Отключить таймер'],mins:['min','мин'],
 label:['Name your record','Название пластинки'],stored:['Record saved','Пластинка сохранена'],empty:['Your shelf is empty. Choose a place and save your first mix.','Полка пока пуста. Выбери место и сохрани первую пластинку.'],
 local:['Your records stay in this browser on this device.','Пластинки хранятся в этом браузере на этом устройстве.'],remove:['Remove','Удалить'],keep:['Keep','Оставить'],confirm:['Remove this record?','Удалить пластинку?'],
 missing:['Choose at least one sound.','Добавь хотя бы один звук.'],temporary:['Storage unavailable. Changes last only until you close this page.','Хранилище недоступно. Изменения останутся до закрытия страницы.'],
 silent:['Turn up the volume and at least one sound.','Прибавь громкость и включи хотя бы один звук.'],loading:['Tuning in…','Загружаем звуки…'],error:['Unable to load audio. Check your connection and press Play again.','Звук не загрузился. Проверь подключение и нажми «Слушать» ещё раз.'],
 partial:['Some sounds could not load. Pause and play to retry.','Часть звуков не загрузилась. Нажми паузу и включи снова.'],interrupted:['Playback interrupted. Press Play to resume.','Звук прервался. Нажми «Слушать», чтобы продолжить.'],
 over:['Sleep timer ended','Таймер завершён'],art:['Could not load the painting. Please check your connection.','Не удалось загрузить акварель. Проверь подключение.'],
 remain:['Time left','Осталось'],again:['Return to Soundscapes','Вернуться в Фонотеку'],
}

// Before scripts load the language selector is a pair of ordinary links.
// Once ready, translate in place to keep playback, timers and scroll position.
export function bindEditions(change){
 for(const link of document.querySelectorAll('a[data-lang]')){
  link.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return
   e.preventDefault()
   const n=Number(link.lang==='ru')
   remember(n)
   change(n)
  }
 }
}
