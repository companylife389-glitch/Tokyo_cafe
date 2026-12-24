import {Menu,Order,Account,Chat,Cart,pic,Gallery,Reviews} from './ui'
import * as S from './store'
import {Deco,DecorLayer} from './deco'
import {Seating} from './lounge'
import Admin from './admin'
import {useEffect,useState} from 'react'
import {SECTIONS,ITEMS} from './data'
const load=<T,>(k:string,d:T):T=>{try{return JSON.parse(localStorage.getItem(k)!)??d}catch{return d}}
const MAP='https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3414.1549873261815!2d31.928504079345696!3d31.1609741!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14f9c7b0ab370fe9%3A0xa6f2e2ae1a52bd4!2sTokyo%20caf%C3%A9%20and%20restaurant!5e0!3m2!1sen!2seg!4v1798067102613!5m2!1sen!2seg'

const Ico=({d,s=22}:{d:string;s?:number})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d}/></svg>
const NAV=[['#menu','المنيو','M4 6h16M4 12h16M4 18h10'],['#gallery','الصور','M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4'],['#book','حجز طاولة','M4 9h16M6 9v11M18 9v11M8 5h8'],['#where','الموقع','M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12zM12 11a2 2 0 100-4 2 2 0 000 4']]

const Social=({cfg}:{cfg:S.Site})=>{const tel='0'+cfg.whatsapp.replace(/^20/,'');return <nav className="social" dir="ltr" aria-label="تواصل معنا">
  {[['WhatsApp',`https://wa.me/${cfg.whatsapp}`],['Facebook',cfg.facebook],['Instagram',cfg.instagram],['Call us',`tel:${tel}`],...cfg.links.filter(l=>/^https?:\/\//.test(l.url)).map(l=>[l.label,l.url])].filter(x=>x[1]).map(([l,h])=><a key={l} href={h} target="_blank" rel="noreferrer">{l}</a>)}</nav>}

export default function App(){
  const [theme,setTheme]=useState(document.documentElement.dataset.theme)
  const [slide,setSlide]=useState(0)
  const [cart,setCart]=useState<Cart>(()=>load('cart',{}))
  const [panel,setPanel]=useState(''),[user,setUser]=useState<S.User|null>(null),[items,setItems]=useState(ITEMS),[admin,setAdmin]=useState(false)
  const [cfg,setCfg]=useState(S.SITE),[tables,setTables]=useState<S.Table[]>([]),[gate,setGate]=useState(false),[lock,setLock]=useState(false),[pw,setPw]=useState(''),[pwErr,setPwErr]=useState(''),[taps,setTaps]=useState<number[]>([])
  const reload=()=>{S.reviews().then(setRevs).catch(()=>{});S.products().then(setItems).catch(()=>{});S.site().then(c=>{SECTIONS.splice(0,SECTIONS.length,...c.sections);setCfg(c)}).catch(()=>{});S.tables().then(setTables).catch(()=>{})}
  useEffect(()=>{S.visit();reload();S.me().then(u=>{setUser(u);setGate(!u)}).catch(()=>setGate(true))},[])
  const [sofa,setSofa]=useState(false),[seats,setSeats]=useState(2),[revs,setRevs]=useState<S.Review[]>([])
  useEffect(()=>{document.documentElement.dataset.theme=theme},[theme])
  useEffect(()=>{const st=document.documentElement.style,d=cfg.design,def=S.SITE.design
    for(const [k,v] of [['--olive','olive'],['--wood','wood'],['--bg','bg']] as const)d[v]===def[v]||(v==='bg'&&theme!=='dark')?st.removeProperty(k):st.setProperty(k,d[v])
    st.setProperty('--r',d.radius+'px');st.setProperty('--head',`'${d.head}'`)
    try{if(!localStorage.theme)setTheme(cfg.theme)}catch{}},[cfg,theme])
  useEffect(()=>{try{localStorage.cart=JSON.stringify(cart)}catch{}},[cart])
  useEffect(()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const t=setInterval(()=>setSlide(s=>(s+1)%3),6000);return()=>clearInterval(t)},[])

  const set=(id:number,qty:number,note?:string)=>setCart(c=>{const n={...c,[id]:{qty,note:note??c[id]?.note??''}};if(qty<1)delete n[id];return n})
  const count=items.reduce((s,i)=>s+(cart[i.id]?.qty??0),0)
  const signed=(u:S.User|null)=>{setUser(u);if(u)setGate(false)}
  const tap=()=>{const now=Date.now(),l=[...taps.filter(x=>now-x<900),now];setTaps(l);if(l.length>=3){setTaps([]);setLock(true);setPw('');setPwErr('')}}
  const enter=()=>S.unlock(pw).then(ok=>{if(ok){setLock(false);setAdmin(true)}else setPwErr(!S.DEMO&&!user?'سجّل دخولك الأول':'كلمة المرور غلط أو الحساب مش أدمن')}).catch(()=>setPwErr('تعذر الاتصال'))
  if(admin)return <Admin items={items} reload={reload} close={()=>setAdmin(false)}/>
  return <>
    <header className="bar sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 px-[4vw] py-2 border-b border-[var(--line)]">
      <a href="#top" onClick={tap} className="flex items-center gap-2 select-none"><span className="relative"><i className="logo w-10 h-10"/><Deco occ={cfg.occ} s={22}/></span><b>طوكيو كافيه</b><small className="text-[var(--wood)]">★ {revs.length?(revs.reduce((s,r)=>s+r.stars,0)/revs.length).toFixed(1):cfg.rating}</small></a>
      <nav className="flex items-center gap-1 text-white/90">
        {NAV.filter(n=>n[0]!=='#gallery').map(([h,l,d])=><a key={h} href={h} aria-label={l} title={l} className="ib"><Ico d={d}/></a>)}
        <button className="ib" aria-label="الرسائل" onClick={()=>setPanel('الرسائل')}><Ico d="M4 5h16v11H9l-5 4z"/></button>
        <button className="ib" aria-label="حسابي" onClick={()=>setPanel('حسابي')}><Ico d="M12 12a4 4 0 100-8 4 4 0 000 8M4 21c0-4 4-6 8-6s8 2 8 6"/></button>
        <button key={count} className="ib bump" aria-label={`الشنطة ${count}`} onClick={()=>setPanel('الشنطة')}><Ico d="M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2"/>{count>0&&<em>{count}</em>}</button>
        <button className="ib" aria-label="تبديل الثيم" onClick={()=>{const n=theme==='dark'?'light':'dark';setTheme(n);try{localStorage.theme=n}catch{}}}><Ico d={theme==='dark'?'M12 8a4 4 0 100 8 4 4 0 000-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.500 17.500L5 19':'M20 14A8 8 0 1110 4a7 7 0 0010 10z'}/></button>
      </nav>
    </header>

    {cfg.occ.on&&cfg.occ.text&&<p className="occ">{cfg.occ.text}</p>}
    {cfg.promo&&<p className="promo">{cfg.promo}</p>}
    <div id="top" className="relative h-[85svh] overflow-hidden text-white">
      {cfg.hero.map((n,i)=><img key={i} src={pic(n)} alt="" className={`slide ${i===slide?'show':''}`} style={{objectPosition:'50% 58%'}}/>)}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20"/>
      <div className="hero">
        <span className="relative"><i className="logo mark !bg-white"/><Deco occ={cfg.occ} s={70}/></span><div>
        <h1>{cfg.title}</h1>
        <p className="my-3" dir="ltr">{cfg.sub}</p><p className="flex gap-3 items-center">{cfg.city}<span className="openbadge">{(()=>{const n=new Date().toTimeString().slice(0,5),o=cfg.open<cfg.close?n>=cfg.open&&n<cfg.close:n>=cfg.open||n<cfg.close;if(cfg.closed)return 'مغلق استثنائيًا اليوم';return o?`مفتوح الآن حتى ${cfg.close}`:`مغلق، يفتح ${cfg.open}`})()}</span></p>
        <div className="flex gap-3 mt-4"><a className="btn on" href="#menu">افتح المنيو</a><a className="btn" href="#book">احجز طاولة</a></div>
        <div className="flex gap-2 mt-4">{cfg.hero.map((_,i)=><button key={i} aria-label={`صورة ${i+1}`} onClick={()=>setSlide(i)} className={`h-1 w-10 ${i===slide?'bg-[#B87A4B]':'bg-white/40'}`}/>)}</div></div>
      </div>
    </div>

    {!cfg.hidden.includes('menu')&&<Menu items={items.filter(i=>!i.tags?.includes('hidden'))} cart={cart} set={set}/>}

    {!cfg.hidden.includes('book')&&<Seating sofa={sofa} seats={seats} pick={(s,n)=>{setSofa(s);setSeats(n)}} max={[+cfg.maxChairs||8,+cfg.maxSofa||6]} order={()=>setPanel('الشنطة')}/>}

    {!cfg.hidden.includes('gallery')&&<Gallery shots={cfg.gallery}/>}
    {!cfg.hidden.includes('reviews')&&<Reviews list={revs} user={user} reload={reload} needLogin={()=>setPanel('حسابي')}/>}

    <section id="where" hidden={cfg.hidden.includes('map')}><h2>زورنا</h2>
      <p className="my-4">{cfg.address}</p>
      <Social cfg={cfg}/>
      {!S.DEMO||location.protocol==='file:'?<iframe src={MAP} title="خريطة طوكيو كافيه" width="100%" height="400" loading="lazy" style={{border:0}} allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<p className="mapnote">الخريطة المدمجة بتظهر في الموقع الحقيقي، والمعاينة هنا بتمنعها.</p>}
      <a className="btn on" href="https://www.google.com/maps/search/?api=1&query=Tokyo+caf%C3%A9+and+restaurant+Al+Manzalah" target="_blank" rel="noreferrer">افتح الخريطة</a>
    </section>

    <footer className="foot2"><div className="cols">
        <div><i className="logo w-24 h-24"/><p>{cfg.about}</p></div>
        <div><h4>روابط سريعة</h4>{[['menu','المنيو'],['book','اختر جلستك'],['gallery','المعرض'],['reviews','التقييمات'],['where','موقعنا']].map(([h,l])=><a key={h} href={'#'+h}>{l}</a>)}</div>
        <div><h4>مواعيد العمل</h4><p>يوميًا</p><p dir="ltr">{cfg.open} – {cfg.close}</p><p>{cfg.city}</p></div>
        <div><h4>تواصل معنا</h4><Social cfg={cfg}/><a href="#top">العودة للأعلى</a></div>
      </div>
      <div className="credit" dir="ltr"><span>{cfg.rights.replace('{year}',String(new Date().getFullYear()))}</span><span>Designed &amp; built by {cfg.creditUrl?<a href={cfg.creditUrl} target="_blank" rel="noreferrer">@{cfg.credit}</a>:<b>@{cfg.credit}</b>}</span></div></footer>
    <DecorLayer occ={cfg.occ} pic={pic}/>
    {gate&&<div className="gate"><div className="card"><i className="logo w-28 h-28 mx-auto"/><Account user={user} setUser={signed}/><button onClick={()=>setGate(false)}>تصفح كزائر</button></div></div>}
    {lock&&<div className="gate" onClick={()=>setLock(false)}><div className="card" onClick={e=>e.stopPropagation()}><h3 className="text-xl">دخول الإدارة</h3><input autoFocus type="password" value={pw} placeholder="كلمة المرور" onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==='Enter'&&enter()}/><button className="btn on" onClick={enter}>دخول</button><p role="alert">{pwErr}</p></div></div>}
    {panel&&<div className="fixed inset-0 z-30 bg-black/60" onClick={()=>setPanel('')}>
      <aside role="dialog" aria-label={panel} className="sheet" onClick={e=>e.stopPropagation()}>
        <div className="flex justify-between mb-4"><h2 className="!text-2xl">{panel}</h2><button className="btn" onClick={()=>setPanel('')}>إغلاق</button></div>
        {panel==='الشنطة'&&<Order cfg={cfg} sofa={sofa} items={items} cart={cart} set={set} seats={seats} user={user} needLogin={()=>setPanel('حسابي')}/>}
        {panel==='حسابي'&&<Account user={user} setUser={signed}/>}
        {panel==='الرسائل'&&(user?<Chat to={user.id}/>:<Account user={user} setUser={signed}/>)}
      </aside>
    </div>}
  </>
}
