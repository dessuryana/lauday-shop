/* LAUDAY store settings — edit this file to change products, prices and checkout.
   Prices are in Indonesian rupiah (whole rupiah, no decimals). */
window.LAUDAY = {
  currency: { symbol: 'Rp', code: 'IDR', locale: 'id-ID' },

  // Checkout: orders are sent as a message until a payment provider is connected.
  // Put your WhatsApp number in international format without "+" (e.g. "6281234567890")
  // to send orders by WhatsApp; leave it empty to send them by email instead.
  checkout: {
    whatsapp: '',
    email: 'hello@lauday.shop',
  },

  products: [
    {
      id: 'cleanser', step: 1, time: ['day', 'night'],
      name: 'Rice Milk Cleanser', tag: 'Cleanse', size: '120 ml · 4.05 fl. oz.', price: 240000,
      image: 'assets/img/web/pack-cleanser.webp',
      short: 'A low-pH gel that turns to silky milk and rinses clean.',
      desc: 'A gentle gel-to-milk cleanser that lifts away sunscreen, makeup and the day without tightness, leaving skin soft and ready for the ritual.',
      ingredients: 'Rice ferment filtrate, rice bran water, glycerin',
      how: 'Massage a small amount onto damp skin for 30 seconds, then rinse with lukewarm water.',
    },
    {
      id: 'toner', step: 2, time: ['day', 'night'],
      name: 'Petal Essence Toner', tag: 'Tone', size: '150 ml · 5.07 fl. oz.', price: 290000,
      image: 'assets/img/web/pack-toner.webp',
      short: 'A silky rose essence-toner that preps skin to drink in hydration.',
      desc: 'A featherlight, rose-infused essence-toner that rebalances and hydrates after cleansing so every next step absorbs beautifully.',
      ingredients: 'Rose water, hyaluronic acid, panthenol',
      how: 'Pat 3–4 drops into skin with your palms, or layer twice for extra hydration.',
    },
    {
      id: 'serum', step: 3, time: ['day', 'night'], hero: true,
      name: 'Dew Drop Serum', tag: 'Treat', size: '30 ml · 1.01 fl. oz.', price: 380000,
      image: 'assets/img/web/pack-serum.webp',
      short: 'Our golden glow serum with rice ferment and 5% niacinamide.',
      desc: 'A weightless golden serum that melts into skin and leaves it luminous, plump and calm. Rice ferment brings bouncy moisture; niacinamide helps even tone.',
      ingredients: 'Rice ferment filtrate, 5% niacinamide, centella asiatica',
      how: 'Press 2–3 drops into damp skin after toner, morning and night.',
    },
    {
      id: 'cream', step: 4, time: ['day', 'night'],
      name: 'Cloud Cream', tag: 'Moisturise', size: '50 ml · 1.69 fl. oz.', price: 420000,
      image: 'assets/img/web/pack-cream.webp',
      short: 'A whipped barrier cream that feels like a cloud and lasts all day.',
      desc: 'A whipped, cloud-soft moisturiser with ceramides and squalane that cushions skin in comfort and seals in your serum for a dewy finish.',
      ingredients: 'Ceramides, squalane, rice ferment filtrate',
      how: 'Smooth a pea-sized amount over face and neck as the last step before SPF or sleep.',
    },
    {
      id: 'spf', step: 5, time: ['day'],
      name: 'Sun Veil SPF 50+', tag: 'Protect', size: '50 ml · 1.69 fl. oz.', price: 320000,
      image: 'assets/img/web/pack-spf.webp',
      short: 'A weightless, glowy daily sunscreen veil.',
      desc: 'A sheer, lightweight daily sunscreen that wears beautifully alone or under makeup with a soft, luminous finish.',
      ingredients: 'Broad-spectrum UV filters, niacinamide, centella asiatica',
      how: 'Apply generously as the final morning step and reapply through the day.',
    },
    {
      id: 'mask', step: 6, time: ['night'],
      name: 'Night Bloom Mask', tag: 'Night', size: '75 ml · 2.54 fl. oz.', price: 450000,
      image: 'assets/img/web/pack-mask.webp',
      short: 'An overnight sleeping mask for a well-rested glow.',
      desc: 'A cooling lilac gel mask that works while you sleep, so you wake to skin that looks rested, bouncy and glowing.',
      ingredients: 'Peptides, centella asiatica, hyaluronic acid',
      how: 'Smooth a thin layer over skin as the final step at night, 2–3 times a week or nightly.',
    },
  ],

  set: { id: 'set', name: 'The Complete Glow Set', tag: 'Set', size: 'All six full-size essentials', price: 1790000, image: 'assets/img/web/lineup-sm.webp' },

  // The pinned "ritual" gallery, in order.
  ritual: [
    { n: '01', title: 'Cleanse', product: 'cleanser', image: 'assets/img/web/pack-cleanser.webp', text: 'Melt away the day with a gentle gel-to-milk cleanse.' },
    { n: '02', title: 'Tone', product: 'toner', image: 'assets/img/web/ritual-toner.webp', text: 'Pat in Petal Essence so skin is primed to drink in moisture.' },
    { n: '03', title: 'Treat', product: 'serum', image: 'assets/img/web/ritual-serum.webp', text: 'Two golden drops of Dew Drop Serum for that lit-from-within glow.' },
    { n: '04', title: 'Moisturise', product: 'cream', image: 'assets/img/web/ritual-cream.webp', text: 'Cushion skin in Cloud Cream to seal in every layer.' },
    { n: '05', title: 'Protect', product: 'spf', image: 'assets/img/web/ritual-spf.webp', text: 'Finish mornings with the weightless Sun Veil SPF 50+.' },
    { n: '06', title: 'Restore', product: 'mask', image: 'assets/img/web/ritual-night.webp', text: 'Close the night with Night Bloom and wake up glowing.' },
  ],
};
