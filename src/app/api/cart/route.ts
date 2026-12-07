import {NextRequest,NextResponse} from 'next/server';
import {and,eq,inArray,sql} from 'drizzle-orm';
import {db} from '@/db';
import {cartBouquets,cartItems,products} from '@/db/schema';
import {ensureSeeded} from '@/db/seed';
import {getOrCreateSessionId,attachSessionCookie} from '@/lib/session';
import {readCart,lockCart,rowFor,ShopError} from '@/lib/cart-server';
import {parseDesign} from '@/lib/studio';
export const dynamic='force-dynamic';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fail=(msg:string,status=400)=>NextResponse.json({error:msg},{status});
const failure=(e:unknown)=>e instanceof ShopError?fail(e.message,e.status):fail('Корзина не изменена. Попробуйте ещё раз.',500);
async function current(s:{sessionId:string;isNew:boolean}){const r=NextResponse.json(await readCart(s.sessionId),{headers:{'Cache-Control':'private, no-store'}});return s.isNew?attachSessionCookie(r,s.sessionId):r}
export async function GET(){try{await ensureSeeded();return await current(await getOrCreateSessionId())}catch(e){return failure(e)}}
export async function POST(req:NextRequest){try{
 await ensureSeeded();const b=await req.json().catch(()=>null);if(!b||typeof b!=='object')return fail('Некорректный запрос');const s=await getOrCreateSessionId();
 if(b.bouquet!==undefined){
  if(!uuid.test(b.requestKey??'')||!Number.isSafeInteger(b.quantity)||b.quantity<1)return fail('Проверьте количество букетов');
  await db.transaction(async tx=>{await tx.execute(lockCart(s.sessionId));
   const existing=await tx.select({id:cartBouquets.id}).from(cartBouquets).where(and(eq(cartBouquets.sessionId,s.sessionId),eq(cartBouquets.requestKey,b.requestKey)));if(existing.length)return;
   const ps=await tx.select().from(products);let design;try{design=parseDesign(b.bouquet,ps)}catch(e){throw new ShopError(e instanceof Error?e.message:'Проверьте состав')}
   await tx.insert(cartBouquets).values({sessionId:s.sessionId,design,requestKey:b.requestKey,quantity:b.quantity});
  });return await current(s);
 }
 const ls:{productId:number;quantity:number}[]=Array.isArray(b.items)?b.items:[{productId:b.productId,quantity:b.quantity??1}];
 if(!ls.length||ls.some(l=>!Number.isSafeInteger(l?.productId)||l.productId<1||!Number.isSafeInteger(l?.quantity)||l.quantity<1))return fail('Проверьте товары и количество');
 // Merge duplicate productIds in the same batch automatically so any selection works without restriction
 const merged=new Map<number,number>();
 for(const l of ls)merged.set(l.productId,(merged.get(l.productId)??0)+l.quantity);
 const ids=[...merged.keys()];
 await db.transaction(async tx=>{await tx.execute(lockCart(s.sessionId));const ps=await tx.select().from(products).where(inArray(products.id,ids));if(ps.length!==ids.length||ps.some(p=>!p.inStock||p.category==='service'))throw new ShopError('Один из товаров недоступен',409);
  const rows=[...merged.entries()].map(([productId,quantity])=>({productId,quantity,sessionId:s.sessionId}));
  await tx.insert(cartItems).values(rows).onConflictDoUpdate({target:[cartItems.sessionId,cartItems.productId],set:{quantity:sql`${cartItems.quantity} + excluded.quantity`}});
 });return await current(s);
}catch(e){return failure(e)}}
export async function PATCH(req:NextRequest){try{const b=await req.json().catch(()=>null);const q=b?.quantity;if(!Number.isSafeInteger(q)||q<0)return fail('Недопустимое количество');const s=await getOrCreateSessionId();
 await db.transaction(async tx=>{await tx.execute(lockCart(s.sessionId));if(b.bouquetId){if(!uuid.test(b.bouquetId))throw new ShopError('Некорректный букет');const where=and(eq(cartBouquets.sessionId,s.sessionId),eq(cartBouquets.id,b.bouquetId));const rows=q===0?await tx.delete(cartBouquets).where(where).returning({id:cartBouquets.id}):await tx.update(cartBouquets).set({quantity:q}).where(where).returning({id:cartBouquets.id});if(!rows.length)throw new ShopError('Букет не найден',404)}else{if(!Number.isSafeInteger(b.productId)||b.productId<1)throw new ShopError('Некорректный товар');const where=rowFor(s.sessionId,b.productId);if(q===0)await tx.delete(cartItems).where(where);else await tx.update(cartItems).set({quantity:q}).where(where)}});return await current(s)
}catch(e){return failure(e)}}
export async function DELETE(req:NextRequest){try{const id=req.nextUrl.searchParams.get('productId'),bid=req.nextUrl.searchParams.get('bouquetId');const s=await getOrCreateSessionId();await db.transaction(async tx=>{await tx.execute(lockCart(s.sessionId));if(bid){if(!uuid.test(bid))throw new ShopError('Некорректный букет');await tx.delete(cartBouquets).where(and(eq(cartBouquets.id,bid),eq(cartBouquets.sessionId,s.sessionId)))}else if(id!==null){if(!Number.isSafeInteger(Number(id))||Number(id)<=0)throw new ShopError('Некорректный товар');await tx.delete(cartItems).where(rowFor(s.sessionId,Number(id)))}else{await tx.delete(cartItems).where(eq(cartItems.sessionId,s.sessionId));await tx.delete(cartBouquets).where(eq(cartBouquets.sessionId,s.sessionId))}});return await current(s)}catch(e){return failure(e)}}