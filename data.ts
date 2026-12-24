export const WHATSAPP='201277205622'
export const UNITS=['الكيك والحلويات','العصائر والبارد','الجيلاتي والألبان','فرن البيتزا','فرن المعجنات','القهوة الساخنة']
export type Item={id:number;unit:number;name:string;price:number;img?:string;tags?:('popular'|'veg'|'nutfree'|'out'|'hidden')[]}
// أصناف وأسعار تجريبية: استبدلها بمنيو الكافيه الحقيقي
const raw:[number,string,number,Item['tags']?,string?][]=[
[0,'كيكة لوتس',75,['popular','veg'],'lava'],[0,'تشيز كيك',80,['veg','nutfree']],
[1,'موهيتو فراولة',55,['popular','veg','nutfree'],'table'],[1,'آيس لاتيه',60,['veg','nutfree']],
[2,'مهلبية بالفستق والآيس كريم',65,['popular','veg'],'cream'],[2,'جيلاتي فانيليا',40,['veg','nutfree']],
[3,'بيتزا مشكلة',160,['popular'],'table'],[3,'فطيرة جبن',90,['veg','nutfree']],
[4,'وافل شوكولاتة',85,['veg'],'table'],[4,'كرواسون زبدة',45,['veg','nutfree']],
[5,'كابتشينو',50,['popular','veg','nutfree'],'lava'],[5,'إسبريسو',35,['veg','nutfree']]]
export const ITEMS:Item[]=raw.map(([unit,name,price,tags,img],id)=>({id,unit,name,price,tags,img}))
export const TABLES=[{id:1,x:70,y:70,cap:2},{id:2,x:200,y:70,cap:4},{id:3,x:330,y:70,cap:4,busy:true},{id:4,x:90,y:220,cap:6,sofa:true},{id:5,x:300,y:220,cap:5,sofa:true}]
export const TEMPS=['4°','3°','-12°','250°','180°','92°']
export type Section={id:number;name:string;temp:number;shape:number}
export const SHAPES=['تلاجة كيك','تلاجة عصاير','عربية جيلاتي','فرن طوب','فرن معجنات','بار قهوة']
export const SECTIONS:Section[]=UNITS.map((name,i)=>({id:i,name,temp:[4,3,-12,250,180,92][i],shape:i}))
