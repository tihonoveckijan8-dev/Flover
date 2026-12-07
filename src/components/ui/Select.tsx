"use client";
import {useEffect,useId,useRef,useState} from 'react';
import {Check,ChevronDown} from 'lucide-react';

export interface SelectOption{value:string;label:string}
export function Select({label,options,value,onChange,className=''}:{label:string;options:SelectOption[];value:string;onChange:(v:string)=>void;className?:string}){
 const [open,setOpen]=useState(false),[active,setActive]=useState(()=>Math.max(0,options.findIndex(o=>o.value===value)));
 const root=useRef<HTMLDivElement>(null),listId=useId();
 const current=options.find(o=>o.value===value)??options[0];
 useEffect(()=>{if(!open)return;const onDoc=(e: PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};const onKey=(e: KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);root.current?.querySelector('button')?.focus()}};document.addEventListener('pointerdown',onDoc);document.addEventListener('keydown',onKey);return()=>{document.removeEventListener('pointerdown',onDoc);document.removeEventListener('keydown',onKey)}},[open]);
 const choose=(o:SelectOption)=>{onChange(o.value);setOpen(false)};
 return <div ref={root} className={`ui-select ${open?'is-open':''} ${className}`}>
  <button type="button" role="combobox" className="ui-select-trigger" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={()=>setOpen(v=>!v)} onKeyDown={(e: React.KeyboardEvent<HTMLButtonElement>)=>{
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setOpen(true);setActive(a=>Math.min(options.length-1,Math.max(0,a+(e.key==='ArrowDown'?1:-1))))}
   if(e.key==='Enter'&&open){e.preventDefault();choose(options[active])}}}>
   <span>{current?.label}</span><ChevronDown size={14} aria-hidden="true"/>
  </button>
  {open&&<ul className="ui-select-panel" role="listbox" id={listId} aria-label={label}>
   {options.map((o,i)=><li key={o.value}><button type="button" role="option" aria-selected={o.value===value} className={o.value===value?'is-selected':''} onMouseEnter={()=>setActive(i)} onClick={()=>choose(o)}><span>{o.label}</span>{o.value===value&&<Check size={14} aria-hidden="true"/>}</button></li>)}
  </ul>}
 </div>;
}
