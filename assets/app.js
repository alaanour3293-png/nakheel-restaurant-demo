(function () {
  const D = JSON.parse(document.getElementById('rest-data')?.textContent || '{}');
  const S = D.strings || {};
  const KEY = 'nakheel_order_v1';
  const money = (n) => `${new Intl.NumberFormat('en-US').format(n)} ${D.currency || ''}`.trim();
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
  const today = new Date().getDay();
  document.querySelectorAll('[data-day]').forEach((tr) => {
    if (Number(tr.getAttribute('data-day')) === today) tr.classList.add('today');
  });
  const form = document.getElementById('order-form');
  if (!form) return;
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { cart = {}; }
  const items = () => Object.entries(cart).filter(([, q]) => q > 0);
  const sub = () => items().reduce((a, [slug, q]) => a + (D.dishes.find((d) => d.slug === slug)?.price || 0) * q, 0);
  const typeNow = () => (form.querySelector('input[name="type"]:checked')?.value || 'delivery');
  const fee = () => (typeNow() === 'pickup' || items().length === 0 ? 0 : D.fee);
  function paint() {
    document.querySelectorAll('[data-qty-for]').forEach((el) => {
      const q = cart[el.getAttribute('data-qty-for')] || 0;
      el.textContent = q;
      el.style.opacity = q ? '1' : '.55';
    });
    const lines = document.getElementById('order-lines');
    const rows = items().map(([slug, q]) => {
      const d = D.dishes.find((x) => x.slug === slug);
      return `<div class="summary-row"><span>${d.name} × ${q}</span><span>${money(d.price * q)}</span></div>`;
    }).join('');
    if (lines) lines.innerHTML = rows || `<p class="card-text">${S.empty}</p>`;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('sum-sub', money(sub()));
    set('sum-fee', money(fee()));
    set('sum-total', money(sub() + fee()));
    const label = document.getElementById('sum-fee-label');
    if (label) label.textContent = typeNow() === 'pickup' ? S.pickup : S.delivery;
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(cart)); paint(); }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (!b) return;
    e.preventDefault();
    const slug = b.getAttribute('data-slug');
    const step = Number(b.getAttribute('data-step'));
    cart[slug] = Math.max(0, (cart[slug] || 0) + step);
    if (!cart[slug]) delete cart[slug];
    save();
  });
  form.querySelectorAll('input[name="type"]').forEach((r) => r.addEventListener('change', paint));
  paint();
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const msgEl = document.getElementById('order-msg');
    const fd = new FormData(form);
    const name = (fd.get('name') || '').toString().trim();
    const phone = (fd.get('phone') || '').toString().trim();
    if (!name || !phone) { if (msgEl) msgEl.textContent = S.fill || ''; return; }
    if (!items().length) { if (msgEl) msgEl.textContent = S.empty || ''; return; }
    const lines = items().map(([slug, q]) => {
      const d = D.dishes.find((x) => x.slug === slug);
      return `• ${d.name} × ${q} — ${money(d.price * q)}`;
    }).join('\n');
    const msg = [
      `${S.orderIntro}`, '', lines, '',
      `${S.subtotal}: ${money(sub())}`,
      typeNow() === 'pickup' ? `${S.type}: ${S.pickupLabel}` : `${S.delivery}: ${money(fee())}`,
      `${S.total}: ${money(sub() + fee())}`, '',
      `${S.name}: ${name}`,
      `${S.phone}: ${phone}`,
      typeNow() === 'pickup' ? `${S.type}: ${S.pickupLabel}` : `${S.addr}: ${fd.get('address') || ''}`,
      fd.get('notes') ? `${S.notes}: ${fd.get('notes')}` : '',
    ].filter((x) => x !== '').join('\n');
    window.open(`https://wa.me/${D.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
})();
