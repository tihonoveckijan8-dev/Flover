'use client';
import {useMemo,type CSSProperties} from 'react';
import {MATERIALS,SPECIMENS,studioImage,type BouquetDesign,type StemPlacement} from '@/lib/studio';

const matte=new Map<string,Uint8ClampedArray>();
// The thumbnail alpha mask is measured once per loaded image, never per animation frame.
function remember(img:HTMLImageElement,slug:string){if(matte.has(slug))return;try{const c=document.createElement('canvas');c.width=44;c.height=110;const ctx=c.getContext('2d',{willReadFrequently:true});if(ctx){ctx.drawImage(img,0,0,44,110);matte.set(slug,ctx.getImageData(0,0,44,110).data)}}catch{/* Rectangular picking still works without canvas readback. */}}
export const PIVOT={x:.5,y:.744,root:.77,height:.83};
export type PlateProduct={id:number;slug:string};
export function hitStem(x:number,y:number,w:number,h:number,design:BouquetDesign,products:readonly PlateProduct[]){
 const byId=new Map(products.map(p=>[p.id,p.slug]));
 for(let i=design.stems.length-1;i>=0;i--){const s=design.stems[i],angle=-s.angle*Math.PI/180;const dx=x-(PIVOT.x+s.offsetX/100)*w,dy=y-(PIVOT.y+s.offsetY/100)*h;const sh=h*PIVOT.height*s.length,sw=sh*356/880;
  const u=.5+(s.flip?-1:1)*(dx*Math.cos(angle)-dy*Math.sin(angle))/sw,v=PIVOT.root+(dx*Math.sin(angle)+dy*Math.cos(angle))/sh;
  if(u<0||u>=1||v<0||v>=1)continue;const mask=matte.get((byId.get(s.productId)??'')+':'+(s.variant??0));if(!mask)return s;
  const ix=Math.floor(u*44),iy=Math.floor(v*110);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if((mask[4*(Math.min(109,Math.max(0,iy+a))*44+Math.min(43,Math.max(0,ix+b)))+3]??0)>52)return s;
 }return null;
}
export function stemStyle(s:StemPlacement):CSSProperties{return {left:`${PIVOT.x*100+s.offsetX}%`,top:`${PIVOT.y*100+s.offsetY}%`,height:`${PIVOT.height*s.length*100}%`,transform:`translate(-50%,-77%) rotate(${s.angle}deg)`}}
export function StudioArtwork({design,products,selected,mini=false,wrapOpen=false,wrapPulse=0}:{design:BouquetDesign;products:readonly PlateProduct[];selected?:string|null;mini?:boolean;wrapOpen?:boolean;wrapPulse?:number}){
 const ids=useMemo(()=>new Map(products.map(p=>[p.id,p.slug])),[products]);
 const wrap=ids.get(design.wrapId??-1);
 const paper=wrap&&MATERIALS[wrap]?.file;
 const hasWrap=!!design.stems.length&&!!paper&&paper!=='bare';
 const addons=design.decorIds.map(id=>ids.get(id)).filter((v):v is string=>!!v&&!!MATERIALS[v]);
 const cards=addons.filter(s=>MATERIALS[s].kind==='card');
 const finishes=addons.filter(s=>MATERIALS[s].kind==='decor');
 const stateClass=wrapOpen?' wrap-is-open':' wrap-is-closed';
 return <div className={'composition-art'+(mini?' is-mini':'')+stateClass} aria-hidden="true">
  {design.stems.length>0&&<div className="composition-shadow"/>}
  {hasWrap&&<img className="studio-wrap-back" src={`/studio/${paper}-back.webp`} alt="" draggable={false}/>}
  {design.stems.map(s=>{const slug=ids.get(s.productId);if(!slug||!SPECIMENS[slug])return null;return <div key={s.key} data-stem={s.key} data-slug={slug} className={'whole-stem'+(s.key===selected?' chosen':'')} style={stemStyle(s)}><div className="stem-appear"><img draggable={false} src={studioImage(slug,false,s.variant)} alt="" width={356} height={880} decoding="async" onLoad={mini?undefined:e=>remember(e.currentTarget,slug+':'+(s.variant??0))} style={{transform:s.flip?'scaleX(-1)':undefined}}/></div></div>})}
  {!!design.stems.length&&cards.map(slug=><img key={slug} className={'studio-finish studio-card finish-'+MATERIALS[slug].file} src={studioImage(slug)} alt="" draggable={false}/>)}
  {hasWrap&&<div key={`${paper}-${wrapPulse}`} className="studio-wrap-front studio-wrap-layer">
   <img className="studio-wrap-wing wing-left" src={`/studio/${paper}-left.webp`} alt="" draggable={false}/>
   <img className="studio-wrap-wing wing-right" src={`/studio/${paper}-right.webp`} alt="" draggable={false}/>
  </div>}
  {!!design.stems.length&&finishes.map(slug=><img key={slug} className={'studio-finish finish-'+MATERIALS[slug].file} src={studioImage(slug)} alt="" draggable={false}/>)}
 </div>;
}
