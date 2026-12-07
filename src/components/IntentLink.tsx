'use client';
import type {ComponentProps} from 'react';
import {navigate} from '@/lib/navigate';

type Props=Omit<ComponentProps<'a'>,'href'>&{href:string;prefetch?:boolean|null};
// A real anchor (new tab, copy link and no-JS all work) that switches views instantly on a plain click.
export function IntentLink({href,onClick,prefetch,...rest}:Props){
 void prefetch;
 return <a {...rest} href={href} onClick={e=>{
  onClick?.(e);
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||(rest.target&&rest.target!=='_self')||!href.startsWith('/'))return;
  e.preventDefault();navigate(href);
 }}/>};
