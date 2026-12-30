/* ==========================================================================
   DailyPure — Family Buffalo Milk Storefront (Only Pincode 523230 · ₹80 / L)
   Aunty, Uncle & Brother · Direct Morning & Evening House Delivery
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'dailypure_523230_v1';
  const SERVICE_PINCODE = '523230';
  const FREE_DELIVERY_THRESHOLD = 160; // 2 L+
  const DELIVERY_FEE = 20;
  const BOTTLE_DEPOSIT = 30;
  const SUB_DISCOUNT = 0.15;

  const PROMO_CODES = {
    FRESH15: { type: 'percent', value: 0.15, label: '15% off your order' },
    MORNING50: { type: 'fixed', value: 50, minSubtotal: 250, label: '₹50 off orders over ₹250' }
  };

  // Only pure fresh buffalo milk — flat ₹80 / litre
  const PRODUCTS = [
    {
      id: 'fresh-milk-250ml',
      short: '250 ml',
      name: 'Buffalo Milk — 250 ml',
      sizeLabel: '250 ml glass bottle',
      price: 20,
      ml: 250,
      fillTranslateY: 170,
      serving: '~1 rich glass',
      note: 'Fresh buffalo milk · Ideal for tea & coffee',
      image: 'assets/milk-skim.jpg'
    },
    {
      id: 'fresh-milk-500ml',
      short: '500 ml',
      name: 'Buffalo Milk — 500 ml',
      sizeLabel: '500 ml glass bottle',
      price: 40,
      ml: 500,
      fillTranslateY: 118,
      serving: '~2 creamy glasses',
      note: 'Half litre · Perfect for daily home use',
      image: 'assets/milk-a2.jpg'
    },
    {
      id: 'fresh-milk-750ml',
      short: '750 ml',
      name: 'Buffalo Milk — 750 ml',
      sizeLabel: '750 ml glass bottle',
      price: 60,
      ml: 750,
      fillTranslateY: 66,
      serving: '~3 creamy glasses',
      note: 'Three-quarter litre · Thick natural malai',
      image: 'assets/milk-duo.jpg'
    },
    {
      id: 'fresh-milk-1l',
      short: '1 Litre',
      name: 'Buffalo Milk — 1 Litre',
      sizeLabel: '1 L glass bottle',
      price: 80,
      ml: 1000,
      fillTranslateY: 12,
      serving: '~4 full glasses',
      note: 'Thick natural malai · Fresh buffalo milk',
      image: 'assets/milk-whole.jpg'
    }
  ];

  // App State
  const defaultState = { cart: [], returnBottles: true, promoCode: '', orders: [] };
  let state = loadState();

  // Interactive Bottle Studio state
  let selectedId = 'fresh-milk-1l';
  let selectedShift = 'Morning'; // 'Morning' | 'Evening' | 'Morning & Evening'
  let selectedShiftMult = 1; // 1 for Morning/Evening, 2 for Both
  let selectedMode = 'once'; // 'once' | 'sub'
  let selectedCadence = 'One-time';
  let selectedQty = 1;

  // Helpers
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const getProduct = (id) => PRODUCTS.find((p) => p.id === id);

  function money(n) {
    const num = Number(n || 0);
    const hasCents = Math.abs(num - Math.round(num)) > 0.004;
    return `₹${num.toLocaleString('en-IN', {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: hasCents ? 2 : 0
    })}`;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      return {
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        returnBottles: typeof parsed.returnBottles === 'boolean' ? parsed.returnBottles : true,
        promoCode: typeof parsed.promoCode === 'string' ? parsed.promoCode : '',
        orders: Array.isArray(parsed.orders) ? parsed.orders : []
      };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function showToast(msg, type = 'default') {
    const region = $('#toastRegion');
    const el = document.createElement('div');
    el.className = `toast ${type === 'success' ? 'toast-success' : ''}`;
    el.textContent = msg;
    region.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2400);
  }

  /* --------------------------------------------------------------------------
     Interactive Bottle Pour Studio
     -------------------------------------------------------------------------- */
  function renderStudio(animateCap = false) {
    const p = getProduct(selectedId) || PRODUCTS[3];
    const unit = selectedMode === 'sub' ? p.price * (1 - SUB_DISCOUNT) : p.price;
    const totalBottles = selectedQty * selectedShiftMult;
    const total = unit * totalBottles;

    const levelGroup = $('#milkLevelGroup');
    if (levelGroup) levelGroup.style.transform = `translateY(${p.fillTranslateY}px)`;

    if (animateCap) {
      const cap = $('#bottleCap');
      cap.classList.add('pop');
      setTimeout(() => cap.classList.remove('pop'), 320);
    }

    $$('#tickMarks .tick').forEach((tick) => {
      tick.classList.toggle('active', Number(tick.dataset.tick) === p.ml);
    });

    $('#stageServingTag').textContent = p.serving;
    $('#stageVolumeTitle').textContent = p.short;
    $('#stageVolumeNote').textContent = p.note;

    const badgeText = selectedShift === 'Morning'
      ? 'Morning · 5:30–7:30 AM'
      : selectedShift === 'Evening'
        ? 'Evening · 5:30–7:30 PM'
        : 'AM & PM · 2× Daily';
    $('#stageTimeBadge').textContent = badgeText;

    $$('#sizeGrid .size-tile').forEach((btn) => {
      const active = btn.dataset.sizeId === p.id;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
      const base = Number(btn.querySelector('.tile-price').dataset.base);
      btn.querySelector('.tile-price').textContent = money(selectedMode === 'sub' ? base * (1 - SUB_DISCOUNT) : base);
    });

    $$('#shiftGrid .shift-pill').forEach((pill) => {
      const active = pill.dataset.shift === selectedShift;
      pill.classList.toggle('active', active);
      pill.setAttribute('aria-checked', String(active));
    });

    $$('#rhythmGrid .rhythm-pill').forEach((pill) => {
      const active = pill.dataset.mode === selectedMode && pill.dataset.cadence === selectedCadence;
      pill.classList.toggle('active', active);
      pill.setAttribute('aria-checked', String(active));
    });

    $('#pourQtyVal').textContent = selectedQty;
    $('#pourTotalPrice').textContent = money(total);
    const rateLabel = selectedMode === 'sub' ? `₹68 / L · ${selectedCadence} (-15%)` : '₹80 / litre';
    $('#pourPriceHint').textContent = selectedShiftMult === 2
      ? `${rateLabel} · ${selectedQty} AM + ${selectedQty} PM`
      : `${rateLabel} · ${selectedShift} drop`;
    $('#pourAddBtn').textContent = `Add to Bag · ${money(total)}`;
  }

  function renderQuickStrip() {
    $('#quickStrip').innerHTML = PRODUCTS.map((p) => `
      <div class="quick-card">
        <div>
          <strong>${p.short}</strong>
          <span>${money(p.price)} &middot; AM or PM in 523230</span>
        </div>
        <button type="button" class="quick-add-btn" data-quick-add="${p.id}" aria-label="Quick add ${p.name}">+</button>
      </div>
    `).join('');
  }

  /* --------------------------------------------------------------------------
     Cart & Totals
     -------------------------------------------------------------------------- */
  function computeCartTotals() {
    let subtotal = 0;
    let totalBottles = 0;

    state.cart.forEach((item) => {
      const unit = item.mode === 'sub' ? item.basePrice * (1 - SUB_DISCOUNT) : item.basePrice;
      subtotal += unit * item.qty;
      totalBottles += item.qty;
    });

    let discount = 0;
    if (state.promoCode && PROMO_CODES[state.promoCode]) {
      const promo = PROMO_CODES[state.promoCode];
      if (promo.type === 'percent') discount = subtotal * promo.value;
      else if (promo.type === 'fixed' && subtotal >= (promo.minSubtotal || 0)) discount = promo.value;
    }

    const discountedSub = Math.max(0, subtotal - discount);
    const deposit = state.returnBottles ? 0 : totalBottles * BOTTLE_DEPOSIT;
    const delivery = state.cart.length === 0 ? 0 : discountedSub >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const total = discountedSub + deposit + delivery;

    return { subtotal, discount, discountedSub, deposit, delivery, total, totalBottles };
  }

  const cartItemCount = () => state.cart.reduce((s, i) => s + i.qty, 0);

  function addToCart(productId, qty = 1, mode = 'once', meta = 'Morning') {
    const p = getProduct(productId);
    if (!p) return;
    const key = `${productId}__${mode}__${meta}`;
    const existing = state.cart.find((i) => i.key === key);
    if (existing) existing.qty += qty;
    else state.cart.push({ key, productId, sizeLabel: p.sizeLabel, basePrice: p.price, qty, mode, meta });
    saveState();
    updateCartUI();
    showToast(`Added ${qty}× ${p.short} (${meta})`, 'success');
  }

  function updateItemQty(key, delta) {
    const idx = state.cart.findIndex((i) => i.key === key);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
    saveState();
    updateCartUI();
  }

  function removeItem(key) {
    state.cart = state.cart.filter((i) => i.key !== key);
    saveState();
    updateCartUI();
  }

  function toggleCartItemMode(key) {
    const item = state.cart.find((i) => i.key === key);
    if (!item) return;
    const nextMode = item.mode === 'sub' ? 'once' : 'sub';
    const nextKey = `${item.productId}__${nextMode}__${item.meta || ''}`;
    const dup = state.cart.find((i) => i.key === nextKey && i !== item);
    if (dup) {
      dup.qty += item.qty;
      state.cart = state.cart.filter((i) => i !== item);
    } else {
      item.mode = nextMode;
      item.key = nextKey;
    }
    saveState();
    updateCartUI();
  }

  function updateCartUI() {
    const count = cartItemCount();
    $('#cartCount').textContent = count;
    $('#cartSubtitle').textContent = `${count} ${count === 1 ? 'bottle' : 'bottles'} · 523230`;

    const ordersBadge = $('#ordersBadge');
    if (state.orders.length > 0) {
      ordersBadge.textContent = state.orders.length;
      ordersBadge.classList.remove('hidden');
    } else {
      ordersBadge.classList.add('hidden');
    }

    const totals = computeCartTotals();
    const remain = Math.max(0, FREE_DELIVERY_THRESHOLD - totals.discountedSub);
    $('#shippingMeterFill').style.width = `${Math.min(100, (totals.discountedSub / FREE_DELIVERY_THRESHOLD) * 100)}%`;
    $('#shippingMeterText').innerHTML = count === 0
      ? `Free delivery in 523230 from <strong>${money(FREE_DELIVERY_THRESHOLD)}</strong> (2 L)`
      : remain > 0
        ? `Add <strong>${money(remain)}</strong> more for free delivery`
        : `Unlocked! <strong>Free doorstep delivery in 523230</strong>`;

    const body = $('#cartBody');
    const footer = $('#cartFooter');

    if (count === 0) {
      body.innerHTML = `
        <div class="cart-empty">
          <h4>Your milk bag is empty</h4>
          <p>Fresh buffalo milk morning &amp; evening at ₹80/L — exclusively for homes in 523230.</p>
          <a href="#order" class="btn btn-primary" id="cartEmptyOrderBtn">Pour Your Bottle</a>
        </div>
      `;
      footer.classList.add('hidden');
      const btn = $('#cartEmptyOrderBtn');
      if (btn) btn.addEventListener('click', closeCart);
      return;
    }

    footer.classList.remove('hidden');
    body.innerHTML = state.cart.map((item) => {
      const p = getProduct(item.productId);
      const unitPrice = item.mode === 'sub' ? item.basePrice * (1 - SUB_DISCOUNT) : item.basePrice;
      return `
        <div class="cart-item">
          <img src="${p ? p.image : 'assets/milk-whole.jpg'}" alt="${p ? p.name : 'Buffalo Milk'}" width="68" height="68" />
          <div class="cart-item-info">
            <div class="cart-item-top">
              <strong>${p ? p.name : item.productId}</strong>
              <button type="button" class="remove-item-btn" data-remove="${item.key}">Remove</button>
            </div>
            <span class="cart-item-meta">${item.sizeLabel}${item.meta ? ` · ${item.meta}` : ''}</span>
            <div class="cart-item-bottom">
              <div class="qty-stepper">
                <button type="button" data-cart-dec="${item.key}" aria-label="Decrease">&minus;</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-inc="${item.key}" aria-label="Increase">+</button>
              </div>
              <strong>${money(unitPrice * item.qty)}</strong>
            </div>
            <button type="button" class="mode-switch-link" data-mode-toggle="${item.key}">
              ${item.mode === 'sub' ? 'Plan (-15%) · Switch to one-time' : 'Switch to Plan & Save 15%'}
            </button>
          </div>
        </div>
      `;
    }).join('');

    $('#returnBottlesCheckbox').checked = state.returnBottles;
    $('#cartSubtotal').textContent = money(totals.subtotal);
    $('#cartDiscountRow').classList.toggle('hidden', totals.discount <= 0);
    $('#cartDiscountVal').textContent = `-${money(totals.discount)}`;
    $('#cartDepositRow').classList.toggle('hidden', totals.deposit <= 0);
    $('#cartDepositVal').textContent = money(totals.deposit);
    $('#cartDeliveryVal').textContent = totals.delivery === 0 ? 'Free' : money(totals.delivery);
    $('#cartTotal').textContent = money(totals.total);
  }

  /* --------------------------------------------------------------------------
     Drawers & Modals
     -------------------------------------------------------------------------- */
  const openCart = () => {
    $('#cartBackdrop').classList.remove('hidden');
    $('#cartDrawer').classList.add('open');
    $('#cartDrawer').setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  };
  const closeCart = () => {
    $('#cartBackdrop').classList.add('hidden');
    $('#cartDrawer').classList.remove('open');
    $('#cartDrawer').setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  };
  const openMobileMenu = () => {
    $('#mobileNavBackdrop').classList.remove('hidden');
    $('#mobileNavDrawer').classList.add('open');
    $('#mobileNavDrawer').setAttribute('aria-hidden', 'false');
    $('#mobileMenuBtn').setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
  };
  const closeMobileMenu = () => {
    $('#mobileNavBackdrop').classList.add('hidden');
    $('#mobileNavDrawer').classList.remove('open');
    $('#mobileNavDrawer').setAttribute('aria-hidden', 'true');
    $('#mobileMenuBtn').setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
  };

  function openCheckout() {
    if (state.cart.length === 0) return;
    closeCart();
    $('#checkoutFormView').classList.remove('hidden');
    $('#checkoutConfirmView').classList.add('hidden');
    $('#checkoutError').classList.add('hidden');
    $('#coZip').value = SERVICE_PINCODE;

    const totals = computeCartTotals();
    $('#coSummaryItems').innerHTML = state.cart.map((i) => {
      const p = getProduct(i.productId);
      const unit = i.mode === 'sub' ? i.basePrice * (1 - SUB_DISCOUNT) : i.basePrice;
      return `<div class="co-line"><span>${i.qty}&times; ${p ? p.short : i.productId} (${i.meta || 'Morning'})</span><strong>${money(unit * i.qty)}</strong></div>`;
    }).join('');
    $('#coSummaryTotals').innerHTML = `
      <div class="total-row"><span>Subtotal</span><span>${money(totals.subtotal)}</span></div>
      ${totals.discount > 0 ? `<div class="total-row"><span>Discount (${state.promoCode})</span><span class="discount-val">-${money(totals.discount)}</span></div>` : ''}
      ${totals.deposit > 0 ? `<div class="total-row"><span>Bottle Deposit</span><span>${money(totals.deposit)}</span></div>` : ''}
      <div class="total-row"><span>Delivery (523230)</span><span>${totals.delivery === 0 ? 'Free' : money(totals.delivery)}</span></div>
      <div class="total-row grand"><strong>Total Due</strong><strong>${money(totals.total)}</strong></div>
    `;
    $('#checkoutBackdrop').classList.remove('hidden');
    document.body.classList.add('no-scroll');
  }
  const closeCheckout = () => {
    $('#checkoutBackdrop').classList.add('hidden');
    document.body.classList.remove('no-scroll');
  };

  function openOrders() {
    const el = $('#ordersList');
    if (state.orders.length === 0) {
      el.innerHTML = `<div class="cart-empty"><h4>No past orders yet</h4><p>Your family milk orders in 523230 will appear here for one-tap reordering.</p></div>`;
    } else {
      el.innerHTML = state.orders.map((ord) => `
        <div class="order-card">
          <div class="order-card-top">
            <span class="order-id">${ord.id}</span>
            <span class="order-date">${ord.date} &middot; ${ord.slot}</span>
          </div>
          <p class="order-items-txt">${ord.items.map((i) => `${i.qty}× ${i.short}`).join(', ')}</p>
          <div class="order-card-bottom">
            <strong>${money(ord.total)} <small style="font-weight:500;color:var(--ink-muted)">(${ord.payment})</small></strong>
            <button type="button" class="btn btn-secondary btn-sm" data-reorder="${ord.id}">Reorder</button>
          </div>
        </div>
      `).join('');
    }
    $('#ordersBackdrop').classList.remove('hidden');
    document.body.classList.add('no-scroll');
  }
  const closeOrders = () => {
    $('#ordersBackdrop').classList.add('hidden');
    document.body.classList.remove('no-scroll');
  };

  function updateHeroCutoff() {
    const el = $('#heroCutoffText');
    if (!el) return;
    const h = new Date().getHours();
    if (h < 6) {
      el.innerHTML = 'Next drop: <strong>Today Morning, 5:30 AM</strong>';
    } else if (h < 17) {
      el.innerHTML = 'Next drop: <strong>Today Evening, 5:30 PM</strong>';
    } else {
      el.innerHTML = 'Next drop: <strong>Tomorrow Morning, 5:30 AM</strong>';
    }
  }

  function checkZipCode(raw) {
    const res = $('#zipResult');
    res.classList.remove('hidden', 'ok', 'err');
    const cleaned = raw.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleaned)) {
      res.innerHTML = 'Please enter a valid <strong>6-digit pincode</strong>.';
      res.classList.add('err');
      return;
    }
    if (cleaned === SERVICE_PINCODE) {
      res.innerHTML = `<strong>Yes! We deliver directly to your house in 523230.</strong> Fresh buffalo milk arrives <strong>Morning (5:30–7:30 AM)</strong> &amp; <strong>Evening (5:30–7:30 PM)</strong> straight from our family buffaloes.`;
      res.classList.add('ok');
    } else {
      res.innerHTML = `<strong>Sorry, we currently supply only in pincode 523230.</strong> Because our Aunty, Uncle &amp; Brother deliver personally morning and evening directly from the buffaloes, we keep our route limited to <strong>523230</strong>.`;
      res.classList.add('err');
    }
  }

  function handleOrderSubmit(e) {
    e.preventDefault();
    const err = $('#checkoutError');
    err.classList.add('hidden');
    const name = $('#coName').value.trim();
    const phone = $('#coPhone').value.trim();
    const address = $('#coAddress').value.trim();
    const city = $('#coCity').value.trim();
    const zip = $('#coZip').value.trim().replace(/\s+/g, '');
    const slot = document.querySelector('input[name="coSlot"]:checked').value;
    const payment = document.querySelector('input[name="coPay"]:checked').value;

    if (!name || !phone || !address || !city || !zip) {
      err.textContent = 'Please complete all required fields marked with *.';
      err.classList.remove('hidden');
      return;
    }

    if (zip !== SERVICE_PINCODE) {
      err.textContent = 'Sorry! We only supply fresh buffalo milk inside pincode 523230.';
      err.classList.remove('hidden');
      return;
    }

    const totals = computeCartTotals();
    const orderId = `DP-${Math.floor(100000 + Math.random() * 899999)}`;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const record = {
      id: orderId,
      date: dateStr,
      name,
      address: `${address}, ${city} — ${zip}`,
      slot,
      payment,
      total: totals.total,
      items: state.cart.map((i) => {
        const p = getProduct(i.productId);
        return { productId: i.productId, short: p ? p.short : i.productId, qty: i.qty, mode: i.mode, meta: i.meta || '' };
      })
    };

    state.orders.unshift(record);
    state.cart = [];
    state.promoCode = '';
    saveState();
    updateCartUI();

    $('#receiptCard').innerHTML = `
      <div class="co-line"><span>Order ID</span><strong>${orderId}</strong></div>
      <div class="co-line"><span>Name</span><strong>${name}</strong></div>
      <div class="co-line"><span>Address</span><strong>${address}, ${city} — ${zip}</strong></div>
      <div class="co-line"><span>Delivery Slot</span><strong>${slot}</strong></div>
      <div class="co-line"><span>Payment</span><strong>${payment}</strong></div>
      <hr style="border:0;border-top:1px solid var(--border);margin:4px 0" />
      ${record.items.map((i) => `<div class="co-line"><span>${i.qty}&times; Buffalo Milk (${i.short})</span><strong>${i.meta || (i.mode === 'sub' ? 'Plan' : 'Once')}</strong></div>`).join('')}
      <hr style="border:0;border-top:1px solid var(--border);margin:4px 0" />
      <div class="co-line" style="font-size:1.08rem"><strong>Total</strong><strong>${money(record.total)}</strong></div>
    `;
    $('#confirmSubtext').textContent = `Thank you, ${name}! Our brother will bring your fresh buffalo milk straight to your door (${slot}).`;
    $('#checkoutFormView').classList.add('hidden');
    $('#checkoutConfirmView').classList.remove('hidden');
    showToast(`Order ${orderId} confirmed!`, 'success');
  }

  /* --------------------------------------------------------------------------
     Events
     -------------------------------------------------------------------------- */
  function bindEvents() {
    window.addEventListener('scroll', () => {
      $('#siteHeader').classList.toggle('scrolled', window.scrollY > 12);
    }, { passive: true });
    $('#currentYear').textContent = new Date().getFullYear();

    $('#sizeGrid').addEventListener('click', (e) => {
      const tile = e.target.closest('.size-tile');
      if (!tile) return;
      selectedId = tile.dataset.sizeId;
      renderStudio(true);
    });

    $('#shiftGrid').addEventListener('click', (e) => {
      const pill = e.target.closest('.shift-pill');
      if (!pill) return;
      selectedShift = pill.dataset.shift;
      selectedShiftMult = Number(pill.dataset.mult);
      renderStudio(false);
    });

    $('#rhythmGrid').addEventListener('click', (e) => {
      const pill = e.target.closest('.rhythm-pill');
      if (!pill) return;
      selectedMode = pill.dataset.mode;
      selectedCadence = pill.dataset.cadence;
      renderStudio(false);
    });

    $('#pourDec').addEventListener('click', () => { selectedQty = Math.max(1, selectedQty - 1); renderStudio(false); });
    $('#pourInc').addEventListener('click', () => { selectedQty = Math.min(20, selectedQty + 1); renderStudio(false); });

    $('#pourAddBtn').addEventListener('click', () => {
      const label = selectedMode === 'sub' ? `${selectedShift} · ${selectedCadence}` : selectedShift;
      addToCart(selectedId, selectedQty * selectedShiftMult, selectedMode, label);
      openCart();
    });

    $('#quickStrip').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-quick-add]');
      if (!btn) return;
      selectedId = btn.dataset.quickAdd;
      renderStudio(true);
      addToCart(selectedId, 1, 'once', selectedShift);
    });

    $$('[data-jump-size]').forEach((a) => {
      a.addEventListener('click', () => { selectedId = a.dataset.jumpSize; renderStudio(true); });
    });

    $('#mobileMenuBtn').addEventListener('click', openMobileMenu);
    $('#mobileNavClose').addEventListener('click', closeMobileMenu);
    $('#mobileNavBackdrop').addEventListener('click', closeMobileMenu);
    $$('.mobile-nav-links a, .mobile-nav-footer a').forEach((a) => a.addEventListener('click', closeMobileMenu));

    $('#cartOpenBtn').addEventListener('click', openCart);
    $('#cartCloseBtn').addEventListener('click', closeCart);
    $('#cartBackdrop').addEventListener('click', closeCart);
    $('#cartBody').addEventListener('click', (e) => {
      const inc = e.target.closest('[data-cart-inc]');
      const dec = e.target.closest('[data-cart-dec]');
      const rem = e.target.closest('[data-remove]');
      const tog = e.target.closest('[data-mode-toggle]');
      if (inc) updateItemQty(inc.dataset.cartInc, 1);
      else if (dec) updateItemQty(dec.dataset.cartDec, -1);
      else if (rem) removeItem(rem.dataset.remove);
      else if (tog) toggleCartItemMode(tog.dataset.modeToggle);
    });
    $('#returnBottlesCheckbox').addEventListener('change', (e) => {
      state.returnBottles = e.target.checked;
      saveState();
      updateCartUI();
    });

    $('#promoForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = $('#promoInput').value.trim().toUpperCase();
      const status = $('#promoStatus');
      status.classList.remove('hidden', 'ok', 'err');
      if (!code) { state.promoCode = ''; saveState(); updateCartUI(); status.classList.add('hidden'); return; }
      const rule = PROMO_CODES[code];
      if (!rule) { status.textContent = 'Invalid code. Try FRESH15 or MORNING50.'; status.classList.add('err'); return; }
      const totals = computeCartTotals();
      if (rule.minSubtotal && totals.subtotal < rule.minSubtotal) { status.textContent = `Add ${money(rule.minSubtotal - totals.subtotal)} more for ${code}.`; status.classList.add('err'); return; }
      state.promoCode = code;
      saveState();
      updateCartUI();
      status.textContent = `Applied ${code}: ${rule.label}`;
      status.classList.add('ok');
      showToast(`Promo ${code} applied!`, 'success');
    });

    $('#ordersOpenBtn').addEventListener('click', openOrders);
    $('#ordersCloseBtn').addEventListener('click', closeOrders);
    $('#ordersBackdrop').addEventListener('click', (e) => { if (e.target === $('#ordersBackdrop')) closeOrders(); });
    $('#ordersList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-reorder]');
      if (!btn) return;
      const ord = state.orders.find((o) => o.id === btn.dataset.reorder);
      if (!ord) return;
      ord.items.forEach((i) => addToCart(i.productId, i.qty, i.mode, i.meta || 'Morning'));
      closeOrders();
      openCart();
    });

    $('#proceedCheckoutBtn').addEventListener('click', openCheckout);
    $('#checkoutCloseBtn').addEventListener('click', closeCheckout);
    $('#checkoutBackdrop').addEventListener('click', (e) => { if (e.target === $('#checkoutBackdrop')) closeCheckout(); });
    $$('input[name="coPay"]').forEach((r) => r.addEventListener('change', () => {
      $('#cardFieldsBox').classList.toggle('hidden', r.value !== 'Card');
    }));
    $('#coCard').addEventListener('input', (e) => {
      const d = e.target.value.replace(/\D/g, '').slice(0, 16);
      e.target.value = d.replace(/(.{4})/g, '$1 ').trim();
    });
    $('#checkoutForm').addEventListener('submit', handleOrderSubmit);
    $('#printReceiptBtn').addEventListener('click', () => window.print());
    $('#continueShoppingBtn').addEventListener('click', closeCheckout);

    $$('.zip-chip').forEach((chip) => chip.addEventListener('click', () => {
      $('#zipInput').value = chip.dataset.zip;
      checkZipCode(chip.dataset.zip);
    }));
    $('#zipCheckForm').addEventListener('submit', (e) => {
      e.preventDefault();
      checkZipCode($('#zipInput').value.trim());
    });

    $('#faqAccordion').addEventListener('click', (e) => {
      const trigger = e.target.closest('.accordion-trigger');
      if (!trigger) return;
      const item = trigger.closest('.accordion-item');
      const isOpen = item.classList.contains('open');
      $$('.accordion-item').forEach((el) => {
        el.classList.remove('open');
        el.querySelector('.accordion-trigger').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      closeCart(); closeMobileMenu(); closeCheckout(); closeOrders();
    });
  }

  updateHeroCutoff();
  renderStudio(false);
  renderQuickStrip();
  updateCartUI();
  bindEvents();
})();
