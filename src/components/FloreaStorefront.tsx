"use client";
import {useState,useMemo,useEffect,useLayoutEffect,useCallback,useRef} from 'react';
import {usePathname} from 'next/navigation';
import dynamic from 'next/dynamic';
import {Search,Heart,ShoppingBag,Menu,ArrowUpRight,ArrowRight,X,MapPin} from 'lucide-react';
import type {Product,CareGuideRow,OrderRow,PromoCodeRow} from '@/db/schema';
import {editorial,productHref} from '@/lib/catalog';
import {formatPrice} from '@/lib/format';
import {navigate,takePendingScroll} from '@/lib/navigate';
import {Wordmark} from './FloreaMark';
import AtelierHero from './AtelierHero';
import {CatalogBrowser} from './CatalogBrowser';
import {AtelierInfo,pageTitles,type Section,type SellerInfo} from './AtelierInfo';
import {AtelierFooter} from './AtelierFooter';
import {AtelierNotes} from './AtelierNotes';
import {AtelierDialog} from './AtelierDialog';
import {ProductDetailView} from './ProductDetailView';
import {ProductVisual} from './ProductVisual';
import {ProductCard} from './ProductCard';
import {BouquetBuilder} from './BouquetBuilder';
import type {AppliedPromo} from './CartDrawer';
import {useAtelierBag} from './useAtelierBag';
import {BagReceipt} from './BagReceipt';
import {IntentLink as Link} from './IntentLink';
const Cart=dynamic(()=>import('./CartDrawer').then(m=>m.CartDrawer),{ssr:false});
const nav=[['Каталог','/#catalog'],['Конструктор','/constructor'],['Об ателье','/atelier'],['Доставка','/delivery'],['Журнал','/journal'],['Контакты','/contacts']];
export function FloreaStorefront({initialProducts:products,initialCareGuides,section:initialSection,detailSlug:initialSlug,seller={name:'',inn:'',ogrn:'',address:'',email:''}}:{initialProducts:Product[];initialCareGuides:CareGuideRow[];initialPromoCodes?:PromoCodeRow[];section?:Section;detailSlug?:string;seller?:SellerInfo}){
 const pathname=usePathname()||'/';
 const view=useMemo<{section?:Section;detailSlug?:string}>(()=>{if(pathname.startsWith('/bouquets/'))return {detailSlug:decodeURIComponent(pathname.slice(10).replace(/\/$/,''))};const name=pathname.replace(/^\/|\/$/g,'');if(!name)return {};if(Object.hasOwn(pageTitles,name))return {section:name as Section};return {section:initialSection,detailSlug:initialSlug}},[pathname,initialSection,initialSlug]);
 const section=view.section,detailSlug=view.detailSlug,shelf=useMemo(()=>products.filter(p=>p.category!=='service'),[products]);
 const [saved,setSaved]=useState<number[]>([]),[orders,setOrders]=useState<OrderRow[]>([]),[loading,setLoading]=useState(true);
 const [panel,setPanel]=useState<'search'|'menu'|'cart'|null>(null),[q,setQ]=useState(''),[error,setError]=useState(''),[promo,setPromo]=useState<AppliedPromo|null>(null);const locked=useRef(new Set<number>());
 const detail=detailSlug?products.find(p=>p.slug===detailSlug)??null:null;const home=!section&&!detail;const bag=useAtelierBag('florea',setError),ready=bag.ready,write=bag.write;
 useEffect(()=>{let alive=true;const c=new AbortController();(async()=>{try{await ready();const w=await fetch('/api/wishlist',{cache:'no-store',signal:c.signal}).then(r=>r.json());if(alive)setSaved(w.productIds??[])}catch{if(alive&&!c.signal.aborted)setError('Не удалось загрузить данные. Обновите страницу.')}})();return()=>{alive=false;c.abort()}},[ready]);
 useEffect(()=>{if(section!=='account')return;let alive=true;const c=new AbortController();setLoading(true);(async()=>{try{await ready();const o=await fetch('/api/orders',{cache:'no-store',signal:c.signal}).then(r=>r.json());if(alive)setOrders(o.orders??[])}catch{if(alive&&!c.signal.aborted)setError('Не удалось загрузить заказы. Обновите страницу.')}finally{if(alive)setLoading(false)}})();return()=>{alive=false;c.abort()}},[section,ready]);
 useLayoutEffect(()=>{const target=takePendingScroll();if(target===null)return;const el=target.length>1?document.getElementById(decodeURIComponent(target.slice(1))):null;if(el)el.scrollIntoView({behavior:'instant',block:'start'});else window.scrollTo({top:0,behavior:'instant'})},[pathname]);
 useEffect(()=>{document.title=detail?detail.name+' — Florea':section?pageTitles[section]+' — Florea':'Florea — цветочное ателье в Минске'},[detail,section]);
 const close=useCallback(()=>setPanel(null),[]),openCart=()=>{bag.settle();setPanel('cart')};
 const currentCount=[...bag.items,...bag.bouquets].reduce((sum,it)=>sum+it.quantity,0),quantities=useMemo(()=>new Map(bag.items.map(it=>[it.productId,it.quantity])),[bag.items]);
 const setQty=useCallback(async(p:Product,n:number)=>{if(n>0)await write('/api/cart','PATCH',{productId:p.id,quantity:n});else await write('/api/cart?productId='+p.id,'DELETE')},[write]);
 const toggleLike=async(id:number)=>{if(locked.current.has(id))return;locked.current.add(id);setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);try{await ready();const r=await fetch('/api/wishlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId:id})});if(!r.ok)throw Error();setSaved((await r.json()).productIds)}catch{setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);setError('Не удалось сохранить избранное. Попробуйте ещё раз.')}finally{locked.current.delete(id)}};
 const found=useMemo(()=>{const term=q.trim().toLocaleLowerCase('ru');return shelf.filter(p=>(p.name+' '+editorial(p).composition+' '+p.botanicalName).toLocaleLowerCase('ru').includes(term))},[shelf,q]);
 const related=useMemo(()=>detail?[...shelf.filter(p=>p.id!==detail.id&&p.category===detail.category),...shelf.filter(p=>p.id!==detail.id&&p.category!==detail.category&&!p.artVariant)].slice(0,4):[],[detail,shelf]);
 return <>
 <header className="site-header"><div className="header-inner shell"><div className="brand-group"><button className="mobile-menu icon-button" aria-label="Открыть меню" onClick={()=>{bag.settle();setPanel('menu')}}><Menu/></button><Link href="/" aria-label="Florea — главная" className="brand-lockup"><Wordmark/><span className="brand-caption">Сезонные цветы<br/>Собрано с вниманием</span></Link></div>
 <nav className="main-nav" aria-label="Основная навигация">{nav.map(([n,h])=>{const active=h==='/#catalog'?home||!!detail:h==='/'+section;return <Link key={h} href={h} className={active?'active':''} aria-current={active?'page':undefined}>{n}</Link>})}</nav>
 <div className="header-tools"><button className="icon-button" aria-label="Поиск по каталогу" onClick={()=>{bag.settle();setQ('');setPanel('search')}}><Search size={20}/></button><Link href="/favorites" className="icon-button header-fav" aria-label={`Избранное: ${saved.length}`}><Heart size={20}/>{saved.length>0&&<span className="wish-dot"/>}</Link><span className="header-divider"/><button className="bag-button" data-cart-target aria-label={`Корзина: ${currentCount}`} onPointerEnter={()=>void import('./CartDrawer')} onFocus={()=>void import('./CartDrawer')} onClick={openCart}><ShoppingBag size={19} data-bag-icon/><span className="bag-label">Корзина</span><span className={`bag-count${bag.count?' has-items':''}`}><span key={bag.count}>{bag.count}</span></span></button></div></div></header>
 <main id="main-content" className="page-enter" key={detailSlug??section??'home'}>{home?<><AtelierHero products={shelf} onCatalog={()=>navigate('/#catalog')}/><CatalogBrowser products={shelf} saved={saved} onLike={toggleLike} onQuickAdd={bag.add} quantities={quantities} onSetQty={setQty}/><AtelierNotes/></>:detail?<><ProductDetailView key={detail.slug} product={detail} inCart={quantities.get(detail.id)??0} saved={saved.includes(detail.id)} onLike={()=>toggleLike(detail.id)} onAdd={bag.add} onCart={openCart}/><section className="shell related-section reveal"><div className="eyebrow">Ещё в коллекции</div><h2>Посмотрите также</h2><div className="product-grid">{related.map((p,i)=><ProductCard key={p.id} product={p} index={i} isWishlisted={saved.includes(p.id)} onToggleWishlist={toggleLike} onQuickAdd={bag.add} onSetQty={setQty} inCart={quantities.get(p.id)??0}/>)}</div></section></>:section==='favorites'?<CatalogBrowser products={shelf} saved={saved} onLike={toggleLike} onQuickAdd={bag.add} quantities={quantities} onSetQty={setQty} favorites/>:section==='constructor'?<BouquetBuilder products={products} onCart={openCart} onSave={async(design,quantity,requestKey)=>{const ok=await write('/api/cart','POST',{bouquet:design,quantity,requestKey});if(ok){bag.settle();setPanel('cart')}return ok}}/>:section?<AtelierInfo section={section} guides={initialCareGuides} orders={orders} ordersLoading={loading} seller={seller}/>:null}</main>
 <AtelierFooter/>
 {panel==='menu'&&<AtelierDialog title="Florea" kicker="Цветочное ателье" onClose={close} drawer><nav className="mobile-navigation">{[...nav,['Избранное','/favorites'],['Мои заказы','/account']].map(([n,h])=><Link key={h} href={h} onClick={close}>{n}<ArrowUpRight size={16}/></Link>)}</nav><div className="menu-contact"><MapPin size={15}/>Минск · Беларусь</div></AtelierDialog>}
 {panel==='search'&&<AtelierDialog title="Поиск по коллекции" kicker="Florea" onClose={close} wide><div className="search-field"><Search size={19}/><input autoFocus type="search" placeholder="Название, цветок или материал" aria-label="Поисковый запрос" value={q} onChange={e=>setQ(e.target.value)}/></div><div className="search-results-label">{q?`Найдено: ${found.length}`:'Из коллекции ателье'}</div><div className="search-results">{(q?found:found.slice(0,5)).map(p=><Link key={p.id} href={productHref(p)} onClick={close}><ProductVisual product={p} className="search-thumb" sizes="52px"/><div><h3>{p.name}</h3><p>{editorial(p).composition}</p></div><span>{formatPrice(p.price)}</span><ArrowUpRight size={13}/></Link>)}{found.length===0&&<div className="empty-state"><h3>Ничего не найдено</h3><p>Попробуйте «роза», «гортензия» или «ваза».</p></div>}</div></AtelierDialog>}
 {panel==='cart'&&<Cart open items={bag.items} allProducts={shelf} bouquets={bag.bouquets} onBatchAdd={lines=>write('/api/cart','POST',{items:lines})} onChangeBouquet={(id,n)=>n>0?write('/api/cart','PATCH',{bouquetId:id,quantity:n}):write('/api/cart?bouquetId='+encodeURIComponent(id),'DELETE')} appliedPromo={promo} onClose={close} onUpdateQty={async(id,n)=>{await write('/api/cart','PATCH',{productId:id,quantity:n})}} onRemoveItem={async id=>{await write('/api/cart?productId='+id,'DELETE')}} onApplyPromo={setPromo} onOrderCreated={o=>{bag.empty();setOrders(a=>[o,...a])}} onNotify={setError}/>}
 {bag.receipt&&!panel&&!error&&<BagReceipt key={bag.receipt.key} receipt={bag.receipt} onOpen={openCart} onDismiss={bag.hideReceipt}/>}
 {error&&<div className="inline-alert" role="status">{error}<button aria-label="Закрыть уведомление" onClick={()=>setError('')}><X size={14}/></button></div>}
 </>;
}
