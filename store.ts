import * as api from './api'
import {SECTIONS,ITEMS,TABLES,Item} from './data'
export const DEMO=!!(window as any).IMG // المعاينة لا تسمح بالاتصال بالسيرفر
export type User={id:string;name:string;admin:boolean}
export type Order={id:number;name:string;phone:string;starts_at:string;people:number;table_id?:number|null;seats?:number|null;items:{name:string;qty:number;price:number;note:string}[];note?:string;status:string;user_id?:string;seat_type?:string}
export type Msg={id:number;user_id:string;from_admin:boolean;body:string;created_at:string}
const get=<T,>(k:string,d:T):T=>{try{return JSON.parse(localStorage.getItem(k)!)??d}catch{return d}}
const put=(k:string,v:unknown)=>localStorage.setItem(k,JSON.stringify(v))
const fresh=()=>get<Msg[]>('msgs',[]).filter(m=>Date.now()-+new Date(m.created_at)<864e5)

export async function me():Promise<User|null>{
  if(DEMO)return get('me',null)
  const id=(await api.db.auth.getUser()).data.user?.id; if(!id)return null
  const {data}=await api.db.from('profiles').select('*').eq('id',id).single()
  return data&&{id,name:data.name,admin:data.is_admin}
}
export async function login(name:string,pass:string){
  if(DEMO)put('me',{id:name,name,admin:false}); else await api.signIn(name,pass).catch(()=>api.signUp(name,pass))
  const u=await me(); if(!u)throw Error('no session'); return u
}
export async function logout(){if(DEMO)put('me',null); else await api.signOut()}
export const SITE={title:'أهلاً بك في طوكيو كافيه',sub:'Welcome to Tokyo Cafe',city:'المنزلة، الدقهلية',address:'Al Manzalah, El Manzala, Dakahlia Governorate 7874931',rating:'4.9',promo:'',whatsapp:'201277205622',facebook:'https://www.facebook.com/TokyoCafe0',template:'طلب جديد - طوكيو كافيه\nالاسم: {الاسم}\nالهاتف: {الهاتف}\nالموعد: {الوقت}\nالأفراد: {الأفراد}\n{الطاولة_والمقاعد}\n{الطلبات}\n{الملاحظات}',maxChairs:'8',instagram:'',credit:'Life Company',rights:'© {year} Tokyo Cafe. All rights reserved.',links:[] as {label:string;url:string}[],temps:['4°','3°','-12°','250°','180°','92°'],design:{olive:'#3A4B38',wood:'#B87A4B',bg:'#0c0f0d',radius:'8',head:'El Messiri'},versions:[] as {name:string;design:{olive:string;wood:string;bg:string;radius:string;head:string}}[],occ:{on:false,text:'',icon:'crescent',img:'',decor:[] as string[],count:'7',size:'70'},sections:SECTIONS,closed:false,about:'قهوة مختصة وحلويات ومخبوزات طازجة في المنزلة.',creditUrl:'',olive:'#3A4B38',wood:'#B87A4B',theme:'dark',open:'10:00',close:'02:00',hidden:[] as string[],units:['الكيك والحلويات','العصائر والبارد','الجيلاتي والألبان','فرن البيتزا','فرن المعجنات','القهوة الساخنة'],maxSofa:'4',hero:['place','lava','cream'],gallery:['place','table','lava','cream']}
export type Site=typeof SITE
export type Table={id:number;x:number;y:number;cap:number;sofa?:boolean;status:string}
const check=<R extends {error:unknown}>(r:R)=>{if(r.error)throw r.error;return r}
export async function site():Promise<Site>{
  if(DEMO)return{...SITE,sections:SITE.sections.map(s=>({...s})),...get('site',{})}
  const r=check(await api.db.from('settings').select('value').eq('key','site').maybeSingle());return{...SITE,...r.data?.value}
}
export async function saveSite(v:Site){if(DEMO)put('site',v);else check(await api.db.from('settings').upsert({key:'site',value:v}))}
export async function tables():Promise<Table[]>{
  if(DEMO)return get('tables',TABLES.map(t=>({id:t.id,x:t.x,y:t.y,cap:t.cap,sofa:!!t.sofa,status:t.busy?'reserved':'available'})))
  return (await api.getTables())!.map((t:any)=>({id:t.id,x:t.x,y:t.y,cap:t.capacity,sofa:t.is_sofa,status:t.status}))
}
export async function saveTable(t:Table,del=false){
  if(DEMO){const l=(await tables()).filter(x=>x.id!==t.id);put('tables',del?l:[...l,t].sort((a,b)=>a.id-b.id));return}
  const q=api.db.from('cafe_tables')
  check(await(del?q.delete().eq('id',t.id):q.upsert({id:t.id,x:t.x,y:t.y,capacity:t.cap,is_sofa:t.sofa,status:t.status})))
}
export async function unlock(pass:string){
  if(DEMO)return pass===get('apass','121212')
  return check(await api.db.rpc('admin_unlock',{pass})).data===true
}
export async function adminPass(pass:string){if(pass.length<6)throw Error('short');if(DEMO)put('apass',pass);else check(await api.db.rpc('admin_set_password',{pass}))}
export async function changePass(p:string){if(p.length<6)throw Error('short');if(!DEMO)await api.changePassword(p)}
export async function products():Promise<Item[]>{
  if(DEMO)return get('products',ITEMS)
  return (await api.getProducts())!.map((p:any)=>({...p,price:+p.price,img:p.image_url||ITEMS.find(i=>i.name===p.name)?.img}))
}
export async function saveProduct(p:Item,del=false){
  if(DEMO){const l=(await products()).filter(x=>x.id!==p.id);put('products',del?l:[...l,p].sort((a,b)=>a.id-b.id));return}
  const {id,img,...rest}=p,row={...rest,image_url:img??null}; const t=api.db.from('products')
  const {error}=await(del?t.delete().eq('id',id):id<0?t.insert(row):t.update(row).eq('id',id)); if(error)throw error
}
export async function orders():Promise<Order[]>{return DEMO?get('orders',[]):(await api.myBookings()) as Order[]}
export async function addOrder(o:Omit<Order,'id'|'status'>){
  if(DEMO)put('orders',[{...o,id:Date.now(),status:'pending'},...await orders()])
  else await api.createBooking({...o,table_id:o.table_id??undefined,seats:o.seats??undefined})
}
export async function setStatus(id:number,status:string){
  if(DEMO)put('orders',(await orders()).map(o=>o.id===id?{...o,status}:o))
  else{const {error}=await api.db.from('bookings').update({status}).eq('id',id);if(error)throw error}
}
export async function messages():Promise<Msg[]>{
  if(DEMO)return fresh()
  const {data,error}=await api.db.from('messages').select('*').order('created_at');if(error)throw error;return data!
}
export async function say(user_id:string,body:string,from_admin=false){
  if(DEMO)put('msgs',[...fresh(),{id:Date.now(),user_id,body,from_admin,created_at:new Date().toISOString()}])
  else await api.sendMessage(user_id,body,from_admin)
}
export type Review={id:number;name:string;stars:number;body:string}
export async function reviews():Promise<Review[]>{if(DEMO)return get('reviews',[]);return check(await api.db.from('reviews').select('id,name,stars,body').order('id',{ascending:false})).data as Review[]}
export async function addReview(r:Omit<Review,'id'>){if(DEMO)put('reviews',[{...r,id:Date.now()},...(await reviews()).filter(x=>x.name!==r.name)]);else check(await api.db.from('reviews').insert(r))}
export async function delReview(id:number){if(DEMO)put('reviews',(await reviews()).filter(r=>r.id!==id));else check(await api.db.from('reviews').delete().eq('id',id))}
export async function clearChat(uid:string){if(DEMO)put('msgs',fresh().filter(m=>m.user_id!==uid));else check(await api.db.from('messages').delete().eq('user_id',uid))}
export async function delOrder(id:number){if(DEMO)put('orders',(await orders()).filter(o=>o.id!==id));else check(await api.db.from('bookings').delete().eq('id',id))}
export async function visit(){try{if(sessionStorage.v)return;sessionStorage.v='1'
  if(DEMO){const d=new Date().toLocaleDateString('en-CA'),m=get<Record<string,number>>('visits',{});put('visits',{...m,[d]:(m[d]??0)+1})}else await api.db.rpc('bump_visit')}catch{}}
export async function visits():Promise<{day:string;hits:number}[]>{
  if(DEMO)return Object.entries(get<Record<string,number>>('visits',{})).map(([day,hits])=>({day,hits}))
  return check(await api.db.from('visits').select('*').order('day')).data!}
