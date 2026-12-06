import delivery from '../data/delivery.json';
import promotions from '../data/promotions.json';

export const getPromoQuote = (rawCode, subtotal) => {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { valid: false, code: '', discount: 0, error: 'Wpisz kod promocyjny.' };
  const promotion = promotions.codes.find((entry) => entry.active && entry.code === code);
  if (!promotion) return { valid: false, code, discount: 0, error: 'Ten kod promocyjny nie jest prawidłowy.' };
  if (subtotal < promotion.minimumSubtotal) {
    return {
      valid: false,
      code,
      discount: 0,
      error: `Kod zadziała przy wartości produktów od ${promotion.minimumSubtotal} zł.`,
    };
  }
  const rawDiscount = promotion.type === 'percentage'
    ? Math.round(subtotal * promotion.value / 100)
    : promotion.value;
  return {
    valid: true,
    code,
    label: promotion.label,
    discount: Math.min(subtotal, rawDiscount),
    error: '',
  };
};

// Единое место, где считаются суммы заказа
export const calcTotals = (cart, event, zoneId, promoCode = '') => {
  const itemsTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const eventTotal = event ? event.price : 0;
  const subtotal = itemsTotal + eventTotal;
  const promo = promoCode ? getPromoQuote(promoCode, subtotal) : null;
  const discount = promo?.valid ? promo.discount : 0;

  const zone = delivery.zones.find((z) => z.id === zoneId);
  const isFree = subtotal >= delivery.freeDeliveryFrom;
  const deliveryPrice = zone && !isFree ? zone.price : 0;

  return {
    itemsTotal,
    eventTotal,
    subtotal,
    discount,
    promoCode: discount ? promo.code : '',
    promoLabel: discount ? promo.label : '',
    deliveryPrice,
    isFreeDelivery: isFree,
    total: subtotal - discount + deliveryPrice,
  };
};

export const formatDate = (iso) => iso.split('-').reverse().join('.');
