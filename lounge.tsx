import {pic} from './ui'
// رسم SVG خالص: بيشتغل على أي جهاز من غير WebGL
const O='var(--olive)',W='var(--wood)',D='#0c0f0d',C='#F6F2EB'
const mix=(a:string,p:number,b=D)=>`color-mix(in srgb,${a} ${p}%,${b})`

function Sofa({a}:{a:number}){
  const x=300+Math.cos(a)*205,y=285+Math.sin(a)*100,t=Math.atan2(-Math.cos(a),-Math.sin(a))*180/Math.PI
  return <g transform={`translate(${x} ${y}) scale(${.85+(Math.sin(a)+1)*.08})`}><ellipse cy="34" rx="70" ry="18" fill="#0007"/>
    <image href={pic('sf'+Math.round(Math.abs(t)/30))} x="-105" y="-96" width="210" height="175" transform={t<-1?'scale(-1,1)':undefined}/></g>
}

function Chair({a}:{a:number}){
  const x=300+Math.cos(a)*205,y=285+Math.sin(a)*88,k=.85+(Math.sin(a)+1)*.13,bx=Math.cos(a)*24,by=Math.sin(a)*12
  const back=<g transform={`translate(${bx} ${by})`}><rect x="-29" y="-66" width="58" height="62" rx="16" fill={mix(O,85)} stroke={W} strokeWidth="2"/><path d="M-14 -56q14 8 28 0M-10 -54v38M10 -54v38" stroke={mix(O,45)} fill="none"/></g>
  const front=Math.sin(a)>.3
  return <g transform={`translate(${x} ${y}) scale(${k})`}><ellipse cy="48" rx="42" ry="12" fill="#0007"/>
    <path d="M-25 8l-5 40M25 8l5 40M-14 16v26M14 16v26" stroke={mix(W,45)} strokeWidth="6" strokeLinecap="round"/>
    {!front&&back}<rect x="-33" y="-10" width="66" height="26" rx="12" fill={O}/><path d="M-24 -4q24 9 48 0" stroke={mix(O,55)} fill="none"/>{front&&back}</g>
}

export function Seating({sofa,seats,pick,max,order}:{sofa:boolean;seats:number;pick:(sofa:boolean,n:number)=>void;max:[number,number];order:()=>void}){
  const top=max[sofa?1:0],set=(n:number)=>pick(sofa,Math.max(1,Math.min(top,n)))
  const angles=Array.from({length:seats},(_,i)=>i/seats*Math.PI*2+(sofa?-Math.PI/2:0)).sort((a,b)=>Math.sin(a)-Math.sin(b))

  return <section id="book"><h2>اختر جلستك</h2>
    <div className="game">
      <svg viewBox="0 0 600 440" className="scene" role="img" aria-label={`${seats} ${sofa?'كنبة':'كرسي'}`}>
        <defs><radialGradient id="glow"><stop offset="0" style={{stopColor:W,stopOpacity:.55}}/><stop offset="1" style={{stopColor:W,stopOpacity:0}}/></radialGradient>
          <pattern id="slat" width="26" height="10" patternUnits="userSpaceOnUse"><rect width="6" height="10" style={{fill:mix(W,35)}}/></pattern></defs>
        <rect width="600" height="440" fill={D}/><rect width="600" height="170" fill={mix(O,40)}/><rect width="600" height="170" fill="url(#slat)"/>
        <rect y="170" width="600" height="270" fill={mix(W,38)}/>
        {Array.from({length:21},(_,i)=><path key={i} d={`M${300+(i-10)*34} 170L${300+(i-10)*92} 440`} stroke="#0006" strokeWidth="2"/>)}
        {[110,300,490].map(x=><g key={x}><path d={`M${x} 0V52`} stroke={W}/><path d={`M${x-24} 74q24-40 48 0z`} fill={W}/><circle cx={x} cy="80" r="70" fill="url(#glow)"/><circle cx={x} cy="76" r="6" fill={C}/></g>)}
        <ellipse cx="300" cy="320" rx="265" ry="108" fill={mix(O,55)} stroke={W} strokeWidth="3"/>
        {angles.filter(a=>Math.sin(a)<=.3).map(a=>sofa?<Sofa key={a} a={a}/>:<Chair key={a} a={a}/>)}
        <ellipse cx="300" cy="360" rx="105" ry="22" fill="#0008"/><path d="M290 290h20v66h-20z" fill={mix(W,45)}/><ellipse cx="300" cy="356" rx="48" ry="11" fill={mix(W,45)}/>
        <ellipse cx="300" cy="296" rx="140" ry="52" fill={mix(W,65)}/><ellipse cx="300" cy="286" rx="140" ry="52" fill={W}/>
        <path d="M185 275q115-22 230 0M170 292q130 22 260 0M205 312q95 14 190 0" stroke={mix(W,70)} fill="none" strokeWidth="2"/>
        {Array.from({length:seats},(_,i)=>{const a=i/seats*Math.PI*2+(sofa?-Math.PI/2:0),x=300+Math.cos(a)*98,y=282+Math.sin(a)*32;return <g key={i}><ellipse cx={x} cy={y+9} rx="17" ry="6" fill={mix(O,80)}/><path d={`M${x-10} ${y-9}h20l-3 17h-14z`} fill={C}/><ellipse cx={x} cy={y-9} rx="10" ry="3.500" fill={mix(W,50)}/></g>})}
        {angles.filter(a=>Math.sin(a)>.3).map(a=>sofa?<Sofa key={a} a={a}/>:<Chair key={a} a={a}/>)}
      </svg>
      <div className="hud tl"><b>{sofa?'ركن الكنب':'طاولة الكراسي'}</b><div className="bars">{Array.from({length:top},(_,i)=><i key={i} className={i<seats?'on':''}/>)}</div></div>
      <div className="hud bottom">
        <div className="pick">{[false,true].map(s=><button key={+s} className={s===sofa?'on':''} onClick={()=>pick(s,Math.min(seats,max[+s]))}>{s?'كنبة':'كراسي'}</button>)}</div>
        <div className="count"><button aria-label="أقل" onClick={()=>set(seats-1)}>−</button><output>{seats}</output><button aria-label="أكثر" onClick={()=>set(seats+1)}>+</button></div>
        <button className="go" onClick={order}>أكمل الحجز</button>
      </div>
    </div></section>
}
