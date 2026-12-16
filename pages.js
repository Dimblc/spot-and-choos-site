'use strict'
function homeAnimations(signal){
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

const categories=[{key:'all',label:'Всё',items:menu},...sections]
const params=()=>new URLSearchParams(location.search)
const sectionOf=item=>sections.find(section=>section.items.includes(item))
const photoPath=(id,width)=>`assets/hd/food${id}-${width}.webp`
function dishImage(id,alt,detail=false){
 const sizes=detail?'(max-width:760px) 90vw, 44vw':'(max-width:540px) 90vw, (max-width:1000px) 45vw, 30vw'
 const widths=detail?[800,1600,3840]:[800,1600]
 const srcset=widths.map(w=>photoPath(id,w)+' '+w+'w').join(', ')
 const priority=detail?'fetchpriority="high"':'loading="lazy" decoding="async"'
 return `<img ${priority} src="${photoPath(id,800)}" srcset="${srcset}" sizes="${sizes}" alt="${alt}">`
}
function card(item,i,category=sectionOf(item)){
 const [id,name,cost,desc,portion]=item
 return `<article class="card" style="--delay:${(i%3)*55}ms">
 <a href="dish.html?id=${id}&amp;category=${category.key}" data-dish="${id}">
 <div class="pic">${dishImage(id,'')}<span aria-hidden="true"><svg><use href="#arrow"/></svg></span></div>
 <h3>${name}</h3></a><p>${desc}</p>
 <div class="cost"><span>${fmt(cost)} <small>${portion}</small></span><button class="plus" data-add="${id}" aria-label="Добавить в корзину — ${name}">+</button></div></article>`
}
function picks(items){
 $('.picksGrid').innerHTML=items.map((item,i)=>card(item,i)).join('')
}
function showMenu(){
 const tabs=$('.tabs'),picker=$('#categoryPicker')
 const buttons=categories.map(category=>{
  const button=document.createElement('button')
  button.textContent=category.key==='all'?'Всё меню':category.label
  button.onclick=()=>select(category,true)
  tabs.append(button)
  picker.add(new Option(button.textContent+' · '+category.items.length,category.key))
  return button
 })
 const findCategory=key=>categories.find(c=>c.key===key)||categories[0]
 picker.onchange=()=>select(findCategory(picker.value),true)
 function select(category,interactive){
  const first=$('#items').getBoundingClientRect().top
  const bottom=$('.menuNav').getBoundingClientRect().bottom
  if(interactive&&first<bottom){
   scrollBy({top:first-bottom-10,behavior:'instant'})
  }
  if(interactive&&location.protocol!=='file:'){
   history.replaceState(history.state,'','menu.html?category='+category.key)
  }
  picker.value=category.key
  buttons.forEach((b,i)=>{
   const active=categories[i]===category
   b.classList.toggle('active',active)
   b.setAttribute('aria-pressed',active)
  })
  const chosen=buttons[categories.indexOf(category)]
  tabs.scrollTo({left:chosen.offsetLeft-(tabs.clientWidth-chosen.offsetWidth)/2,behavior:interactive&&motion?'smooth':'instant'})
  $('#items').innerHTML=category.items.map((item,i)=>card(item,i,category)).join('')
  $('#menuCount').textContent=category.label+' · '+category.items.length
 }
 select(findCategory(params().get('category')),false)
}
function setupPhoto(id,name){
 const viewer=$('#photoViewer'),viewport=$('.photoViewport'),zoom=$('.photoZoom')
 const full=zoom.querySelector('img')
 $('.dishPic').onclick=()=>{
  full.alt=name
  full.src=photoPath(id,3840)
  full.onerror=()=>{full.onerror=null;full.src=$('.dishPic img').currentSrc}
  zoom.setAttribute('aria-pressed','false')
  viewer.showModal()
 }
 $('.photoClose').onclick=()=>viewer.close()
 viewport.onclick=e=>{if(e.target===viewport)viewer.close()}
 zoom.onclick=e=>{
  const bounds=zoom.getBoundingClientRect()
  const x=e.detail?(e.clientX-bounds.left)/bounds.width:.5
  const y=e.detail?(e.clientY-bounds.top)/bounds.height:.5
  const enlarge=zoom.getAttribute('aria-pressed')!=='true'
  zoom.setAttribute('aria-pressed',enlarge)
  if(enlarge){
   viewport.scrollLeft=x*zoom.offsetWidth-viewport.clientWidth/2
   viewport.scrollTop=y*zoom.offsetHeight-viewport.clientHeight/2
  }
 }
}
function showDish(){
 const idParam=params().get('id')
 const match=idParam===null?menu[0]:menu.find(([id])=>id===Number(idParam))
 if(!match){
  $('#dish').innerHTML='<h1 class="pageTitle">Блюдо не найдено</h1><a class="pill black" href="menu.html">Вернуться в меню</a>'
  $('.more').hidden=true
  return
 }
 const [id,name,cost,desc,portion]=match
 const section=sectionOf(match)
 const category=categories.find(c=>c.key===params().get('category')&&c.items.includes(match))||section
 document.title=name+' · Spot&Choo’s'
 $('#dish').innerHTML=`<a class="backLink" href="menu.html?category=${category.key}"><svg><use href="#arrow"/></svg> Меню</a>
 <div class="dishLayout"><button class="pic dishPic${['drinks','spices'].includes(section.key)?' tall':''}" aria-label="Открыть фото блюда крупно" aria-haspopup="dialog">
 ${dishImage(id,name,true)}
 <svg class="expandPhoto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7"/></svg></button>
 <div class="details"><div class="dishMeta">${section.label} · ${portion}</div><h1 class="pageTitle">${name}</h1><p>${desc}</p>
 <div class="purchase"><div class="qty"><button disabled aria-label="Уменьшить количество">−</button><output>1</output><button aria-label="Увеличить количество">+</button></div>
 <button class="pill buy" data-add="${id}">В корзину · ${fmt(cost)}</button></div>
 <p class="fine">Цена на 16.01.2026. Уточни стоимость и наличие в своей точке.</p></div></div>`
 setupPhoto(id,name)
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
 const sides={snacks:'sauces',combo:'desserts',desserts:'drinks',soups:'snacks',sauces:'snacks',spices:'snacks'}
 const extra=sections.find(s=>s.key===(sides[section.key]||'snacks'))
 picks(extra.items.slice(0,3))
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
 if(page==='menu')showMenu()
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
