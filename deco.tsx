export const PRESETS=[['رمضان','رمضان كريم من طوكيو كافيه','lantern'],['عيد الفطر','عيد فطر سعيد','crescent'],['عيد الأضحى','عيد أضحى مبارك','sheep'],['رأس السنة','كل سنة وأنتم طيبين','star']]
export const ICONS=[['crescent','هلال'],['lantern','فانوس'],['sheep','خروف'],['star','نجوم'],['none','بدون']]
const P:Record<string,string>={crescent:'M17 3a10 10 0 1 0 5 15A8 8 0 0 1 17 3z',lantern:'M12 1v3M8 4h8l2 4-2 11H8L6 8zM6 8h12M10 8v11M14 8v11M9 22h6',star:'M9 2l2 6 6 1-5 4 2 7-5-4-5 4 2-7-4-4 6-1zM19 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1z',sheep:'M7 8a3 3 0 0 1 5-2 3 3 0 0 1 5 2 3 3 0 0 1 0 6 4 4 0 0 1-5 2 4 4 0 0 1-5-2 3 3 0 0 1 0-6zM16 10h4l1 3-3 2M8 16v5M15 16v5'}
export function Deco({occ,s}:{occ:{on:boolean;icon:string;img:string};s:number}){
  if(!occ.on)return null
  if(occ.img)return <img className="deco" src={occ.img} alt="" style={{width:s*1.4}}/>
  return P[occ.icon]?<svg className="deco" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden><path d={P[occ.icon]}/></svg>:null
}

export const DECOR=[['dc0','فانوس'],['dc1','هلال'],['dc2','نجمة'],['dc3','بالونة'],['dc4','خروف'],['dc5','لمبة'],['dc6','هدية']]
export function DecorLayer({occ,pic}:{occ:{on:boolean;decor?:string[];count?:string;size?:string};pic:(n:string)=>string}){
  const d=occ.decor??[],s=+(occ.size??70),n=+(occ.count??7)
  if(!occ.on||!d.length)return null
  return <div className="decor" aria-hidden>{Array.from({length:n},(_,i)=><span key={i} style={{left:`${(i+.5)*100/n}%`,animationDelay:`${-i*.7}s`}}><i style={{height:20+(i*37)%60}}/><img src={pic(d[i%d.length])} alt="" style={{width:`min(${s}px,${90/n}vw)`}}/></span>)}
    {[0,1].map(k=><img key={k} className={`corner c${k}`} src={pic(d[(k+1)%d.length])} alt="" style={{width:s*1.3}}/>)}</div>
}
