'use strict'
const $ = s=>document.querySelector(s), $$ = s=>[...document.querySelectorAll(s)]
const menu = [
 [5,'Спот энд Чуз',750,'Говядина, чеддер, бекон, начос, томат, салат, сладкий лук и наш соус.'],
 [1,'Чизбургер',680,'Говядина и чеддер на картофельной булочке с корнишонами, салатом и кетчупом.'],
 [3,'Ларри Бёрд',680,'Хрустящая куриная котлета с сыром и халапеньо внутри.'],
 [4,'Расселл Уэстбрук',1140,'Говядина, бекон, чеддер, карамелизированный лук, томат, салат и начос.'],
 [2,'Чикен Ранч',580,'Курица, чеддер, салат, томат и корнишоны под соусом ранч.'],
 [7,'Веджи',530,'Хашбраун, яйцо, чеддер, сладкий лук, томат и салат на картофельной булочке.'],
 [20,'Картошка фри',280,'С нашими специями и кетчупом.'],
 [19,'Батат фри',400,'Сладкий батат и соус «Тоскана».'],
 [22,'Луковые кольца',280,'Девять колец в хрустящей панировке.'],
 [21,'Картофельные дольки',310,'Дольки со специями и домашним сырным соусом.']
]
const spots = [
 ['Академ','Ильича, 10','983 312-14-20'],
 ['Ком45','Коммунистическая, 45','983 302-04-20'],
 ['Лайт','Ленина, 3','913 203-04-20'],
 ['НГТУ','Блюхера, 32/1','913 904-04-20'],
 ['Кольцово','Академика Сандахчиева, 5','913 014-14-20']
]
const phone=s=>'tel:+7'+s.replace(/\D/g,'')
const fmt=n=>n.toLocaleString('ru-RU')+' ₽'
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
spots.forEach(([name,street],i)=>$('#pickup').add(new Option(name+' · '+street,i)))
const drawer=$('#drawer'), pickup=$('#pickup')
const compactNav=matchMedia('(max-width:760px)')
let basket={}
try{const data=JSON.parse(localStorage.scBasket||'{}')
 for(const [id] of menu)if(Number.isInteger(data[id])&&data[id]>0&&data[id]<100)basket[id]=data[id]
}catch{}
function renderOrder(){
 const chosen=menu.filter(([id])=>basket[id])
 const n=chosen.reduce((s,[id])=>s+basket[id],0)
 $('#cart b').textContent=n
 $('#cart').setAttribute('aria-label','Корзина, товаров '+n)
 $('#checkout').hidden=!n
 $('#order').innerHTML=n?chosen.map(([id,name,cost])=>`<div class="line"><img src="assets/food${id}.jpg" alt=""><div><b>${name}</b><div class="qty"><button data-sub="${id}" aria-label="Убрать — ${name}">−</button>${basket[id]}<button data-add="${id}" aria-label="Ещё — ${name}">+</button></div></div><b>${fmt(cost*basket[id])}</b></div>`).join(''):'<p>Пока пусто. Начнём с бургера?</p><a class="pill" href="menu.html" id="start">К меню ↗</a>'
 $('.total strong').textContent=fmt(chosen.reduce((s,[id,,cost])=>s+cost*basket[id],0))
 if(!n)$('#start').onclick=()=>drawer.close()
 drawer.querySelectorAll('[data-add]').forEach(b=>b.disabled=basket[b.dataset.add]>=99)
 try{localStorage.scBasket=JSON.stringify(basket)}catch{}
 $('#copy').textContent='Скопировать заказ'
}
renderOrder()
try{
 const saved=localStorage.getItem('scPickup')
 const index=spots.findIndex(s=>s[1]===saved)
 if(index>=0)pickup.selectedIndex=index
}catch{}
pickup.onchange=()=>{
 const [name,street,tel]=spots[pickup.value]
 $('.pickupField span').textContent=name+'\n'+street
 try{localStorage.setItem('scPickup',street)}catch{}
 $('#call').href=phone(tel)
 updatePlaces()
 $('#call').textContent='Позвонить  +7 '+tel
 $('#copy').textContent='Скопировать заказ'
}
pickup.onchange()
$('#copy').onclick=async()=>{
 const order=[spots[pickup.value][1],...menu.filter(([id])=>basket[id]).map(([id,name])=>name+' × '+basket[id]),'Итого ≈ '+$('.total strong').textContent].join('\n')
 try{await navigator.clipboard.writeText(order);$('#copy').textContent='Скопировано ✓'}
 catch{window.prompt('Скопируй список',order)}
}
function updatePlaces(){
 $$('[data-place]').forEach(button=>{
  const selected=button.dataset.place===pickup.value
  button.setAttribute('aria-pressed',selected)
  button.textContent=selected?'Выбрано ✓':'Заберу здесь'
 })
}
function notify(text){
 $('#toast').textContent=text
 $('#toast').classList.add('show')
 clearTimeout(timer)
 timer=setTimeout(()=>$('#toast').classList.remove('show'),1850)
}
let timer
function animateAdd(button,id){
 if(!motion)return
 const from=button.getBoundingClientRect()
 const to=$('#cart b').getBoundingClientRect()
 const x=from.left+from.width/2,y=from.top+from.height/2
 const dx=to.left+to.width/2-x,dy=to.top+to.height/2-y
 const preview=document.createElement('img')
 preview.src='assets/food'+id+'.jpg'
 preview.alt=''
 preview.className='flyingDish'
 preview.style.left=x+'px'
 preview.style.top=y+'px'
 document.body.append(preview)
 const flight=preview.animate([
  {transform:'scale(.3)',opacity:0},
  {transform:'translate(-18px,-42px) rotate(-12deg)',opacity:1,offset:.24},
  {transform:'translate('+dx+'px,'+dy+'px) scale(.24) rotate(15deg)',opacity:1}
 ],{duration:540,easing:'cubic-bezier(.36,.02,.57,1)'})
 flight.onfinish=()=>{
  preview.remove()
  $('#cart b').animate([{scale:1},{scale:1.55},{scale:1}],{duration:320})
 }
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-add],[data-sub]')
 if(button){
  const id=+(button.dataset.add||button.dataset.sub)
  const q=(basket[id]||0)+(button.dataset.add?Number(button.dataset.amount||1):-1)
  if(q>99){notify('Можно добавить не более 99 шт. одного блюда');return}
  basket[id]=q
  renderOrder()
  if(drawer.open){
   const action=button.dataset.add?'add':'sub'
   const next=drawer.querySelector('[data-'+action+'="'+id+'"]')
   const target=next?.disabled?drawer.querySelector('[data-sub="'+id+'"]'):next
   if(target)target.focus({preventScroll:true})
   else if($('#start')){drawer.scrollTop=0;$('#start').focus({preventScroll:true})}
  }else{
   notify(menu.find(m=>m[0]===id)[1]+' в корзине')
   animateAdd(button,id)
   $('header').classList.remove('off')
  }
 }
 if(!e.target.closest('#toggle'))nav(false)
})
$('#cart').onclick=()=>{
 nav(false)
 drawer.showModal()
 drawer.scrollTop=0
}
$('#close').onclick=()=>drawer.close()
drawer.onclick=e=>{if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)drawer.close()}
function nav(open){
 if(open===$('#links').classList.contains('open'))return
 $('#links').classList.toggle('open',open)
 $('#toggle').setAttribute('aria-expanded',open)
 $('#navShade').hidden=!open
 $('main').inert=open
 $('footer').inert=open
}
compactNav.addEventListener('change',()=>nav(false))
$('#toggle').onclick=()=>nav(!$('#links').classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')nav(false)})
document.fonts.ready.then(()=>{
 const sign=$('.signature')
 function fit(){sign.style.transform='none';sign.style.width='max-content';sign.style.transform='scaleX('+sign.parentNode.clientWidth*.92/sign.offsetWidth+')'}
 fit();window.addEventListener('resize',fit)
})
// Original instrumental loop. Audio starts only after an explicit click.
$('.wave').innerHTML=[6,12,17,9,21,14,7,17,10,5].map((h,i)=>`<i style="--h:${h}px;--d:-${i*.13}s"></i>`).join('')
let ctx
function makeBeat(){
 const a=new AudioContext(),sr=a.sampleRate,step=60/88/4
 const beat=a.createBuffer(1,Math.floor(sr*step*64),sr),data=beat.getChannelData(0)
 const tau=2*Math.PI
 for(let i=0;i<64;i++){
 const start=Math.floor((i+(i%2?.13:0))*step*sr),k=i%16
 const bass=[65.41,55,48.999,58.27][i>>4]
 let prev=0
 for(let j=0;j<sr*1.3;j++){
 const t=j/sr,r=Math.random()-.5
 let sample=0
 if([0,7,10].includes(k))sample+=.56*Math.sin(tau*(49*t+2.2*(1-Math.exp(-45*t))))*Math.exp(-14*t)
 if(k===4||k===12)sample+=(r*.45+.17*Math.sin(tau*182*t))*Math.exp(-21*t)
 if(i%2===0||k===15)sample+=(r-prev)*.13*Math.exp(-86*t)
 prev=r
 if([0,7,10].includes(k))sample+=.23*Math.sin(tau*bass*t)*Math.exp(-4*t)
 if(k===2||k===10)for(const m of [12,15,19,22])sample+=.052*Math.sin(tau*bass*2**(m/12)*t)*Math.exp(-4*t)*Math.min(t*80,1)
 data[(start+j)%data.length]+=sample*.55
 }
 }
 const source=a.createBufferSource();source.buffer=beat;source.loop=true;source.connect(a.destination);source.start()
 return a
}
$('#sound').onclick=async function(){
 if(!ctx){ctx=makeBeat();await ctx.resume()}else if(ctx.state==='running')await ctx.suspend();else await ctx.resume()
 syncSound()
}
function syncSound(){
 const on=ctx?.state==='running'
 document.body.classList.toggle('playing',on)
 if($('#listen')){
  $('#listen').textContent=on?'Ⅱ  Пауза':'▶  Включить бит'
  $('#listen').setAttribute('aria-pressed',on)
 }
 $('#sound').setAttribute('aria-pressed',on);$('#sound').setAttribute('aria-label',on?'Выключить бит':'Включить бит')
}
