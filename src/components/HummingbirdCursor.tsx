'use client';
import {useEffect,useRef} from 'react';

// A live hummingbird pointer that constantly flaps its wings.
// Performance design (no perceptible lag):
// - zero React re-renders on mousemove (one cached element, direct style write);
// - a single rAF write per frame, 1:1 with the pointer (no lerp smoothing);
// - wing motion is a compositor-only CSS transform on a 46px layer;
// - no scroll/resize listeners, no animation loops, no observers per frame.
// Falls back to the static native PNG cursor when: touch device, reduced
// motion, forced-colors, or JavaScript disabled.
const HOTSPOT_X = 1; // beak tip, px from the left at 46px display size
const HOTSPOT_Y = 8; // beak tip, px from the top
const TEXT_FIELDS = 'input:not([type=checkbox]):not([type=radio]),textarea,[contenteditable="true"]';
const HOT_TARGETS = 'a[href],button,summary,select,[role="button"],label:has(input)';

export function HummingbirdCursor(){
 const ref = useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el = ref.current;
  if(!el || typeof window === 'undefined') return;
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  if(!fine.matches || calm.matches || forced.matches) return;
  const root = document.documentElement;
  root.classList.add('has-live-cursor');
  const reparent = ()=>{
   const host = document.querySelector('dialog[open]') ?? document.body;
   if(el.parentNode !== host) host.appendChild(el);
  };
  reparent();
   const dialogs = new MutationObserver(records=>{
    if(records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&n!==el&&(n.matches('dialog')||!!n.querySelector('dialog')))))reparent();
   });
   dialogs.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
   let x = -200, y = -200, priorX = -200, bank = 0, raf = 0, idle = 0, on = false;
   const place = ()=>{ raf = 0; el.style.transform = `translate3d(${x - HOTSPOT_X}px,${y - HOTSPOT_Y}px,0)`;el.style.setProperty('--hb-bank',`${bank}deg`);window.clearTimeout(idle);idle=window.setTimeout(()=>el.style.setProperty('--hb-bank','0deg'),120); };
   const onMove = (e: PointerEvent)=>{
    const newX=e.clientX;
    bank=Math.max(-11,Math.min(11,(newX-priorX)*.72));priorX=newX;
    x=newX;y=e.clientY;
    if(!on){ on = true; el.classList.add('hb-on'); }
    if(!raf) raf = requestAnimationFrame(place);
    const t = e.target as Element | null;
    el.classList.toggle('hb-hidden', !!t?.closest?.(TEXT_FIELDS));
    el.classList.toggle('hb-hot', !!t?.closest?.(HOT_TARGETS));
   };
  const onDown = ()=>el.classList.add('hb-down');
  const onUp = ()=>el.classList.remove('hb-down');
  const onLeave = (e: MouseEvent)=>{ if(!e.relatedTarget){ on = false; el.classList.remove('hb-on'); } };
  const onBlur = ()=>{ on = false; el.classList.remove('hb-on'); };
  const onEnvChange = ()=>{
   if(!fine.matches || calm.matches || forced.matches){
    cancelAnimationFrame(raf);window.clearTimeout(idle); raf = 0;
    dialogs.disconnect(); root.classList.remove('has-live-cursor');
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    root.removeEventListener('mouseleave', onLeave as EventListener);
    window.removeEventListener('blur', onBlur);
    document.body.appendChild(el);
   }
  };
  window.addEventListener('pointermove', onMove, {passive:true});
  window.addEventListener('pointerdown', onDown, {passive:true});
  window.addEventListener('pointerup', onUp, {passive:true});
  window.addEventListener('pointercancel', onUp, {passive:true});
  root.addEventListener('mouseleave', onLeave as EventListener);
  window.addEventListener('blur', onBlur);
  fine.addEventListener('change', onEnvChange);
  calm.addEventListener('change', onEnvChange);
  forced.addEventListener('change', onEnvChange);
  return ()=>{
   cancelAnimationFrame(raf);
   dialogs.disconnect();
   root.classList.remove('has-live-cursor');
   window.removeEventListener('pointermove', onMove);
   window.removeEventListener('pointerdown', onDown);
   window.removeEventListener('pointerup', onUp);
   window.removeEventListener('pointercancel', onUp);
   root.removeEventListener('mouseleave', onLeave as EventListener);
   window.removeEventListener('blur', onBlur);
   fine.removeEventListener('change', onEnvChange);
   calm.removeEventListener('change', onEnvChange);
   forced.removeEventListener('change', onEnvChange);
   if(el.parentNode) document.body.appendChild(el);
  };
 },[]);
 return (
  <div ref={ref} className="hb-cursor" aria-hidden="true">
   <svg viewBox="0 0 128 128" width="46" height="46">
    <defs>
     <linearGradient id="hb-back" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#f2ead2"/><stop offset=".24" stopColor="#b8c5a1"/><stop offset=".57" stopColor="#738c70"/><stop offset="1" stopColor="#344e43"/></linearGradient>
     <linearGradient id="hb-wing" x1=".87" y1="0" x2=".18" y2="1"><stop stopColor="#fff4d7"/><stop offset=".35" stopColor="#d5d2ac"/><stop offset=".72" stopColor="#97a58e"/><stop offset="1" stopColor="#607d6b"/></linearGradient>
     <linearGradient id="hb-breast" x1=".03" y1=".1" x2=".86" y2="1"><stop stopColor="#365951"/><stop offset=".28" stopColor="#648676"/><stop offset=".6" stopColor="#aec5a4"/><stop offset="1" stopColor="#dedcc0"/></linearGradient>
     <linearGradient id="hb-throat" x1="0" y1="0" x2=".9" y2=".8"><stop stopColor="#d5b58c"/><stop offset=".4" stopColor="#4d8273"/><stop offset=".77" stopColor="#74a99a"/><stop offset="1" stopColor="#274a41"/></linearGradient>
     <linearGradient id="hb-tail" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#5b7866"/><stop offset=".55" stopColor="#92a791"/><stop offset="1" stopColor="#d5d6b4"/></linearGradient>
    </defs>
    <g className="hb-tail" fill="url(#hb-tail)" stroke="#435849" strokeWidth="1.1">
     <path d="M73 78Q87 82 109 98Q91 95 74 86Z"/>
     <path d="M74 82Q89 92 106 110Q86 103 70 88Z"/>
     <path d="M70 84Q82 97 91 111Q77 106 65 90Z"/>
    </g>
    <g fill="none" stroke="#d0d7b6" strokeWidth=".9"><path d="M74 85L101 105M77 84L104 96M71 87L87 105"/></g>
    <path d="M41 46C40 37 44 31 51 31C61 30 64 39 64 46C68 53 76 55 79 67C81 76 79 83 88 92C77 90 67 89 59 82C50 74 49 66 47 59C44 54 41 52 41 46Z" fill="url(#hb-back)" stroke="#b2c4a4" strokeWidth="1.15"/>
    <path d="M42 47C43 54 47 58 51 59C56 58 62 52 62 46C67 56 71 69 78 77C73 83 77 86 81 89C68 85 57 78 53 70C49 63 49 58 45 55Z" fill="url(#hb-breast)"/>
    <path d="M43 46Q50 45 59 40Q64 51 55 63Q46 60 43 46Z" fill="url(#hb-throat)"/>
    <path d="M47 51Q51 52 57 47Q56 55 53 57Q49 56 47 51Z" fill="#c6a378" opacity=".88"/>
    <path d="M43 36Q50 27 59 35Q51 34 44 42Z" fill="#caddb9"/>
    <path d="M56 35Q62 39 62 47" fill="none" stroke="#7fa88d" strokeWidth="2"/>
    <path d="M44 44L2.3 21.7Q2 20.4 3.5 20.9L46.7 41.8Z" fill="#59675a" stroke="#d8dec3" strokeWidth=".85"/>
    <circle cx="49.4" cy="42.1" r="3.4" fill="#283e33" stroke="#d4dfc4" strokeWidth="1"/>
    <circle cx="48.7" cy="41.2" r="1" fill="#fff8de"/>
    <g className="hb-wing hb-wing-ghost" opacity=".3">
     <path d="M60 62C69 43 83 24 96 15C102 11 109 6 116 4C111 14 107 24 101 31C106 26 112 21 118 17C111 31 105 40 94 50L103 44C94 57 83 65 70 69C65 71 60 68 60 62Z" fill="url(#hb-wing)"/>
    </g>
    <g className="hb-wing">
     <path d="M60 64C71 43 85 21 111 10C100 25 89 45 73 62Z" fill="#7b947d" stroke="#c4c9a7" strokeWidth="1.1"/>
     <path d="M60 62C69 43 83 24 96 15C102 11 109 6 116 4C111 14 107 24 101 31C106 26 112 21 118 17C111 31 105 40 94 50L103 44C94 57 83 65 70 69C65 71 60 68 60 62Z" fill="url(#hb-wing)" stroke="#384c40" strokeWidth="1.1"/>
     <g fill="none" stroke="#52695a" strokeWidth="1.05" opacity=".87"><path d="M64 65Q88 36 112 9M68 65Q92 43 111 24M73 64Q94 49 103 36M78 62L97 49M63 61Q77 40 89 31"/></g>
     <g fill="none" stroke="#f2e9c8" strokeWidth="1.15" opacity=".9"><path d="M66 62Q83 39 104 18M71 62Q92 43 106 31M63 58Q77 35 88 28"/></g>
    </g>
   </svg>
  </div>
 );
}
