import {useEffect,useState} from 'react'
import {Item,SECTIONS,Section} from './data'
import * as S from './store'
export type Cart=Record<number,{qty:number;note:string}>
export const pic=(n:string)=>n.startsWith('data:')?n:(window as any).IMG?.[n]??`./${n}.webp`
const ART=['M5 11h14l-2 9H7zM6 11c0-3 3-5 6-5s6 2 6 5M12 6V3','M7 4h10l-2 16H9zM8 9h8M13 4l3-3','M7 10a5 5 0 0110 0zM7 10l5 12 5-12','M12 3l9 16q-9 4-18 0zM10 11h.1M14 15h.1M9 17h.1','M3 17q2-11 9-11t9 11l-5-2-4 3-4-3z','M5 9h12v5a6 6 0 01-12 0zM17 10h2a2 2 0 010 5h-2M9 3v3M13 3v3']
export const Art=({n,s=20}:{n:number;s?:number})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={ART[n]}/></svg>
type P={items:Item[];cart:Cart;set:(id:number,qty:number,note?:string)=>void}

function Appliance({sec,items,cart,set,edit}:P&{sec:Section;edit?:boolean}){
  const unit=sec.id,hot=sec.temp>=100
  const list=items.filter(i=>i.unit===unit)
  return <figure className="ap3d"><figcaption><b>{sec.name}</b><span dir="ltr">{sec.temp}°C</span></figcaption>
    <div className="body" style={{backgroundImage:`url(${pic('ap'+sec.shape)})`}}>{hot&&<i className="glow" style={{opacity:Math.min(1,sec.temp/300)}}/>}{sec.temp<=0&&<i className="frost"/>}<div className="hole">{list.map(i=>{const n=cart[i.id]?.qty??0,out=i.tags?.includes('out');return <div key={i.id} className={`dish ${n?'picked':''}`}>
      <button disabled={out} onClick={()=>set(i.id,n+1)} aria-label={`أضف ${i.name}`}>{i.img?<img src={pic(i.img)} alt=""/>:<span className="word">{i.name.split(' ')[0]}</span>}{n>0&&<em>{n}</em>}</button>
      <b>{i.name}</b><small>{out?'نفد اليوم':`${i.price} ج.م`}</small>
      {n>0&&<div><button className="mini" onClick={()=>set(i.id,n-1)}>−</button> <button className="mini" onClick={()=>set(i.id,n+1)}>+</button></div>}
      {edit&&<input placeholder="ملاحظة" value={cart[i.id]?.note??''} onChange={e=>set(i.id,n,e.target.value)}/>}
    </div>})}{!list.length&&<p className="empty">الرف فاضي</p>}</div></div></figure>
}
const Tabs=({v,on,items,cart}:{v:number;on:(n:number)=>void;items:Item[];cart:Cart})=><div className="tabs">{SECTIONS.map(u=>{const c=items.filter(i=>i.unit===u.id).reduce((s,i)=>s+(cart[i.id]?.qty??0),0);return <button key={u.id} className={`btn ${v===u.id?'on':''}`} onClick={()=>on(u.id)}>{u.name}{c>0&&` (${c})`}</button>})}</div>

export function Menu(p:P){
  const [u,setU]=useState(0),[all,setAll]=useState(false),[q,setQ]=useState('')
  const sec=SECTIONS.find(x=>x.id===u)??SECTIONS[0]
  return <section id="menu"><h2>المنيو</h2>
    <div className="flex gap-2 my-4 flex-wrap"><button className={`btn ${all?'':'on'}`} onClick={()=>setAll(false)}>التلاجات والأفران</button><button className={`btn ${all?'on':''}`} onClick={()=>setAll(true)}>المنيو كامل</button></div>
    {all?<><input className="max-w-sm" placeholder="ابحث في المنيو" value={q} onChange={e=>setQ(e.target.value)}/>
      <div className="md:columns-2 gap-10 mt-6">{SECTIONS.map(x=><div key={x.id} className="break-inside-avoid mb-8"><h3 className="text-2xl">{x.name}</h3>
        {p.items.filter(i=>i.unit===x.id&&i.name.includes(q)).map(i=><div key={i.id} className="line"><span>{i.name}</span><i/><b>{i.price} ج.م</b><button className="mini" onClick={()=>p.set(i.id,(p.cart[i.id]?.qty??0)+1)}>{p.cart[i.id]?.qty??'+'}</button></div>)}</div>)}</div></>
    :<><Tabs v={sec.id} on={setU} items={p.items} cart={p.cart}/><Appliance sec={sec} {...p}/></>}
  </section>
}

export function Order({seats,user,needLogin,cfg,sofa,...p}:P&{cfg:S.Site;sofa:boolean;seats:number;user:S.User|null;needLogin:()=>void}){
  const [u,setU]=useState(()=>p.items.find(i=>p.cart[i.id])?.unit??0)
  const [f,setF]=useState({name:user?.name??'',phone:'',at:'',people:seats,note:''}),[msg,setMsg]=useState('')
  const lines=p.items.filter(i=>p.cart[i.id]).map(i=>({name:i.name,price:i.price,...p.cart[i.id]}))
  const total=lines.reduce((s,l)=>s+l.price*l.qty,0)
  const vars:Record<string,string>={'{الاسم}':f.name,'{الهاتف}':f.phone,'{الوقت}':f.at.replace('T',' '),'{الأفراد}':String(f.people),'{الطاولة_والمقاعد}':sofa?`${seats} كنبة`:`${seats} كراسي`,'{الطلبات}':[...lines.map(l=>`${l.qty}× ${l.name} (${l.qty*l.price} ج.م) ${l.note}`),`الإجمالي: ${total} ج.م`].join('\n'),'{الملاحظات}':f.note}
  const text=Object.entries(vars).reduce((s,[k,v])=>s.split(k).join(v),cfg.template).trim()
  const send=async(wa:boolean)=>{
    if(!f.name||!f.phone||!f.at||+new Date(f.at)<Date.now())return setMsg('اكتب الاسم والهاتف وموعد قادم')
    if(!wa&&!user)return needLogin()
    if(wa)window.open(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(text)}`,'_blank')
    try{if(user){await S.addOrder({user_id:user.id,name:f.name,phone:f.phone,starts_at:new Date(f.at).toISOString(),people:f.people,seats,seat_type:sofa?'sofa':'chairs',items:lines,note:f.note});if(!wa)await S.say(user.id,text)}
      setMsg(wa?'اتفتح واتساب، اضغط إرسال هناك':'الطلب وصل الكافيه، تابع الرد في الرسائل')}catch{setMsg('الطلب ما اتحفظش. جرّب ترابيزة أو موعد تاني')}
  }
  const sec=SECTIONS.find(x=>x.id===u)??SECTIONS[0]
  const inp=(k:'name'|'phone'|'at',l:string,t='text')=><label>{l}<input type={t} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/></label>
  return <div className="grid gap-4"><Tabs v={sec.id} on={setU} items={p.items} cart={p.cart}/>
    <Appliance sec={sec} {...p} items={p.items.filter(i=>p.cart[i.id])} edit/>
    {inp('name','الاسم')}{inp('phone','الهاتف','tel')}{inp('at','الموعد','datetime-local')}
    <label>عدد الأفراد<input type="number" min={1} value={f.people} onChange={e=>setF({...f,people:+e.target.value})}/></label>
    <textarea placeholder="ملاحظات على الطلب" value={f.note} onChange={e=>setF({...f,note:e.target.value})}/>
    <h3>شكل الرسالة اللي هتتبعت</h3><pre className="receipt">{text}</pre>
    <button className="btn on" onClick={()=>send(true)}>إرسال على واتساب</button>
    <button className="btn" onClick={()=>send(false)}>إرسال برسالة داخل الموقع</button>
    <p role="status">{msg}</p></div>
}

export function Account({user,setUser}:{user:S.User|null;setUser:(u:S.User|null)=>void}){
  const [name,setName]=useState(''),[pass,setPass]=useState(''),[err,setErr]=useState(''),[list,setList]=useState<S.Order[]>([]),[ph,setPh]=useState('')
  useEffect(()=>{if(!user)return;setPh(localStorage.getItem('av_'+user.id)??'');S.orders().then(l=>setList(l.filter(o=>o.user_id===user.id))).catch(()=>setErr('تعذر تحميل الحجوزات'))},[user])
  const go=()=>{if(!name.trim()||pass.length<6)return setErr('الاسم مطلوب وكلمة المرور 6 حروف على الأقل');S.login(name.trim(),pass).then(setUser).catch(()=>setErr('ما قدرناش ندخلك. راجع الاسم وكلمة المرور'))}
  if(user)return <div className="grid gap-3"><label className="avatar">{ph?<img src={ph} alt="صورتك"/>:user.name[0]}<input type="file" accept="image/*" hidden onChange={e=>shrink(e.target.files?.[0],240).then(d=>{setPh(d);localStorage.setItem('av_'+user.id,d)}).catch(()=>setErr('الصورة ما اتحفظتش'))}/></label><h3 className="text-2xl text-center">{user.name}</h3>
    <h3>حجوزاتي</h3>{list.map(o=><div key={o.id} className="line"><span>{new Date(o.starts_at).toLocaleString('ar-EG')}</span><i/><b>{STATUS[o.status]}</b></div>)}{!list.length&&<p>لسه مفيش حجوزات</p>}
    <input type="password" placeholder="كلمة مرور جديدة" value={pass} onChange={e=>setPass(e.target.value)}/><button className="btn" onClick={()=>S.changePass(pass).then(()=>{setPass('');setErr('اتغيرت')}).catch(()=>setErr('6 حروف على الأقل'))}>غيّر كلمة المرور</button>
    <button className="btn" onClick={()=>S.logout().then(()=>setUser(null))}>تسجيل الخروج</button><p role="status">{err}</p></div>
  return <div className="grid gap-3"><h3 className="text-2xl text-center">Sign in</h3><p className="text-center text-sm">مفيش Sign up: اكتب اسمك وكلمة مرور وادخل. الحساب بيتمسح بعد 24 ساعة.</p>
    <input placeholder="الاسم" autoComplete="username" value={name} onChange={e=>setName(e.target.value)}/><input type="password" placeholder="كلمة المرور" value={pass} onChange={e=>setPass(e.target.value)} onKeyDown={e=>e.key==='Enter'&&go()}/>
    <button className="btn on" onClick={go}>دخول</button><p role="alert">{err}</p></div>
}
export const STATUS:Record<string,string>={pending:'انتظار',confirmed:'مؤكد',cancelled:'ملغي'}
export const shrink=(file:File|undefined,max=900)=>new Promise<string>((ok,no)=>{if(!file)return no();const i=new Image();i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d')!.drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/webp',.75));URL.revokeObjectURL(i.src)};i.onerror=no;i.src=URL.createObjectURL(file)})

export function Chat({to,admin}:{to:string;admin?:boolean}){
  const [all,setAll]=useState<S.Msg[]>([]),[t,setT]=useState('')
  const load=()=>S.messages().then(setAll).catch(()=>{})
  useEffect(()=>{load();const i=setInterval(load,4000);return()=>clearInterval(i)},[])
  const send=async(b=t)=>{if(!b.trim())return;await S.say(to,b,admin);setT('');load()}
  return <div className="chat"><small>الرسائل بتتمسح بعد 24 ساعة</small>
    <div className="log">{all.filter(m=>m.user_id===to).map(m=><p key={m.id} className={m.from_admin===!!admin?'mine':''}>{m.body}<small>{new Date(m.created_at).toLocaleTimeString('ar-EG',{timeStyle:'short'})}</small></p>)}</div>
    {!admin&&<div className="flex gap-1 flex-wrap">{['فيه ترابيزة دلوقتي؟','بتقفلوا الساعة كام؟'].map(q=><button key={q} className="mini" onClick={()=>send(q)}>{q}</button>)}</div>}
    <div className="flex gap-2"><input placeholder="اكتب رسالتك" value={t} onChange={e=>setT(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()}/><button className="btn on" onClick={()=>send()}>إرسال</button></div></div>
}


export function Gallery({shots}:{shots:string[]}){
  const [at,setAt]=useState(-1),go=(d:number)=>setAt((at+d+shots.length)%shots.length)
  return <section id="gallery"><h2><button onClick={()=>setAt(0)}>من داخل المكان</button></h2><button className="btn mt-3" onClick={()=>setAt(0)}>افتح المعرض ({shots.length})</button>
    <div className="grid gap-3 md:grid-cols-3 mt-6">{shots.map((n,i)=><button key={i} onClick={()=>setAt(i)} className={i%3===0?'md:col-span-2':''}><img src={pic(n)} alt={`صورة ${i+1} من الكافيه`} loading="lazy" className="w-full aspect-video object-cover"/></button>)}</div>
    {at>=0&&shots[at]&&<div className="lightbox" role="dialog" aria-label="المعرض"><button className="btn" onClick={()=>setAt(-1)}>إغلاق</button><img src={pic(shots[at])} alt=""/>
      <div className="flex gap-3 items-center"><button className="btn" onClick={()=>go(-1)}>السابق</button><span>{at+1} / {shots.length}</span><button className="btn" onClick={()=>go(1)}>التالي</button></div>
      <div className="thumbs">{shots.map((n,i)=><button key={i} onClick={()=>setAt(i)} className={i===at?'on':''}><img src={pic(n)} alt=""/></button>)}</div></div>}
  </section>
}

export function Reviews({list,user,reload,needLogin}:{list:S.Review[];user:S.User|null;reload:()=>void;needLogin:()=>void}){
  const [stars,setStars]=useState(5),[body,setBody]=useState(''),[msg,setMsg]=useState('')
  const send=()=>user?S.addReview({name:user.name,stars,body}).then(()=>{setBody('');setMsg('شكرًا على تقييمك');reload()},()=>setMsg('التقييم ما اتسجلش. ممكن تكون قيّمت قبل كده')):needLogin()
  return <section id="reviews"><h2>تقييم الزوار</h2><div className="grid gap-10 md:grid-cols-2 mt-6">
    <div className="ticketform"><div className="stars">{[1,2,3,4,5].map(n=><button key={n} aria-label={`${n} نجوم`} className={n<=stars?'on':''} onClick={()=>setStars(n)}>★</button>)}</div><textarea maxLength={300} placeholder="رأيك في المكان" value={body} onChange={e=>setBody(e.target.value)}/><button className="btn on" onClick={send}>أرسل التقييم</button><p role="status">{msg}</p></div>
    <div>{list.slice(0,6).map(r=><div key={r.id} className="shelf py-3"><b>{r.name}</b> <span className="text-[var(--wood)]">{'★'.repeat(r.stars)}</span><p>{r.body}</p></div>)}{!list.length&&<p>لسه مفيش تقييمات، ابدأ إنت.</p>}</div>
  </div></section>
}
