import {cache} from 'react';
import {asc} from 'drizzle-orm';
import {db} from '@/db';
import {products,careGuides} from '@/db/schema';
import {ensureSeeded} from '@/db/seed';

type Catalogue={initialProducts:(typeof products.$inferSelect)[];initialCareGuides:(typeof careGuides.$inferSelect)[]};
// The catalogue changes rarely: keep it in memory for 30 s and refresh in the background,
// so opening a page does not wait for PostgreSQL. Prices are always re-read by the cart and order APIs.
let memo:{at:number;value:Catalogue}|null=null,loading:Promise<Catalogue>|null=null;
async function load():Promise<Catalogue>{
 await ensureSeeded();
 const [initialProducts,initialCareGuides]=await Promise.all([db.select().from(products).orderBy(asc(products.id)),db.select().from(careGuides).orderBy(asc(careGuides.id))]);
 return {initialProducts,initialCareGuides};
}
export const getStoreData=cache(async()=>{
 if(!memo||Date.now()-memo.at>30_000){
  loading??=load().then(value=>{memo={at:Date.now(),value};return value}).finally(()=>{loading=null});
  if(memo)loading.catch(()=>undefined);
 }
 const value=memo?memo.value:await loading!;
 return {...value,seller:{name:process.env.SHOP_LEGAL_NAME??'',inn:process.env.SHOP_INN??'',ogrn:process.env.SHOP_OGRN??'',address:process.env.SHOP_LEGAL_ADDRESS??'',email:process.env.SHOP_CONTACT_EMAIL??''}};
});
export function jsonLd(v:unknown){return JSON.stringify(v).replace(/</g,'\\u003c')}
