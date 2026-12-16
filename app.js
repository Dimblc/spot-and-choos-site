'use strict'
const $ = s=>document.querySelector(s), $$ = s=>[...document.querySelectorAll(s)]
// Меню на Ильича, 10 от 16.01.2026. Номер блюда сохраняется в ссылке и корзине.
// Формат позиции — ID, название, цена в рублях, описание, размер порции.
const sections = [
 {key:'burgers',label:'Бургеры',items:[
  [5,'Спот энд Чуз',750,'Мраморная говядина, чеддер, бекон и начос. На картофельной булочке с томатом, салатом, карамелизированным луком и нашим соусом.','338 г'],
  [1,'Чизбургер',680,'Котлета из мраморной говядины на картофельной булочке. Сверху чеддер, корнишоны, салат и кетчуп.','287 г'],
  [3,'Ларри Бёрд',680,'Куриная котлета в хрустящей панировке. Внутри сыр и перец халапеньо.','374 г'],
  [4,'Расселл Уэстбрук',1140,'Мраморная говядина на картофельной булочке с беконом и чеддером. Добавляем начос, томат, салат, сладкий карамелизированный лук и фирменный соус.','494 г'],
  [2,'Чикен Ранч',580,'Куриная котлета с соусом ранч на картофельной булочке. С чеддером, корнишонами, свежим томатом и салатом.','324 г'],
  [6,'Буррито BBQ',540,'Курицу с кукурузой, красным луком и сладким перцем заворачиваем в тортилью. Добавляем паприку, чеснок, барбекю и чесночный соус.','350 г']
 ]},
 {key:'snacks',label:'Закуски',items:[
  [20,'Картошка фри',280,'Выбирай приправу к картошке. Кетчуп уже в порции.','115 г'],
  [19,'Батат фри',400,'Жареный батат с нашей смесью специй и соусом «Тоскана».','150 г'],
  [22,'Луковые кольца',280,'Девять колец в панировке с фирменной приправой.','133 г'],
  [21,'Картофельные дольки',310,'Картофель по-деревенски с нашей приправой. К нему подаём домашний сырный соус.','238 г']
 ]},
 {key:'veg',label:'Без мяса',items:[
  [7,'Веджи',530,'На картофельной булочке — хашбраун, чеддер и яйцо. Салат, томат и карамелизированный лук сверху.','319 г'],
  [8,'Веджи буррито',540,'Пшеничная тортилья с растительным аналогом говядины, шампиньонами, фасолью, чеддером и гуакамоле. В начинке также томаты, лук и специи.','320 г'],
  [9,'Веджи чизбургер',600,'Картофельная булочка с растительной котлетой, чеддером, корнишонами, салатом и кетчупом.','287 г'],
  [10,'Веджи Расселл Уэстбрук',1000,'Большой бургер с растительной котлетой, чеддером и начос. На картофельной булочке с карамелизированным луком, томатом и салатом.','494 г'],
  [11,'Веджи Спот энд Чуз',670,'Растительная котлета с начос и чеддером на картофельной булочке. Добавляем карамелизированный лук, томат и салат.','338 г']
 ]},
 {key:'combo',label:'Комбо',items:[
  [15,'Детское комбо',600,'Мини-бургер с мраморной говядиной, чеддером и домашним соусом. К нему маленькая порция фри и газировка или холодный чай.','179 г'],
  [16,'Супокомбо',830,'Выбери суп. В набор также входят батат и наш холодный чай.','680 г'],
  [17,'Комбо 420',960,'Выбери бургер и напиток — газировку или наш холодный чай. Картошка фри входит в набор.','115 г'],
  [18,'Острое комбо',1140,'К бургеру «Спот энд Чуз» добавляем халапеньо. В наборе луковые кольца и напиток — холодный чай или газировка.','471 г']
 ]},
 {key:'soups',label:'Супы',items:[
  [14,'Сырный суп',350,'Курица и бекон в сырном супе. Сверху специи и хрустящий лук.','230 г']
 ]},
 {key:'drinks',label:'Напитки',items:[
  [23,'Газировка «Добрый»',210,'Вкус можно выбрать при заказе.','330 мл'],
  [24,'Холодный чай с лимоном',170,'Готовим лимонный чай по своему рецепту и подаём охлаждённым.','330 мл']
 ]},
 {key:'desserts',label:'Десерты',items:[
  [12,'Баноффи пай',340,'Банан и варёная сгущёнка на основе из молочного печенья. Сверху взбитые сливки, кокос, арахис и карамель.','220 г'],
  [13,'Лаймовый торт',330,'Песочная основа с клюквой и лаймом. В креме творожный сыр и сгущёнка, сверху взбитые сливки.','199 г']
 ]},
 {key:'sauces',label:'Соусы',items:[
  [27,'Гриль халапеньо',70,'Острый соус с перцем халапеньо, который обжариваем на гриле.','35 г'],
  [28,'Кетчуп',30,'Классика к картошке фри.','45 г'],
  [29,'Сырный соус',70,'В основе молоко и сыр. Для густоты добавляем муку и сливочное масло.','40 г'],
  [30,'Соус том-ям',70,'Попробуй с хрустящими луковыми кольцами.','35 г'],
  [31,'Соус «Тоскана»',70,'Сушёные томаты и травы в сливочном соусе.','35 г'],
  [32,'Фирменный соус',70,'Наш соус к бургерам и закускам.','35 г'],
  [33,'Чесночный соус',70,'К картофельным долькам или буррито.','35 г'],
  [34,'Соус чипотле',70,'Копчёный чипотле придаёт соусу остроту и аромат дыма.','35 г']
 ]},
 {key:'spices',label:'Специи',items:[
  [25,'Спайс «Лайм и кинза»',480,'Приправа с лаймом и чесноком, солью и кинзой.','60 г'],
  [26,'Оригинальный спайс',480,'Смесь паприки, чёрного и кайенского перцев с укропными семенами, луком, чесноком и солью.','60 г']
 ]},
 {key:'special',label:'Блюдо месяца',items:[
  [35,'Буррито «Биф чипотле»',670,'Говядина с чеддером, фасолью, томатами и луком в тортилье. Остроту перца чипотле и специй смягчает сметана.','340 г']
 ]}
]
const menu=sections.flatMap(section=>section.items)
const imageFor=id=>'assets/food'+id+(id===15?'.png':'.jpg')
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
 $('#order').innerHTML=n?chosen.map(([id,name,cost])=>`<div class="line"><img src="${imageFor(id)}" alt=""><div><b>${name}</b><div class="qty"><button data-sub="${id}" aria-label="Убрать — ${name}">−</button>${basket[id]}<button data-add="${id}" aria-label="Ещё — ${name}">+</button></div></div><b>${fmt(cost*basket[id])}</b></div>`).join(''):'<p>Пока пусто. Начнём с бургера?</p><a class="pill" href="menu.html" id="start">К меню ↗</a>'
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
 preview.src=imageFor(id)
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
