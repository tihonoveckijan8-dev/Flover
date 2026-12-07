"use client";
import {useEffect,useRef,useState} from 'react';
import {ArrowRight,ArrowUpRight,ChevronLeft,ChevronRight} from 'lucide-react';
import type {Product} from '@/db/schema';
import {itemNumber,productHref} from '@/lib/catalog';
import {IntentLink} from './IntentLink';

const plates=[
 {slug:'peony-rose-ohara',title:'Природа',italic:'в деталях',text:<>Авторские букеты из сезонных цветов.<br/>Собираем вручную в нашем ателье в Минске.</>,caption:'Пионовидная Охара'},
 {slug:'emerald-hydrangea-mist',title:'Оттенки',italic:'зелёного',text:<>Объёмные гортензии и тонкие ветви оливы.<br/>Естественные формы в спокойной палитре.</>,caption:'Гортензия Эмеральд'},
 {slug:'crimson-velvet-explorer',title:'Глубина',italic:'цвета',text:<>Бархатные розы, скабиоза и эвкалипт.<br/>Тёмная композиция для особого вечера.</>,caption:'Бархат Эксплорер'},
];
const sources=(index:number)=>{const n=String(index+1).padStart(2,'0');return {desktop:`/images/atelier-${n}.webp`,desktop1000:`/images/atelier-${n}-1000.webp`,desktop1500:`/images/atelier-${n}-1500.webp`,mobile:`/images/atelier-mobile-${n}.webp`,mobile450:`/images/atelier-mobile-${n}-450.webp`}};
const warmed=new Map<string,Promise<void>>();
function prepare(index:number){const src=sources(index),mobile=matchMedia('(max-width:650px)').matches;const width=innerWidth*(devicePixelRatio||1);const url=mobile?(width<=450?src.mobile450:src.mobile):(width<=1000?src.desktop1000:width<=1500?src.desktop1500:src.desktop);if(!warmed.has(url)){const img=new Image();img.src=url;warmed.set(url,img.decode().catch(()=>{warmed.delete(url)}))}return warmed.get(url)!}
function Plate({index,alt='',underlay=false}:{index:number;alt?:string;underlay?:boolean}){const src=sources(index);return <div className={underlay?'hero-photograph plate-underlay':'hero-photograph plate-current'} aria-hidden={underlay||undefined}><picture><source media="(max-width:650px)" srcSet={`${src.mobile450} 450w, ${src.mobile} 780w`} sizes="100vw"/><img src={src.desktop} srcSet={`${src.desktop1000} 1000w, ${src.desktop1500} 1500w, ${src.desktop} 1920w`} sizes="100vw" width="1920" height="720" fetchPriority={underlay?'auto':'high'} loading="eager" decoding="async" alt={alt}/></picture></div>}

export default function AtelierHero({products,onCatalog}:{products:Product[];onCatalog:()=>void}){
 const [index,setIndex]=useState(0),[photoIndex,setPhotoIndex]=useState(0),[previous,setPrevious]=useState<number|null>(null),[dir,setDir]=useState(1),[interacted,setInteracted]=useState(false);
 const desired=useRef(0),shown=useRef(0),ticket=useRef(0),timer=useRef(0),touch=useRef<{x:number;y:number}|null>(null);
 const p=products.find(v=>v.slug===plates[index].slug)??products[0],s=plates[index];
 useEffect(()=>()=>{++ticket.current;clearTimeout(timer.current)},[]);
 async function go(delta:number){
  const next=(desired.current+delta+plates.length)%plates.length;desired.current=next;const id=++ticket.current;setDir(delta);setInteracted(true);setIndex(next);
  await prepare(next);if(id!==ticket.current||next===shown.current)return;
  clearTimeout(timer.current);setPrevious(shown.current);shown.current=next;setPhotoIndex(next);
  timer.current=window.setTimeout(()=>setPrevious(null),290);
 }
 return <section className="atelier-hero" data-changing={previous!==null||undefined} data-interacted={interacted||undefined} data-direction={dir} aria-label="Из коллекции ателье" aria-roledescription="Карусель" onTouchStart={e=>{if(e.touches.length===1)touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchCancel={()=>{touch.current=null}} onTouchEnd={e=>{if(touch.current&&e.changedTouches[0]){const dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.6)void go(dx<0?1:-1)}touch.current=null}}>
  {previous!==null&&<Plate key={`back-${previous}`} index={previous} underlay/>}<Plate key={plates[photoIndex].slug} index={photoIndex} alt={`${plates[photoIndex].caption} — композиция ателье Florea`}/>
  <div className="hero-mobile-shade"/><span className="hero-bird-study" aria-hidden="true"/>
  <div className="hero-bound"><div className="hero-copy" key={s.title}>
   <div className="eyebrow hero-kicker"><span className="kicker-line"/>Цветочное ателье · Минск</div>
   <h1><span className="line"><span>{s.title}</span></span><em className="line"><span>{s.italic}</span></em></h1><p>{s.text}</p>
   <div className="hero-actions"><button type="button" className="button-sand" onClick={onCatalog}>Смотреть каталог <ArrowRight size={16}/></button>{p&&<IntentLink className="hero-study-link" href={productHref(p)}>О букете <ArrowUpRight size={14}/></IntentLink>}</div>
  </div>
  <div className="hero-bottom"><div className="plate-pagination"><span className="plate-number" key={index}>{itemNumber(index+1)}</span><span className="plate-track"><span style={{transform:`translateX(${index*100}%)`}}/></span><span>03</span><div className="plate-arrows">{[-1,1].map(d=><button type="button" key={d} aria-label={d<0?'Предыдущая композиция':'Следующая композиция'} onMouseEnter={()=>void prepare((index+d+3)%3)} onFocus={()=>void prepare((index+d+3)%3)} onClick={()=>void go(d)}>{d<0?<ChevronLeft size={15}/>:<ChevronRight size={15}/>}</button>)}</div></div>
  {p&&<IntentLink className="hero-caption" href={productHref(p)}><span className="plate-inscription"><span className="plate-kicker">Композиция № {itemNumber(index+1)}</span><span>{s.caption}</span></span><span className="plate-open"><ArrowUpRight size={16}/></span></IntentLink>}
  </div></div></section>;
}
