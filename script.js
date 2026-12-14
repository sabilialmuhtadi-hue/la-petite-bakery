'use strict';

const WA_NUMBER = '6285705061812';
const WA_PREFIX = '[Demo La Petite Bakery — Alur Developer]';
const MIN_SINGLE_QTY = 6;
const SINGLE_PRICE = 24000;

const BOX_CONFIGS = {
  6: { capacity: 6, name: 'Kotak Isi 6', price: 135000 },
  12: { capacity: 12, name: 'Kotak Isi 12', price: 255000 }
};

const FLAVORS = [
  {
    id: 'raspberry-rose',
    num: '01',
    name: 'Raspberry Rose',
    shortNote: 'Kompot rasberi & kelopak mawar Damaskus',
    description: 'Kompot rasberi segar berpadu dengan sari kelopak mawar Damaskus dan cokelat putih lembut.',
    badge: 'Signature',
    price: SINGLE_PRICE,
    image: 'img/macaron-raspberry.jpg',
    alt: 'Macaron Raspberry Rose berona mawar lembut dengan isian kompot rasberi segar'
  },
  {
    id: 'sicilian-pistachio',
    num: '02',
    name: 'Sicilian Pistachio',
    shortNote: 'Kacang pistachio panggang Sisilia & garam laut',
    description: 'Pasta kacang pistachio panggang asli Sisilia dengan sentuhan garam laut halus.',
    badge: 'Mengandung Kacang',
    price: SINGLE_PRICE,
    image: 'img/macaron-pistachio.jpg',
    alt: 'Macaron Sicilian Pistachio hijau lembut dengan taburan kacang pistachio panggang'
  },
  {
    id: 'uji-matcha',
    num: '03',
    name: 'Uji Matcha',
    shortNote: 'Teh hijau seremonial Kyoto & cokelat putih',
    description: 'Teh hijau seremonial asal Kyoto dengan profil rasa umami yang seimbang dan pahit lembut.',
    badge: 'Pilihan Favorit',
    price: SINGLE_PRICE,
    image: 'img/macaron-green.jpg',
    alt: 'Macaron Uji Matcha hijau pekat dengan ganache teh hijau seremonial Kyoto'
  },
  {
    id: 'valrhona-dark-choco',
    num: '04',
    name: 'Valrhona Dark Choco',
    shortNote: 'Ganache cokelat hitam Prancis 70% Guanaja',
    description: 'Ganache cokelat hitam Prancis 70% Guanaja yang pekat, intens, dan meleleh sempurna.',
    badge: '70% Cokelat Hitam',
    price: SINGLE_PRICE,
    image: 'img/macaron-brown.jpg',
    alt: 'Macaron Valrhona Dark Choco cokelat pekat dengan isian ganache 70 persen kakao'
  },
  {
    id: 'madagascar-vanilla',
    num: '05',
    name: 'Madagascar Vanilla',
    shortNote: 'Biji vanila utuh & krim mascarpone segar',
    description: 'Biji vanila utuh Madagaskar yang diinfus dalam krim mascarpone segar selama 24 jam.',
    badge: 'Klasik Atelier',
    price: SINGLE_PRICE,
    image: 'img/macaron-cream.jpg',
    alt: 'Macaron Madagascar Vanilla krem gading dengan bintik biji vanila asli'
  },
  {
    id: 'wild-strawberry',
    num: '06',
    name: 'Wild Strawberry',
    shortNote: 'Stroberi liar & perasan lemon segar',
    description: 'Stroberi liar yang dimasak perlahan dengan perasan lemon segar untuk keseimbangan rasa manis-asam.',
    badge: 'Buah Segar',
    price: SINGLE_PRICE,
    image: 'img/macaron-pink.jpg',
    alt: 'Macaron Wild Strawberry merah muda dengan kompot stroberi liar dan lemon segar'
  }
];

const FLAVOR_MAP = Object.fromEntries(FLAVORS.map((f) => [f.id, f]));

const state = {
  boxSize: 6,
  boxCounts: Object.fromEntries(FLAVORS.map((f) => [f.id, 0])),
  cartBoxes: [],
  cartSingles: {},
  customer: {
    name: '',
    slot: 'Pagi (09.00–12.00 WIB)',
    card: ''
  }
};

const el = {
  headerCartLabel: document.getElementById('header-cart-label'),
  openCartBtn: document.getElementById('open-cart-btn'),
  closeCartBtn: document.getElementById('close-cart-btn'),
  cartDrawer: document.getElementById('cart-drawer'),
  cartEmptyState: document.getElementById('cart-empty-state'),
  cartEmptyCta: document.getElementById('cart-empty-cta'),
  cartFilledState: document.getElementById('cart-filled-state'),
  cartItemsList: document.getElementById('cart-items-list'),
  cartItemSummary: document.getElementById('cart-item-summary'),
  cartMinRule: document.getElementById('cart-min-rule'),
  cartMinRuleText: document.getElementById('cart-min-rule-text'),
  cartMinRuleFill: document.getElementById('cart-min-rule-fill'),
  cartFooter: document.getElementById('cart-footer'),
  cartSubtotalValue: document.getElementById('cart-subtotal-value'),
  cartContinueBtn: document.getElementById('cart-continue-btn'),
  cartCheckoutBtn: document.getElementById('cart-checkout-btn'),
  cartWaPreview: document.getElementById('cart-wa-preview'),
  orderName: document.getElementById('order-name'),
  orderSlot: document.getElementById('order-slot'),
  orderCard: document.getElementById('order-card'),

  openMobileNavBtn: document.getElementById('open-mobile-nav-btn'),
  closeMobileNavBtn: document.getElementById('close-mobile-nav-btn'),
  mobileDrawer: document.getElementById('mobile-drawer'),

  btnSize6: document.getElementById('btn-size-6'),
  btnSize12: document.getElementById('btn-size-12'),
  progressText: document.getElementById('box-progress-text'),
  progressBar: document.getElementById('box-progress-bar'),
  slotsGrid: document.getElementById('macaron-slots-grid'),
  flavorList: document.getElementById('builder-flavor-list'),
  btnAutoFill: document.getElementById('btn-auto-fill'),
  btnReset: document.getElementById('btn-reset-box'),
  btnAddBox: document.getElementById('btn-add-box-to-cart'),
  builderFeedback: document.getElementById('builder-feedback'),

  lookbookRows: document.getElementById('lookbook-rows'),
  toast: document.getElementById('toast')
};

let toastTimer = null;

function formatRupiah(amount) {
  return 'Rp' + Number(amount).toLocaleString('id-ID');
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function showToast(message) {
  el.toast.textContent = message;
  el.toast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.hidden = true;
  }, 2400);
}

function getBoxTotalSelected() {
  return Object.values(state.boxCounts).reduce((sum, n) => sum + n, 0);
}

function resetBoxCounts() {
  FLAVORS.forEach((f) => {
    state.boxCounts[f.id] = 0;
  });
}

/* Safe DOM helper */
function createEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* ==========================================================================
   Box Builder Rendering + GSAP Tactile Slot Pop
   ========================================================================== */
function renderBuilderFlavors() {
  const frag = document.createDocumentFragment();
  const total = getBoxTotalSelected();

  FLAVORS.forEach((f) => {
    const qty = state.boxCounts[f.id] || 0;
    const li = createEl('li', 'flavor-picker-item');

    const info = createEl('div', 'flavor-picker-info');
    const thumbWrap = createEl('div', 'flavor-thumb');
    const img = document.createElement('img');
    img.src = f.image;
    img.alt = f.name;
    img.width = 48;
    img.height = 48;
    img.loading = 'lazy';
    thumbWrap.appendChild(img);

    const textWrap = createEl('div');
    textWrap.appendChild(createEl('h3', 'flavor-picker-name', f.name));
    textWrap.appendChild(createEl('p', 'flavor-picker-note', f.shortNote));

    info.appendChild(thumbWrap);
    info.appendChild(textWrap);

    const stepper = createEl('div', 'stepper');
    const btnDec = createEl('button', 'stepper__btn', '−');
    btnDec.type = 'button';
    btnDec.dataset.boxAction = 'dec';
    btnDec.dataset.flavorId = f.id;
    btnDec.setAttribute('aria-label', `Kurangi ${f.name} dari kotak`);
    btnDec.disabled = qty === 0;

    const qtySpan = createEl('span', 'stepper__qty tabular-nums', String(qty));
    qtySpan.setAttribute('aria-label', `Jumlah ${f.name}`);

    const btnInc = createEl('button', 'stepper__btn', '+');
    btnInc.type = 'button';
    btnInc.dataset.boxAction = 'inc';
    btnInc.dataset.flavorId = f.id;
    btnInc.setAttribute('aria-label', `Tambah ${f.name} ke kotak`);
    btnInc.disabled = total >= state.boxSize;

    stepper.appendChild(btnDec);
    stepper.appendChild(qtySpan);
    stepper.appendChild(btnInc);

    li.appendChild(info);
    li.appendChild(stepper);
    frag.appendChild(li);
  });

  el.flavorList.replaceChildren(frag);
}

function renderBuilderSlots(animateIndices) {
  const selected = [];
  FLAVORS.forEach((f) => {
    const qty = state.boxCounts[f.id] || 0;
    for (let i = 0; i < qty; i += 1) {
      selected.push(f);
    }
  });

  el.slotsGrid.className = `slots-grid slots-grid--${state.boxSize}`;
  const frag = document.createDocumentFragment();
  const nodesToAnimate = [];

  for (let i = 0; i < state.boxSize; i += 1) {
    const flavor = selected[i];
    const slot = createEl('div', flavor ? 'macaron-slot is-filled' : 'macaron-slot');

    if (flavor) {
      slot.title = flavor.name;
      slot.setAttribute('aria-label', `Slot ${i + 1}: ${flavor.name}`);
      const img = document.createElement('img');
      img.className = 'macaron-slot__img';
      img.src = flavor.image;
      img.alt = flavor.name;
      img.width = 48;
      img.height = 48;
      slot.appendChild(img);

      if (animateIndices && animateIndices.includes(i)) {
        nodesToAnimate.push(slot);
      }
    } else {
      slot.setAttribute('aria-label', `Slot ${i + 1}: kosong`);
    }

    frag.appendChild(slot);
  }

  el.slotsGrid.replaceChildren(frag);

  if (nodesToAnimate.length > 0 && window.gsap && !prefersReducedMotion()) {
    window.gsap.fromTo(
      nodesToAnimate,
      { scale: 0.72, opacity: 0.4 },
      { scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(1.7)', stagger: 0.03, clearProps: 'transform,opacity' }
    );
  }
}

function renderBuilder(animateIndices) {
  const total = getBoxTotalSelected();
  const pct = Math.min(100, Math.round((total / state.boxSize) * 100));

  el.progressText.textContent = `${total} / ${state.boxSize} Terpilih`;
  el.progressBar.style.width = `${pct}%`;
  el.btnAddBox.disabled = total !== state.boxSize;

  renderBuilderSlots(animateIndices);
  renderBuilderFlavors();
}

function setBoxSize(size) {
  if (!BOX_CONFIGS[size] || state.boxSize === size) return;
  state.boxSize = size;

  const is6 = size === 6;
  el.btnSize6.classList.toggle('is-active', is6);
  el.btnSize6.setAttribute('aria-selected', String(is6));
  el.btnSize12.classList.toggle('is-active', !is6);
  el.btnSize12.setAttribute('aria-selected', String(!is6));

  while (getBoxTotalSelected() > state.boxSize) {
    for (let i = FLAVORS.length - 1; i >= 0; i -= 1) {
      const fid = FLAVORS[i].id;
      if (state.boxCounts[fid] > 0) {
        state.boxCounts[fid] -= 1;
        break;
      }
    }
  }

  el.builderFeedback.hidden = true;
  renderBuilder();
}

/* ==========================================================================
   Editorial Lookbook Rendering (Alternating Spread 01–06)
   ========================================================================== */
function renderLookbook() {
  const frag = document.createDocumentFragment();
  const pairs = [
    { items: [FLAVORS[0], FLAVORS[1]], reversed: false },
    { items: [FLAVORS[2], FLAVORS[3]], reversed: true },
    { items: [FLAVORS[4], FLAVORS[5]], reversed: false }
  ];

  pairs.forEach((pair) => {
    const row = createEl('div', 'lookbook-row');

    pair.items.forEach((f, idx) => {
      const classes = ['lookbook-item', 'reveal-item'];
      if (idx === 1) classes.push('lookbook-item--staggered');
      if (pair.reversed) classes.push('lookbook-item--reversed');

      const article = createEl('article', classes.join(' '));

      const media = createEl('div', 'lookbook-media');
      const img = document.createElement('img');
      img.src = f.image;
      img.alt = f.alt;
      img.width = 800;
      img.height = 800;
      img.loading = 'lazy';
      media.appendChild(img);

      const copy = createEl('div', 'lookbook-copy');
      const top = createEl('div');
      top.appendChild(createEl('span', 'lookbook-num tabular-nums', f.num));
      top.appendChild(createEl('h3', 'lookbook-name', f.name));
      top.appendChild(createEl('p', 'lookbook-desc', f.description));
      top.appendChild(createEl('span', 'lookbook-badge', f.badge));

      const foot = createEl('div', 'lookbook-foot');
      foot.appendChild(createEl('span', 'lookbook-price tabular-nums', formatRupiah(f.price)));

      const qty = state.cartSingles[f.id] || 0;
      if (qty > 0) {
        const stepper = createEl('div', 'stepper stepper--light');
        const btnDec = createEl('button', 'stepper__btn', '−');
        btnDec.type = 'button';
        btnDec.dataset.singleDelta = '-1';
        btnDec.dataset.flavorId = f.id;
        btnDec.setAttribute('aria-label', `Kurangi ${f.name} satuan`);

        const qtySpan = createEl('span', 'stepper__qty tabular-nums', String(qty));
        qtySpan.setAttribute('aria-label', `Jumlah ${f.name} di keranjang`);

        const btnInc = createEl('button', 'stepper__btn', '+');
        btnInc.type = 'button';
        btnInc.dataset.singleDelta = '1';
        btnInc.dataset.flavorId = f.id;
        btnInc.setAttribute('aria-label', `Tambah ${f.name} satuan`);

        stepper.appendChild(btnDec);
        stepper.appendChild(qtySpan);
        stepper.appendChild(btnInc);
        foot.appendChild(stepper);
      } else {
        const addBtn = createEl('button', 'btn-single-add', '+ Tambah');
        addBtn.type = 'button';
        addBtn.dataset.singleAdd = f.id;
        foot.appendChild(addBtn);
      }

      copy.appendChild(top);
      copy.appendChild(foot);

      article.appendChild(media);
      article.appendChild(copy);
      row.appendChild(article);
    });

    frag.appendChild(row);
  });

  el.lookbookRows.replaceChildren(frag);
}

/* ==========================================================================
   Cart & WhatsApp Message Builder
   ========================================================================== */
function getCartMetrics() {
  let boxCount = 0;
  let boxSubtotal = 0;
  state.cartBoxes.forEach((b) => {
    boxCount += b.qty;
    boxSubtotal += b.price * b.qty;
  });

  let singleQty = 0;
  let singleSubtotal = 0;
  Object.entries(state.cartSingles).forEach(([fid, qty]) => {
    if (qty > 0 && FLAVOR_MAP[fid]) {
      singleQty += qty;
      singleSubtotal += FLAVOR_MAP[fid].price * qty;
    }
  });

  const totalBadge = boxCount + singleQty;
  const subtotal = boxSubtotal + singleSubtotal;
  const needsMoreSingles = singleQty > 0 && singleQty < MIN_SINGLE_QTY;
  const missingSingles = needsMoreSingles ? MIN_SINGLE_QTY - singleQty : 0;
  const canCheckout = (boxCount > 0 || singleQty >= MIN_SINGLE_QTY) && !needsMoreSingles;

  return { boxCount, singleQty, totalBadge, subtotal, needsMoreSingles, missingSingles, canCheckout };
}

function buildWhatsAppMessage(metrics) {
  const lines = [`${WA_PREFIX} Halo La Petite Bakery, saya ingin memesan:`];

  state.cartBoxes.forEach((boxItem, idx) => {
    const flavorsText = Object.entries(boxItem.flavors)
      .filter(([, q]) => q > 0)
      .map(([fid, q]) => `${FLAVOR_MAP[fid].name} ×${q}`)
      .join(', ');
    lines.push(`${idx + 1}. ${boxItem.name} × ${boxItem.qty} — ${formatRupiah(boxItem.price * boxItem.qty)}`);
    lines.push(`   Rasa: ${flavorsText}`);
  });

  const singleEntries = Object.entries(state.cartSingles).filter(([, q]) => q > 0);
  if (singleEntries.length > 0) {
    lines.push('Macaron Satuan:');
    singleEntries.forEach(([fid, q]) => {
      const f = FLAVOR_MAP[fid];
      lines.push(`- ${f.name} × ${q} — ${formatRupiah(f.price * q)}`);
    });
  }

  lines.push(`Subtotal: ${formatRupiah(metrics.subtotal)}`);
  if (state.customer.name.trim()) lines.push(`Nama: ${state.customer.name.trim()}`);
  lines.push(`Pengiriman: ${state.customer.slot}`);
  if (state.customer.card.trim()) lines.push(`Kartu Ucapan: "${state.customer.card.trim()}"`);

  return lines.join('\n');
}

function renderCart() {
  const metrics = getCartMetrics();
  el.headerCartLabel.textContent = `Keranjang (${metrics.totalBadge})`;

  const hasItems = state.cartBoxes.length > 0 || metrics.singleQty > 0;
  el.cartEmptyState.hidden = hasItems;
  el.cartFilledState.hidden = !hasItems;
  el.cartFooter.hidden = !hasItems;

  if (!hasItems) {
    el.cartItemSummary.textContent = 'Belum ada item';
    return;
  }

  el.cartItemSummary.textContent = `${metrics.boxCount} kotak hadiah · ${metrics.singleQty} macaron satuan`;

  const frag = document.createDocumentFragment();

  state.cartBoxes.forEach((boxItem, idx) => {
    const li = createEl('li', 'cart-item');

    const top = createEl('div', 'cart-item__top');
    const titleWrap = createEl('div');
    titleWrap.appendChild(createEl('p', 'cart-item__name', `${boxItem.name} #${idx + 1}`));
    titleWrap.appendChild(createEl('p', 'cart-item__meta tabular-nums', `Isi ${boxItem.capacity} pcs · ${formatRupiah(boxItem.price)}/kotak`));

    const rmBtn = createEl('button', 'cart-item__remove', 'Hapus');
    rmBtn.type = 'button';
    rmBtn.dataset.removeBox = boxItem.key;
    rmBtn.setAttribute('aria-label', `Hapus ${boxItem.name}`);

    top.appendChild(titleWrap);
    top.appendChild(rmBtn);
    li.appendChild(top);

    const chips = createEl('ul', 'cart-flavor-chips');
    chips.setAttribute('aria-label', 'Rincian rasa dalam kotak');
    Object.entries(boxItem.flavors)
      .filter(([, q]) => q > 0)
      .forEach(([fid, q]) => {
        chips.appendChild(createEl('li', 'cart-flavor-chip', `${FLAVOR_MAP[fid].name} × ${q}`));
      });
    li.appendChild(chips);

    const bottom = createEl('div', 'cart-item__bottom');
    const stepper = createEl('div', 'stepper stepper--light');
    const btnDec = createEl('button', 'stepper__btn', '−');
    btnDec.type = 'button';
    btnDec.dataset.cartBoxDelta = '-1';
    btnDec.dataset.boxKey = boxItem.key;
    btnDec.setAttribute('aria-label', `Kurangi jumlah ${boxItem.name}`);

    const qtySpan = createEl('span', 'stepper__qty tabular-nums', String(boxItem.qty));

    const btnInc = createEl('button', 'stepper__btn', '+');
    btnInc.type = 'button';
    btnInc.dataset.cartBoxDelta = '1';
    btnInc.dataset.boxKey = boxItem.key;
    btnInc.setAttribute('aria-label', `Tambah jumlah ${boxItem.name}`);

    stepper.appendChild(btnDec);
    stepper.appendChild(qtySpan);
    stepper.appendChild(btnInc);

    bottom.appendChild(stepper);
    bottom.appendChild(createEl('span', 'cart-item__line-total tabular-nums', formatRupiah(boxItem.price * boxItem.qty)));
    li.appendChild(bottom);

    frag.appendChild(li);
  });

  Object.entries(state.cartSingles)
    .filter(([, qty]) => qty > 0)
    .forEach(([fid, qty]) => {
      const f = FLAVOR_MAP[fid];
      const li = createEl('li', 'cart-item');

      const top = createEl('div', 'cart-item__top');
      const titleWrap = createEl('div');
      titleWrap.appendChild(createEl('p', 'cart-item__name', `${f.name} (Satuan)`));
      titleWrap.appendChild(createEl('p', 'cart-item__meta tabular-nums', `${formatRupiah(f.price)}/pcs · ${f.badge}`));

      const rmBtn = createEl('button', 'cart-item__remove', 'Hapus');
      rmBtn.type = 'button';
      rmBtn.dataset.removeSingle = fid;
      rmBtn.setAttribute('aria-label', `Hapus ${f.name} satuan`);

      top.appendChild(titleWrap);
      top.appendChild(rmBtn);
      li.appendChild(top);

      const bottom = createEl('div', 'cart-item__bottom');
      const stepper = createEl('div', 'stepper stepper--light');
      const btnDec = createEl('button', 'stepper__btn', '−');
      btnDec.type = 'button';
      btnDec.dataset.cartSingleDelta = '-1';
      btnDec.dataset.flavorId = fid;
      btnDec.setAttribute('aria-label', `Kurangi qty ${f.name}`);

      const qtySpan = createEl('span', 'stepper__qty tabular-nums', String(qty));

      const btnInc = createEl('button', 'stepper__btn', '+');
      btnInc.type = 'button';
      btnInc.dataset.cartSingleDelta = '1';
      btnInc.dataset.flavorId = fid;
      btnInc.setAttribute('aria-label', `Tambah qty ${f.name}`);

      stepper.appendChild(btnDec);
      stepper.appendChild(qtySpan);
      stepper.appendChild(btnInc);

      bottom.appendChild(stepper);
      bottom.appendChild(createEl('span', 'cart-item__line-total tabular-nums', formatRupiah(f.price * qty)));
      li.appendChild(bottom);

      frag.appendChild(li);
    });

  el.cartItemsList.replaceChildren(frag);

  if (metrics.needsMoreSingles) {
    el.cartMinRule.hidden = false;
    el.cartMinRuleText.textContent = `Tambah ${metrics.missingSingles} macaron satuan lagi untuk mencapai minimal ${MIN_SINGLE_QTY} pcs, atau pilih Kotak Hadiah.`;
    el.cartMinRuleFill.style.width = `${Math.round((metrics.singleQty / MIN_SINGLE_QTY) * 100)}%`;
  } else {
    el.cartMinRule.hidden = true;
  }

  el.cartSubtotalValue.textContent = formatRupiah(metrics.subtotal);

  const msg = buildWhatsAppMessage(metrics);
  el.cartWaPreview.textContent = msg;

  el.cartCheckoutBtn.dataset.waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  el.cartCheckoutBtn.disabled = !metrics.canCheckout;
}

function addCurrentBoxToCart() {
  const cfg = BOX_CONFIGS[state.boxSize];
  if (getBoxTotalSelected() !== cfg.capacity) return;

  const snapshot = { ...state.boxCounts };
  const sig = `${cfg.capacity}:${FLAVORS.map((f) => `${f.id}=${snapshot[f.id] || 0}`).join(',')}`;
  const existing = state.cartBoxes.find((b) => b.key === sig);

  if (existing) {
    existing.qty += 1;
  } else {
    state.cartBoxes.push({
      key: sig,
      name: cfg.name,
      capacity: cfg.capacity,
      price: cfg.price,
      flavors: snapshot,
      qty: 1
    });
  }

  resetBoxCounts();
  renderBuilder();
  renderCart();

  el.builderFeedback.textContent = `${cfg.name} berhasil ditambahkan ke keranjang.`;
  el.builderFeedback.hidden = false;
  showToast(`${cfg.name} ditambahkan ke keranjang.`);
}

function updateSingleQty(flavorId, delta) {
  const next = Math.max(0, (state.cartSingles[flavorId] || 0) + delta);
  if (next === 0) {
    delete state.cartSingles[flavorId];
  } else {
    state.cartSingles[flavorId] = next;
  }
  renderLookbook();
  renderCart();
}

function openDialog(dialogEl) {
  if (typeof dialogEl.showModal === 'function') {
    if (!dialogEl.open) dialogEl.showModal();
  } else {
    dialogEl.setAttribute('open', '');
  }
}

function closeDialog(dialogEl) {
  if (typeof dialogEl.close === 'function') {
    if (dialogEl.open) dialogEl.close();
  } else {
    dialogEl.removeAttribute('open');
  }
}

/* ==========================================================================
   Events Binding
   ========================================================================== */
function bindEvents() {
  el.btnSize6.addEventListener('click', () => setBoxSize(6));
  el.btnSize12.addEventListener('click', () => setBoxSize(12));

  el.flavorList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-box-action]');
    if (!btn) return;
    const fid = btn.dataset.flavorId;
    const action = btn.dataset.boxAction;
    const total = getBoxTotalSelected();

    if (action === 'inc' && total < state.boxSize) {
      state.boxCounts[fid] = (state.boxCounts[fid] || 0) + 1;
      el.builderFeedback.hidden = true;
      // Find the index of the newly added slot for tactile pop
      let targetIdx = 0;
      for (let i = 0; i < FLAVORS.length; i += 1) {
        targetIdx += state.boxCounts[FLAVORS[i].id] || 0;
        if (FLAVORS[i].id === fid) {
          targetIdx -= 1;
          break;
        }
      }
      renderBuilder([targetIdx]);
    } else if (action === 'dec' && (state.boxCounts[fid] || 0) > 0) {
      state.boxCounts[fid] -= 1;
      el.builderFeedback.hidden = true;
      renderBuilder();
    }
  });

  el.btnAutoFill.addEventListener('click', () => {
    const perFlavor = state.boxSize === 6 ? 1 : 2;
    FLAVORS.forEach((f) => {
      state.boxCounts[f.id] = perFlavor;
    });
    el.builderFeedback.hidden = true;
    const allIndices = Array.from({ length: state.boxSize }, (_, i) => i);
    renderBuilder(allIndices);
    showToast(`Isi otomatis ${BOX_CONFIGS[state.boxSize].name} siap dimasukkan ke keranjang.`);
  });

  el.btnReset.addEventListener('click', () => {
    resetBoxCounts();
    el.builderFeedback.hidden = true;
    renderBuilder();
  });

  el.btnAddBox.addEventListener('click', addCurrentBoxToCart);

  // Lookbook single add & stepper
  el.lookbookRows.addEventListener('click', (e) => {
    const addBtn = e.target.closest('button[data-single-add]');
    if (addBtn) {
      const fid = addBtn.dataset.singleAdd;
      updateSingleQty(fid, 1);
      showToast(`${FLAVOR_MAP[fid].name} ditambahkan ke keranjang.`);
      return;
    }

    const stepBtn = e.target.closest('button[data-single-delta]');
    if (stepBtn) {
      updateSingleQty(stepBtn.dataset.flavorId, Number(stepBtn.dataset.singleDelta));
    }
  });

  // Cart item list actions
  el.cartItemsList.addEventListener('click', (e) => {
    const rmBox = e.target.closest('button[data-remove-box]');
    if (rmBox) {
      state.cartBoxes = state.cartBoxes.filter((b) => b.key !== rmBox.dataset.removeBox);
      renderCart();
      return;
    }

    const rmSingle = e.target.closest('button[data-remove-single]');
    if (rmSingle) {
      delete state.cartSingles[rmSingle.dataset.removeSingle];
      renderLookbook();
      renderCart();
      return;
    }

    const boxStep = e.target.closest('button[data-cart-box-delta]');
    if (boxStep) {
      const key = boxStep.dataset.boxKey;
      const item = state.cartBoxes.find((b) => b.key === key);
      if (!item) return;
      item.qty += Number(boxStep.dataset.cartBoxDelta);
      if (item.qty <= 0) {
        state.cartBoxes = state.cartBoxes.filter((b) => b.key !== key);
      }
      renderCart();
      return;
    }

    const singleStep = e.target.closest('button[data-cart-single-delta]');
    if (singleStep) {
      updateSingleQty(singleStep.dataset.flavorId, Number(singleStep.dataset.cartSingleDelta));
    }
  });

  el.orderName.addEventListener('input', (e) => {
    state.customer.name = e.target.value;
    renderCart();
  });
  el.orderSlot.addEventListener('change', (e) => {
    state.customer.slot = e.target.value;
    renderCart();
  });
  el.orderCard.addEventListener('input', (e) => {
    state.customer.card = e.target.value;
    renderCart();
  });

  // Cart drawer open/close
  el.openCartBtn.addEventListener('click', () => {
    renderCart();
    openDialog(el.cartDrawer);
  });
  el.closeCartBtn.addEventListener('click', () => closeDialog(el.cartDrawer));
  el.cartContinueBtn.addEventListener('click', () => closeDialog(el.cartDrawer));
  el.cartEmptyCta.addEventListener('click', () => closeDialog(el.cartDrawer));
  el.cartDrawer.addEventListener('click', (e) => {
    if (e.target === el.cartDrawer) closeDialog(el.cartDrawer);
  });

  el.cartCheckoutBtn.addEventListener('click', () => {
    if (el.cartCheckoutBtn.disabled) return;
    const url = el.cartCheckoutBtn.dataset.waUrl;
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  });

  // Mobile nav drawer
  el.openMobileNavBtn.addEventListener('click', () => {
    el.openMobileNavBtn.setAttribute('aria-expanded', 'true');
    openDialog(el.mobileDrawer);
  });

  const handleCloseMobileNav = () => {
    el.openMobileNavBtn.setAttribute('aria-expanded', 'false');
    closeDialog(el.mobileDrawer);
  };

  el.closeMobileNavBtn.addEventListener('click', handleCloseMobileNav);
  el.mobileDrawer.addEventListener('close', () => {
    el.openMobileNavBtn.setAttribute('aria-expanded', 'false');
  });
  el.mobileDrawer.addEventListener('click', (e) => {
    if (e.target === el.mobileDrawer || e.target.closest('a')) {
      handleCloseMobileNav();
    }
  });
}

/* ==========================================================================
   GSAP 3 + ScrollTrigger Choreography (Anti-Blank, Reduced-Motion Safe)
   ========================================================================== */
function initMotion() {
  if (!window.gsap || !window.ScrollTrigger) return;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // 1. Hero entrance stagger (runs on load, never leaves elements hidden)
    gsap.from('.hero-anim', {
      y: 18,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    // 2. Subtle scroll parallax on hero visual wrapper (zero edge cropping on 6-macaron row)
    const heroFrame = document.querySelector('.hero-frame');
    if (heroFrame) {
      gsap.fromTo(
        heroFrame,
        { y: -8 },
        {
          y: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: heroFrame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6
          }
        }
      );
    }

    // 3. Staggered editorial lift for Lookbook 01–06 & Info cards (immediateRender: false -> anti-blank!)
    gsap.utils.toArray('.lookbook-row').forEach((row) => {
      const items = row.querySelectorAll('.reveal-item');
      if (!items.length) return;
      gsap.from(items, {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: row,
          start: 'top 86%',
          once: true
        }
      });
    });

    const infoItems = document.querySelectorAll('.info-section .reveal-item');
    if (infoItems.length) {
      gsap.from(infoItems, {
        y: 20,
        opacity: 0,
        duration: 0.52,
        stagger: 0.08,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.info-section',
          start: 'top 84%',
          once: true
        }
      });
    }
  });
}

function init() {
  renderBuilder();
  renderLookbook();
  renderCart();
  bindEvents();
  initMotion();
}

init();
