export const FREE_SHIPPING_THRESHOLD = 215;
export const STANDARD_SHIPPING_FEE = 15;

export type Currency = 'BYN' | 'RUB';
export function formatPrice(amount: number, currency: Currency = 'BYN'): string {
  const numeric = new Intl.NumberFormat('ru-BY', { maximumFractionDigits: 0 }).format(Math.round(amount));
  return `${numeric} ${currency === 'BYN' ? 'Br' : '₽'}`;
}

export function calculateTotals(subtotal: number, promo: { discountType: string; discountValue: number } | null) {
  let discount = 0;
  if (promo && subtotal > 0) {
    discount = promo.discountType === 'percent'
      ? Math.round(subtotal * promo.discountValue / 100)
      : Math.min(subtotal, promo.discountValue);
  }
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = subtotal === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  return { subtotal, discount, shipping, total: afterDiscount + shipping };
}
