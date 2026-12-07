'use client';
import {useEffect} from 'react';

// Content stays visible in SSR and without JavaScript. Only newly inserted
// subtrees are registered, not every node on the page after every mutation.
export function RevealObserver(){
 useEffect(()=>{
  if(!('IntersectionObserver' in window))return;
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const reveal=(el:Element)=>{el.classList.remove('awaiting-reveal');el.classList.add('is-visible')};
  const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){reveal(e.target);observer.unobserve(e.target)}}},{rootMargin:'64px 0px',threshold:0});
  function register(el:Element){if(el.classList.contains('is-visible')||el.classList.contains('awaiting-reveal'))return;if(mq.matches||el.getBoundingClientRect().top<innerHeight+40){reveal(el);return}el.classList.add('awaiting-reveal');observer.observe(el)}
  function added(node:Node){if(!(node instanceof Element))return;if(node.matches('.reveal'))register(node);node.querySelectorAll('.reveal').forEach(register)}
  document.querySelectorAll('.reveal').forEach(register);
  const mutations=new MutationObserver(records=>{for(const r of records){r.addedNodes.forEach(added);r.removedNodes.forEach(n=>{if(n instanceof Element){if(n.matches('.awaiting-reveal'))observer.unobserve(n);n.querySelectorAll('.awaiting-reveal').forEach(e=>observer.unobserve(e))}})}});
  mutations.observe(document.body,{childList:true,subtree:true});
  const accessible=()=>{if(mq.matches){observer.disconnect();document.querySelectorAll('.awaiting-reveal').forEach(reveal)}};mq.addEventListener('change',accessible);
  return()=>{observer.disconnect();mutations.disconnect();mq.removeEventListener('change',accessible)};
 },[]);
 return null;
}
