"use client";
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {Heart,ArrowUpRight,ShoppingBag,Check,LoaderCircle,Minus,Plus} from 'lucide-react';
import type {Product} from '@/db/schema';
import type {AddProduct} from '@/lib/fly-to-cart';
import {formatPrice} from '@/lib/format';
import {productHref,editorial,imageWebp} from '@/lib/catalog';
import {ProductVisual} from './ProductVisual';
import {IntentLink} from './IntentLink';

type Props={product:Product;isWishlisted:boolean;onToggleWishlist:(id:number)=>void;onQuickAdd?:AddProduct;onSetQty?:(p:Product,n:number)=>Promise<void>;inCart?:number;index?:number};
export function ProductCard({product:p,isWishlisted,onToggleWishlist,onQuickAdd,onSetQty,inCart=0,index=0}:Props){
 const stage=useRef<HTMLDivElement>(null),locked=useRef(false),timer=useRef(0),alive=useRef(true),warmed=useRef(false);
 const [state,setState]=useState<'idle'|'busy'|'done'>('idle'),[stepping,setStepping]=useState(false);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;clearTimeout(timer.current)}},[]);
 async function quick(trigger:HTMLButtonElement){
  if(!onQuickAdd||locked.current)return;
  locked.current=true;clearTimeout(timer.current);setState('busy');
  try{const ok=await onQuickAdd(p,1,stage.current,trigger);if(alive.current){setState(ok?'done':'idle');if(ok)timer.current=window.setTimeout(()=>setState('idle'),1150)}}finally{locked.current=false}
 }
 async function less(){if(!onSetQty||stepping||inCart<1)return;setStepping(true);try{await onSetQty(p,inCart-1)}finally{if(alive.current)setStepping(false)}}
 // The large photograph for the product view is fetched as soon as interest is shown.
 const warm=()=>{if(warmed.current||p.artVariant)return;warmed.current=true;const img=new Image();img.src=imageWebp(p.imageUrl)};
 const several=inCart>0&&!!onSetQty;
 return <article data-product-id={p.id} className="catalog-card reveal" style={{'--i':index%4} as CSSProperties} onPointerEnter={warm} onTouchStart={warm}>
  <div className="card-stage" ref={stage}>
   <IntentLink href={productHref(p)} className="card-image" aria-label={`Посмотреть ${p.name}`}><ProductVisual product={p} className="product-photo" sizes="(max-width:650px) 50vw, (max-width:850px) 33vw, 25vw"/></IntentLink>
   {p.slug==='peony-rose-ohara'?<span className="product-flag"><span/>Выбор флориста</span>:p.slug==='emerald-hydrangea-mist'?<span className="product-flag">Сезон</span>:null}
   <button type="button" className={`card-like${isWishlisted?' saved':''}`} aria-label={`${isWishlisted?'Убрать из избранного':'В избранное'}: ${p.name}`} aria-pressed={isWishlisted} onClick={()=>onToggleWishlist(p.id)}><Heart size={16} fill={isWishlisted?'currentColor':'none'}/></button>
   {onQuickAdd&&p.inStock&&(several
    ?<div className="card-qty" role="group" aria-label={`В корзине: ${p.name}`}>
      <button type="button" className="qty-step" aria-label={`Убрать один: ${p.name}`} disabled={stepping||state==='busy'} onClick={()=>void less()}><Minus size={13}/></button>
      <output aria-live="polite"><span key={inCart}>{inCart}</span></output>
      <button type="button" className={`card-quick in-cart ${state}`} aria-label={`Добавить в корзину: ${p.name}`} aria-busy={state==='busy'} disabled={state==='busy'||stepping} onClick={e=>void quick(e.currentTarget)}><Plus size={13}/></button>
     </div>
    :<button type="button" className={`card-quick ${state}`} aria-label={`Добавить в корзину: ${p.name}`} aria-busy={state==='busy'} disabled={state==='busy'} onClick={e=>void quick(e.currentTarget)}><span className="quick-symbol" key={state}>{state==='done'?<Check size={15}/>:state==='busy'?<LoaderCircle size={15}/>:<ShoppingBag size={15}/>}</span><span className="quick-caption"><span>{state==='done'?'Добавлено':state==='busy'?'Добавляем':'В корзину'}</span></span></button>)}
  </div>
  <IntentLink href={productHref(p)} className="card-caption"><div className="card-name-row"><h3>{p.name}</h3><ArrowUpRight size={16}/></div><p>{editorial(p).composition}</p><div className="card-price">{formatPrice(p.price)}{p.category==='stems'&&<small> / шт.</small>}{p.oldPrice&&<del>{formatPrice(p.oldPrice)}</del>}</div></IntentLink>
 </article>;
}
