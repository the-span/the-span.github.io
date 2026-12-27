// One affirmative preference. Never send the page address, note, mix, profile or local shelf.
const endpoint='https://the-span-visitors.isitors.workers.dev/light'
const key='the-span.visitors.opt-in'
const disabled=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1'
function enabled(){
 try{return !disabled()&&localStorage.getItem(key)==='yes'}catch{return false}
}
const leaf=location.pathname.replace(/^\/(ru|en)\//,'/').replace(/index\.html$/,'')
const view=document.body.dataset.view
const bucket=view!==undefined?'card'+view:leaf==='/studio/'?'studio':leaf.startsWith('/winter/')?(leaf.split('/')[2]||'winter'):'home'
const sent=new Set()
function send(kind,name){
 if(!enabled()||document.visibilityState!=='visible')return
 const body=kind+'/'+name
 if(!/^(open|listen|copy|share)\/(home|studio|winter|river|letter|midnight|card\d{1,3})$/.test(body))return
 if(sent.has(body))return
 sent.add(body)
 fetch(endpoint,{method:'POST',body,credentials:'omit',cache:'no-store',keepalive:true,referrerPolicy:'no-referrer',redirect:'error'}).catch(()=>{})
}
function open(){send('open',bucket)}
const box=document.createElement('details')
box.style.cssText='max-width:620px;width:88%;margin:16px auto;text-align:center;padding:12px 0 30px;font:14px/1.6 system-ui;color:#405866'
const label=document.createElement('summary'),explain=document.createElement('p'),choice=document.createElement('button')
label.style.cssText='cursor:pointer;list-style:none;font:italic 17px/1.5 Georgia,serif;padding:10px'
explain.style.cssText='margin:5px auto 16px;text-wrap:pretty'
choice.style.cssText='padding:10px 20px;border-radius:22px;border:1px solid #b0aba0;margin-bottom:12px'
box.append(label,explain,choice)
document.body.append(box)
const ru=()=>document.documentElement.lang==='ru'
function show(){
 const on=enabled()
 label.textContent=(on?'✦　':'✧　')+(ru()?'Огонёк на карте · '+(on?'включён':'выключен'):'A light on the map · '+(on?'on':'off'))
 explain.textContent=ru()?'Зажги огонёк своей страны на карте студии. С твоего разрешения мы считаем открытия страниц по странам, начало звучания, копирование и отправку ссылок через меню. Каждое действие с одной сценой учитываем один раз за открытие страницы. Записки и настройки звука не передаются. Сервер Cloudflare видит сетевой адрес и определяет страну. В нашей базе остаются только суточные итоги за 90 дней. Выбор сохраняется в этом браузере.':'Light up your country on the studio map. With your permission we count page opens by country, playback starts, link copies and shares. Each action per scene counts once per page load. No notes or mix settings are sent. Cloudflare sees the network address and determines the country. Our database stores only daily totals for 90 days. Your choice stays in this browser.'
 choice.textContent=disabled()?(ru()?'Отключено настройками приватности':'Disabled by browser privacy settings'):on?(ru()?'Выключить подсчёт':'Turn counting off'):(ru()?'Разрешить подсчёт':'Allow counting')
 choice.disabled=disabled()
}
choice.onclick=()=>{
 try{if(enabled())localStorage.removeItem(key);else if(!disabled())localStorage.setItem(key,'yes');show();open()}
 catch{choice.textContent=ru()?'Хранилище недоступно':'Storage unavailable'}
}
new MutationObserver(show).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
window.addEventListener('storage',show)
window.addEventListener('span-action',e=>{
 const {kind,scene}=e.detail||{}
 if(!['listen','copy','share'].includes(kind))return
 const name=typeof scene==='number'?'card'+scene:scene||bucket
 send(kind,name)
})
document.addEventListener('visibilitychange',open)
show();open()
