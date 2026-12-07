import {NextRequest,NextResponse} from 'next/server';
import {and,desc,eq,inArray} from 'drizzle-orm';
import {randomBytes} from 'node:crypto';
import {db} from '@/db';
import {cartBouquets,cartItems,orders,products,promoCodes} from '@/db/schema';
import {ensureSeeded} from '@/db/seed';
import {attachSessionCookie,getOrCreateSessionId} from '@/lib/session';
import {calculateTotals} from '@/lib/format';
import {lockCart,readCart,ShopError} from '@/lib/cart-server';
import {parseDesign} from '@/lib/studio';
export const dynamic='force-dynamic';
const error=(message:string,status:number)=>NextResponse.json({error:message},{status});
export async function GET(){try{const {sessionId,isNew}=await getOrCreateSessionId();const rows=await db.select().from(orders).where(eq(orders.sessionId,sessionId)).orderBy(desc(orders.createdAt));const r=NextResponse.json({orders:rows.map(({sessionId:_session,customerPhone:_phone,customerName:_name,giftCardMessage:_gift,...publicOrder})=>publicOrder)},{headers:{'Cache-Control':'private, no-store'}});return isNew?attachSessionCookie(r,sessionId):r}catch{return error('Не удалось загрузить историю заказов',500)}}
export async function POST(request:NextRequest){
 const b=await request.json().catch(()=>null);if(!b||typeof b!=='object')return error('Некорректные данные заказа',400);
 if(b.consent!==true)return error('Для оформления нужно согласие на обработку данных заказа',400);
 const str=(v:unknown)=>typeof v==='string'?v.trim():'';
 const name=str(b.customerName),phone=str(b.customerPhone),address=str(b.deliveryAddress),time=str(b.deliveryTime)||'По согласованию',message=str(b.giftCardMessage),code=str(b.promoCode).toUpperCase();
 if(name.length<2||name.length>80||address.length<5||address.length>300)return error('Проверьте имя получателя и адрес доставки',400);
 if(!/^[+\d\s()\-]+$/.test(phone)||!/^\d{10,15}$/.test(phone.replace(/\D/g,'')))return error('Укажите телефон с кодом города или страны, от 10 до 15 цифр',400);
 if(time.length>100||message.length>500||code.length>40)return error('Проверьте данные заказа',400);
 try{await ensureSeeded();const {sessionId,isNew}=await getOrCreateSessionId();const order=await db.transaction(async tx=>{
  await tx.execute(lockCart(sessionId));const cart=await readCart(sessionId,tx);
  if(!cart.items.length&&!cart.bouquets.length)throw new ShopError('Корзина пуста');
  if(cart.items.some(i=>!i.product.inStock))throw new ShopError('Одна из позиций больше не доступна');
  if(cart.bouquets.length){const ps=await tx.select().from(products);for(const line of cart.bouquets){try{parseDesign(line.design,ps)}catch{throw new ShopError('Один из материалов букета недоступен. Проверьте состав.',409)}}}
  const [promo]=code?await tx.select().from(promoCodes).where(and(eq(promoCodes.code,code),eq(promoCodes.isActive,true))):[];
  if(code&&!promo)throw new ShopError('Промокод больше не действует');
  const subtotal=cart.items.reduce((s,i)=>s+i.quantity*i.product.price,0)+cart.bouquets.reduce((s,i)=>s+i.quantity*i.unitPrice,0);
  const totals=calculateTotals(subtotal,promo??null);
  const snapshot=[...cart.items.map(({product:p,quantity})=>({kind:'product',productId:p.id,name:p.name,botanicalName:p.botanicalName,imageUrl:p.imageUrl,imagePosition:p.imagePosition,imageTone:p.imageTone,artVariant:p.artVariant,quantity,price:p.price})),...cart.bouquets.map(({id,name,quantity,unitPrice,design,parts})=>({kind:'bouquet',id,name,quantity,price:unitPrice,design,parts}))];
  const [created]=await tx.insert(orders).values({orderNumber:'FL-'+randomBytes(5).toString('hex').toUpperCase(),sessionId,customerName:name,customerPhone:phone,deliveryAddress:address,deliveryTime:time,giftCardMessage:message||null,promoCode:promo?.code??null,...totals,currency:'BYN',status:'Заявка принята',itemsJson:JSON.stringify(snapshot)}).returning();
  if(cart.items.length)await tx.delete(cartItems).where(and(eq(cartItems.sessionId,sessionId),inArray(cartItems.id,cart.items.map(i=>i.id))));
  if(cart.bouquets.length)await tx.delete(cartBouquets).where(and(eq(cartBouquets.sessionId,sessionId),inArray(cartBouquets.id,cart.bouquets.map(i=>i.id))));
  const {sessionId:_session,customerPhone:_phone,customerName:_name,giftCardMessage:_gift,...publicOrder}=created;return publicOrder;
 });const r=NextResponse.json({order},{status:201,headers:{'Cache-Control':'private, no-store'}});return isNew?attachSessionCookie(r,sessionId):r}catch(e){return e instanceof ShopError?error(e.message,e.status):error('Не удалось сохранить заказ. Корзина не изменена.',500)}
}