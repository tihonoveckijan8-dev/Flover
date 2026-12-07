import 'server-only';
import {and,asc,eq,sql} from 'drizzle-orm';
import {db} from '@/db';
import {cartBouquets,cartItems,products} from '@/db/schema';
import {partsOf,priceOf,type SavedBouquet} from './studio';

export class ShopError extends Error {constructor(message:string,public status=400){super(message)}}
type Executor=Pick<typeof db,'select'>;
export async function readCart(sessionId:string,tx:Executor=db){
 const [items,records]=await Promise.all([
  tx.select({id:cartItems.id,productId:cartItems.productId,quantity:cartItems.quantity,product:products}).from(cartItems).innerJoin(products,eq(cartItems.productId,products.id)).where(eq(cartItems.sessionId,sessionId)).orderBy(asc(cartItems.createdAt),asc(cartItems.id)),
  tx.select().from(cartBouquets).where(eq(cartBouquets.sessionId,sessionId)).orderBy(asc(cartBouquets.createdAt),asc(cartBouquets.id)),
 ]);
 if(!records.length)return {items,bouquets:[] as SavedBouquet[]};
 const ps=await tx.select({id:products.id,slug:products.slug,name:products.name,price:products.price,category:products.category,inStock:products.inStock}).from(products);
 const bouquets:SavedBouquet[]=records.map((r,i)=>{const parts=partsOf(r.design,ps);return {id:r.id,name:'Авторский букет № '+String(i+1).padStart(2,'0'),quantity:r.quantity,design:r.design,parts,unitPrice:priceOf(parts),createdAt:r.createdAt.toISOString()}});
 return {items,bouquets};
}
export const lockCart=(sessionId:string)=>sql`select pg_advisory_xact_lock(hashtextextended(${sessionId}, 284))`;
export const rowFor=(sessionId:string,id:number)=>and(eq(cartItems.sessionId,sessionId),eq(cartItems.productId,id));
