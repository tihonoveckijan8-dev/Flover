"use client";
import {useEffect,useRef,useState} from 'react';
import {IntentLink as Link} from './IntentLink';
import {ChevronRight,Plus,Minus,ArrowRight,Check,ShoppingBag,Truck,Heart,ChevronDown} from 'lucide-react';
import type {Product} from '@/db/schema';
import {categoryName,editorial,itemNumber} from '@/lib/catalog';
import {formatPrice} from '@/lib/format';
import type {AddProduct} from '@/lib/fly-to-cart';
import {ProductVisual} from './ProductVisual';

export function ProductDetailView({product:p,saved,inCart=0,onLike,onAdd,onCart}:{product:Product;saved:boolean;inCart?:number;onLike:()=>void;onAdd:AddProduct;onCart:()=>void}){
 const [qty,setQty]=useState(1),[adding,setAdding]=useState(false),[done,setDone]=useState(false),[priceKey,setPriceKey]=useState(0);const notes=editorial(p);const stage=useRef<HTMLDivElement>(null);
 const setQuantity=(n:number)=>{setQty(n);setDone(false);setPriceKey(k=>k+1)};
 const lock=useRef(false),alive=useRef(true);useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[]);
 const add=async(trigger:HTMLButtonElement)=>{if(done){onCart();return}if(lock.current)return;lock.current=true;setAdding(true);try{const ok=await onAdd(p,qty,stage.current,trigger);if(alive.current)setDone(ok)}finally{lock.current=false;if(alive.current)setAdding(false)}};
 return <section className="product-page shell"><nav className="breadcrumbs" aria-label="Хлебные крошки"><Link href="/#catalog">Каталог</Link><ChevronRight size={11}/><span>{categoryName(p.category)}</span><ChevronRight size={11}/><span>{p.name}</span></nav>
 <div className="product-detail-grid"><div className="detail-media reveal"><div className="detail-stage" ref={stage}><ProductVisual product={p} className="detail-photo" sizes="(max-width: 760px) 100vw, 48vw" eager/><span className="photo-reference">FL / {itemNumber(p.id)}</span></div>
 <p className="detail-image-note">{p.artVariant?'Ботаническая иллюстрация':'Студийный кадр'} · {p.name}</p></div>
 <div className="detail-copy reveal" style={{'--i':1} as React.CSSProperties}><div className="detail-overline"><span className="eyebrow"><span className="kicker-line"/>Коллекция ателье</span><span>№ {itemNumber(p.id)}</span></div><h1>{p.name}</h1><p className="detail-subtitle">{notes.composition}</p><p className="detail-description">{notes.description}</p>
 <dl className="spec-list"><div><dt>Палитра</dt><dd>{notes.palette}</dd></div><div><dt>Размер и состав</dt><dd>{p.stemCount}</dd></div><div><dt>Подготовка</dt><dd>Ателье Florea, Минск</dd></div></dl>
 <div className="purchase-line"><div className="detail-price"><span key={priceKey} className="price-flip">{formatPrice(p.price*qty)}</span>{p.oldPrice&&<del>{formatPrice(p.oldPrice*qty)}</del>}</div><div className="stepper"><button aria-label="Уменьшить количество" disabled={adding||qty<=1} onClick={()=>setQuantity(qty-1)}><Minus size={13}/></button><output>{qty}</output><button aria-label="Увеличить количество" disabled={adding} onClick={()=>setQuantity(qty+1)}><Plus size={13}/></button></div></div>
 <div className="purchase-actions"><button className={`button-sand add-button ${done?'is-done':''} ${adding?'is-busy':''}`} disabled={adding||!p.inStock} onClick={e=>void add(e.currentTarget)} aria-busy={adding}><span className="add-icon" key={done?'check':'bag'}>{done?<Check size={16}/>:<ShoppingBag size={16}/>}</span><span className="add-label">{done?'Открыть корзину':adding?'Добавляем…':p.inStock?'Добавить в корзину':'Нет в наличии'}</span><ArrowRight size={15}/></button><button className={`wish-detail ${saved?'saved':''}`} aria-label="Сохранить букет в избранное" aria-pressed={saved} onClick={onLike}><Heart size={19} fill={saved?'currentColor':'none'}/></button></div>
 {inCart>0&&<p className="in-cart-note"><Check size={13}/> В корзине: {inCart} шт.{!done&&<button type="button" onClick={onCart}>Открыть корзину</button>}</p>}{p.category==='stems'&&<Link className="text-link stem-builder-link" href="/constructor">Собрать букет в конструкторе <ArrowRight size={14}/></Link>}<p className="shipping-note"><Truck size={16}/> По Минску — 15 Br, от 215 Br бесплатно</p>
 <div className="detail-accordions"><details><summary>Уход и хранение <ChevronDown size={15}/></summary><p>{p.waterCare}. {p.lightCare}. Ориентир по стойкости: {p.longevity.toLowerCase()}. Для живых цветов срок зависит от температуры и свежести воды.</p></details><details><summary>Состав и оформление <ChevronDown size={15}/></summary><p>{notes.composition}. {p.stemCount}. Упаковка и открытка входят в стоимость. Для срезанных цветов ваза на фото служит примером оформления. Точный состав и происхождение партии уточняются перед сборкой.</p></details><details><summary>Доставка и получение <ChevronDown size={15}/></summary><p>Укажите получателя, адрес в Минске и удобный интервал при оформлении. Стоимость доставки рассчитывается после скидок. Онлайн-списания средств нет.</p></details></div>
 </div></div></section>;
}
