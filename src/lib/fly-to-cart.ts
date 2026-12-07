import type {Product} from '@/db/schema';

export type AddProduct = (product: Product, quantity: number, source: HTMLElement | null, trigger: HTMLElement | null) => Promise<boolean>;
export interface Transfer { trigger: HTMLElement | null; quantity: number; signal: AbortSignal }
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
const ease='cubic-bezier(.36,.02,.24,1)';

// Only a single small tile is composited. Geometry is read once, not on each frame.
// Resolve on arrival or interruption; never hold up the actual cart write.
export async function flyToCart(source:HTMLElement|null, transfer?:Transfer):Promise<void>{
 if(typeof window==='undefined'||!source?.isConnected||!Element.prototype.animate||document.hidden)return;
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 if(preference.matches||transfer?.signal.aborted)return;
 const bag=document.querySelector<HTMLElement>('[data-cart-target]');
 const destination=bag?.querySelector<SVGElement>('[data-bag-icon]')??bag;
 if(!destination||document.querySelector('dialog[open]'))return;
 const photo=source.querySelector<HTMLImageElement>('img');
 const drawing=photo?null:source.querySelector<SVGSVGElement>('.art-tile svg');
 if(!photo&&!drawing)return;
 const from=source.getBoundingClientRect(),to=destination.getBoundingClientRect();
 const anchor=transfer?.trigger?.getBoundingClientRect();
 if(!to.width||to.top<0||to.bottom>innerHeight||!from.width)return;
 const size=innerWidth<650?48:62;
 const photoVisible=from.bottom>90&&from.top<innerHeight-40;
 const start={x:clamp(photoVisible?from.left+from.width*.50:(anchor?.left??0)+(anchor?.width??0)/2,size/2,innerWidth-size/2),y:clamp(photoVisible?from.top+from.height*.46:(anchor?.top??innerHeight*.7),size*.75,innerHeight-size*.6)};
 const end={x:to.left+to.width/2,y:to.top+to.height/2};
 const dx=end.x-start.x,dy=end.y-start.y,distance=Math.hypot(dx,dy);
 const duration=Math.round(clamp(300+distance*.12,340,465));
 const tile=document.createElement('div');tile.className='bouquet-transfer';tile.setAttribute('aria-hidden','true');tile.style.width=tile.style.height=`${size}px`;
 const image=new Image();image.alt='';image.draggable=false;
 image.src=photo?(photo.currentSrc||photo.src):'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(drawing!));
 if(photo)image.style.objectPosition=photo.style.objectPosition||'50% 48%';
 const tag=document.createElement('span');tag.textContent=`+${transfer?.quantity??1}`;tile.append(image,tag);
 // Cubic path with a short lift, a transverse arc and a vertical landing.
 const c1={x:start.x+dx*.16,y:start.y-Math.min(150,distance*.32)};
 const c2={x:end.x-dx*.16,y:end.y+Math.min(120,distance*.20)};
 const frames:Keyframe[]=Array.from({length:21},(_,i)=>{
  const t=i/20,v=1-t;
  const x=v*v*v*start.x+3*v*v*t*c1.x+3*v*t*t*c2.x+t*t*t*end.x;
  const y=v*v*v*start.y+3*v*v*t*c1.y+3*v*t*t*c2.y+t*t*t*end.y;
  const scale=(1-.84*t*t)*(.85+.15*Math.min(1,t/.12));
  return {offset:t,transform:`translate3d(${x-size/2}px,${y-size/2}px,0) rotate(${Math.sign(dx)*Math.sin(t*Math.PI)*-9}deg) scale(${scale})`,opacity:t<.06?.65+t*5.8:t>.88?(1-t)/.12:1};
 });
 tile.style.transform=String(frames[0].transform);document.body.appendChild(tile);
 let animation:Animation|undefined;
 const interrupt=()=>{animation?.cancel();tile.remove()};
 try{
  animation=tile.animate(frames,{duration,easing:ease,fill:'both'});
  transfer?.signal.addEventListener('abort',interrupt,{once:true});
  window.addEventListener('resize',interrupt,{once:true});
  window.addEventListener('scroll',interrupt,{once:true,passive:true});
  document.addEventListener('visibilitychange',interrupt,{once:true});
  preference.addEventListener('change',interrupt,{once:true});
  await animation.finished;
 }catch{/* Navigation, scrolling, and reduced motion can interrupt a visual, never the order. */}
 finally{
  transfer?.signal.removeEventListener('abort',interrupt);window.removeEventListener('resize',interrupt);window.removeEventListener('scroll',interrupt);document.removeEventListener('visibilitychange',interrupt);preference.removeEventListener('change',interrupt);
  animation?.cancel();tile.remove();
 }
}

export function settleBag(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return;
 const icon=document.querySelector<SVGElement>('[data-bag-icon]');
 if(!icon)return;
 icon.getAnimations().forEach(a=>a.cancel());
 icon.animate([{transform:'scale(1.12,.86) translateY(1px)'},{offset:.55,transform:'scale(.97,1.04) translateY(-1px)'},{transform:'none'}],{duration:185,easing:'cubic-bezier(.2,.8,.25,1)'});
}
