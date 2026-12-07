"use client";
import {useCallback,useEffect,useRef,useId,type ReactNode} from 'react';
import {X} from 'lucide-react';
export function AtelierDialog({title,kicker,children,onClose,drawer=false,wide=false}:{title:string;kicker?:string;children:ReactNode;onClose:()=>void;drawer?:boolean;wide?:boolean}){
 const ref=useRef<HTMLDialogElement>(null),closing=useRef(false),timer=useRef(0),id=useId();
 useEffect(()=>{const d=ref.current;if(!d)return;const focus=document.activeElement as HTMLElement|null;const old=document.body.style.overflow;d.showModal();document.body.style.overflow='hidden';return()=>{clearTimeout(timer.current);d.close();document.body.style.overflow=old;focus?.focus({preventScroll:true})}},[]);
 const dismiss=useCallback(()=>{if(closing.current)return;closing.current=true;if(!ref.current||matchMedia('(prefers-reduced-motion: reduce)').matches){onClose();return}ref.current.dataset.leaving='true';timer.current=window.setTimeout(onClose,115)},[onClose]);
 return <dialog ref={ref} aria-labelledby={id} className={`atelier-dialog ${drawer?'drawer-dialog':''} ${wide?'wide-dialog':''}`} onKeyDownCapture={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss()}}} onCancel={e=>{e.preventDefault();dismiss()}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}}}>
  <div className="dialog-heading"><div>{kicker&&<div className="eyebrow">{kicker}</div>}<h2 id={id}>{title}</h2></div><button type="button" className="icon-button" aria-label="Закрыть" onClick={dismiss}><X size={20}/></button></div>{children}
 </dialog>;
}
