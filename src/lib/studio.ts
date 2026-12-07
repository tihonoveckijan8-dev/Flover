import type {Product} from '@/db/schema';

// All coordinates are relative to the shared binding point. Prices never come from the client.
export type FormMode='spiral'|'fan';
export type StemPlacement={key:string;productId:number;angle:number;length:number;offsetX:number;offsetY:number;flip:boolean;variant?:number};
export type BouquetDesign={version:1;mode:FormMode;stems:StemPlacement[];wrapId:number|null;decorIds:number[];message:string};
export type DesignPart={productId:number;slug:string;name:string;price:number;quantity:number;kind:'stem'|'wrap'|'card'|'decor'};
export type SavedBouquet={id:string;quantity:number;design:BouquetDesign;parts:DesignPart[];unitPrice:number;name:string;createdAt:string};
export type StudioProduct=Pick<Product,'id'|'slug'|'name'|'price'|'category'|'inStock'>;
export const SPECIMENS:Record<string,{file:string;label:string;latin:string;group:'flowers'|'greens'}>={
 'stem-rose-ohara':{file:'garden-rose',label:'Роза Охара',latin:'Rosa O’Hara',group:'flowers'},
 'stem-peony-sarah':{file:'peony',label:'Пион Сара Бернар',latin:'Paeonia lactiflora',group:'flowers'},
 'stem-ranunculus-ivory':{file:'ranunculus',label:'Ранункулюс',latin:'Ranunculus asiaticus',group:'flowers'},
 'stem-rose-explorer':{file:'velvet-rose',label:'Роза Эксплорер',latin:'Rosa Explorer',group:'flowers'},
 'stem-tulip-blush':{file:'tulip',label:'Французский тюльпан',latin:'Tulipa double',group:'flowers'},
 'stem-hydrangea-green':{file:'hydrangea',label:'Гортензия',latin:'Hydrangea macrophylla',group:'flowers'},
 'stem-anemone-white':{file:'anemone',label:'Анемона',latin:'Anemone coronaria',group:'flowers'},
 'studio-anthurium':{file:'anthurium',label:'Антуриум',latin:'Anthurium',group:'flowers'},
 'stem-eucalyptus':{file:'eucalyptus',label:'Эвкалипт',latin:'Eucalyptus cinerea',group:'greens'},
 'studio-fern':{file:'fern',label:'Папоротник',latin:'Nephrolepis',group:'greens'},
 'studio-lagurus':{file:'lagurus',label:'Лагурус',latin:'Lagurus ovatus',group:'greens'},
};
export const MATERIALS:Record<string,{label:string;file:string;kind:'wrap'|'card'|'decor';note:string}>={
 'bouquet-assembly-paper':{label:'Молочная калька',file:'vellum',kind:'wrap',note:'Матовая калька и тишью'},
 'bouquet-assembly-kraft':{label:'Натуральный крафт',file:'kraft',kind:'wrap',note:'Плотное крафтовое полотно'},
 'studio-wrap-emerald':{label:'Изумрудный нуар',file:'emerald',kind:'wrap',note:'Матовый лист Florea с тишью'},
 'studio-wrap-blush':{label:'Пудровый веллум',file:'blush',kind:'wrap',note:'Нежно-розовая матовая сборка'},
 'bouquet-assembly-ribbon':{label:'Под ленту',file:'bare',kind:'wrap',note:'Открытые стебли без бумаги'},
 'studio-card-botanical':{label:'Ботаническая открытка',file:'card-botanical',kind:'card',note:'С веточкой и оттиском'},
 'studio-card-envelope':{label:'Конверт с сургучом',file:'card-envelope',kind:'card',note:'Хлопковый конверт с печатью'},
 'studio-card-calligraphy':{label:'Открытка с росписью',file:'card-calligraphy',kind:'card',note:'Акварельный цветочный край'},
 'studio-bow-ivory':{label:'Шёлк · айвори',file:'ribbon-ivory',kind:'decor',note:'Бант с длинными концами'},
 'studio-bow-sage':{label:'Шёлк · шалфей',file:'ribbon-sage',kind:'decor',note:'Бант из мягкого шёлка'},
 'studio-bow-velvet':{label:'Бархат · бордо',file:'ribbon-velvet',kind:'decor',note:'Глубокий винный бархат'},
 'studio-seal':{label:'Сургучная печать',file:'wax-seal',kind:'decor',note:'Тёплая бронза, рельефный оттиск'},
 'studio-tag':{label:'Бирка ателье',file:'paper-tag',kind:'decor',note:'Фактурная бумага на нити'},
};
export const stemWord=(n:number)=>n%10===1&&n%100!==11?'стебель':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'стебля':'стеблей';
export const formatCount=(n:number)=>String(n).padStart(2,'0');
export const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export function studioImage(slug:string,thumbnail=false,variant=0){const spec=SPECIMENS[slug];return '/studio/'+(slug==='stem-rose-ohara'&&variant===1?'garden-rose-b':spec?.file??MATERIALS[slug]?.file??'garden-rose')+(spec&&thumbnail?'-head':'')+'.webp'}
export function arrange(stems:StemPlacement[],mode:FormMode,products:readonly StudioProduct[]):StemPlacement[]{
 const greens=stems.filter(s=>SPECIMENS[products.find(p=>p.id===s.productId)?.slug??'']?.group==='greens');
 const flowers=stems.filter(s=>!greens.includes(s));
 const order=[...greens,...flowers];
 return order.map((s)=>{const green=greens.includes(s),i=(green?greens:flowers).indexOf(s),n=(green?greens:flowers).length;
  const side=i%2===0?-1:1;
  const fanAngles=[-23,24,-9,11,0,-34,35,-16,18,-4,5];
  const spiralAngles=[-24,27,-9,12,0,-34,37,-16,20,-3,6];
  const angles=mode==='fan'?fanAngles:spiralAngles;
  const a=green?side*(31+6*(Math.floor(i/2)%3)):(n===1?0:angles[i%angles.length]+(i>10?side*3:0));
  const lengths=[1.02,.97,1.15,.89,.81,1.01,.92,1.07,1.09,.94,1.17];
  return {...s,angle:mode==='fan'?a*1.13:a,length:green?1.21-((i%3)*.053):mode==='fan'?1.03-(i%3)*.045:lengths[i%lengths.length],offsetX:green?side*1.2:(i%3-1)*1.6,offsetY:green?-1:(i%3-1)*1.5,flip:i%2===1};
 });
}
export function makeInitialDesign(products:readonly StudioProduct[],sample=true):BouquetDesign{
 const slugs=sample?['stem-eucalyptus','stem-eucalyptus','stem-rose-ohara','stem-peony-sarah','stem-rose-ohara','stem-ranunculus-ivory','stem-rose-ohara']:[];
 const stems=slugs.flatMap((slug,i)=>{const p=products.find(p=>p.slug===slug&&p.inStock);return p?[{key:'study-'+i,variant:i===4?1:0,productId:p.id,angle:0,length:1,flip:false,offsetX:0,offsetY:0}]:[]});
 const ribbon=products.find(p=>p.slug==='studio-bow-ivory'&&p.inStock);
 const defaultWrap=products.find(p=>p.slug==='bouquet-assembly-paper'&&p.inStock)??products.find(p=>p.slug==='bouquet-assembly-kraft'&&p.inStock)??products.find(p=>p.slug==='bouquet-assembly-ribbon'&&p.inStock);
 return {version:1,mode:'spiral',stems:arrange(stems,'spiral',products),wrapId:defaultWrap?.id??null,decorIds:sample&&ribbon?[ribbon.id]:[],message:''};
}
export function partsOf(design:BouquetDesign,products:readonly StudioProduct[]):DesignPart[]{
 const map=new Map<number,DesignPart>();const byId=new Map(products.map(p=>[p.id,p]));
 function append(id:number,kind:DesignPart['kind']){const p=byId.get(id);if(!p)return;const old=map.get(id);if(old)old.quantity++;else map.set(id,{productId:id,slug:p.slug,name:SPECIMENS[p.slug]?.label??MATERIALS[p.slug]?.label??p.name,price:p.price,quantity:1,kind})}
 design.stems.forEach(s=>append(s.productId,'stem'));if(design.wrapId)append(design.wrapId,'wrap');design.decorIds.forEach(id=>{const p=byId.get(id);const k=p&&MATERIALS[p.slug]?.kind==='card'?'card':'decor';append(id,k)});return [...map.values()];
}
export const priceOf=(parts:DesignPart[])=>parts.reduce((s,p)=>s+p.quantity*p.price,0);

// Explicitly reconstruct a design from allowed fields. Do not accept client prices, URLs, or names.
export function parseDesign(raw:unknown,products:readonly StudioProduct[],incomplete=false):BouquetDesign{
 if(!raw||typeof raw!=='object')throw Error('Проверьте состав букета');
 const b=raw as Record<string,unknown>;const ps=new Map(products.map(p=>[p.id,p]));
 const requirePart=(id:unknown,kind:'stem'|'wrap'|'addon')=>{const p=typeof id==='number'?ps.get(id):null;if(!p||!p.inStock||(kind==='stem'?!SPECIMENS[p.slug]:kind==='wrap'?MATERIALS[p.slug]?.kind!=='wrap':!MATERIALS[p.slug]||MATERIALS[p.slug].kind==='wrap'))throw Error('Один из выбранных материалов недоступен');return p};
 if(!Array.isArray(b.stems)||(!incomplete&&b.stems.length<1))throw Error('Добавьте хотя бы один стебель в букет');
 const num=(v:unknown,a:number,z:number)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<a||v>z)throw Error('Недопустимое положение стебля');return Math.round(v*1000)/1000};
 const stems=b.stems.map((s,i)=>{if(!s||typeof s!=='object')throw Error('Проверьте стебли');const p=requirePart((s as Record<string,unknown>).productId,'stem');const v=s as Record<string,unknown>;return {key:'s'+i,variant:v.variant===1?1:0,productId:p.id,angle:num(v.angle,-180,180),offsetX:num(v.offsetX,-40,40),offsetY:num(v.offsetY,-40,40),length:num(v.length,.55,1.55),flip:v.flip===true}});
 if(!incomplete&&!stems.some(s=>SPECIMENS[ps.get(s.productId)!.slug].group==='flowers'))throw Error('Добавьте хотя бы один цветок');
 if(!Array.isArray(b.decorIds)||new Set(b.decorIds).size!==b.decorIds.length)throw Error('Проверьте выбранный декор');
 const decorIds=b.decorIds.map(id=>requirePart(id,'addon').id);if(decorIds.filter(id=>ps.get(id)!.slug.startsWith('studio-bow')).length>1)throw Error('Выберите одну ленту');
 if(typeof b.message!=='string'||b.message.length>300)throw Error('Текст открытки — до 300 символов');
 if(b.mode!=='fan'&&b.mode!=='spiral')throw Error('Неизвестная форма сборки');
 return {version:1,stems,mode:b.mode,wrapId:requirePart(b.wrapId,'wrap').id,decorIds,message:b.message.trim()};
}
