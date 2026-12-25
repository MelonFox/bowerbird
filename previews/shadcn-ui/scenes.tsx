import {useState,useEffect} from 'react'
import {Eye,EyeOff,Check,ChevronsUpDown,ArrowUpDown,ChevronLeft,ChevronRight,CalendarDays,ArrowUpRight,Plus,Search,Command as Cmd,Sun,Moon,Settings2,Folder,FileText,FileImage,MoreHorizontal,Trash2,Pencil,Undo2,SlidersHorizontal,ArrowRight,ArrowLeft,CornerDownLeft,CalendarRange,AudioLines,FolderOpen,Table2,ChartSpline,User,UserPlus} from 'lucide-react'
import {zhCN} from 'date-fns/locale'
const saved=new Map()
function memory(key,init){
 const [v,set]=useState(()=>saved.has(key)?saved.get(key):init)
 return [v,x=>{saved.set(key,x);set(x)}]
}
function heading(icon,title,aside=null){return <div className="between"><h2>{icon}{title}</h2>{aside}</div>}
export function Login({ui}){
 const {Card,Button,Input,Checkbox,Separator}=ui
 const [reg,R]=memory('register',false),[show,S]=useState(false),[keep,K]=memory('remember',true),[email,E]=useState('demo@example.com'),[pass,P]=useState('example8'),[msg,M]=useState('')
 return <Card className="sample narrow"><form autoComplete="off" className="stack" onSubmit={e=>{e.preventDefault();M(!/^[^@ ]+@[^@ ]+\.[^@ ]+$/.test(email)?'请填写有效邮箱':pass.length<8?'密码至少需要 8 位':reg?'注册演示成功':'登录演示成功')}} noValidate>
 {heading(reg?<UserPlus/>:<User/>,reg?'创建账号':'欢迎回来',<small>本地演示</small>)}
 <label>邮箱<Input aria-label="邮箱" value={email} onChange={e=>{E(e.target.value);M('')}}/></label>
 <div><label htmlFor="pw">密码</label><div className="relative"><Input id="pw" type={show?'text':'password'} value={pass} onChange={e=>{P(e.target.value);M('')}}/><button className="reveal" type="button" aria-label={show?'隐藏密码':'显示密码'} onClick={()=>S(!show)}>{show?<EyeOff/>:<Eye/>}</button></div></div>
 <div className="between"><label className="inline"><Checkbox checked={keep} onCheckedChange={K}/>记住登录</label><small role="status">{msg}</small></div>
 <Button type="submit">{reg?'注册':'登录'}<ArrowRight/></Button><Separator/>
 <button type="button" className="link" onClick={()=>{R(!reg);M('')}}>{reg?'已有账号？登录':'没有账号？注册'}</button></form></Card>
}
const rows=[['林夕',1280,0],['张云',860,1],['苏青',640,0],['赵宁',480,2],['陆明',2630,1],['徐安',1390,2],['周林',960,0],['安然',1980,0]]
const statuses=['已支付','待付款','已退款']
export function Orders({ui}){
 const {Card,Button,Checkbox,Table,TableHeader,TableRow,TableHead,TableCell,TableBody,Badge,DropdownMenu,DropdownMenuTrigger,DropdownMenuContent,DropdownMenuItem}=ui
 const [filter,F]=memory('filter',-1),[page,P]=memory('page',0),[order,O]=memory('order',0),[picked,K]=memory('picked',[])
 const all=rows.filter(r=>filter<0||r[2]===filter).sort((a,b)=>order*(a[1]-b[1])),shown=all.slice(page*4,page*4+4)
 const mark=(names,add)=>K(add?[...new Set([...picked,...names])]:picked.filter(v=>!names.includes(v)))
 return <Card className="sample"><div className="stack">
 {heading(<Table2/>,'订单记录',<DropdownMenu><DropdownMenuTrigger asChild><Button size="sm" variant="outline"><SlidersHorizontal/>{statuses[filter]||'全部状态'}</Button></DropdownMenuTrigger><DropdownMenuContent align="end">{['全部状态',...statuses].map((s,i)=><DropdownMenuItem key={s} onSelect={()=>{F(i-1);P(0)}}>{s}{filter===i-1&&<Check/>}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>)}
 <Table><TableHeader><TableRow><TableHead><Checkbox aria-label="全选本页" checked={shown.every(r=>picked.includes(r[0]))} onCheckedChange={v=>mark(shown.map(r=>r[0]),v)}/></TableHead><TableHead>客户</TableHead><TableHead>状态</TableHead><TableHead className="text-right"><button className="inline" onClick={()=>O(order===1?-1:1)}>金额 <ArrowUpDown/></button></TableHead></TableRow></TableHeader>
 <TableBody>{shown.map(([name,value,state])=><TableRow key={name} data-state={picked.includes(name)?'selected':undefined}><TableCell><Checkbox aria-label={'选择'+name} checked={picked.includes(name)} onCheckedChange={v=>mark([name],v)}/></TableCell><TableCell>{name}</TableCell><TableCell><Badge variant={state===0?'default':state===1?'secondary':'outline'}>{statuses[state]}</Badge></TableCell><TableCell className="text-right tabular-nums">¥{value.toLocaleString()}</TableCell></TableRow>)}</TableBody></Table>
 <div className="between"><small>已选 {picked.length} 项</small><div className="inline"><Button aria-label="上一页" size="icon-sm" variant="outline" disabled={!page} onClick={()=>P(page-1)}><ChevronLeft/></Button>{page+1} / {Math.ceil(all.length/4)}<Button aria-label="下一页" size="icon-sm" variant="outline" disabled={(page+1)*4>=all.length} onClick={()=>P(page+1)}><ChevronRight/></Button></div></div>
 </div></Card>
}
export function Dates({ui}){
 const {Card,Calendar,Button,Popover,PopoverTrigger,PopoverContent}=ui
 const [range,R]=memory('dates',{from:new Date(2026,5,9),to:new Date(2026,5,16)}),[month,M]=memory('month',new Date(2026,5,1))
 const date=d=>d?(d.getMonth()+1)+'/'+d.getDate():'…'
 return <Card className="sample datebox"><div className="between">
 <Popover><PopoverTrigger asChild><Button variant="outline" size="sm"><CalendarDays/>{range?.from?date(range.from)+' — '+date(range.to):'选择日期'}</Button></PopoverTrigger><PopoverContent align="start" className="w-36 p-1">{[7,14,30].map(n=><Button className="w-full" variant="ghost" key={n} onClick={()=>{R({from:new Date(2026,5,31-n),to:new Date(2026,5,30)});M(new Date(2026,5,1));document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))}}>6 月末 {n} 天</Button>)}</PopoverContent></Popover>
 <Button size="sm" variant="ghost" onClick={()=>R(undefined)}>清除</Button></div>
 <Calendar locale={zhCN} weekStartsOn={1} mode="range" month={month} onMonthChange={M} selected={range} resetOnSelect onSelect={R} className="p-0"/></Card>
}
export function Actions({ui,go}){
 const {Command,CommandInput,CommandList,CommandGroup,CommandItem,CommandEmpty,Kbd}=ui
 const [query,Q]=useState('')
 const groups=[['跳转到',[[0,'访客趋势',ChartSpline],[2,'订单记录',Table2],[3,'选择日期',CalendarDays],[5,'参数设置',Settings2],[6,'文件管理',Folder]]],['外观',[[8,'切换浅色',Sun],[9,'切换深色',Moon]]]]
 function run(n){if(n<7)go(n);else parent.document.querySelector('#detail [data-mode-choice="'+(n===8?'light':'dark')+'"]').click()}
 return <div className="cmd"><Command loop><CommandInput value={query} onValueChange={Q} placeholder="搜索命令…"/><CommandList><CommandEmpty>没有匹配的命令</CommandEmpty>{groups.map(([g,items])=><CommandGroup heading={g} key={g}>{items.map(([n,label,Icon])=><CommandItem value={label} key={n} onSelect={()=>run(n)}><Icon/>{label}</CommandItem>)}</CommandGroup>)}</CommandList></Command>
 <footer className="inline"><Kbd>↑</Kbd><Kbd>↓</Kbd>选择<Kbd>↵</Kbd>执行</footer></div>
}
export function Options({ui}){
 const {Card,Button,RadioGroup,RadioGroupItem,Slider,Switch,Select,SelectTrigger,SelectValue,SelectContent,SelectItem}=ui
 const [size,Z]=memory('size','2'),[quality,Q]=memory('quality',80),[fmt,F]=memory('fmt','WebP'),[meta,M]=memory('meta',false)
 return <Card className="sample"><div className="stack roomy">{heading(<FileImage/>,'导出设置',<Button size="sm" variant="outline" onClick={()=>{Z('2');Q(80);F('WebP');M(false)}}>重置</Button>)}
 <div className="between">图片格式<Select value={fmt} onValueChange={F}><SelectTrigger className="w-28"><SelectValue/></SelectTrigger><SelectContent>{['WebP','JPEG','AVIF'].map(v=><SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent></Select></div>
 <div className="between">输出倍率<RadioGroup value={size} onValueChange={Z} className="flex gap-3">{['1','2','3'].map(n=><label key={n} className="inline"><RadioGroupItem value={n}/>{n}×</label>)}</RadioGroup></div>
 <div><div className="between">图像质量<span className="num">{quality}%</span></div><Slider className="mt-4" min={1} value={[quality]} onValueChange={([v])=>Q(v)}/></div>
 <label className="between">保留元数据<Switch checked={meta} onCheckedChange={M}/></label>
 <div className="between summary"><small>{640*+size} × {400*+size} px</small><small>{fmt} · 约 {Math.round((fmt==='WebP'?36:fmt==='JPEG'?54:28)*(+size)**2*quality/80)+(meta?12:0)} KB</small></div></div></Card>
}
const initial=[['品牌资源',Folder,'文件夹'],['封面草稿.png',FileImage,'2.4 MB'],['访谈记录.md',FileText,'18 KB'],['播客片段.wav',AudioLines,'8.6 MB']]
export function Files({ui}){
 const {Button,Card,Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription,DialogFooter,Input,ContextMenu,ContextMenuTrigger,ContextMenuContent,ContextMenuItem,DropdownMenu,DropdownMenuTrigger,DropdownMenuContent,DropdownMenuItem}=ui
 const [files,F]=memory('files',initial),[action,A]=useState(null),[draft,D]=useState(''),[toast,T]=useState(''),[err,E]=useState('')
 useEffect(()=>{if(toast){let id=setTimeout(()=>T(''),2300);return ()=>clearTimeout(id)}},[toast])
 const choices=(Item,i)=>['重命名','删除'].map((s,j)=><Item key={j} onSelect={()=>{E('');D(files[i][0]);A({i,j})}}>{j?<Trash2/>:<Pencil/>}{s}</Item>)
 function submit(e){e.preventDefault();let {i,j}=action;if(!j&&(!draft.trim()||files.some(([n],k)=>k!==i&&n===draft.trim())))return E('请输入非空且不重复的名称')
 F(j?files.filter((_,k)=>i!==k):files.map((item,k)=>k===i?[draft.trim(),...item.slice(1)]:item));A(null);T(j?'文件已删除':'已重命名')}
 return <Card className="sample"><div className="stack">{heading(<FolderOpen/>,'我的文件',<Button size="sm" variant="outline" onClick={()=>{F(initial);T('已恢复示例')}}><Undo2/>还原</Button>)}
 <div>{files.map(([name,Icon,sz],i)=><ContextMenu key={name}><ContextMenuTrigger asChild><div className="file"><Icon/><span>{name}</span><small>{sz}</small><DropdownMenu><DropdownMenuTrigger asChild><Button size="icon-sm" variant="ghost" aria-label={name+' 操作'}><MoreHorizontal/></Button></DropdownMenuTrigger><DropdownMenuContent align="end">{choices(DropdownMenuItem,i)}</DropdownMenuContent></DropdownMenu></div></ContextMenuTrigger><ContextMenuContent>{choices(ContextMenuItem,i)}</ContextMenuContent></ContextMenu>)}</div>
 <small role="status">{toast||(files.length?'右键或点按 ··· 管理文件':'暂无文件')}</small>
 <Dialog open={!!action} onOpenChange={v=>{if(!v)A(null)}}>{action&&<DialogContent className="max-w-[min(90%,340px)]"><form className="stack" onSubmit={submit}><DialogHeader><DialogTitle>{action.j?'删除文件？':'重命名'}</DialogTitle><DialogDescription>{action.j?'将从示例中移除「'+draft+'」。':'输入新的文件名。'}</DialogDescription></DialogHeader>{!action.j&&<Input aria-label="新文件名" value={draft} maxLength={48} onChange={e=>D(e.target.value)}/>}{err&&<small>{err}</small>}<DialogFooter><Button type="button" variant="outline" onClick={()=>A(null)}>取消</Button><Button type="submit" variant={action.j?'destructive':'default'}>{action.j?'删除':'保存'}</Button></DialogFooter></form></DialogContent>}</Dialog>
 </div></Card>
}
