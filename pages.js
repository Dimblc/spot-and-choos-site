'use strict'
function homeAnimations(signal){
const slides=['hero.webp','two.webp','three.webp'],banner=$('#mainBurger')
let frame=0,swipe
function change(d){
 frame=(frame+d+3)%3
 banner.src='assets/'+slides[frame]
 banner.alt=['Двойной бургер в обёртке Spot & Choo’s','Бургер с чеддером и салатом','Бургер с расплавленным сыром'][frame]
 $('#num').textContent='0'+(frame+1)
 if(motion)banner.animate([{opacity:0,translate:d*110+'px 30px',rotate:d*15+'deg',scale:.78},{opacity:1,translate:'0px 0px',rotate:'0deg',scale:1}],{duration:570,easing:'cubic-bezier(.15,.83,.3,1.15)'})
}
$('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1)
banner.ontouchstart=e=>{
 const finger=e.touches[0]
 swipe=e.touches.length===1?{id:finger.identifier,x:finger.clientX,y:finger.clientY}:null
}
banner.ontouchcancel=()=>{swipe=null}
banner.ontouchend=e=>{
 const finger=e.changedTouches[0],start=swipe
 swipe=null
 if(!start||e.touches.length||start.id!==finger.identifier)return
 const dx=finger.clientX-start.x,dy=finger.clientY-start.y
 if(Math.abs(dx)>45&&Math.abs(dx)>1.4*Math.abs(dy))change(dx<0?1:-1)
}
const hero=$('.hero'),art=$('.float'),layers=$$('.layers img'),assembly=$('.assembly'),photos=$$('.photos figure')
let last=0,x=0,y=0,queued=false
const clamp=v=>Math.min(1,Math.max(0,v))
function draw(){
 queued=false
 if(signal.aborted)return
 const sc=scrollY,H=innerHeight
 if(Math.abs(sc-last)>7){
 $('header').classList.toggle('off',sc>130&&sc>last&&sc<hero.offsetHeight-110&&!$('#links').classList.contains('open')&&!drawer.open)
 last=sc
 }
 if(motion&&sc<hero.offsetHeight+150){
 art.style.transform=`translate(${x*16}px,${y*10-sc*.12}px) rotate(${sc*.016}deg)`
 hero.querySelector('h1').style.transform='translateY('+sc*.19+'px)'
 }
 const rect=assembly.getBoundingClientRect()
 if(rect.top<1.15*H&&rect.bottom>0){
 const t=motion?clamp((H*.65-rect.top)/(rect.height-H*.52)):1
 layers.forEach((el,i)=>{
 const sign=i%2?1:-1
 el.style.top=(i*(5+t*14)+19*(1-t))+'%'
 el.style.transform=`translateX(${sign*((1-t)*80+i*1.3)}%) rotate(${sign*(5+35*(1-t))}deg)`
 })
 }
 const offset=photos[0].parentElement.getBoundingClientRect().top/H
 if(motion&&offset<1.6&&offset>-2)photos.forEach((f,i)=>f.style.translate='0 '+offset*(i===1?-36:24)+'px')
}
function queue(){if(!queued){queued=true;requestAnimationFrame(draw)}}
window.addEventListener('scroll',queue,{passive:true,signal})
window.addEventListener('resize',queue,{signal})
hero.onpointermove=e=>{if(e.pointerType==='mouse'){x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5;queue()}}
draw()
}

const categories=['burgers','snacks','veg']
const params=()=>new URLSearchParams(location.search)
const filterIndex=()=>Math.max(0,categories.indexOf(params().get('category')))
function card([id,name,cost,desc],i,tab){
 const category=tab===undefined?(id>10?1:0):tab
 return `<article class="card" style="--delay:${i*55}ms">
 <a href="dish.html?id=${id}&amp;category=${categories[category]}" data-dish="${id}">
 <div class="pic"><img loading="lazy" src="assets/food${id}.jpg" alt=""><span aria-hidden="true"><svg><use href="#arrow"/></svg></span></div>
 <h3>${name}</h3></a><p>${desc}</p>
 <div class="cost">${fmt(cost)}<button class="plus" data-add="${id}" aria-label="Добавить в корзину — ${name}">+</button></div></article>`
}
function picks(items){
 $('.picksGrid').innerHTML=items.map((item,i)=>card(item,i)).join('')
}
function showMenu(tab){
 $$('.tabs button').forEach((b,i)=>{
  b.classList.toggle('active',i===tab)
  b.setAttribute('aria-pressed',i===tab)
  b.onclick=()=>{
   const tabs=b.parentElement
   if($('#items').getBoundingClientRect().top<tabs.getBoundingClientRect().bottom){
    scrollBy({top:$('#items').getBoundingClientRect().top-tabs.getBoundingClientRect().bottom-10,behavior:'instant'})
   }
   if(i===tab)return
   if(location.protocol!=='file:')history.replaceState(history.state,'','menu.html?category='+categories[i])
   showMenu(i)
  }
 })
 const items=menu.filter(([id])=>tab===0?id<10:tab===1?id>10:id===7||id>10)
 $('#items').innerHTML=items.map((item,i)=>card(item,i,tab)).join('')
}
function showDish(){
 const idParam=params().get('id')
 const match=idParam===null?menu[0]:menu.find(([id])=>id===Number(idParam))
 if(!match){
  $('#dish').innerHTML='<h1 class="pageTitle">Блюдо не найдено</h1><a class="pill black" href="menu.html">Вернуться в меню</a>'
  $('.more').hidden=true
  return
 }
 const [id,name,cost,desc]=match
 const tab=params().has('category')?filterIndex():Number(id>10)
 document.title=name+' · Spot&Choo’s'
 $('#dish').innerHTML=`<a class="backLink" href="menu.html?category=${categories[tab]}"><svg><use href="#arrow"/></svg> Меню</a>
 <div class="dishLayout"><div class="pic dishPic"><img src="assets/food${id}.jpg" alt="${name}" fetchpriority="high"></div>
 <div class="details"><h1 class="pageTitle">${name}</h1><p>${desc}</p>
 <div class="purchase"><div class="qty"><button disabled aria-label="Уменьшить количество">−</button><output>1</output><button aria-label="Увеличить количество">+</button></div>
 <button class="pill buy" data-add="${id}">В корзину · ${fmt(cost)}</button></div>
 <p class="fine">Цена ориентировочная. Уточни её при звонке в бургерную.</p></div></div>`
 let amount=1
 const [less,more]=$$('.purchase .qty button')
 function count(d){
  amount+=d
  less.disabled=amount<=1
  more.disabled=amount>=99
  $('.qty output').value=amount
  $('.buy').dataset.amount=amount
  $('.buy').textContent='В корзину · '+fmt(cost*amount)
 }
 less.onclick=()=>count(-1)
 more.onclick=()=>count(1)
 picks(menu.filter(([other])=>id<10?other>10:other<10).slice(0,3))
}
function showPlaces(){
 $('#places').innerHTML=spots.map(([name,street,tel],i)=>{
  const map='https://2gis.ru/novosibirsk/search/'+encodeURIComponent((i===4?'Кольцово, ':'Новосибирск, ')+street)
  return `<article class="place" style="--delay:${i*65}ms">
   <h2><small>0${i+1}</small>${name}</h2>
   <a class="map" href="${map}" target="_blank" rel="noopener" aria-label="${street} на карте">${street} ↗</a>
   <a href="${phone(tel)}">+7 ${tel}</a><button data-place="${i}"></button></article>`
 }).join('')
 updatePlaces()
 $$('[data-place]').forEach((b,i)=>b.onclick=()=>{
  pickup.value=i
  pickup.onchange()
  notify('Самовывоз · '+spots[i][1])
 })
}
let lifecycle
const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(isIntersecting){target.classList.remove('wait');reveal.unobserve(target)}
}),{rootMargin:'0px 0px -3%'})
function mount(){
 lifecycle?.abort()
 lifecycle=new AbortController()
 reveal.disconnect()
 const page=$('main').dataset.page
 $('header').classList.remove('off')
 $$('#links a').forEach(a=>{
  if(a.getAttribute('href')===(page==='dish'?'menu':page)+'.html')a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 })
 if(page==='index'){
  picks(menu.slice(0,3))
  homeAnimations(lifecycle.signal)
 }
 if(page==='menu')showMenu(filterIndex())
 if(page==='dish')showDish()
 if(page==='spots')showPlaces()
 if(page==='about')$('#listen').onclick=()=>$('#sound').click()
 syncSound()
 const words=['Академгородок','Бургеры','Хип-хоп','Новосибирск','Spot & Choo’s','Уличная культура']
 if($('.ticker div'))$('.ticker div').innerHTML=('<span>'+words.map(w=>w+'<svg><use href="#star"/></svg>').join('')+'</span>').repeat(4)
 if(motion)$$('.reveal').forEach(el=>{el.classList.add('wait');reveal.observe(el)})
}
mount()

// Обычные HTML-ссылки работают и без перехвата. По HTTP сохраняем плеер и корзину.
if(location.protocol==='http:'||location.protocol==='https:'){
 history.scrollRestoration='manual'
 const pages=['index.html','menu.html','about.html','spots.html','dish.html']
 const positions=new Map()
 const newKey=()=>Math.random().toString(36).slice(2)
 let key=history.state?.spotKey||newKey()
 history.replaceState({spotKey:key},'')
 let request,transition
 const wipe=$('#wipe')
 async function navigate(url,backKey,photo){
  request?.abort()
  transition?.skipTransition()
  const controller=request=new AbortController()
  const signal=controller.signal
  positions.set(key,{y:scrollY,x:$('.picksGrid')?.scrollLeft||0})
  nav(false)
  drawer.close()
  $('#toast').classList.remove('show')
  wipe.getAnimations({subtree:true}).forEach(a=>a.cancel())
  try{
   const response=await fetch(url,{signal})
   if(!response.ok)throw Error('HTTP '+response.status)
   const doc=new DOMParser().parseFromString(await response.text(),'text/html')
   const main=doc.querySelector('main[data-page]')
   if(!main)throw Error('Нет содержимого страницы')
   if(signal.aborted)return
   const swap=()=>{
    if(signal.aborted)return
    key=backKey||newKey()
    if(!backKey)history.pushState({spotKey:key},'',url)
    document.title=doc.title
    $('meta[name=description]').content=doc.querySelector('meta[name=description]').content
    $('main').replaceWith(main)
    mount()
    const pos=positions.get(key)
    if(pos&&$('.picksGrid'))$('.picksGrid').scrollLeft=pos.x
    scrollTo({top:pos?.y||0,behavior:'instant'})
    main.focus({preventScroll:true})
   }
   if(!motion){swap();return}
   if(photo&&document.startViewTransition){
    photo.style.viewTransitionName='dish-photo'
    transition=document.startViewTransition(async()=>{
     swap()
     const pic=$('.dishPic')
     if(!pic||signal.aborted)return
     pic.style.viewTransitionName='dish-photo'
     await pic.querySelector('img').decode().catch(()=>{})
    })
    await transition.finished
    if(!signal.aborted){
     $('.dishPic')?.style.removeProperty('view-transition-name')
     transition=null
    }
   }else{
    const direction=backKey?-1:1
    const translate=n=>'translateY('+n*direction+'%) skewY(-4deg)'
    const timing={duration:255,easing:'cubic-bezier(.68,0,.32,1)',fill:'forwards'}
    const cover=wipe.animate([{transform:translate(112)},{transform:translate(0)}],timing)
    wipe.querySelector('i').animate([{rotate:'-18deg',scale:.65},{rotate:'7deg',scale:1.15},{rotate:'18deg',scale:.8}],{duration:570})
    await cover.finished
    if(signal.aborted)return
    swap()
    const exit=wipe.animate([{transform:translate(0)},{transform:translate(-112)}],{...timing,delay:35,fill:'both'})
    cover.cancel()
    await exit.finished
    exit.cancel()
   }
  }catch(error){
   if(!signal.aborted)location.assign(url)
  }
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]')
  if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||a.target||a.download)return
  const url=new URL(a.href)
  if(url.origin!==location.origin)return
  if(url.hash==='#top'){e.preventDefault();scrollTo({top:0});return}
  if(!pages.includes(url.pathname.split('/').pop()))return
  e.preventDefault()
  if(url.href===location.href||(url.pathname.endsWith('/index.html')&&$('main').dataset.page==='index')){
   scrollTo({top:0})
   return
  }
  const photo=a.dataset.dish?a.querySelector('.pic'):null
  navigate(url,null,photo)
 })
 window.addEventListener('popstate',e=>{
  if(e.state?.spotKey)navigate(new URL(location.href),e.state.spotKey)
  else location.reload()
 })
}
