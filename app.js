'use strict'
const $=id=>document.getElementById(id),motion=matchMedia('(prefers-reduced-motion: reduce)')
if (/Windows/i.test(navigator.userAgentData?.platform||navigator.userAgent))document.body.classList.add('windows')
const list=[["otter","相机水獭"],["panda","端茶熊猫"],["capy","橘子水豚"],["rider","机车羊"],["shiba","酷柴"],["redpanda","赤丸"],["corgi","柯基"],["calico","三花"],["retroboy","掌机"],["shark","鲨鱼"],["penguin","企鹅"],["fox","赤狐"],["synth","合成"],["duck","太空"],["frog","抹茶"],["moai","摩艾"],["crt","CRT"],["pixel","像素"],["cybercat","夜猫"],["ronin","浪人"],["orbit","星轨"],["echo","回声"],["frame","底片"],["apex","零号"],["frost","雪线"],["trick","幕夜"],["celadon","青瓷"],["blaze","赤练"]]
const faces=$('faces'),roster=$('roster'),buddy=$('buddy'),img=buddy.firstElementChild
let chosen=0,turn=0,reset,blink,latest
const art=(key,pose)=>'art/'+key+'_'+pose+'.webp'
function swap(pose,ready){
 const key=list[chosen][0],src=art(key,pose)
 const next=latest=new Image()
 next.fetchPriority='high'
 next.onload=()=>{
  if(next!==latest)return
  img.src=src
  if(ready)ready()
 }
 next.onerror=()=>{
  if(next!==latest||pose==='idle_0')return
  swap('idle_0',blinkLater)
 }
 next.src=src
}
$('poke').onclick=()=>buddy.click()
function animation(el,frames,ms){
 if(motion.matches||!el.animate)return Promise.resolve()
 return el.animate(frames,{duration:ms,easing:'ease-in-out'}).finished.catch(()=>{})
}
function blinkLater(){
 clearTimeout(blink)
 if(chosen>3||motion.matches)return
 blink=setTimeout(()=>{
   swap('idle_2',()=>{blink=setTimeout(()=>swap('idle_0',blinkLater),150)})
 },2700+Math.random()*2600)
}
function respond(pose,words,hold=1700){
 clearTimeout(blink);clearTimeout(reset)
 $('say').textContent=words
 swap(pose,()=>{
  animation(img,[{transform:'scale(1)'},{transform:'scale(1.06,.93)'},{transform:'translateY(-4%) rotate(-3deg)'},{transform:'scale(1)'}],400)
  reset=setTimeout(()=>swap('idle_0',blinkLater),hold)
 })
}
function pick(i,initial=false){
 chosen=i;turn=0
 const [key,name]=list[chosen]
 $('who').textContent=name+'的桌面'
 buddy.setAttribute('aria-label','摸摸'+name)
 document.querySelectorAll('.cast').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===i)))
 for(const pose of ['idle_0','happy','wave',...(i<4?['idle_2','nuzzle','type']:[])])new Image().src=art(key,pose)
 if(!initial){
  const thumb=(roster.children[i]||faces.children[i])?.firstElementChild
  if(thumb?.naturalWidth)img.src=thumb.src
  respond('wave',name+'来啦！',1350)
  if($('scene').getBoundingClientRect().top<0)$('scene').scrollIntoView({block:'center'})
 }else respond('wave','今天我值班！',2850)
}
function tile(i,group){
 const [key,name]=list[i],el=document.createElement('button')
 el.className='cast';el.dataset.i=i
 const pic=new Image();pic.alt='';pic.loading='lazy';pic.src=art(key,'idle_0')
 el.append(pic,name);el.onclick=()=>pick(i)
 group.append(el)
}
for(let i=0;i<9;i++)tile(i,faces)
$('all').onclick=()=>{
 if(!roster.childElementCount)list.forEach((_,i)=>tile(i,roster))
 roster.hidden=!roster.hidden
 $('all').setAttribute('aria-expanded',String(!roster.hidden))
 $('all').firstChild.textContent=roster.hidden?'全部 28 只 ':'收起 '
 roster.children[chosen]?.setAttribute('aria-pressed','true')
 if(!roster.hidden)faces.parentNode.scrollIntoView({block:'nearest'})
}
buddy.onclick=()=>{
 const poses=chosen<4?[['nuzzle','再摸一下。'],['happy','好啦，换我夸你！'],['type','你歇会儿，我来敲。']]:[['happy','再摸一下。'],['wave','换我跟你打招呼！']]
 respond(...poses[turn++%poses.length])
}
$('deck').onclick=()=>pick((chosen+1)%list.length)
pick(0,true)
let running=false,retort=false,letter=0
const send=$('send'),pie=$('throw'),left=$('from'),right=$('to'),flight=$('flight'),line=$('line')
async function play(mail){
 if(running)return
 running=true
 const back=retort&&!mail
 send.disabled=pie.disabled=true
 line.hidden=true;const cream=$('cream');cream.setAttribute('hidden','')
 const one=back?right:left,two=back?left:right,k=back?'capy':'panda',j=back?'panda':'capy'
 await Promise.all([[k,mail?'mail':'pounce'],[j,mail?'happy':'shock'],[k,mail?'wave':'happy'],[j,'idle_0']].map(([key,pose])=>{
  const a=new Image();a.src=art(key,pose);return a.decode().catch(()=>{})
 }))
 one.src=art(k,mail?'mail':'pounce');two.src=art(j,'idle_0')
 one.style.transform=back?'scaleX(-1)':'none';two.style.transform=''
 flight.textContent=mail?'✉️':'🥧';flight.style.display='block'
 const sign=back?-1:1
 await animation(flight,[{transform:'translate('+(-sign*146)+'%,35%) rotate(0deg)'},{transform:'translate(0,-135%) rotate('+sign*(mail?12:165)+'deg)'},{transform:'translate('+(sign*146)+'%,35%) rotate('+sign*(mail?0:360)+'deg)'}],690)
 flight.style.display='none';one.style.transform=''
 two.src=art(j,mail?'happy':'shock');one.src=art(k,mail?'wave':'happy')
 line.textContent=mail?['楼下等你！','今天这杯我请。','出去走两步？'][letter++%3]:back?'打平了！':'好哇，等着！'
 line.hidden=false
 if(!mail){
  cream.style.left=back?'15%':'65%'
  cream.removeAttribute('hidden')
  animation(cream,[{transform:'scale(0)'},{transform:'scale(1.28) rotate(-12deg)'},{transform:'scale(1)'}],530)
 }
 await animation(two,[{transform:'rotate(0)'},{transform:'translateY(-9%) rotate('+sign*10+'deg)'},{transform:'rotate(-4deg)'},{transform:'rotate(0)'}],420)
 retort=!back&&!mail;pie.textContent=retort?'砸回去！':'扔奶油派'
 send.disabled=pie.disabled=running=false
}
send.onclick=()=>play(true);pie.onclick=()=>play(false)
function openHash(){
 const el=$(location.hash.slice(1))
 if(el?.tagName==='DETAILS'){el.open=true;el.scrollIntoView({block:'start'})}
}
addEventListener('hashchange',openHash);openHash()
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{if(location.hash===a.hash)openHash()}))
