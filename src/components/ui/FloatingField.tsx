"use client";
import {useId,type InputHTMLAttributes,type TextareaHTMLAttributes} from 'react';

// Floating label is pure CSS: placeholder is a single space, :placeholder-shown moves the label down.
export function FloatingInput({label,id,...props}:{label:string}&Omit<InputHTMLAttributes<HTMLInputElement>,'placeholder'>){
 const autoId=useId();const fieldId=id??autoId;
 return <div className={`ff ${props.value?'is-filled':''}`}>
  <input {...props} id={fieldId} placeholder=" " className={props.className??''}/>
  <label htmlFor={fieldId}>{label}</label>
 </div>;
}
export function FloatingTextarea({label,id,rows=3,...props}:{label:string}&Omit<TextareaHTMLAttributes<HTMLTextAreaElement>,'placeholder'>){
 const autoId=useId();const fieldId=id??autoId;
 return <div className={`ff ff-area ${props.value?'is-filled':''}`}>
  <textarea {...props} id={fieldId} rows={rows} placeholder=" " className={props.className??''}/>
  <label htmlFor={fieldId}>{label}</label>
 </div>;
}
