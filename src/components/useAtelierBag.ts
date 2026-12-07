'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import type {Product} from '@/db/schema';
import type {CartItemWithProduct} from './CartDrawer';
import type {SavedBouquet} from '@/lib/studio';
import {flyToCart,settleBag} from '@/lib/fly-to-cart';
export interface BagReceipt{product:Product;quantity:number;key:number}
type BagData={items:CartItemWithProduct[];bouquets:SavedBouquet[]};
const blank=():BagData=>({items:[],bouquets:[]});
const units=(d:BagData)=>[...d.items,...d.bouquets].reduce((n,i)=>n+i.quantity,0);
export function useAtelierBag(routeKey:string,onError:(s:string)=>void){
 const [data,setData]=useState<BagData>(blank),[count,setCount]=useState(0),[receipt,setReceipt]=useState<BagReceipt|null>(null);
 const current=useRef<BagData>(blank()),alive=useRef(false),epoch=useRef(0),revision=useRef(0);
 const boot=useRef<Promise<void>>(Promise.resolve()),queue=useRef<Promise<unknown>>(Promise.resolve()),flight=useRef<AbortController|null>(null);
 const hideReceipt=useCallback(()=>setReceipt(null),[]);
 const settle=useCallback(()=>{++revision.current;flight.current?.abort();setReceipt(null);setCount(units(current.current))},[]);
 const empty=useCallback(()=>{current.current=blank();setData(current.current);settle()},[settle]);
 useEffect(()=>{alive.current=true;const gen=++epoch.current;const c=new AbortController();
  boot.current=(async()=>{try{const r=await fetch('/api/cart',{cache:'no-store',signal:c.signal});if(!r.ok)throw Error();const d:BagData=await r.json();if(alive.current&&epoch.current===gen){current.current=d;setData(d);setCount(units(d))}}catch{if(!c.signal.aborted)onError('Не удалось загрузить корзину. Обновите страницу.')}})();
  return()=>{alive.current=false;c.abort();flight.current?.abort();++revision.current};
 },[routeKey,onError]);
 const write=useCallback((url:string,method:string,body?:object,addition?:{p:Product;source:HTMLElement|null;trigger:HTMLElement|null})=>{
  const gen=epoch.current;
  const task=queue.current.then(async()=>{
   await boot.current;if(!alive.current||gen!==epoch.current)return false;
   try{const response=await fetch(url,{method,headers:{'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});const result=await response.json();if(!response.ok)throw Error(result.error||'Не удалось обновить корзину');
    if(!alive.current||gen!==epoch.current)return true;
    const next:BagData={items:result.items,bouquets:result.bouquets??[]},prev=current.current;current.current=next;setData(next);onError('');
    const ticket=++revision.current;flight.current?.abort();setReceipt(null);
    if(!addition){setCount(units(next));return true}
    const {p,source,trigger}=addition;const delta=(next.items.find(r=>r.productId===p.id)?.quantity??0)-(prev.items.find(r=>r.productId===p.id)?.quantity??0);
    const c=new AbortController();flight.current=c;
    const land=()=>{if(!alive.current||gen!==epoch.current||ticket!==revision.current||c.signal.aborted)return;setCount(units(current.current));if(delta>0&&!document.querySelector('dialog[open]')&&!document.hidden){settleBag();setReceipt({product:p,quantity:delta,key:ticket})}};
    void flyToCart(source,{trigger,quantity:delta,signal:c.signal}).then(land,land);return true;
   }catch(e){if(alive.current&&gen===epoch.current)onError(e instanceof Error?e.message:'Не удалось изменить корзину');return false}
  });queue.current=task.catch(()=>false);return task;
 },[onError]);
 const add=useCallback((p:Product,quantity:number,source:HTMLElement|null,trigger:HTMLElement|null)=>write('/api/cart','POST',{productId:p.id,quantity},{p,source,trigger}),[write]);
 const ready=useCallback(()=>boot.current,[]);
 return {...data,count,receipt,add,write,ready,settle,hideReceipt,empty};
}
