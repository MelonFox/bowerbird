import {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Sun,Moon,Check,TrendingUp} from 'lucide-react'
import {components} from './registry'
import {Login,Orders,Dates,Actions,Options,Files} from './scenes'
const colors=['#171717','#2563eb','#7c3aed','#e11d48','#059669']
const labels=['中性','蓝色','紫色','玫红','绿色']
const visits=[298,350,304,420,381,540,502,340,460,410,528,701,629,460,513,472,538,792,648,592,714,600,481,641,628,808,694,825,788,952]
const before=visits.map((x,i)=>Math.round(x*.81+Math.sin(i*2.7)*107))
const root=parent.document.documentElement
const cover=location.search.includes('cover')
let current=0
let lastScene=cover?current:Number(root.dataset.scene||0)
let activeStageClass=''
let coverNav=''
const scenes=[null,Login,Orders,Dates,Actions,Options,Files]
const go=(i,nav='instant')=>{root.dataset.sceneNav=nav;root.dataset.scene=String((i+7)%7)}
function App(){
 const ui=components[root.dataset.shadcn||'Nova']
 const scene=cover?current:Number(root.dataset.scene||0)
 const Scene=scenes[scene]
 if(scene!==lastScene){
  const nav=cover?coverNav:(root.dataset.sceneNav||'')
  activeStageClass=nav==='next'?'arrive-next':nav==='prev'?'arrive-prev':''
  lastScene=scene
 }

 const {Button,Switch,Tabs,TabsList,TabsTrigger,Card}=components[root.dataset.shadcn||'Nova']
 const dark=root.dataset.mode==='dark'

 const color=Number(root.dataset.color||1),C=(i)=>root.dataset.color=String(i); const compare=root.dataset.compare!=='off',S=v=>root.dataset.compare=v?'on':'off',range=root.dataset.range||'30',R=v=>root.dataset.range=v,[idx,I]=useState(null)
 const n=+range, a=visits.slice(-n), b=before.slice(-n)
 const total=d=>d.reduce((x,y)=>x+y,0)
 const X=i=>i*440/(n-1),Y=v=>142-v*.139
 function path(values){return values.map((v,i)=>i?'C'+(X(i)-X(.5))+' '+Y(values[i-1])+' '+(X(i)-X(.5))+' '+Y(v)+' '+X(i)+' '+Y(v):'M0 '+Y(v)).join(' ')}
 const accent=dark?['#fafafa','#60a5fa','#a78bfa','#fb7185','#34d399'][color]:colors[color]
 document.documentElement.classList.toggle('dark',dark)
 document.documentElement.style.setProperty('--accent',accent)
 return <main className={dark?'dark':''}><section className={activeStageClass?'stage '+activeStageClass:'stage'} key={scene}>
 {Scene?<Scene ui={ui} go={go}/>: 
 <Card className="px-(--card-spacing)">
  <div className="flex justify-between items-center">
    <div className="font-medium">独立访客</div>
    <Tabs value={range} onValueChange={v=>{R(v);I(null)}}><TabsList>{['7','14','30'].map(k=><TabsTrigger key={k} value={k}>{k} 天</TabsTrigger>)}</TabsList></Tabs>
  </div>
  <div className="flex items-center gap-3"><strong className="text-3xl font-semibold tracking-tight tabular-nums">{total(a).toLocaleString('en-US')}</strong><span className="text-xs font-medium text-primary flex gap-1 items-center"><TrendingUp size={14}/>+{(100*total(a)/total(b)-100).toFixed(1)}%</span></div>
  <div className="track" onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();I(Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left)/r.width*(n-1)))))}} onPointerLeave={()=>I(null)}>
  <svg viewBox="0 0 440 144" preserveAspectRatio="none" aria-label="六月访客趋势">
    <defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop stopColor={accent} stopOpacity=".28"/><stop offset="1" stopColor={accent} stopOpacity=".015"/></linearGradient></defs>
    {[8,52,96,140].map(y=><path key={y} d={'M0 '+y+'h440'} stroke="var(--edge)" strokeDasharray="3 4"/>)}
    <path d={path(a)+' L440 144H0Z'} fill="url(#fill)"/>
    {compare&&<path d={path(b)} stroke="var(--sub)" opacity=".65" strokeWidth="1.6" fill="none" strokeDasharray="4 4"/>}
    <path d={path(a)} stroke={accent} strokeWidth="2.4" fill="none"/>
    {idx!=null&&<><path d={'M'+X(idx)+' 0v144'} stroke="var(--sub)" strokeDasharray="3 4"/><circle cx={X(idx)} cy={Y(a[idx])} r="4" fill={accent} stroke="var(--bg)" strokeWidth="2"/></>}
  </svg>
  {idx!=null&&<div className="absolute -top-2 bg-card rounded-lg shadow-md border border-border px-3 py-2 text-xs pointer-events-none" style={{left:idx<n/2?undefined:4,right:idx<n/2?4:undefined}}>6 月 {31-n+idx} 日 · {a[idx]} 人{compare&&<div className="text-muted-foreground mt-1">上期 {b[idx]} 人</div>}</div>}
  </div>
  <div className="flex justify-between text-xs text-muted-foreground -mt-2">{[0,1,2,3].map(i=><span key={i}>6 月 {31-n+Math.round((n-1)*i/3)} 日</span>)}</div>
  <div className="flex items-center justify-between border-t border-border pt-4"><label className="flex gap-2 items-center text-xs font-medium cursor-pointer"><Switch checked={compare} onCheckedChange={S}/>对比上期</label><Button size="sm" onClick={()=>{C(1);S(true);R('30');I(null)}}>重置</Button></div>
 </Card>}</section>
 </main>
}
const app=createRoot(document.getElementById('app'))
function render(){app.render(<App/>)}
render()
const observer=new MutationObserver(render)
observer.observe(root,{attributes:true,attributeFilter:['data-mode','data-shadcn','data-color','data-range','data-compare','data-scene']})
addEventListener('pagehide',()=>observer.disconnect())


if(cover){
 setInterval(()=>{
 if(document.hidden||parent.document.querySelector('dialog[open]')||frameElement.closest('button').matches(':hover')||frameElement.closest('article').hidden)return
 coverNav='next';current=(current+1)%7;frameElement.dataset.slide=String(current);render()
 },3600)
}else{
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
 let swipe=null
 const findTouch=(list,id)=>Array.from(list).find(t=>t.identifier===id)
 const snapBack=(stage)=>{
  if(!stage)return
  if(reduceMotion.matches){stage.style.transform='';stage.style.transition='';return}
  stage.style.transition='transform 200ms var(--ease-out)'
  stage.style.transform=''
  const clear=()=>{stage.style.transition='';stage.removeEventListener('transitionend',clear)}
  stage.addEventListener('transitionend',clear)
 }
 const resetStage=(stage)=>{if(!stage)return;stage.style.transition='';stage.style.transform=''}
 window.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){
   if(swipe)snapBack(swipe.stage)
   swipe=null
   return
  }
  if(e.target.closest('input,[role=slider],[data-slot=slider],.track,[role=dialog]')){swipe=null;return}
  const t=e.touches[0]
  swipe={id:t.identifier,x:t.clientX,y:t.clientY,time:performance.now(),axis:null,stage:document.querySelector('.stage')}
 },{passive:true})
 window.addEventListener('touchmove',e=>{
  if(!swipe)return
  if(e.touches.length!==1){snapBack(swipe.stage);swipe=null;return}
  const t=findTouch(e.touches,swipe.id)
  if(!t)return
  const dx=t.clientX-swipe.x,dy=t.clientY-swipe.y
  if(!swipe.axis&&(Math.abs(dx)>6||Math.abs(dy)>6)){
   swipe.axis=Math.abs(dx)>Math.abs(dy)*1.2?'x':'y'
  }
  if(swipe.axis==='x'&&swipe.stage&&!reduceMotion.matches){
   const offset=Math.sign(dx)*Math.min(40,Math.abs(dx)*0.28)
   swipe.stage.style.transition='none'
   swipe.stage.style.transform='translateX('+offset+'px)'
  }
 },{passive:true})
 window.addEventListener('touchcancel',()=>{
  if(swipe)snapBack(swipe.stage)
  swipe=null
 },{passive:true})
 window.addEventListener('touchend',e=>{
  if(!swipe)return
  const t=findTouch(e.changedTouches,swipe.id)
  const {x,y,time,axis,stage}=swipe
  swipe=null
  if(!t){snapBack(stage);return}
  const dx=t.clientX-x,dy=t.clientY-y
  const elapsed=Math.max(1,performance.now()-time)
  const velocity=Math.abs(dx)/elapsed
  const shouldSwitch=axis!=='y'&&(Math.abs(dx)>=48||(velocity>0.11&&Math.abs(dx)>=16))&&Math.abs(dx)>Math.abs(dy)*1.2
  if(shouldSwitch){
   resetStage(stage)
   go(Number(root.dataset.scene||0)+(dx<0?1:-1),dx<0?'next':'prev')
  }else{
   snapBack(stage)
  }
 },{passive:true})
}
