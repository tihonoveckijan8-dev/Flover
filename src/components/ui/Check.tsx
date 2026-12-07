"use client";
import {useId,type ReactNode} from 'react';

// Custom checkbox: the tick is drawn as a stroke, not an instant swap.
export function Check({checked,onChange,label,id,required}:{checked:boolean;onChange:(v:boolean)=>void;label:ReactNode;id?:string;required?:boolean}){
 const autoId=useId();const fieldId=id??autoId;
 return <label className="ui-check" htmlFor={fieldId}>
  <input id={fieldId} type="checkbox" required={required} checked={checked} onChange={e=>onChange(e.target.checked)}/>
  <span className="ui-check-box" aria-hidden="true"><svg viewBox="0 0 14 14" width="12" height="12"><path d="M2.2 7.4 5.6 10.8 11.8 3.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength="22"/></svg></span>
  <span className="ui-check-label">{label}</span>
 </label>;
}
