import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Minus, Plus, Trash2, ShoppingBag, Truck } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { checkoutSchema, todayISO } from '../lib/checkoutSchema';
import { calcTotals, getPromoQuote } from '../lib/pricing';
import { resolveProductImage } from '../lib/productImage';
import { isOrderApiEnabled, submitOrder } from '../lib/orderApi';
import { useAuthStore } from '../store/useAuthStore';
import delivery from '../data/delivery.json';

const inputClass =
  'w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 bg-white';

const Field = ({ label, error, children }) => (
  <label className="block">
    <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
    {children}
    {error && <span className="block text-xs text-red-500 mt-1">{error.message}</span>}
  </label>
);

const CartItemRow = ({ item }) => {
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeFromCart = useCartStore((s) => s.removeFromCart);

  return (
    <div className="flex flex-wrap items-center gap-3 py-3 sm:flex-nowrap sm:gap-4">
      <img src={resolveProductImage(item.image)} alt={item.name} className="h-14 w-14 shrink-0 rounded-xl object-cover sm:h-16 sm:w-16" />
      <div className="min-w-0 flex-1">
        <div className="font-semibold text-gray-800 truncate">{item.name}</div>
        <div className="text-sm text-gray-500">{item.price} zł</div>
        {item.description && item.id.startsWith('custom-') && (
          <div className="text-xs text-gray-400 truncate">{item.description}</div>
        )}
      </div>
      <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:flex-1 sm:justify-end sm:gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateQuantity(item.id, -1)}
            aria-label="Zmniejsz liczbę sztuk"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200"
          >
            <Minus size={14} />
          </button>
          <span className="w-6 text-center font-semibold">{item.quantity}</span>
          <button
            type="button"
            onClick={() => updateQuantity(item.id, 1)}
            aria-label="Zwiększ liczbę sztuk"
            disabled={Number.isInteger(item.stock) && item.quantity >= item.stock}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={14} />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className="whitespace-nowrap text-right font-bold sm:w-20">{item.price * item.quantity} zł</div>
          <button
            type="button"
            onClick={() => removeFromCart(item.id)}
            aria-label="Usuń produkt"
            className="text-gray-400 hover:text-rose-500"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export const Checkout = () => {
  const navigate = useNavigate();
  const cart = useCartStore((s) => s.cart);
  const addedEvent = useCartStore((s) => s.addedEvent);
  const removeEvent = useCartStore((s) => s.removeEvent);
  const placeOrder = useCartStore((s) => s.placeOrder);
  const accountUser = useAuthStore((s) => s.user);
  const accountToken = useAuthStore((s) => s.token);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoMessage, setPromoMessage] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: accountUser?.name || '',
      phone: '',
      email: accountUser?.email || '',
      recipientName: '',
      address: '',
      zone: '',
      date: '',
      slot: '',
      cardDesign: 'floral',
      cardText: '',
    },
  });

  const zoneId = useWatch({ control, name: 'zone' });
  const cardDesignId = useWatch({ control, name: 'cardDesign' });
  const cardText = useWatch({ control, name: 'cardText' }) || '';
  const totals = calcTotals(cart, addedEvent, zoneId, appliedPromoCode);
  const promoQuote = appliedPromoCode ? getPromoQuote(appliedPromoCode, totals.subtotal) : null;

  const applyPromo = () => {
    const subtotal = calcTotals(cart, addedEvent, zoneId).subtotal;
    const quote = getPromoQuote(promoInput, subtotal);
    if (!quote.valid) {
      setAppliedPromoCode('');
      setPromoMessage({ type: 'error', text: quote.error });
      return;
    }
    setPromoInput(quote.code);
    setAppliedPromoCode(quote.code);
    setPromoMessage({ type: 'success', text: `${quote.label}. Oszczędzasz ${quote.discount} zł.` });
  };

  const onSubmit = async (data) => {
    setSubmitError('');
    if (appliedPromoCode && !promoQuote?.valid) {
      setPromoMessage({ type: 'error', text: promoQuote?.error || 'Kod promocyjny nie jest już dostępny dla tego zamówienia.' });
      return;
    }
    setIsSubmitting(true);
    const zone = delivery.zones.find((z) => z.id === data.zone);
    const orderDetails = {
      customer: { name: data.name, phone: data.phone, email: data.email },
      delivery: {
        recipientName: data.recipientName,
        address: data.address,
        zoneName: zone.name,
        date: data.date,
        slot: data.slot,
        cardDesign: data.cardDesign,
        cardText: data.cardDesign === 'none' ? '' : data.cardText,
      },
      items: cart,
      event: addedEvent,
      promoCode: appliedPromoCode,
      totals,
    };

    try {
      const savedOrder = isOrderApiEnabled
        ? await submitOrder(orderDetails, accountToken)
        : orderDetails;
      const orderId = placeOrder(savedOrder);
      navigate(`/order/${orderId}`);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Twój koszyk jest pusty</h1>
        <p className="text-gray-500 mb-6">Wybierz bukiet lub upominek, a potem wróć, by złożyć zamówienie.</p>
        <Link to="/" className="inline-block bg-rose-500 hover:bg-rose-600 text-white px-6 py-3 rounded-xl font-semibold">
          Zobacz ofertę
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Dane do zamówienia</h1>
      {!accountUser && isOrderApiEnabled && (
        <p className="mb-6 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
          Chcesz zobaczyć zamówienie w historii konta?{' '}
          <Link to="/account" state={{ from: { pathname: '/checkout' } }} className="font-semibold underline">
            Zaloguj się przed zakupem
          </Link>
          .
        </p>
      )}

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* Левая колонка: товары + форма */}
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-2">Twoje produkty</h2>
            <div className="divide-y divide-gray-100">
              {cart.map((item) => (
                <CartItemRow key={item.id} item={item} />
              ))}

              {addedEvent && (
                <div className="flex items-center gap-4 py-3">
                  <img src={addedEvent.image} alt={addedEvent.title} className="w-16 h-16 rounded-xl object-cover" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-rose-500 font-semibold">{addedEvent.type}</div>
                    <div className="font-semibold text-gray-800 truncate">{addedEvent.title}</div>
                  </div>
                  <div className="w-20 text-right font-bold">{addedEvent.price} zł</div>
                  <button
                    type="button"
                    onClick={removeEvent}
                    aria-label="Usuń dodatek"
                    className="text-gray-400 hover:text-rose-500"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </div>
          </section>

          <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
            <section className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Dane kontaktowe</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Imię i nazwisko" error={errors.name}>
                  <input {...register('name')} className={inputClass} placeholder="Aleksandra Nowak" />
                </Field>
                <Field label="Numer telefonu" error={errors.phone}>
                  <input {...register('phone')} className={inputClass} placeholder="+48 500 123 456" />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Adres e-mail (opcjonalnie)" error={errors.email}>
                    <input {...register('email')} className={inputClass} placeholder="name@example.com" />
                  </Field>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-800 mb-4">
                <Truck size={20} className="text-rose-500" />
                Dostawa pod wskazany adres
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Imię i nazwisko odbiorcy" error={errors.recipientName}>
                  <input {...register('recipientName')} className={inputClass} placeholder="Maria Kowalska" />
                </Field>
                <Field label="Obszar dostawy" error={errors.zone}>
                  <select {...register('zone')} className={inputClass}>
                    <option value="">Wybierz obszar</option>
                    {delivery.zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name} — {z.price} zł
                      </option>
                    ))}
                  </select>
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Adres (ulica, numer domu i mieszkania)" error={errors.address}>
                    <input {...register('address')} className={inputClass} placeholder="ul. Kwiatowa 12/5" />
                  </Field>
                </div>
                <Field label="Data dostawy" error={errors.date}>
                  <input type="date" min={todayISO()} {...register('date')} className={inputClass} />
                </Field>
                <Field label="Przedział godzinowy" error={errors.slot}>
                  <select {...register('slot')} className={inputClass}>
                    <option value="">Wybierz godzinę</option>
                    {delivery.slots.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Styl bileciku" error={errors.cardDesign}>
                    <select {...register('cardDesign')} className={inputClass}>
                      {delivery.cardDesigns.map((design) => <option key={design.id} value={design.id}>{design.name}</option>)}
                    </select>
                  </Field>
                </div>
                {cardDesignId !== 'none' && <div className="sm:col-span-2">
                  <Field label="Wiadomość na bileciku (opcjonalnie)" error={errors.cardText}>
                    <textarea
                      {...register('cardText')}
                      rows={3}
                      className={inputClass}
                      placeholder="Wszystkiego najlepszego! Niech każdy dzień przynosi Ci radość…"
                    />
                    <span className="mt-1 block text-right text-xs text-gray-400">{cardText.length}/200</span>
                  </Field>
                  <div className={`mt-3 rounded-xl border px-4 py-4 text-center ${cardDesignId === 'birthday' ? 'border-amber-200 bg-amber-50' : cardDesignId === 'minimal' ? 'border-gray-200 bg-gray-50' : 'border-rose-100 bg-rose-50'}`}>
                    <p className="text-xs font-semibold uppercase tracking-widest text-rose-500">{delivery.cardDesigns.find((design) => design.id === cardDesignId)?.name}</p>
                    <p className="mt-2 font-serif text-gray-700">{cardText || 'Twoja wiadomość pojawi się tutaj'}</p>
                  </div>
                </div>}
              </div>
            </section>
          </form>
        </div>

        {/* Правая колонка: итог */}
        <aside className="bg-white rounded-2xl border border-gray-100 p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Podsumowanie</h2>
          <section className="mb-5 rounded-xl bg-slate-50 p-4">
            <label htmlFor="promo-code" className="block text-sm font-semibold text-gray-800">Kod promocyjny</label>
            <div className="mt-2 flex gap-2">
              <input
                id="promo-code"
                value={promoInput}
                onChange={(event) => {
                  setPromoInput(event.target.value);
                  if (appliedPromoCode) setAppliedPromoCode('');
                  setPromoMessage(null);
                }}
                onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); applyPromo(); } }}
                placeholder="np. BLOOM10"
                maxLength={40}
                className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm uppercase outline-none focus:border-rose-400"
              />
              {appliedPromoCode ? (
                <button type="button" onClick={() => { setAppliedPromoCode(''); setPromoMessage({ type: 'info', text: 'Kod został usunięty.' }); }} className="rounded-lg border border-gray-200 px-3 text-sm font-semibold text-gray-600 hover:bg-white">Usuń</button>
              ) : (
                <button type="button" onClick={applyPromo} className="rounded-lg bg-gray-900 px-3 text-sm font-semibold text-white hover:bg-gray-800">Zastosuj</button>
              )}
            </div>
            {appliedPromoCode && !promoQuote?.valid && <p role="alert" className="mt-2 text-xs text-red-600">{promoQuote?.error}</p>}
            {promoMessage && !(appliedPromoCode && !promoQuote?.valid) && <p role="status" className={`mt-2 text-xs ${promoMessage.type === 'error' ? 'text-red-600' : promoMessage.type === 'success' ? 'text-emerald-700' : 'text-gray-500'}`}>{promoMessage.text}</p>}
            <p className="mt-2 text-[11px] leading-4 text-gray-500">Dostępne kody: BLOOM10 od 150 zł i JOY20 od 250 zł.</p>
          </section>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Produkty</dt>
              <dd>{totals.itemsTotal} zł</dd>
            </div>
            {addedEvent && (
              <div className="flex justify-between">
                <dt className="text-gray-500">Dodatkowy upominek</dt>
                <dd>{totals.eventTotal} zł</dd>
              </div>
            )}
            {totals.discount > 0 && <div className="flex justify-between font-semibold text-emerald-700"><dt>Rabat ({totals.promoCode})</dt><dd>−{totals.discount} zł</dd></div>}
            <div className="flex justify-between">
              <dt className="text-gray-500">Dostawa</dt>
              <dd>
                {!zoneId
                  ? 'wybierz obszar'
                  : totals.isFreeDelivery
                    ? 'bezpłatna'
                    : `${totals.deliveryPrice} zł`}
              </dd>
            </div>
          </dl>
          <div className="flex justify-between text-xl font-bold border-t border-gray-100 mt-4 pt-4">
            <span>Do zapłaty</span>
            <span className="text-rose-600">{totals.total} zł</span>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Dostawa gratis przy zamówieniach od {delivery.freeDeliveryFrom} zł. Płatność u kuriera przy odbiorze.
          </p>
          {submitError && (
            <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {submitError}
            </p>
          )}
          <button
            type="submit"
            form="checkout-form"
            disabled={isSubmitting}
            className="w-full mt-5 bg-rose-500 hover:bg-rose-600 text-white font-semibold py-3 rounded-xl transition-colors disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? 'Zapisywanie zamówienia…' : 'Złóż zamówienie'}
          </button>
        </aside>
      </div>
    </div>
  );
};
