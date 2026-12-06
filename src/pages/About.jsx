import { Link } from 'react-router-dom';
import { ArrowRight, Flower2, Gift, Heart, MapPin, Sparkles } from 'lucide-react';

const values = [
  {
    icon: Flower2,
    title: 'Bukiety z charakterem',
    text: 'Od romantycznych róż po lekkie, sezonowe kompozycje — pomagamy znaleźć kwiaty, które pasują do osoby i okazji.',
  },
  {
    icon: Gift,
    title: 'Prezenty od serca',
    text: 'Wybierz drobny upominek, dodaj bilecik z własnymi życzeniami i stwórz prezent, który będzie naprawdę osobisty.',
  },
  {
    icon: Sparkles,
    title: 'Pomysł, który jest Twój',
    text: 'W kreatorze skomponujesz własny bukiet i zobaczysz go w podglądzie 3D jeszcze przed dodaniem do koszyka.',
  },
];

const pickupPoints = [
  { district: 'Śródmieście', text: 'W samym sercu Warszawy' },
  { district: 'Mokotów', text: 'Wygodnie po drodze do domu' },
  { district: 'Wola', text: 'Blisko biznesowej części miasta' },
];

export const About = () => (
  <div className="bg-white">
    <section className="relative overflow-hidden bg-rose-50">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 md:grid-cols-2 md:py-24">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-rose-600">Poznaj Flowers for u</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight text-gray-900 md:text-6xl">
            Kwiaty i prezenty, które mówią <span className="text-rose-500">od serca</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-gray-600">
            Wierzymy, że mały gest potrafi odmienić cały dzień. Dlatego łączymy piękne bukiety,
            wyjątkowe upominki i możliwość stworzenia własnej kompozycji — na wielkie okazje
            i na zupełnie zwyczajny dzień.
          </p>
          <Link to="/" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-rose-500 px-6 py-3 font-semibold text-white transition hover:bg-rose-600">
            Poznaj naszą ofertę <ArrowRight size={18} />
          </Link>
        </div>
        <div className="relative pb-5 pl-2">
          <img
            src="https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=85"
            alt="Kolorowy bukiet kwiatów Flowers for u"
            className="h-72 w-full rounded-3xl object-cover shadow-xl md:h-[430px]"
          />
          <div className="absolute -bottom-1 left-0 rounded-2xl bg-white px-5 py-4 shadow-lg md:-left-5">
            <p className="text-sm font-semibold text-gray-900">Każdy gest ma znaczenie</p>
            <p className="mt-1 text-xs text-gray-500">Kwiaty · upominki · bukiety na zamówienie</p>
          </div>
        </div>
      </div>
    </section>

    <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 md:grid-cols-[0.8fr_1.2fr] md:py-20">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-rose-500">Nasza historia</p>
        <h2 className="mt-3 text-3xl font-bold leading-tight text-gray-900">Zaczęło się od radości obdarowywania</h2>
      </div>
      <div className="space-y-4 text-base leading-7 text-gray-600">
        <p>
          Flowers for u powstało z prostej myśli: dobrze dobrany bukiet potrafi powiedzieć
          „kocham”, „dziękuję” albo „pamiętam o Tobie” bez wielu słów. Chcemy ułatwiać wybór
          i pomagać zamieniać takie chwile w piękne wspomnienia.
        </p>
        <p>
          W jednym miejscu znajdziesz kwiaty, prezenty i inspiracje na różne okazje. Możesz
          wybrać gotową kompozycję, dodać osobisty bilecik albo zaprojektować bukiet po swojemu.
          Najważniejsze jest dla nas to, by prezent pasował do osoby, której go wręczasz.
        </p>
      </div>
    </section>

    <section className="bg-[#fff8f8] px-4 py-16 md:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-rose-500">Dlaczego Flowers for u</p>
          <h2 className="mt-3 text-3xl font-bold text-gray-900">Piękno tkwi w osobistym geście</h2>
          <p className="mt-4 leading-7 text-gray-500">Podpowiadamy, inspirujemy i zostawiamy miejsce na Twój własny pomysł.</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {values.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500"><Icon size={23} /></span>
              <h3 className="mt-5 text-lg font-bold text-gray-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-gray-500">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-4 py-16 md:py-20">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-rose-500">Jesteśmy w Warszawie</p>
          <h2 className="mt-3 text-3xl font-bold text-gray-900">Odwiedź nasze punkty</h2>
        </div>
        <p className="max-w-xl leading-7 text-gray-500">
          Znajdziesz nas w trzech częściach miasta. Wybierz najwygodniejszy punkt odbioru,
          a szczegóły lokalizacji ustalimy przy zamówieniu.
        </p>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {pickupPoints.map(({ district, text }) => (
          <article key={district} className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500"><MapPin size={20} /></span>
            <div>
              <h3 className="font-bold text-gray-900">{district}</h3>
              <p className="mt-1 text-sm text-gray-500">Punkt odbioru · Warszawa</p>
              <p className="mt-2 text-sm text-gray-600">{text}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-8 rounded-3xl bg-gray-900 px-6 py-8 text-white md:flex md:items-center md:justify-between md:px-10">
        <div>
          <h2 className="text-2xl font-bold">Szukasz pomysłu na prezent?</h2>
          <p className="mt-2 text-sm text-gray-300">Napisz do nas — chętnie pomożemy wybrać bukiet lub upominek.</p>
        </div>
        <Link to="/contact" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-3 font-semibold text-white transition hover:bg-rose-600 md:mt-0">
          Skontaktuj się <Heart size={17} />
        </Link>
      </div>
    </section>
  </div>
);
