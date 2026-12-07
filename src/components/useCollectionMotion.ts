'use client';
import {useLayoutEffect,useRef} from 'react';

// Layout is read once per actual catalogue change. The animation itself is
// compositor-only, with no page snapshot, pointer listener, or animation loop.
export function useCollectionMotion(signature:string){
 const root=useRef<HTMLDivElement>(null);
 const saved=useRef<{width:number;points:Map<number,{x:number;y:number}>}|null>(null);
 useLayoutEffect(()=>{
  const grid=root.current;if(!grid){saved.current=null;return}
  const old=saved.current,width=grid.clientWidth,points=new Map<number,{x:number;y:number}>();
  const nodes=Array.from(grid.querySelectorAll<HTMLElement>(':scope > [data-product-id]'));
  for(const el of nodes)points.set(Number(el.dataset.productId),{x:el.offsetLeft,y:el.offsetTop});
  saved.current={width,points};
  if(!old||old.width!==width||matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return;
  const animations:Animation[]=[];
  nodes.forEach((el,i)=>{const id=Number(el.dataset.productId),from=old.points.get(id),to=points.get(id)!;
   const dx=from?from.x-to.x:0,dy=from?from.y-to.y:8;if(from&&Math.abs(dx)+Math.abs(dy)<1)return;
   const rect=el.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight+80)return;
   const max=Math.max(1,Math.hypot(dx,dy)/85);animations.push(el.animate([{opacity:from ? 0.83 : 0.48,transform:`translate(${dx/max}px,${dy/max}px)`},{opacity:1,transform:'translate(0,0)'}],{duration:from?190:160,delay:Math.min(i%4,3)*12,easing:'cubic-bezier(.17,.78,.27,1)',fill:'backwards'}));
  });
  return()=>animations.forEach(a=>a.cancel());
 },[signature]);
 return root;
}
