import fs from 'node:fs';
import cfg from './site.config.js';
import { esc, t, money, waLink, write, copyAssets, themeCSS, favicon, page, breadcrumbs, sitemap, robots, headersFile } from './engine/common.mjs';

const DIST = 'dist';
const img = (n) => `/assets/img/${n}`;
const D = (s) => cfg.dishes.find((d) => d.slug === s);
const CAT = (s) => cfg.menuCats.find((c) => c.slug === s);
const P = (lang, path) => (lang === 'ar' ? path : `/en${path}`);

const U = {
  order: { ar: 'اطلب أونلاين', en: 'Order online' },
  viewMenu: { ar: 'شوف المنيو', en: 'See the menu' },
  featured: { ar: 'الأكثر طلبًا', en: 'Most ordered' },
  featuredSub: { ar: 'أطباق بنجهزها كل يوم وبتخلص بدري.', en: 'Dishes we make daily and that run out early.' },
  howTitle: { ar: 'إزاي تطلب', en: 'How to order' },
  delivery: { ar: 'توصيل', en: 'Delivery' },
  pickup: { ar: 'استلام من الفرع', en: 'Pickup' },
  deliveryTime: { ar: 'التوصيل ٣٥–٥٠ دقيقة داخل كفر الشيخ', en: 'Delivery in 35–50 minutes inside Kafr El Sheikh' },
  pickupTime: { ar: 'الاستلام جاهز في ٢٠ دقيقة', en: 'Pickup ready in 20 minutes' },
  minOrder: { ar: 'أقل أوردر ١٥٠ ج.م · التوصيل ٢٥ ج.م', en: 'Minimum order 150 EGP · Delivery 25 EGP' },
  hours: { ar: 'المواعيد', en: 'Opening hours' },
  address: { ar: 'العنوان', en: 'Address' },
  addItems: { ar: 'اختار الأطباق', en: 'Pick your dishes' },
  yourOrder: { ar: 'أوردرك', en: 'Your order' },
  name: { ar: 'الاسم', en: 'Name' },
  phone: { ar: 'رقم الموبايل', en: 'Phone number' },
  addr: { ar: 'العنوان (لو توصيل)', en: 'Address (for delivery)' },
  type: { ar: 'نوع الطلب', en: 'Order type' },
  notes: { ar: 'ملاحظات (اختياري)', en: 'Notes (optional)' },
  send: { ar: 'ابعت الأوردر على واتساب', en: 'Send order on WhatsApp' },
  empty: { ar: 'لسه مختارتش أطباق. اضغط + جنب أي طبق.', en: 'No dishes picked yet. Tap + next to any dish.' },
  total: { ar: 'الإجمالي', en: 'Total' },
  subtotal: { ar: 'المجموع', en: 'Subtotal' },
  deliveryFee: { ar: 'التوصيل', en: 'Delivery' },
  pickFee: { ar: 'استلام — بدون رسوم', en: 'Pickup — no fee' },
  fill: { ar: 'اكتب الاسم والموبايل الأول.', en: 'Please add your name and phone first.' },
  allMenu: { ar: 'كل المنيو', en: 'Full menu' },
  orderIntro: { ar: 'أوردر جديد', en: 'New order' },
  pickupLabel: { ar: 'استلام', en: 'Pickup' },
  deliveryLabel: { ar: 'توصيل', en: 'Delivery' },
};

const dataScript = (lang) => `<script type="application/json" id="rest-data">${JSON.stringify({
  lang, whatsapp: cfg.whatsapp, currency: cfg.currency[lang], fee: cfg.delivery.fee, min: cfg.delivery.min,
  dishes: cfg.dishes.map((d) => ({ slug: d.slug, name: t(d.name, lang), price: d.price, cat: d.cat })),
  strings: {
    empty: t(U.empty, lang), subtotal: t(U.subtotal, lang), delivery: t(U.deliveryFee, lang), pickup: t(U.pickFee, lang),
    total: t(U.total, lang), fill: t(U.fill, lang), orderIntro: t(U.orderIntro, lang), name: t(U.name, lang),
    phone: t(U.phone, lang), addr: t(U.addr, lang), type: t(U.type, lang), notes: t(U.notes, lang),
    deliveryLabel: t(U.deliveryLabel, lang), pickupLabel: t(U.pickupLabel, lang),
  },
}).replace(/<\/script/g, '<\\/script')}</script>`;

function dishCard(d, lang) {
  return `<article class="card">
  <div class="card-media"><img src="${img(d.image)}" alt="${esc(t(d.name, lang))}" loading="lazy" width="600" height="450"></div>
  <div class="card-body">
    <h3 class="card-title">${esc(t(d.name, lang))}</h3>
    <p class="card-text">${esc(t(d.desc, lang))}</p>
    <div class="card-foot"><span class="price">${money(d.price, cfg, lang)}</span><a class="btn btn-ghost btn-sm" href="${P(lang, '/order/')}">${esc(t(U.order, lang))}</a></div>
  </div>
</article>`;
}

function menuItem(d, lang) {
  const tags = (d.tags || []).map((x) => `<span>${esc(t(x, lang))}</span>`).join('');
  return `<article class="menu-item">
  <div class="menu-item-media"><img src="${img(d.image)}" alt="${esc(t(d.name, lang))}" loading="lazy" width="192" height="192"></div>
  <div class="menu-item-body">
    <div class="menu-item-top"><h3>${esc(t(d.name, lang))}</h3><span class="menu-price">${money(d.price, cfg, lang)}</span></div>
    <p class="menu-desc">${esc(t(d.desc, lang))}</p>
    ${tags ? `<div class="diet">${tags}</div>` : ''}
  </div>
</article>`;
}

function menuSections(lang, onlyCat) {
  const cats = onlyCat ? [CAT(onlyCat)] : cfg.menuCats;
  return cats.map((c) => `<section class="menu-group" id="${c.slug}">
    <h2>${esc(t(c.name, lang))}</h2>
    <p class="card-text">${esc(t(c.desc, lang))}</p>
    <div class="menu-list">${cfg.dishes.filter((d) => d.cat === c.slug).map((d) => menuItem(d, lang)).join('')}</div>
  </section>`).join('');
}

function homeBody(lang) {
  const featured = cfg.featured.map(D);
  const steps = [
    { h: { ar: 'اختار الأطباق', en: 'Pick your dishes' }, p: { ar: 'من المنيو أو من صفحة الطلب، بضغطة على +.', en: 'From the menu or the order page, with one tap on +.' } },
    { h: { ar: 'اكتب بياناتك', en: 'Add your details' }, p: { ar: 'الاسم والموبايل، وتوصيل أو استلام.', en: 'Name and phone, delivery or pickup.' } },
    { h: { ar: 'ابعت على واتساب', en: 'Send on WhatsApp' }, p: { ar: 'الرسالة بتوصل جاهزة بالمبلغ والعنوان، وبنأكد لك الميعاد.', en: 'The message arrives with the total and address, and we confirm the time.' } },
  ].map((s) => `<div class="step"><h3>${esc(t(s.h, lang))}</h3><p>${esc(t(s.p, lang))}</p></div>`).join('');
  const wa = waLink(cfg, t(cfg.waMessages.header, lang));
  return `<section class="hero">
  <div class="container hero-inner">
    <div class="hero-copy">
      <span class="kicker">${esc(t({ ar: 'على الفحم · كفر الشيخ', en: 'Charcoal grill · Kafr El Sheikh' }, lang))}</span>
      <h1>${esc(t({ ar: 'مشويات على الفحم، وطلبات بتوصل سخنة', en: 'Charcoal grills, and orders that arrive hot' }, lang))}</h1>
      <p class="lead">${esc(t({ ar: 'منيو صغير بيتنفذ طازة كل يوم: مشويات، أطباق جانبية، حلويات ومشروبات. الطلب أونلاين بيكمل على واتساب في دقيقة، وتقدر تستلم من الفرع.', en: 'A short menu cooked fresh daily: grills, sides, desserts and drinks. Online ordering finishes on WhatsApp in a minute, and pickup is available.' }, lang))}</p>
      <ul class="chips">
        <li>${esc(t(U.deliveryTime, lang))}</li>
        <li>${esc(t(U.pickupTime, lang))}</li>
        <li>${esc(t(U.minOrder, lang))}</li>
      </ul>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="${P(lang, '/menu/')}">${esc(t(U.viewMenu, lang))}</a>
        <a class="btn btn-wa btn-lg" href="${wa}" target="_blank" rel="noopener">${esc(t(cfg.ctaWhatsApp, lang))}</a>
      </div>
      <div class="stat-row">
        <div class="stat"><b>${cfg.dishes.length}</b><span>${esc(t({ ar: 'طبق في المنيو', en: 'dishes on the menu' }, lang))}</span></div>
        <div class="stat"><b>${esc(t(cfg.delivery.time, lang))}</b><span>${esc(t({ ar: 'وقت التوصيل', en: 'delivery time' }, lang))}</span></div>
        <div class="stat"><b>${esc(t(cfg.delivery.pickup, lang))}</b><span>${esc(t({ ar: 'للاستلام', en: 'for pickup' }, lang))}</span></div>
      </div>
    </div>
    <div class="hero-media">
      <img src="${img('r_grill.jpg')}" alt="${esc(t({ ar: 'طبق مشاوي على الفحم', en: 'A charcoal grill plate' }, lang))}" width="1200" height="900" fetchpriority="high">
      <div class="hero-badge">${esc(t(cfg.hoursShort, lang))}</div>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head"><div><h2>${esc(t(U.featured, lang))}</h2><p>${esc(t(U.featuredSub, lang))}</p></div><a class="btn btn-ghost btn-sm" href="${P(lang, '/menu/')}">${esc(t(U.allMenu, lang))}</a></div>
    <div class="grid grid-4">${featured.map((d) => dishCard(d, lang)).join('')}</div>
  </div>
</section>
<section class="section section--tint">
  <div class="container">
    <div class="split">
      <div>
        <h2>${esc(t({ ar: 'توصيل أو استلام، زي ما تحب', en: 'Delivery or pickup, your call' }, lang))}</h2>
        <p>${esc(t({ ar: 'بنوصل داخل كفر الشيخ في ٣٥–٥٠ دقيقة، والاستلام من الفرع جاهز في ٢٠ دقيقة. أقل أوردر للتوصيل ١٥٠ ج.م، ورسوم التوصيل ٢٥ ج.م.', en: 'We deliver inside Kafr El Sheikh in 35–50 minutes, and pickup is ready in 20. Minimum delivery order is 150 EGP, with a 25 EGP delivery fee.' }, lang))}</p>
        <div class="hero-actions"><a class="btn btn-primary" href="${P(lang, '/order/')}">${esc(t(U.order, lang))}</a><a class="btn btn-ghost" href="${P(lang, '/contact/')}">${esc(t({ ar: 'الفرع والمواعيد', en: 'Branch and hours' }, lang))}</a></div>
      </div>
      <div class="hero-media"><img src="${img('r_interior.jpg')}" alt="${esc(t({ ar: 'صالة المطعم', en: 'The dining room' }, lang))}" width="1200" height="900" loading="lazy"></div>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head"><div><h2>${esc(t(U.howTitle, lang))}</h2></div></div>
    <div class="steps">${steps}</div>
  </div>
</section>`;
}

function menuBody(lang, catSlug) {
  const cat = catSlug ? CAT(catSlug) : null;
  const chips = `<a class="${!cat ? 'active' : ''}" href="${P(lang, '/menu/')}">${esc(t(U.allMenu, lang))}</a>` +
    cfg.menuCats.map((c) => `<a class="${cat && cat.slug === c.slug ? 'active' : ''}" href="${P(lang, `/menu/${c.slug}/`)}">${esc(t(c.name, lang))}</a>`).join('');
  return `<section class="section"><div class="container">
    <div class="section-head"><div>
      <h1>${cat ? esc(t(cat.name, lang)) : esc(t({ ar: 'المنيو', en: 'The menu' }, lang))}</h1>
      <p class="lead">${cat ? esc(t(cat.desc, lang)) : esc(t({ ar: 'كل الأسعار بالجنيه المصري، والمنيو بيتغير حسب الموسم. الأطباق بتقدم مع عيش بلدي وسلطة إلا لو مكتوب غير كده.', en: 'All prices are in Egyptian pounds and the menu changes with the season. Dishes come with baladi bread and salad unless stated otherwise.' }, lang))}</p>
    </div></div>
    <div class="menu-cats">${chips}</div>
    ${menuSections(lang, catSlug)}
    <div class="section-foot"><a class="btn btn-wa btn-lg" href="${waLink(cfg, t(cfg.waMessages.header, lang))}" target="_blank" rel="noopener">${esc(t(cfg.ctaWhatsApp, lang))}</a></div>
  </div></section>`;
}

function orderBody(lang) {
  const groups = cfg.menuCats.map((c) => `<div class="menu-group" style="margin-bottom:26px">
    <h2 style="font-size:1.1rem">${esc(t(c.name, lang))}</h2>
    ${cfg.dishes.filter((d) => d.cat === c.slug).map((d) => `<div class="cart-line">
      <img src="${img(d.image)}" alt="${esc(t(d.name, lang))}" width="76" height="76" loading="lazy">
      <div><h3>${esc(t(d.name, lang))}</h3><p class="card-text">${money(d.price, cfg, lang)}</p></div>
      <div class="qty"><button type="button" data-step="-1" data-slug="${d.slug}" aria-label="-">−</button><span data-qty-for="${d.slug}">0</span><button type="button" data-step="1" data-slug="${d.slug}" aria-label="+">+</button></div>
    </div>`).join('')}
  </div>`).join('');
  return `<section class="section"><div class="container">
    <h1>${esc(t(U.order, lang))}</h1>
    <p class="lead">${esc(t({ ar: 'اختار الأطباق والكميات، واكتب بياناتك، والأوردر بيتبعت على واتساب برسالة جاهزة فيها المبلغ.', en: 'Pick dishes and quantities, add your details, and the order goes to WhatsApp as a ready message with the total.' }, lang))}</p>
    <div class="split" style="align-items:start;margin-top:26px">
      <div><h2>${esc(t(U.addItems, lang))}</h2>${groups}</div>
      <div>
        <form id="order-form" class="summary" novalidate>
          <h2 style="font-size:1.1rem">${esc(t(U.yourOrder, lang))}</h2>
          <div id="order-lines"><p class="card-text">${esc(t(U.empty, lang))}</p></div>
          <div class="summary-row"><span>${esc(t(U.subtotal, lang))}</span><span id="sum-sub">0</span></div>
          <div class="summary-row"><span id="sum-fee-label">${esc(t(U.deliveryFee, lang))}</span><span id="sum-fee">0</span></div>
          <div class="summary-row total"><span>${esc(t(U.total, lang))}</span><span id="sum-total">0</span></div>
          <div class="form-grid" style="margin-top:14px">
            <div class="field"><label for="o-name">${esc(t(U.name, lang))}</label><input id="o-name" name="name" autocomplete="name" required></div>
            <div class="field"><label for="o-phone">${esc(t(U.phone, lang))}</label><input id="o-phone" name="phone" inputmode="tel" autocomplete="tel" required></div>
            <div class="field field-full"><label for="o-addr">${esc(t(U.addr, lang))}</label><input id="o-addr" name="address" autocomplete="street-address"></div>
            <div class="field field-full"><label for="o-notes">${esc(t(U.notes, lang))}</label><input id="o-notes" name="notes"></div>
          </div>
          <fieldset style="border:0;padding:0;margin:0 0 14px">
            <legend style="font-size:.83rem;font-weight:700;color:var(--ink-soft);margin-bottom:8px">${esc(t(U.type, lang))}</legend>
            <div class="radio-row">
              <label class="radio-card"><input type="radio" name="type" value="delivery" checked> ${esc(t(U.delivery, lang))}</label>
              <label class="radio-card"><input type="radio" name="type" value="pickup"> ${esc(t(U.pickup, lang))}</label>
            </div>
          </fieldset>
          <button class="btn btn-wa btn-lg btn-block" type="submit">${esc(t(U.send, lang))}</button>
          <p class="card-text" id="order-msg" style="margin-top:8px"></p>
        </form>
      </div>
    </div>
  </div></section>`;
}

function contactBody(lang) {
  const rows = cfg.hours.map((h, i) => `<tr data-day="${i}"><th scope="row">${esc(t(h.d, lang))}</th><td dir="ltr">${esc(h.h)}</td></tr>`).join('');
  const map = `<iframe title="${esc(t({ ar: 'خريطة موقع المطعم', en: 'Restaurant location map' }, lang))}" src="https://maps.google.com/maps?q=${encodeURIComponent(cfg.mapQuery)}&z=14&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
  return `<section class="section"><div class="container">
    <h1>${esc(t({ ar: 'الفرع والمواعيد', en: 'Branch and hours' }, lang))}</h1>
    <div class="split" style="align-items:start">
      <div>
        <h2>${esc(t(U.hours, lang))}</h2>
        <table class="hours-table"><tbody>${rows}</tbody></table>
        <div class="notice" style="margin-top:16px">${esc(t({ ar: 'آخر أوردر قبل الغلق بـ٣٠ دقيقة. الجمعة بنفتح ١ظ.', en: 'Last order is 30 minutes before closing. On Friday we open at 1pm.' }, lang))}</div>
        <h2 style="margin-top:28px">${esc(t(U.address, lang))}</h2>
        <p>${esc(t(cfg.address, lang))}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="${waLink(cfg, t(cfg.waMessages.header, lang))}" target="_blank" rel="noopener">${esc(t(cfg.ctaWhatsApp, lang))}</a>
          <a class="btn btn-ghost" href="tel:${cfg.phone}" dir="ltr">${esc(cfg.phoneDisplay)}</a>
        </div>
      </div>
      <div class="map-wrap">${map}</div>
    </div>
    <div class="grid grid-3" style="margin-top:34px">
      <article class="card"><div class="card-body"><h3 class="card-title">${esc(t(U.delivery, lang))}</h3><p class="card-text">${esc(t({ ar: 'داخل كفر الشيخ والمناطق القريبة، ٣٥–٥٠ دقيقة، رسوم ٢٥ ج.م وأقل أوردر ١٥٠ ج.م.', en: 'Inside Kafr El Sheikh and nearby areas, 35–50 minutes, 25 EGP fee and a 150 EGP minimum.' }, lang))}</p></div></article>
      <article class="card"><div class="card-body"><h3 class="card-title">${esc(t(U.pickup, lang))}</h3><p class="card-text">${esc(t({ ar: 'الأوردر جاهز في ٢٠ دقيقة، وبتدفع عند الاستلام من الكاشير.', en: 'Ready in 20 minutes, paid at the counter on pickup.' }, lang))}</p></div></article>
      <article class="card"><div class="card-body"><h3 class="card-title">${esc(t({ ar: 'مجموعات وحجوزات', en: 'Groups and bookings' }, lang))}</h3><p class="card-text">${esc(t({ ar: 'لو جاي بجروب أكبر من ٨ أفراد، كلمنا على واتساب قبلها بيوم.', en: 'Coming with a group larger than 8? Message us on WhatsApp a day ahead.' }, lang))}</p></div></article>
    </div>
  </div></section>`;
}

function aboutBody(lang) {
  return `<section class="section"><div class="container">
    <div class="split">
      <div>
        <span class="kicker">${esc(t({ ar: 'عن المطعم', en: 'About us' }, lang))}</span>
        <h1>${esc(t({ ar: 'مطبخ واحد، منيو قصير، وشغل على الفحم', en: 'One kitchen, a short menu, and work over charcoal' }, lang))}</h1>
        <p class="lead">${esc(t({ ar: 'بدأ المطعم بفكرة بسيطة: منيو صغير بيتنفذ كويس، بدل منيو كبير نصه مجهز قبلها بيوم. كل حاجة بتتتبل في المطعم، والمشويات بتتشوى على الفحم عند الطلب.', en: 'The restaurant started with a simple idea: a short menu done well, instead of a long one that is half pre-prepared. Everything is marinated in house, and grills go over charcoal to order.' }, lang))}</p>
        <p>${esc(t({ ar: 'العيش بيتخبز في المطعم، والسلطة والشوربة بيتعملوا كل يوم. لو طبق خلص بدري، بنقوله بصراحة بدل ما نبعته ناقص.', en: 'Bread is baked in house, and salads and soups are made daily. If a dish runs out early we say so plainly rather than sending it short.' }, lang))}</p>
      </div>
      <div class="hero-media"><img src="${img('r_interior.jpg')}" alt="${esc(t({ ar: 'صالة المطعم من الداخل', en: 'The dining room inside' }, lang))}" width="1200" height="900" loading="lazy"></div>
    </div>
    <div class="grid grid-3" style="margin-top:34px">
      <article class="card"><div class="card-body"><h3 class="card-title">${esc(t({ ar: 'الفحم مش غاز', en: 'Charcoal, not gas' }, lang))}</h3><p class="card-text">${esc(t({ ar: 'المشويات كلها على الفحم، وده اللي بيدي الطعم الدخاني.', en: 'Everything grilled goes over charcoal, which is where the smoke flavour comes from.' }, lang))}</p></div></article>
      <article class="card"><div class="card-body"><h3 class="card-title">${esc(t({ ar: 'أسعار مكتوبة', en: 'Written prices' }, lang))}</h3><p class="card-text">${esc(t({ ar: 'كل الأسعار على المنيو ومن غير مفاجآت وقت الحساب.', en: 'Every price is on the menu, with no surprises at the till.' }, lang))}</p></div></article>
      <article class="card"><div class="card-body"><h3 class="card-title">${esc(t({ ar: 'تغليف للتوصيل', en: 'Delivery packing' }, lang))}</h3><p class="card-text">${esc(t({ ar: 'المشويات بتتغلف بورق حراري والعيش في كيس منفصل عشان توصل سخنة.', en: 'Grills are wrapped in heat paper and bread travels separately so it arrives hot.' }, lang))}</p></div></article>
    </div>
  </div></section>`;
}

const restLd = (lang) => ({
  '@context': 'https://schema.org', '@type': 'Restaurant',
  name: t(cfg.brand, lang), url: cfg.domain + P(lang, '/'), image: cfg.domain + '/assets/og.png',
  servesCuisine: ['Egyptian', 'Grill'], priceRange: '25-420 EGP', telephone: cfg.phone,
  address: { '@type': 'PostalAddress', streetAddress: t(cfg.address, lang), addressCountry: 'EG' },
  openingHoursSpecification: cfg.hours.map((h, i) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][i], opens: h.h.split('—')[0].trim(), closes: h.h.split('—')[1].trim() })),
  hasMenu: cfg.domain + P(lang, '/menu/'),
  acceptsReservations: 'https://wa.me/' + cfg.whatsapp,
});

const menuLd = (lang) => ({
  '@context': 'https://schema.org', '@type': 'Menu', name: t({ ar: 'منيو مطعم النخيل', en: 'Al Nakheel menu' }, lang),
  url: cfg.domain + P(lang, '/menu/'),
  hasMenuSection: cfg.menuCats.map((c) => ({ '@type': 'MenuSection', name: t(c.name, lang), hasMenuItem: cfg.dishes.filter((d) => d.cat === c.slug).map((d) => ({ '@type': 'MenuItem', name: t(d.name, lang), description: t(d.desc, lang), offers: { '@type': 'Offer', price: d.price, priceCurrency: 'EGP' } })) })),
});

const pages = [
  { key: 'home', pathAr: '/', pathEn: '/en/', title: { ar: 'مطعم النخيل — مشويات مصرية على الفحم في كفر الشيخ', en: 'Al Nakheel Restaurant — Egyptian charcoal grill in Kafr El Sheikh' }, desc: { ar: 'مشويات على الفحم، أطباق جانبية وحلويات، توصيل داخل كفر الشيخ في ٣٥–٥٠ دقيقة أو استلام من الفرع في ٢٠ دقيقة. اطلب أونلاين على واتساب.', en: 'Charcoal grills, sides and desserts, delivery inside Kafr El Sheikh in 35–50 minutes or pickup in 20. Order online on WhatsApp.' }, body: homeBody, jsonld: restLd },
  { key: 'menu', pathAr: '/menu/', pathEn: '/en/menu/', title: { ar: 'المنيو — مطعم النخيل', en: 'Menu — Al Nakheel Restaurant' }, desc: { ar: 'منيو مطعم النخيل بالأسعار: مشويات على الفحم، أطباق جانبية، حلويات ومشروبات.', en: 'The Al Nakheel menu with prices: charcoal grills, sides, desserts and drinks.' }, body: (l) => menuBody(l), jsonld: menuLd },
  ...cfg.menuCats.map((c) => ({
    key: 'menu', navKey: 'menu', pathAr: `/menu/${c.slug}/`, pathEn: `/en/menu/${c.slug}/`,
    title: { ar: `${t(c.name, 'ar')} — منيو مطعم النخيل`, en: `${t(c.name, 'en')} — Al Nakheel menu` },
    desc: { ar: `${t(c.desc, 'ar')} الأسعار بالجنيه المصري، والطلب على واتساب أو توصيل داخل كفر الشيخ.`, en: `${t(c.desc, 'en')} Prices in Egyptian pounds; order on WhatsApp or get delivery inside Kafr El Sheikh.` },
    body: (l) => menuBody(l, c.slug), image: img(c.image),
  })),
  { key: 'order', pathAr: '/order/', pathEn: '/en/order/', title: { ar: 'اطلب أونلاين — مطعم النخيل', en: 'Order online — Al Nakheel Restaurant' }, desc: { ar: 'اختار الأطباق والكميات، اكتب بياناتك، والأوردر بيتبعت على واتساب برسالة جاهزة بالمبلغ.', en: 'Pick dishes and quantities, add your details, and the order goes to WhatsApp with the total ready.' }, body: orderBody },
  { key: 'contact', pathAr: '/contact/', pathEn: '/en/contact/', title: { ar: 'الفرع والمواعيد — مطعم النخيل', en: 'Branch and hours — Al Nakheel Restaurant' }, desc: { ar: 'عنوان مطعم النخيل في كفر الشيخ، مواعيد العمل طول الأسبوع، والخريطة، والتوصيل.', en: 'Al Nakheel address in Kafr El Sheikh, opening hours all week, the map, and delivery details.' }, body: contactBody },
  { key: 'about', pathAr: '/about/', pathEn: '/en/about/', title: { ar: 'عن المطعم — مطعم النخيل', en: 'About — Al Nakheel Restaurant' }, desc: { ar: 'مطبخ واحد، منيو قصير، ومشويات على الفحم. إزاي بنطبخ وإيه اللي بنلتزم بيه.', en: 'One kitchen, a short menu and charcoal grills. How we cook and what we commit to.' }, body: aboutBody },
];

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
copyAssets('assets', DIST);
write(DIST, 'assets/theme.css', themeCSS(cfg));
write(DIST, 'favicon.svg', favicon(cfg));
write(DIST, 'robots.txt', robots(cfg));
write(DIST, 'sitemap.xml', sitemap(cfg, pages));
write(DIST, '_headers', headersFile());

let n = 0;
for (const pg of pages) {
  for (const lang of ['ar', 'en']) {
    const body = pg.body(lang) + dataScript(lang);
    write(DIST, (lang === 'ar' ? pg.pathAr.slice(1) : pg.pathEn.slice(1)) + 'index.html', page(cfg, lang, pg, body));
    n++;
  }
}
console.log(`built ${n} pages → dist (site: ${cfg.domain})`);
