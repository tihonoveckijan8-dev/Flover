// Client-side view switching. The storefront already holds the whole catalogue,
// so moving between sections only updates the URL (history API, integrated with
// the Next.js router) — no server round trip and no document reload.
let pending:string|null=null;
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

export function navigate(href:string){
 const url=new URL(href,window.location.origin);
 if(url.origin!==window.location.origin){window.location.assign(href);return}
 if(url.pathname===window.location.pathname&&url.search===window.location.search){
  const target=url.hash?document.getElementById(decodeURIComponent(url.hash.slice(1))):null;
  if(target)target.scrollIntoView({behavior:calm()?'instant':'smooth',block:'start'});
  else window.scrollTo({top:0,behavior:calm()?'instant':'smooth'});
  return;
 }
 pending=url.hash||'#';
 window.history.pushState(null,'',url.pathname+url.search+url.hash);
}

// Read once after the new view has rendered; back/forward keeps the browser's own scroll restoration.
export function takePendingScroll(){const value=pending;pending=null;return value}
