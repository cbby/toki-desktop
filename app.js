'use strict'
const $=id=>document.getElementById(id),motion=matchMedia('(prefers-reduced-motion: reduce)')
if (/Windows/i.test(navigator.userAgentData?.platform||navigator.userAgent))document.body.classList.add('windows')
const list=[["otter","相机水獭"],["panda","端茶熊猫"],["capy","橘子水豚"],["rider","机车羊"],["shiba","酷柴"],["redpanda","赤丸"],["corgi","柯基"],["calico","三花"],["retroboy","掌机"],["shark","鲨鱼"],["penguin","企鹅"],["fox","赤狐"],["synth","合成"],["duck","太空"],["frog","抹茶"],["moai","摩艾"],["crt","CRT"],["pixel","像素"],["cybercat","夜猫"],["ronin","浪人"],["orbit","星轨"],["echo","回声"],["frame","底片"],["apex","零号"],["frost","雪线"],["trick","幕夜"],["celadon","青瓷"],["blaze","赤练"]]
const soloGames={"shiba": ["飞盘高手", "点飞盘，让酷柴去接"], "redpanda": ["敲地鼠", "地鼠探头变亮时点一下"], "corgi": ["紧急调平", "点翘起的那侧机翼"], "calico": ["滑板腾空", "路锥亮起时点一下跳过"], "retroboy": ["紧急充电", "连点三下，给掌机充电"], "shark": ["街头喷绘", "选左边蓝漆或右边橙漆"], "penguin": ["破冰救鱼", "连点三下，敲开冰块"], "fox": ["点灯人", "依次点亮金圈里的灯笼"], "synth": ["踩拍子", "音符进圈时点一下"], "duck": ["太空救援", "点倾斜的反侧，扶正飞船"], "frog": ["捉虫高手", "点小虫，别碰小黄鸭"], "moai": ["石像下班", "左边冰镇休息，右边蹦迪"], "crt": ["对频", "点和屏幕同色的天线"], "pixel": ["闪电接力", "追着点亮三道闪电"], "cybercat": ["追光", "点红光，让夜猫扑过去"], "ronin": ["居合切瓜", "西瓜进刀圈时点一下"], "orbit": ["手绘星座", "跟着金星连点三颗"], "echo": ["黑胶打碟", "唱片亮绿时点一下"], "frame": ["抓拍纸鹤", "点中飞过的纸鹤"], "apex": ["抢发车", "等绿灯亮，点一下"], "frost": ["雪板救场", "往哪边倒，点另一边"], "trick": ["藏花术", "选一张藏了花的牌"], "celadon": ["点茶", "点左泡桂花，点右泡竹叶"], "blaze": ["寸拳", "连点三下劈木板"], "rider": ["压线抬轮", "转速进绿区时点一下"], "panda": ["调一杯", "左边加柠檬，右边加桃"], "capy": ["顶橘子", "点它头顶的橘子"], "otter": ["双拍快照", "连点两下，拍张大头照"]}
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
 $('gameName').textContent=soloGames[key][0]
 $('gameHint').textContent=soloGames[key][1]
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
async function play(mail,ink=false){
 if(running)return
 running=true
 const back=retort&&!mail&&!ink
 send.disabled=pie.disabled=$('ink').disabled=true
 $('inkSpot').hidden=true
 line.hidden=true;const cream=$('cream');cream.setAttribute('hidden','')
 const one=back?right:left,two=back?left:right,k=back?'capy':'panda',j=back?'panda':'capy'
 await Promise.all([[k,mail?'mail':'pounce'],[j,mail?'happy':'shock'],[k,mail?'wave':'happy'],[j,'idle_0']].map(([key,pose])=>{
  const a=new Image();a.src=art(key,pose);return a.decode().catch(()=>{})
 }))
 one.src=art(k,mail?'mail':'pounce');two.src=art(j,'idle_0')
 one.style.transform=back?'scaleX(-1)':'none';two.style.transform=''
 flight.textContent=mail?'✉️':ink?'💧':'🥧';flight.style.display='block'
 const sign=back?-1:1
 await animation(flight,[{transform:'translate('+(-sign*146)+'%,35%) rotate(0deg)'},{transform:'translate(0,-135%) rotate('+sign*(mail?12:165)+'deg)'},{transform:'translate('+(sign*146)+'%,35%) rotate('+sign*(mail?0:360)+'deg)'}],690)
 flight.style.display='none';one.style.transform=''
 two.src=art(j,mail?'happy':'shock');one.src=art(k,mail?'wave':'happy')
 line.textContent=mail?['楼下等你！','今天这杯我请。','出去走两步？'][letter++%3]:ink?'谁把灯关了？':back?'打平了！':'好哇，等着！'
 line.hidden=false
 if(ink){
  $('inkSpot').hidden=false
  animation($('inkSpot'),[{transform:'scale(.08)'},{transform:'scale(1.11)'},{transform:'scale(1)'}],360)
 }else if(!mail){
  cream.style.left=back?'15%':'65%'
  cream.removeAttribute('hidden')
  animation(cream,[{transform:'scale(0)'},{transform:'scale(1.28) rotate(-12deg)'},{transform:'scale(1)'}],530)
 }
 await animation(two,[{transform:'rotate(0)'},{transform:'translateY(-9%) rotate('+sign*10+'deg)'},{transform:'rotate(-4deg)'},{transform:'rotate(0)'}],420)
 retort=!back&&!mail;pie.textContent=retort?'砸回去！':'扔奶油派'
 send.disabled=pie.disabled=$('ink').disabled=running=false
}
$('ink').onclick=()=>play(false,true)
send.onclick=()=>play(true);pie.onclick=()=>play(false)
function openHash(){
 const el=$(location.hash.slice(1))
 if(el?.tagName==='DETAILS'){el.open=true;el.scrollIntoView({block:'start'})}
}
addEventListener('hashchange',openHash);openHash()
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{if(location.hash===a.hash)openHash()}))

// Local, one-button adaptation. A simulated pointer patrols the friend's
// half. Stopping removes the visitor and its passenger from the hit test.
;(()=>{
 const stage=$('sneak'), go=$('go'), again=$('sneakReset'), visitor=$('scout'), friend=$('host')
 const cursor=$('watch'), marker=$('position'), bubble=$('hintPop')
 const setText=(node,t)=>{if(node.textContent!==t)node.textContent=t}
 const pose=(el,key,p)=>{const pic=el.firstElementChild;if(pic.dataset.pose!==p){pic.dataset.pose=p;pic.src=art(key,p)}}
 const scout=p=>pose(visitor,'otter',p), host=p=>pose(friend,'panda',p)
 const label=(state,tip,button)=>{
  setText($('sneakState'),state);setText($('sneakTip'),tip);setText(go.firstElementChild,button)
 }
 const phase=()=>stage.dataset.phase
 const place=(el,x,y)=>{el.style.left=x+'%';if(y!==undefined)el.style.top=y+'%'}
 const over=(x,y)=>Math.abs(x-60)<7 && Math.abs(y-60)<17
 let elapsed=0,lastTime=0,frame=0,x=21,carrying=false,key='',press=null,active=false,inView=true
 function reset(){
  cancelAnimationFrame(frame);frame=0;active=false;elapsed=0;lastTime=0;x=21;carrying=false
  stage.dataset.phase='ready';stage.classList.remove('hidden','loaded');go.classList.remove('pressed')
  cursor.classList.remove('alert');again.hidden=true;go.disabled=false
  place(visitor,x);place(friend,79);place(cursor,61,19)
  bubble.textContent='嘘……'
  $('counter').style.display='none'
  scout('idle_0');host('idle_0');label('偷宠试玩','按住潜行，松开隐身','按住出发')
 }
 function showOutcome(won){
  active=false;go.classList.remove('pressed')
  stage.dataset.phase=won?'won':'caught'
  cursor.classList.remove('alert')
  if(won){
   place(visitor,13);place(friend,36)
   scout('happy');host('shock')
   bubble.textContent='到手啦！'
   label('成功带回熊猫','换朋友出招了','朋友反击')
   animation(friend.firstElementChild,[{transform:'translateY(-22%)'},{transform:'scale(1.11,.83)'},{transform:'none'}],400)
  }else{
   place(visitor,53);place(friend,80);place(cursor,52,46)
   scout('nuzzle');host('happy')
   bubble.textContent='逮到你了！'
   label('被发现了','红圈出现时松开','按住再试')
   animation(visitor,[{rotate:'-14deg'},{rotate:'14deg'},{rotate:'-8deg'},{rotate:'0deg'}],350)
  }
 }
 async function rescue(){
  stage.dataset.phase='counter';go.disabled=true;again.hidden=true
  place(cursor,78,32);bubble.textContent='快还给我！'
  label('朋友来救场','熊猫趁乱往家跑','反击中')
  const pie=$('counter');pie.style.display='block'
  await animation(pie,[{transform:'translate(410%,0) rotate(0)'},{transform:'translate(214%,-120%) rotate(180deg)'},{transform:'translate(0,0) rotate(360deg)'}],580)
  scout('nuzzle');host('pounce')
  await Promise.all([animation(visitor.firstElementChild,[{transform:'rotate(-20deg)'},{transform:'rotate(5deg)'},{transform:'rotate(0)'}],400),
   animation(friend,[{left:'36%'},{left:'57%',top:'40%'},{left:'79%',top:'60%'}],610)])
  place(friend,79);host('wave');stage.dataset.phase='home'
  bubble.textContent='溜了溜了！'
  label('熊猫回家了','这回，换你偷袭','按住再玩')
  go.disabled=false;again.hidden=false
 }
 function draw(){
  // Cursor clearly telegraphs each sweep with a red ring. The first crossing
  // catches a continuous press, but pausing and watching gives a safe gap.
  const period=3.75,t=elapsed%period
  const y=t<.95?17:t<1.93?17+44*(t-.95):t<2.36?60+64*(t-1.93):t<2.82?87.52-153.3*(t-2.36):17
  const danger=t>=.91&&t<2.72
  place(cursor,60,y)
  cursor.classList.toggle('alert',danger)
  stage.classList.toggle('hidden',!active)
  go.classList.toggle('pressed',active)
  place(visitor,x);place(marker,x)
  if(carrying)place(friend,x+5)
  if(active&&over(x,y)){showOutcome(false);return}
  if(carrying&&x<=21){showOutcome(true);return}
  if(danger && x>=38 && (x<=73 || carrying)){
   label(active?'松开，快藏好！':'躲好，先别动','等红圈消失再前进',active?'松开隐身':'等一等')
  }else if(!active){
   label('已隐身',carrying?'再按住，带它回家':'再按住，靠近熊猫','继续潜行')
  }else{
   label(carrying?'带它回家！':'靠近熊猫','红圈出现时松开','松开隐身')
  }
 }
 function tick(now){
  frame=0
  if(phase()!=='running'||!inView||document.hidden)return
  const dt=lastTime?Math.min(.05,(now-lastTime)/1000):0
  lastTime=now
  elapsed+=dt
  if(active){
   x+=dt*(carrying?-24:21)
   if(!carrying&&x>=76){
    x=76;carrying=true;stage.classList.add('loaded')
    host('shock');scout('happy')
   }
  }
  draw()
  if(phase()==='running')frame=requestAnimationFrame(tick)
 }
 function resume(){
  if(phase()==='running'&&inView&&!document.hidden&&!frame){lastTime=0;frame=requestAnimationFrame(tick)}
 }
 function start(){
  if(phase()==='won'){rescue();return}
  if(phase()==='counter')return
  if(phase()!=='running'){
   reset();stage.dataset.phase='running';again.hidden=false
   for(const [key,poses] of [['otter',['happy','nuzzle']],['panda',['shock','pounce','wave','happy']]])for(const p of poses)new Image().src=art(key,p)
   scout('wave')
  }
  active=true;draw();resume()
 }
 function stop(){
  active=false
  if(phase()==='running')draw()
 }
 function cancel(){
  stop();key='';press=null;lastTime=0
 }
 go.addEventListener('contextmenu',e=>e.preventDefault())
 go.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||press!==null||key||go.disabled)return
  press=e.pointerId;go.setPointerCapture(press);start()
 })
 function release(e){if(e.pointerId===press){press=null;stop()}}
 for(const event of ['pointerup','pointercancel','lostpointercapture'])go.addEventListener(event,release)
 go.addEventListener('keydown',e=>{
  if(![' ','Enter'].includes(e.key))return
  e.preventDefault()
  if(!key&&!e.repeat&&press===null){key=e.key;start()}
 })
 go.addEventListener('keyup',e=>{if(e.key===key){e.preventDefault();key='';stop()}})
 go.addEventListener('blur',()=>{if(key)cancel()})
 go.addEventListener('click',e=>{if(e.detail===0&&!key&&press===null&&!go.disabled){if(active)stop();else start()}})
 again.onclick=()=>{cancel();reset()}
 window.addEventListener('blur',cancel)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();else resume()})
 if(window.IntersectionObserver)new IntersectionObserver(entries=>{
  inView=entries[0].isIntersecting
  if(!inView)cancel();else resume()
 }).observe(stage)
})()
