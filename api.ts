import {createClient} from '@supabase/supabase-js'
export const db=createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_KEY)

// الدخول بالاسم وكلمة المرور: نحول الاسم إلى بريد داخلي لا يُرسل إليه شيء
async function emailOf(name:string){
  const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(name.trim().toLowerCase()))
  return `u${[...new Uint8Array(h)].slice(0,16).map(b=>b.toString(16).padStart(2,'0')).join('')}@tokyocafe.app`
}
const ok=<R extends {data:any;error:unknown}>(r:R):R["data"]=>{if(r.error)throw r.error;return r.data}
export const signUp=async(name:string,password:string)=>ok(await db.auth.signUp({email:await emailOf(name),password,options:{data:{name:name.trim()}}}))
export const signIn=async(name:string,password:string)=>ok(await db.auth.signInWithPassword({email:await emailOf(name),password}))
export const changePassword=async(password:string)=>ok(await db.auth.updateUser({password}))
export const signOut=()=>db.auth.signOut()

export const getProducts=async()=>ok(await db.from('products').select('*').order('unit').order('sort'))
export const getTables=async()=>ok(await db.from('cafe_tables').select('*').order('id'))
export const takenTables=async(at:Date)=>ok(await db.rpc('taken_tables',{at:at.toISOString()}))
export type NewBooking={name:string;phone:string;starts_at:string;people:number;table_id?:number;seats?:number;items:unknown[];note?:string;user_id?:string;seat_type?:string}
export const createBooking=async(b:NewBooking)=>ok(await db.from('bookings').insert(b).select().single())
export const myBookings=async()=>ok(await db.from('bookings').select('*').order('starts_at',{ascending:false}))

export const sendMessage=async(user_id:string,body:string,from_admin=false)=>ok(await db.from('messages').insert({user_id,body,from_admin}))
export const getMessages=async(user_id:string)=>ok(await db.from('messages').select('*').eq('user_id',user_id).order('created_at'))
export const onMessage=(cb:(row:unknown)=>void)=>{
  const c=db.channel('chat').on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},p=>cb(p.new)).subscribe()
  return ()=>{db.removeChannel(c)}
}
