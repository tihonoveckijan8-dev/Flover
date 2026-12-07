'use client';
import {useLayoutEffect,useRef} from 'react';

// Move the same paper-colored marker, rather than flashing two selected tabs.
export function useCategoryMarker(selected:string){
 const root=useRef<HTMLDivElement>(null),previous=useRef<{x:number;width:number}|null>(null);
 useLayoutEffect(()=>{
  const group=root.current,button=group?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]'),marker=group?.querySelector<HTMLElement>('.category-marker');
  if(!group||!button||!marker)return;
  let motion:Animation|undefined;
  const locate=(animate:boolean)=>{
   const width=button.offsetWidth,x=button.offsetLeft,old=previous.current;
   if(!width)return;
   marker.style.width=width+'px';marker.style.left=x+'px';group.dataset.measured='true';
   if(animate&&old&&old.x!==x&&marker.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    motion=marker.animate([{transform:`translateX(${old.x-x}px) scaleX(${old.width/width})`},{transform:'translateX(0) scaleX(1)'}],{duration:165,easing:'cubic-bezier(.2,.8,.27,1)'});
   }
   previous.current={x,width};
  };
  locate(true);
  const observer=new ResizeObserver(()=>locate(false));observer.observe(group);observer.observe(button);
  return()=>{observer.disconnect();motion?.cancel()};
 },[selected]);
 return root;
}
