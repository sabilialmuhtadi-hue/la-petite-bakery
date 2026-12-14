'use strict';

const WA_NUMBER = '6285705061812';
const MIN_SINGLE_QTY = 6;

const BOX_TYPES = {
  petite: { id: 'petite', name: 'Petite Box', capacity: 6, price: 145000, mix: { strawberry: 1, vanilla: 1, chocolate: 1, matcha: 1, pistachio: 1, raspberry: 1 } },
  classic: { id: 'classic', name: 'Classic Box', capacity: 12, price: 280000, mix: { strawberry: 2, vanilla: 2, chocolate: 2, matcha: 2, pistachio: 2, raspberry: 2 } },
  grand: { id: 'grand', name: 'Grand Box', capacity: 24, price: 550000, mix: { strawberry: 4, vanilla: 4, chocolate: 4, matcha: 4, pistachio: 4, raspberry: 4 } }
};

const FLAVORS = [
  {
    id: 'strawberry',
    name: 'Strawberry Delight',
    code: 'STR',
    profile: 'Buah & Floral',
    category: 'buah',
    note: 'Stroberi segar & krim mascarpone',
    price: 25000,
    color: '#E46B84',
    textOnSwatch: '#2D0916',
    image: 'img/macaron-pink.jpg',
    alt: 'Macaron Strawberry Delight merah muda dengan serpihan buah stroberi kering',
    mediaMod: ''
  },
  {
    id: 'vanilla',
    name: 'Vanilla Cream',
    code: 'VAN',
    profile: 'Cokelat & Vanila',
    category: 'cokelat',
    note: 'Ekstrak biji vanila Madagaskar',
    price: 25000,
    color: '#F2DFC4',
    textOnSwatch: '#3A180D',
    image: 'img/macaron-cream.jpg',
    alt: 'Macaron Vanilla Cream berwarna krem gading dengan bintik vanila',
    mediaMod: ''
  },
  {
    id: 'chocolate',
    name: 'Dark Chocolate',
    code: 'CHC',
    profile: 'Cokelat & Vanila',
    category: 'cokelat',
    note: 'Ganache cokelat hitam 70% kakao',
    price: 28000,
    color: '#5A3324',
    textOnSwatch: '#FFF8F9',
    image: 'img/macaron-brown.jpg',
    alt: 'Macaron Dark Chocolate dengan isian ganache cokelat pekat',
    mediaMod: ''
  },
  {
    id: 'matcha',
    name: 'Matcha Green Tea',
    code: 'MTC',
    profile: 'Teh & Kacang',
    category: 'teh',
    note: 'Matcha Uji seimbang & white choco',
    price: 30000,
    color: '#7E9A59',
    textOnSwatch: '#19220D',
    image: 'img/macaron-green.jpg',
    alt: 'Macaron Matcha Green Tea hijau pekat berbalut bubuk matcha',
    mediaMod: ''
  },
  {
    id: 'pistachio',
    name: 'Pistachio Nut',
    code: 'PST',
    profile: 'Teh & Kacang',
    category: 'teh',
    note: 'Praline pistachio panggang gurih',
    price: 32000,
    color: '#A9BA7C',
    textOnSwatch: '#1E270C',
    image: 'img/macaron-pistachio.jpg',
    alt: 'Macaron Pistachio Nut hijau pastel dengan taburan kacang pistachio panggang',
    mediaMod: ''
  },
  {
    id: 'raspberry',
    name: 'Raspberry Rose',
    code: 'RSP',
    profile: 'Buah & Floral',
    category: 'buah',
    note: 'Kompot raspberry & aroma mawar',
    price: 28000,
    color: '#C64572',
    textOnSwatch: '#FFF8F9',
    image: 'img/macaron-raspberry.jpg',
    alt: 'Macaron Raspberry Rose berona beri lembut dengan kelopak bunga dan raspberry segar',
    mediaMod: ''
  }
];

const FLAVOR_BY_ID = Object.fromEntries(FLAVORS.map((f) => [f.id, f]));

const state = {
  boxId: 'petite',
  boxCounts: { strawberry: 0, vanilla: 0, chocolate: 0, matcha: 0, pistachio: 0, raspberry: 0 },
  activeCategory: 'all',
  cartBoxes: [],
  cartSingles: {},
  customer: {
    name: '',
    slot: 'Pagi (09.00–12.00 WIB)',
    card: ''
  }
};

const el = {
  headerCartCount: document.getElementById('header-cart-count'),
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

  builderBoxTitle: document.getElementById('builder-box-title'),
  builderBoxPrice: document.getElementById('builder-box-price'),
  builderCounter: document.getElementById('builder-counter'),
  builderStatusText: document.getElementById('builder-status-text'),
  builderProgressFill: document.getElementById('builder-progress-fill'),
  builderSlots: document.getElementById('builder-slots'),
  builderSummary: document.getElementById('builder-summary'),
  builderFlavorList: document.getElementById('builder-flavor-list'),
  builderAutofillBtn: document.getElementById('builder-autofill-btn'),
  builderResetBtn: document.getElementById('builder-reset-btn'),
  builderAddBtn: document.getElementById('builder-add-btn'),

  catalogGrid: document.getElementById('catalog-grid'),
  toast: document.getElementById('toast')
};

let toastTimer = null;

function formatRupiah(amount) {
  return 'Rp' + Number(amount).toLocaleString('id-ID');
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

function getSelectedBoxConfig() {
  return BOX_TYPES[state.boxId];
}

function resetBoxCounts() {
  Object.keys(state.boxCounts).forEach((k) => {
    state.boxCounts[k] = 0;
  });
}

function renderBuilder() {
  const box = getSelectedBoxConfig();
  const total = getBoxTotalSelected();
  const remaining = box.capacity - total;
  const pct = Math.round((total / box.capacity) * 100);

  el.builderBoxTitle.textContent = `${box.name} (Isi ${box.capacity})`;
  el.builderBoxPrice.textContent = formatRupiah(box.price);
  el.builderCounter.textContent = `${total} / ${box.capacity}`;
  el.builderStatusText.textContent = remaining === 0 ? 'Kotak penuh & siap!' : `Pilih ${remaining} rasa lagi`;
  el.builderProgressFill.style.width = `${pct}%`;

  // Update visual slots
  el.builderSlots.className = `tray-slots tray-slots--${box.capacity}`;
  const filledFlavors = [];
  FLAVORS.forEach((f) => {
    const count = state.boxCounts[f.id] || 0;
    for (let i = 0; i < count; i += 1) {
      filledFlavors.push(f);
    }
  });

  const slotNodes = [];
  for (let i = 0; i < box.capacity; i += 1) {
    const f = filledFlavors[i];
    if (f) {
      slotNodes.push(
        `<div class="tray-slot is-filled" style="--slot-color: ${f.color}; --slot-text: ${f.textOnSwatch}; --slot-ring: rgba(74, 20, 43, 0.35);" aria-label="Slot ${i + 1}: ${f.name}"><span class="tray-slot__code">${f.code}</span></div>`
      );
    } else {
      slotNodes.push(
        `<div class="tray-slot" aria-label="Slot ${i + 1}: kosong"><span class="tray-slot__code">${i + 1}</span></div>`
      );
    }
  }
  el.builderSlots.innerHTML = slotNodes.join('');

  // Read-only summary chips
  const activeChips = FLAVORS.filter((f) => state.boxCounts[f.id] > 0).map(
    (f) => `<span class="summary-chip"><span class="summary-chip__dot" style="background-color: ${f.color};" aria-hidden="true"></span>${f.name} × ${state.boxCounts[f.id]}</span>`
  );
  el.builderSummary.innerHTML = activeChips.length > 0
    ? activeChips.join('')
    : '<span class="tray-summary__empty">Belum ada macaron dipilih di dalam tray.</span>';

  // Flavor picker rows
  el.builderFlavorList.innerHTML = FLAVORS.map((f) => {
    const qty = state.boxCounts[f.id] || 0;
    const disableMinus = qty === 0 ? 'disabled' : '';
    const disablePlus = total >= box.capacity ? 'disabled' : '';
    return `
      <li class="flavor-row">
        <div class="flavor-row__info">
          <span class="flavor-swatch" style="background-color: ${f.color};" aria-hidden="true"></span>
          <div>
            <p class="flavor-row__name">${f.name}</p>
            <p class="flavor-row__note">${f.note} (${f.code})</p>
          </div>
        </div>
        <div class="stepper">
          <button type="button" class="stepper__btn" data-box-delta="-1" data-flavor="${f.id}" aria-label="Kurangi ${f.name} dari kotak" ${disableMinus}>−</button>
          <span class="stepper__qty" aria-label="Jumlah ${f.name}">${qty}</span>
          <button type="button" class="stepper__btn" data-box-delta="1" data-flavor="${f.id}" aria-label="Tambah ${f.name} ke kotak" ${disablePlus}>+</button>
        </div>
      </li>
    `;
  }).join('');

  el.builderAddBtn.disabled = remaining !== 0;
  el.builderAddBtn.textContent = remaining === 0
    ? `Masukkan Kotak ke Keranjang (${formatRupiah(box.price)})`
    : 'Masukkan Kotak ke Keranjang';
}

function renderCatalog() {
  const visible = state.activeCategory === 'all'
    ? FLAVORS
    : FLAVORS.filter((f) => f.category === state.activeCategory);

  el.catalogGrid.innerHTML = visible.map((f) => {
    const qty = state.cartSingles[f.id] || 0;
    const mediaClass = f.mediaMod ? `product-card__media ${f.mediaMod}` : 'product-card__media';
    const actionControl = qty > 0
      ? `
        <div class="stepper card-stepper">
          <button type="button" class="stepper__btn" data-single-delta="-1" data-flavor="${f.id}" aria-label="Kurangi ${f.name} satuan">−</button>
          <span class="stepper__qty" aria-label="Jumlah ${f.name} di keranjang">${qty}</span>
          <button type="button" class="stepper__btn" data-single-delta="1" data-flavor="${f.id}" aria-label="Tambah ${f.name} satuan">+</button>
        </div>
      `
      : `<button type="button" class="btn btn--primary card-add-btn" data-single-add="${f.id}">+ Tambah</button>`;

    return `
      <article class="product-card" data-category="${f.category}">
        <div class="${mediaClass}">
          <img src="${f.image}" alt="${f.alt}" width="800" height="800" loading="lazy" />
          <span class="product-card__swatch-badge">
            <span class="product-card__swatch-dot" style="background-color: ${f.color};" aria-hidden="true"></span>
            ${f.code}
          </span>
        </div>
        <div class="product-card__body">
          <p class="product-card__profile">${f.profile}</p>
          <h3 class="product-card__title">${f.name}</h3>
          <p class="product-card__note">${f.note}</p>
          <div class="product-card__foot">
            <span class="product-card__price">${formatRupiah(f.price)}</span>
            ${actionControl}
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function getCartMetrics() {
  let boxItemCount = 0;
  let boxSubtotal = 0;
  state.cartBoxes.forEach((b) => {
    boxItemCount += b.qty;
    boxSubtotal += b.price * b.qty;
  });

  let singleQty = 0;
  let singleSubtotal = 0;
  Object.entries(state.cartSingles).forEach(([id, qty]) => {
    if (qty > 0 && FLAVOR_BY_ID[id]) {
      singleQty += qty;
      singleSubtotal += FLAVOR_BY_ID[id].price * qty;
    }
  });

  const totalBadgeCount = boxItemCount + singleQty;
  const subtotal = boxSubtotal + singleSubtotal;
  const needsMoreSingles = singleQty > 0 && singleQty < MIN_SINGLE_QTY;
  const missingSingles = needsMoreSingles ? MIN_SINGLE_QTY - singleQty : 0;
  const canCheckout = (boxItemCount > 0 || singleQty >= MIN_SINGLE_QTY) && !needsMoreSingles;

  return { boxItemCount, singleQty, totalBadgeCount, subtotal, needsMoreSingles, missingSingles, canCheckout };
}

function buildWhatsAppMessage(metrics) {
  const lines = ['Halo La Petite Bakery (Demo Alur Developer), saya ingin memesan:'];

  state.cartBoxes.forEach((boxItem, idx) => {
    const chipsText = Object.entries(boxItem.flavors)
      .filter(([, q]) => q > 0)
      .map(([fid, q]) => `${FLAVOR_BY_ID[fid].name} ×${q}`)
      .join(', ');
    lines.push(`${idx + 1}. ${boxItem.name} (Isi ${boxItem.capacity}) × ${boxItem.qty} — ${formatRupiah(boxItem.price * boxItem.qty)}`);
    lines.push(`   Rasa: ${chipsText}`);
  });

  const singleEntries = Object.entries(state.cartSingles).filter(([, q]) => q > 0);
  if (singleEntries.length > 0) {
    lines.push('Macaron Satuan:');
    singleEntries.forEach(([fid, q]) => {
      const f = FLAVOR_BY_ID[fid];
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
  el.headerCartCount.textContent = String(metrics.totalBadgeCount);

  const hasItems = state.cartBoxes.length > 0 || metrics.singleQty > 0;
  el.cartEmptyState.hidden = hasItems;
  el.cartFilledState.hidden = !hasItems;
  el.cartFooter.hidden = !hasItems;

  if (!hasItems) {
    el.cartItemSummary.textContent = 'Belum ada item';
    return;
  }

  el.cartItemSummary.textContent = `${state.cartBoxes.length} paket box · ${metrics.singleQty} macaron satuan`;

  const boxRows = state.cartBoxes.map((boxItem, idx) => {
    const chipsHtml = Object.entries(boxItem.flavors)
      .filter(([, q]) => q > 0)
      .map(([fid, q]) => {
        const f = FLAVOR_BY_ID[fid];
        return `<li class="cart-flavor-chip"><span class="cart-flavor-chip__dot" style="background-color: ${f.color};" aria-hidden="true"></span>${f.name} × ${q}</li>`;
      })
      .join('');

    return `
      <li class="cart-item" data-cart-type="box" data-box-key="${boxItem.key}">
        <div class="cart-item__top">
          <div>
            <p class="cart-item__name">${boxItem.name} #${idx + 1}</p>
            <p class="cart-item__meta">Isi ${boxItem.capacity} pcs · ${formatRupiah(boxItem.price)}/box</p>
          </div>
          <button type="button" class="cart-item__remove" data-remove-box="${boxItem.key}" aria-label="Hapus ${boxItem.name}">Hapus</button>
        </div>
        <ul class="cart-flavor-chips" aria-label="Rincian rasa di dalam box">${chipsHtml}</ul>
        <div class="cart-item__bottom">
          <div class="stepper">
            <button type="button" class="stepper__btn" data-cart-box-delta="-1" data-box-key="${boxItem.key}" aria-label="Kurangi jumlah ${boxItem.name}">−</button>
            <span class="stepper__qty">${boxItem.qty}</span>
            <button type="button" class="stepper__btn" data-cart-box-delta="1" data-box-key="${boxItem.key}" aria-label="Tambah jumlah ${boxItem.name}">+</button>
          </div>
          <span class="cart-item__line-total">${formatRupiah(boxItem.price * boxItem.qty)}</span>
        </div>
      </li>
    `;
  });

  const singleRows = Object.entries(state.cartSingles)
    .filter(([, qty]) => qty > 0)
    .map(([fid, qty]) => {
      const f = FLAVOR_BY_ID[fid];
      return `
        <li class="cart-item" data-cart-type="single" data-flavor="${fid}">
          <div class="cart-item__top">
            <div>
              <p class="cart-item__name">${f.name} (Satuan)</p>
              <p class="cart-item__meta">${formatRupiah(f.price)}/pcs · ${f.profile}</p>
            </div>
            <button type="button" class="cart-item__remove" data-remove-single="${fid}" aria-label="Hapus ${f.name} satuan">Hapus</button>
          </div>
          <div class="cart-item__bottom">
            <div class="stepper">
              <button type="button" class="stepper__btn" data-cart-single-delta="-1" data-flavor="${fid}" aria-label="Kurangi qty ${f.name}">−</button>
              <span class="stepper__qty">${qty}</span>
              <button type="button" class="stepper__btn" data-cart-single-delta="1" data-flavor="${fid}" aria-label="Tambah qty ${f.name}">+</button>
            </div>
            <span class="cart-item__line-total">${formatRupiah(f.price * qty)}</span>
          </div>
        </li>
      `;
    });

  el.cartItemsList.innerHTML = [...boxRows, ...singleRows].join('');

  // Min 6 pcs validation banner
  if (metrics.needsMoreSingles) {
    el.cartMinRule.hidden = false;
    el.cartMinRuleText.textContent = `Tambah ${metrics.missingSingles} macaron satuan lagi untuk mencapai minimal 6 pcs, atau pilih Paket Box.`;
    el.cartMinRuleFill.style.width = `${Math.round((metrics.singleQty / MIN_SINGLE_QTY) * 100)}%`;
  } else {
    el.cartMinRule.hidden = true;
  }

  el.cartSubtotalValue.textContent = formatRupiah(metrics.subtotal);

  const message = buildWhatsAppMessage(metrics);
  el.cartWaPreview.textContent = message;

  const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  el.cartCheckoutBtn.dataset.waUrl = waUrl;
  el.cartCheckoutBtn.disabled = !metrics.canCheckout;
}

function addCurrentBoxToCart() {
  const box = getSelectedBoxConfig();
  if (getBoxTotalSelected() !== box.capacity) return;

  const flavorSnapshot = { ...state.boxCounts };
  const sig = `${box.id}:${FLAVORS.map((f) => `${f.id}=${flavorSnapshot[f.id] || 0}`).join(',')}`;
  const existing = state.cartBoxes.find((item) => item.key === sig);

  if (existing) {
    existing.qty += 1;
  } else {
    state.cartBoxes.push({
      key: sig,
      boxId: box.id,
      name: box.name,
      capacity: box.capacity,
      price: box.price,
      flavors: flavorSnapshot,
      qty: 1
    });
  }

  resetBoxCounts();
  renderBuilder();
  renderCart();
  showToast(`${box.name} ditambahkan ke keranjang.`);
}

function updateSingleQty(flavorId, delta) {
  const next = Math.max(0, (state.cartSingles[flavorId] || 0) + delta);
  if (next === 0) {
    delete state.cartSingles[flavorId];
  } else {
    state.cartSingles[flavorId] = next;
  }
  renderCatalog();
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

function bindEvents() {
  // Box size tabs
  document.querySelectorAll('.pill-tab[data-box-id]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const nextId = tab.dataset.boxId;
      if (!BOX_TYPES[nextId] || state.boxId === nextId) return;
      state.boxId = nextId;
      resetBoxCounts();
      document.querySelectorAll('.pill-tab[data-box-id]').forEach((t) => {
        const active = t.dataset.boxId === nextId;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderBuilder();
    });
  });

  // Builder flavor steppers
  el.builderFlavorList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-box-delta]');
    if (!btn) return;
    const fid = btn.dataset.flavor;
    const delta = Number(btn.dataset.boxDelta);
    const box = getSelectedBoxConfig();
    const total = getBoxTotalSelected();
    const curr = state.boxCounts[fid] || 0;
    if (delta > 0 && total < box.capacity) {
      state.boxCounts[fid] = curr + 1;
      renderBuilder();
    } else if (delta < 0 && curr > 0) {
      state.boxCounts[fid] = curr - 1;
      renderBuilder();
    }
  });

  el.builderAutofillBtn.addEventListener('click', () => {
    const box = getSelectedBoxConfig();
    state.boxCounts = { ...box.mix };
    renderBuilder();
    showToast(`Mix favorit ${box.name} siap dimasukkan ke keranjang.`);
  });

  el.builderResetBtn.addEventListener('click', () => {
    resetBoxCounts();
    renderBuilder();
  });

  el.builderAddBtn.addEventListener('click', addCurrentBoxToCart);

  // Catalog filter pills
  document.querySelectorAll('.filter-pill[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      state.activeCategory = cat;
      document.querySelectorAll('.filter-pill[data-filter]').forEach((b) => {
        const active = b.dataset.filter === cat;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderCatalog();
    });
  });

  // Catalog add / qty steppers
  el.catalogGrid.addEventListener('click', (e) => {
    const addBtn = e.target.closest('button[data-single-add]');
    if (addBtn) {
      const fid = addBtn.dataset.singleAdd;
      updateSingleQty(fid, 1);
      showToast(`${FLAVOR_BY_ID[fid].name} ditambahkan ke keranjang.`);
      return;
    }

    const stepBtn = e.target.closest('button[data-single-delta]');
    if (stepBtn) {
      const fid = stepBtn.dataset.flavor;
      const delta = Number(stepBtn.dataset.singleDelta);
      updateSingleQty(fid, delta);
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
      renderCatalog();
      renderCart();
      return;
    }

    const boxStep = e.target.closest('button[data-cart-box-delta]');
    if (boxStep) {
      const key = boxStep.dataset.boxKey;
      const delta = Number(boxStep.dataset.cartBoxDelta);
      const item = state.cartBoxes.find((b) => b.key === key);
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) {
        state.cartBoxes = state.cartBoxes.filter((b) => b.key !== key);
      }
      renderCart();
      return;
    }

    const singleStep = e.target.closest('button[data-cart-single-delta]');
    if (singleStep) {
      const fid = singleStep.dataset.flavor;
      const delta = Number(singleStep.dataset.cartSingleDelta);
      updateSingleQty(fid, delta);
    }
  });

  // Cart note inputs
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

  // Cart modal open/close & checkout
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

function init() {
  renderBuilder();
  renderCatalog();
  renderCart();
  bindEvents();
}

init();
