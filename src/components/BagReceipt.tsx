'use client';
import {useCallback,useEffect,useState} from 'react';
import {ArrowRight,Check,X} from 'lucide-react';
import type {BagReceipt as Receipt} from './useAtelierBag';
import {ProductVisual} from './ProductVisual';
import {formatPrice} from '@/lib/format';

export function BagReceipt({receipt,onOpen,onDismiss}:{receipt:Receipt;onOpen:()=>void;onDismiss:()=>void}){
 const [hovered,setPaused]=useState(false),[focused,setFocused]=useState(false),[leaving,setLeaving]=useState(false);const paused=hovered||focused;
 const close=useCallback(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)onDismiss();else setLeaving(true)},[onDismiss]);
 useEffect(()=>{if(leaving||paused)return;const timer=window.setTimeout(close,3200);return()=>clearTimeout(timer)},[paused,leaving,close]);
 useEffect(()=>{if(!leaving)return;const timer=window.setTimeout(onDismiss,125);return()=>clearTimeout(timer)},[leaving,onDismiss]);
 return <aside className={`bag-receipt${leaving?' is-leaving':''}`} aria-label="Добавление в корзину" onPointerEnter={()=>setPaused(true)} onPointerLeave={()=>setPaused(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)}}>
  <ProductVisual product={receipt.product} className="receipt-thumb" sizes="54px" eager/>
  <div className="receipt-copy" role="status" aria-live="polite" aria-atomic="true"><small><Check size={12}/> Добавлено в корзину</small><h3>{receipt.product.name}</h3><p>{receipt.quantity} шт. <i/> {formatPrice(receipt.quantity*receipt.product.price)}</p></div>
  <button className="receipt-open" aria-label="Посмотреть корзину" title="Посмотреть корзину" onClick={onOpen}><ArrowRight size={16}/></button><button className="receipt-close" aria-label="Скрыть подтверждение" onClick={close}><X size={12}/></button>
 </aside>;
}
