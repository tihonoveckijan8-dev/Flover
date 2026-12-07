import {BotanicalArt} from './BotanicalArt';
import {StemTile,isStemArt} from './StemArt';
import {imageWebp} from '@/lib/catalog';
export interface VisualProduct{name:string;imageUrl:string;imagePosition?:string|null;imageTone?:string|null;artVariant?:string|null}
export function ProductVisual({product:p,className='h-full w-full',imgClassName='',sizes='(max-width: 700px) 50vw, 360px',eager=false}:{product:VisualProduct;className?:string;imgClassName?:string;sizes?:string;eager?:boolean}){
 // Real photographs win; SVG plates are only the fallback for items without photography.
 if(p.imageUrl&&p.imageUrl.startsWith('/images/')){
  const base=p.imageUrl.replace(/\.jpg$/,'');
  return <div className={`visual-frame tone-${p.imageTone??'none'} ${className}`}><img alt={p.name} src={imageWebp(p.imageUrl)} srcSet={`${base}-320.webp 320w, ${base}-small.webp 440w, ${base}-600.webp 600w, ${imageWebp(p.imageUrl)} 720w`} sizes={sizes} width="720" height="1080" loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} decoding="async" className={imgClassName}/></div>;
 }
 if(isStemArt(p.artVariant))return <div className={`art-tile stem-tile ${className}`}><StemTile variant={p.artVariant} className="h-full w-full"/></div>;
 if(p.artVariant)return <div className={`art-tile ${className}`}><BotanicalArt variant={p.artVariant} className="h-full w-full"/></div>;
 return <div className={`visual-frame ${className}`}/>;
}
