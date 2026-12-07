"use client";
import { useState } from 'react';
import {BasketPicker,type BatchLine} from './BasketPicker';
import {StudioArtwork} from './StudioArtwork';
import {stemWord,type SavedBouquet} from '@/lib/studio';
import { IntentLink as Link } from './IntentLink';
import {
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ChevronLeft,
  ChevronDown,
  Check as CheckIcon,
  X,
  PackagePlus
} from 'lucide-react';
import type { Product, OrderRow } from '@/db/schema';
import { calculateTotals, formatPrice } from '@/lib/format';
import { AtelierDialog } from './AtelierDialog';
import { ProductVisual } from './ProductVisual';
import { FloatingInput, FloatingTextarea } from './ui/FloatingField';
import { Select } from './ui/Select';
import { Check as UiCheck } from './ui/Check';

export interface CartItemWithProduct {
  id: number;
  productId: number;
  quantity: number;
  product: Product;
}

export interface AppliedPromo {
  code: string;
  discountType: string;
  discountValue: number;
  description: string;
}

interface Props {
  open: boolean;
  items: CartItemWithProduct[];
  appliedPromo: AppliedPromo | null;
  onClose: () => void;
  onUpdateQty: (id: number, n: number) => Promise<void>;
  onRemoveItem: (id: number) => Promise<void>;
  onApplyPromo: (p: AppliedPromo | null) => void;
  onOrderCreated: (o: OrderRow) => void;
  onNotify: (s: string) => void;
  allProducts?: Product[];
  bouquets: SavedBouquet[];
  onBatchAdd: (lines:BatchLine[])=>Promise<boolean>;
  onChangeBouquet: (id:string,n:number)=>Promise<boolean>;
}

export function CartDrawer({
  open,
  items,
  appliedPromo,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onApplyPromo,
  onOrderCreated,
  allProducts = [],
  bouquets, onBatchAdd, onChangeBouquet,
}: Props) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'success' | 'picker'>('bag');
  const [order, setOrder] = useState<OrderRow | null>(null);
  const [error, setError] = useState('');
  const [promoText, setPromoText] = useState(appliedPromo?.code ?? '');
  const [working, setWorking] = useState(false);
  const [busyItem, setBusyItem] = useState<number | null>(null);
  const [busyBouquet,setBusyBouquet]=useState<string|null>(null);

  const [consent, setConsent] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [interval, setInterval] = useState('По согласованию');
  const [message, setMessage] = useState('');

  if (!open) return null;

  const subtotal = items.reduce((s, it) => s + it.product.price * it.quantity, 0) + bouquets.reduce((s,it)=>s+it.unitPrice*it.quantity,0);
  const t = calculateTotals(subtotal, appliedPromo);

  const busy=working||busyItem!==null||busyBouquet!==null;
  async function customQty(id:string,n:number){if(busy)return;setBusyBouquet(id);try{if(!await onChangeBouquet(id,n))setError('Не удалось изменить букет. Попробуйте ещё раз.')}finally{setBusyBouquet(null)}}

  const totals = (
    <div className="cart-totals">
      <div>
        <span>Стоимость товаров</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      {t.discount > 0 && (
        <div>
          <span>Скидка · {appliedPromo?.code}</span>
          <span>−{formatPrice(t.discount)}</span>
        </div>
      )}
      <div>
        <span>Доставка по Минску</span>
        <span>{t.shipping === 0 ? 'Бесплатно' : formatPrice(t.shipping)}</span>
      </div>
      <div className="grand">
        <span>Итого</span>
        <strong className="quantity-number" key={t.total}>
          {formatPrice(t.total)}
        </strong>
      </div>
    </div>
  );

  const change = async (id: number, n: number) => {
    if (busyItem !== null) return;
    setBusyItem(id);
    try {
      if (n <= 0) await onRemoveItem(id);
      else await onUpdateQty(id, n);
    } finally {
      setBusyItem(null);
    }
  };

  return (
    <AtelierDialog
      drawer
      onClose={onClose}
      kicker="Florea / Ваш заказ"
      title={step === 'success' ? 'Заявка сохранена' : step === 'checkout' ? 'Оформление' : step === 'picker' ? 'Добавить товары' : 'Корзина'}
    >
      {step === 'success' && order ? (
        <div className="success-body">
          <div className="success-mark">
            <CheckIcon size={23} />
          </div>
          <div className="eyebrow">{order.orderNumber}</div>
          <h3>Спасибо за выбор</h3>
          <p>Состав и условия заказа сохранены. Оплата не списывалась.</p>
          <dl className="spec-list">
            <div>
              <dt>Адрес</dt>
              <dd>{order.deliveryAddress}</dd>
            </div>
            <div>
              <dt>Интервал</dt>
              <dd>{order.deliveryTime}</dd>
            </div>
            <div>
              <dt>Сумма</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>
          <Link href="/account" className="button-sand full-button" onClick={onClose}>
            К моим заказам <ArrowRight size={15} />
          </Link>
        </div>
      ) : step==='picker' ? <BasketPicker products={allProducts} existing={new Map(items.map(i=>[i.productId,i.quantity]))} onConfirm={onBatchAdd} onBack={()=>setStep('bag')}/> : !items.length&&!bouquets.length ? (
        <div className="basket-empty">
          <ShoppingBag size={28} />
          <h3>Корзина пока пуста</h3>
          <p>Добавьте букет или предмет из коллекции ателье.</p>
          <button type="button" className="button-sand" onClick={()=>setStep('picker')}>Добавить товары <Plus size={15}/></button>
          <Link className="quiet-button" href="/#catalog" onClick={onClose}>Перейти в каталог</Link>
        </div>
      ) : step === 'bag' ? (
        <>
          <button type="button" className="pick-launch" onClick={()=>setStep('picker')} disabled={busy}><PackagePlus size={17}/><span>Добавить товары</span><Plus size={15}/></button>
          <div className="basket-items">
            {items.map((it) => (
              <div className="basket-item" key={it.id}>
                <ProductVisual product={it.product} className="basket-thumb" sizes="70px" />
                <div>
                  <h3>{it.product.name}</h3>
                  <p>{it.product.stemCount}</p>
                  <div className="basket-line-bottom">
                    <div className="stepper">
                      <button
                        disabled={busyItem !== null}
                        aria-label={`Уменьшить количество: ${it.product.name}`}
                        onClick={() => change(it.productId, it.quantity - 1)}
                      >
                        <Minus size={12} />
                      </button>
                      <output>
                        <span className="quantity-number" key={it.quantity}>
                          {it.quantity}
                        </span>
                      </output>
                      <button
                        disabled={busy}
                        aria-label={`Увеличить количество: ${it.product.name}`}
                        onClick={() => change(it.productId, it.quantity + 1)}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <span>{formatPrice(it.product.price * it.quantity)}</span>
                  </div>
                </div>
                <button
                  className="remove-item"
                  disabled={busyItem !== null}
                  aria-label={`Удалить: ${it.product.name}`}
                  onClick={() => change(it.productId, 0)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          {bouquets.map(b=><article key={b.id} className="cart-bouquet" data-bouquet-id={b.id}>
            <div className="cart-bouquet-main"><div className="cart-bouquet-plate"><StudioArtwork design={b.design} products={b.parts.map(p=>({id:p.productId,slug:p.slug}))} mini/></div><div className="cart-bouquet-description"><small>МАСТЕРСКАЯ FLOREA</small><h3>{b.name}</h3><p>{b.design.stems.length} {stemWord(b.design.stems.length)} · {b.design.mode==='spiral'?'Спираль':'Веер'}</p><div className="basket-line-bottom"><div className="stepper"><button aria-label={'Уменьшить количество: '+b.name} disabled={busy} onClick={()=>customQty(b.id,b.quantity-1)}><Minus size={12}/></button><output>{b.quantity}</output><button aria-label={'Увеличить количество: '+b.name} disabled={busy} onClick={()=>customQty(b.id,b.quantity+1)}><Plus size={12}/></button></div><span>{formatPrice(b.unitPrice*b.quantity)}</span></div></div><button type="button" className="remove-item" aria-label={'Удалить: '+b.name} disabled={busy} onClick={()=>customQty(b.id,0)}><Trash2 size={14}/></button></div>
            <details><summary>Состав и оформление <ChevronDown size={13}/></summary><ul>{b.parts.map(p=><li key={p.productId}><span>{p.name} × {p.quantity}</span><b>{formatPrice(p.price*p.quantity)}</b></li>)}</ul>{b.design.message&&<p className="recipe-card-text">Открытка: «{b.design.message}»</p>}<p className="small-note">Состав одного букета · {formatPrice(b.unitPrice)}</p></details>
          </article>)}
          <details className="promo-details">
            <summary>
              {appliedPromo ? `Промокод ${appliedPromo.code}` : 'Есть промокод?'}
              <ChevronDown size={14} />
            </summary>
            <form
              className="promo-form"
              onSubmit={async (e) => {
                e.preventDefault();
                setWorking(true);
                setError('');
                try {
                  const r = await fetch('/api/promo', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code: promoText }),
                  });
                  const d = await r.json();
                  if (!r.ok) throw Error(d.error);
                  onApplyPromo(d.promo);
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Не удалось проверить код');
                } finally {
                  setWorking(false);
                }
              }}
            >
              <FloatingInput
                label="Промокод"
                value={promoText}
                required
                maxLength={40}
                onChange={(e) => setPromoText(e.target.value.toUpperCase())}
              />
              <button disabled={working}>Применить</button>
              {appliedPromo && (
                <button
                  type="button"
                  aria-label="Убрать промокод"
                  onClick={() => {
                    onApplyPromo(null);
                    setPromoText('');
                  }}
                >
                  <X size={12} />
                </button>
              )}
            </form>
          </details>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {totals}

          <button
            className="button-sand full-button"
            disabled={busy}
            onClick={() => {
              setStep('checkout');
              setError('');
            }}
          >
            Оформить заказ <ArrowRight size={15} />
          </button>
          <p className="small-note" style={{ marginTop: 12 }}>
            Упаковка и открытка включены. Доставка бесплатна при заказе от 215 Br после скидок.
          </p>
        </>
      ) : (
        <>
          <button
            className="cart-return"
            onClick={() => {
              setStep('bag');
              setError('');
            }}
          >
            <ChevronLeft size={14} />
            Назад к корзине
          </button>
          <form
            className="cart-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (working) return;
              setError('');
              setWorking(true);
              try {
                const r = await fetch('/api/orders', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    consent,
                    customerName: name,
                    customerPhone: phone,
                    deliveryAddress: address,
                    deliveryTime: interval,
                    giftCardMessage: message,
                    promoCode: appliedPromo?.code,
                  }),
                });
                const d = await r.json();
                if (!r.ok) throw Error(d.error ?? 'Не удалось сохранить заказ');
                setOrder(d.order);
                setStep('success');
                onOrderCreated(d.order);
                onApplyPromo(null);
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Не удалось оформить заказ');
              } finally {
                setWorking(false);
              }
            }}
          >
            <FloatingInput
              label="Имя получателя"
              autoComplete="name"
              name="name"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <FloatingInput
              label="Телефон"
              type="tel"
              autoComplete="tel"
              name="tel"
              required
              minLength={10}
              maxLength={24}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <FloatingInput
              label="Адрес в Минске"
              autoComplete="street-address"
              required
              minLength={5}
              maxLength={300}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <div className="ff-select-row">
              <span className="ff-caption">Удобный интервал</span>
              <Select
                label="Удобный интервал"
                value={interval}
                onChange={setInterval}
                options={[
                  'По согласованию',
                  'Завтра, 10:00–13:00',
                  'Завтра, 14:00–18:00',
                  'Завтра, 18:00–21:00',
                ].map((x) => ({ value: x, label: x }))}
              />
            </div>
            <FloatingTextarea
              label="Текст открытки · необязательно"
              maxLength={500}
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <UiCheck
              required
              checked={consent}
              onChange={setConsent}
              label={
                <span>
                  Согласен на{' '}
                  <Link href="/privacy" target="_blank">
                    обработку данных
                  </Link>{' '}
                  для оформления заказа.
                </span>
              }
            />
            <div className="small-note">
              Демонстрационное оформление: тестовые данные сохранятся в истории. Оплата не взимается.
            </div>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            {totals}
            <button disabled={working} className="button-sand full-button">
              {working ? 'Сохраняем…' : 'Подтвердить заказ'}
              <ArrowRight size={15} />
            </button>
          </form>
        </>
      )}
    </AtelierDialog>
  );
}
