"use client";
import {useId,useMemo,useState} from 'react';
import {SlidersHorizontal,Plus,X,ArrowRight} from 'lucide-react';
import {Select} from './ui/Select';
import type {Product} from '@/db/schema';
import {groups,editorialOrder,type Category} from '@/lib/catalog';
import {ProductCard} from './ProductCard';
import {AtelierDialog} from './AtelierDialog';
import type {AddProduct} from '@/lib/fly-to-cart';
import {useCollectionMotion} from './useCollectionMotion';
import {useCategoryMarker} from './useCategoryMarker';
import {IntentLink} from './IntentLink';
const empty={budget:'any',newOnly:false,saleOnly:false};
export function CatalogBrowser({products,saved,onLike,onQuickAdd,onSetQty,quantities,favorites=false}:{products:Product[];saved:number[];onLike:(id:number)=>void;onQuickAdd?:AddProduct;onSetQty?:(p:Product,n:number)=>Promise<void>;quantities?:Map<number,number>;favorites?:boolean}){
 const [category,setCategory]=useState<Category>('all'),[sort,setSort]=useState('editorial'),[limit,setLimit]=useState(8),[filters,setFilters]=useState(empty),[draft,setDraft]=useState(empty),[open,setOpen]=useState(false);const id=useId();
 const list=useMemo(()=>editorialOrder(products).filter(p=>!favorites||saved.includes(p.id)),[products,favorites,saved]);
 const matches=(p:Product,f:typeof empty)=> (category==='all'||p.category===category)&&(!f.newOnly||p.isNew)&&(!f.saleOnly||p.oldPrice!=null)&&(f.budget==='any'||(f.budget==='low'?p.price<115:f.budget==='mid'?p.price>=115&&p.price<170:p.price>=170));
 const selected=list.filter(p=>matches(p,filters));if(sort==='asc')selected.sort((a,b)=>a.price-b.price);if(sort==='desc')selected.sort((a,b)=>b.price-a.price);if(sort==='new')selected.sort((a,b)=>Number(b.isNew)-Number(a.isNew)||b.id-a.id);
 const shown=selected.slice(0,limit);const grid=useCollectionMotion(shown.map(p=>p.id).join(','));
 const track=useCategoryMarker(category);
 const count=Number(filters.newOnly)+Number(filters.saleOnly)+Number(filters.budget!=='any');const reset=()=>{setFilters(empty);setCategory('all');setLimit(8);setSort('editorial')};
 return <section id="catalog" className={`shell catalog-section ${favorites?'favorite-catalog':''}`} aria-labelledby="collection-title"><div className="collection-head reveal"><div><div className="eyebrow collection-kicker"><span className="kicker-line"/>{favorites?'Личная подборка':'Витрина ателье'}</div><h2 id="collection-title">{favorites?'Избранное':'Наша коллекция'}<sup>{list.length}</sup></h2></div><button className={`filter-button ${count?'is-active':''}`} onClick={()=>{setDraft(filters);setOpen(true)}}><SlidersHorizontal size={15}/><span>Фильтры{count?` · ${count}`:''}</span></button></div>
 <div className="catalog-controls"><div className="category-tabs" ref={track} aria-label="Категории каталога"><span aria-hidden="true" className="category-marker"/>{groups.map(g=><button key={g.id} aria-pressed={category===g.id} className={category===g.id?'active':''} onClick={()=>{setCategory(g.id);setLimit(8)}}>{g.name}</button>)}</div><div className="sort-control"><Select label="Сортировка" value={sort} onChange={v=>setSort(v as typeof sort)} options={[{value:"editorial",label:"По рекомендации"},{value:"asc",label:"Сначала дешевле"},{value:"desc",label:"Сначала дороже"},{value:"new",label:"Сначала новые"}]}/></div></div>
 {(count>0||category!=='all')&&<div className="applied-line"><span>Найдено: {selected.length}</span><button onClick={reset}>Сбросить подбор <X size={12}/></button></div>}
 {selected.length?<><div className="product-grid" ref={grid}>{shown.map((p,i)=><ProductCard key={p.id} product={p} index={i%8} isWishlisted={saved.includes(p.id)} onToggleWishlist={onLike} onQuickAdd={onQuickAdd} onSetQty={onSetQty} inCart={quantities?.get(p.id)??0}/>)}</div>{selected.length>limit&&<div className="more-line"><span>Показано {Math.min(limit,selected.length)} из {selected.length}</span><button className="outlined-button" onClick={()=>setLimit(l=>l+8)}>Показать ещё <Plus size={14}/></button></div>}</>:<div className="empty-state"><h3>{favorites&&!list.length?'Сохраните первый букет':'Нет подходящих позиций'}</h3><p>{favorites&&!list.length?'Нажимайте на сердечко у понравившейся композиции.':'Попробуйте другую категорию или измените параметры подбора.'}</p>{favorites&&!list.length?<IntentLink className="button-sand" href="/#catalog">В каталог <ArrowRight size={15}/></IntentLink>:<button className="outlined-button" onClick={reset}>Сбросить фильтры</button>}</div>}
 {open&&<AtelierDialog title="Подбор коллекции" kicker="Каталог" drawer onClose={()=>setOpen(false)}><div className="filter-form"><fieldset><legend>Стоимость</legend>{[['any','Любая цена'],['low','До 115 Br'],['mid','115–170 Br'],['high','От 170 Br']].map(([v,n])=><label key={v}><input type="radio" name={id} checked={draft.budget===v} onChange={()=>setDraft({...draft,budget:v})}/>{n}</label>)}</fieldset><fieldset><legend>Особенности</legend>{([['newOnly','Новые поступления'],['saleOnly','Со сниженной ценой'],] as const).map(([k,n])=><label key={k}><input type="checkbox" checked={draft[k]} onChange={e=>setDraft({...draft,[k]:e.target.checked})}/>{n}</label>)}</fieldset><button className="button-sand full-button" onClick={()=>{setFilters(draft);setLimit(8);setOpen(false)}}>Показать позиции · {list.filter(p=>matches(p,draft)).length}<ArrowRight size={15}/></button><button className="quiet-button" onClick={()=>setDraft(empty)}>Очистить параметры</button></div></AtelierDialog>}
 </section>;
}
