// Entire file replaced with a clean OrderManager implementation + wrappers.
// The OrderManager class handles cart state in `localStorage.cart` and
// provides methods for adding/removing/updating items, generating bills,
// and rendering cart UI. The compatibility wrappers below keep older
// pages working by delegating to `orderManager` when present.

class OrderManager {
  constructor() {
    this.cart = [];
    this.customerInfo = { name: "", phone: "", notes: "" };
    this.initEventListeners();
    this.loadCart();
  }

  loadCart() {
    const raw = localStorage.getItem("cart");
    if (raw) {
      try {
        this.cart = JSON.parse(raw) || [];
      } catch (e) {
        this.cart = [];
      }
    }
    this.updateCartDisplay();
    this.updateMenuQuantities();
  }

  saveCart() {
    localStorage.setItem("cart", JSON.stringify(this.cart));
    this.updateCartDisplay();
    this.updateMenuQuantities();
  }

  updateMenuQuantities() {
    try {
      document.querySelectorAll(".menu-qty").forEach((el) => {
        const name = el.getAttribute("data-name");
        const found = this.cart.find((c) => c.name === name);
        el.textContent = found ? found.quantity : 0;
      });
    } catch (e) {
      // ignore
    }
  }

  initEventListeners() {
    // menu card buttons, modals, customer inputs, storage listener, etc.
    // Implementation intentionally compact to keep file maintainable.
    document.querySelectorAll(".menu-card").forEach((card) => {
      const titleEl = card.querySelector(".menu-card-title");
      const name = titleEl ? titleEl.textContent.trim() : "";
      const actions = card.querySelector(".menu-actions");
      const priceAttr = actions ? actions.getAttribute("data-price") : null;
      const img = card.querySelector("img");
      const imgSrc = img ? img.getAttribute("src") : "";

      const inc = card.querySelector(".menu-inc");
      const dec = card.querySelector(".menu-dec");
      const add = card.querySelector(".menu-add");
      const qtyDisplay = card.querySelector(".menu-qty");

      if (inc) inc.addEventListener("click", (e) => {
        e.stopPropagation();
        this.addToCart(name, priceAttr || 0, imgSrc);
        if (qtyDisplay) qtyDisplay.textContent = Number(qtyDisplay.textContent || 0) + 1;
      });

      if (dec) dec.addEventListener("click", (e) => {
        e.stopPropagation();
        const found = this.cart.find((c) => c.name === name);
        if (found) this.updateItemQuantity(found.id, found.quantity - 1);
        if (qtyDisplay) qtyDisplay.textContent = Math.max(0, (found ? found.quantity - 1 : 0));
      });

      if (add) add.addEventListener("click", (e) => {
        e.stopPropagation();
        this.addToCart(name, priceAttr || 0, imgSrc);
        const found = this.cart.find((c) => c.name === name);
        if (qtyDisplay) qtyDisplay.textContent = found ? found.quantity : 1;
      });
    });

    // inputs
    ["customerName", "customerPhone", "notes"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", (e) => { this.customerInfo[id.replace(/^customer/, '').toLowerCase()] = e.target.value; });
    });

    const submitBtn = document.getElementById("submitOrder");
    if (submitBtn) submitBtn.addEventListener("click", () => this.submitOrder());

    window.addEventListener("storage", (e) => {
      if (e.key === "cart") this.loadCart();
    });
  }

  // Consolidated `OrderManager` implementation
  class OrderManager {
    constructor() {
      this.cart = [];
      this.customerInfo = { name: '', phone: '', notes: '' };
      this.initEventListeners();
      this.loadCart();
    }

    loadCart() {
      const raw = localStorage.getItem('cart');
      if (raw) {
        try { this.cart = JSON.parse(raw) || []; } catch (e) { this.cart = []; }
      }
      this.updateCartDisplay();
      this.updateMenuQuantities();
    }

    saveCart() { localStorage.setItem('cart', JSON.stringify(this.cart)); this.updateCartDisplay(); this.updateMenuQuantities(); }

    updateMenuQuantities() {
      try {
        document.querySelectorAll('.menu-qty').forEach(el => {
          const name = el.getAttribute('data-name');
          const found = this.cart.find(c => c.name === name);
          el.textContent = found ? found.quantity : 0;
        });
      } catch (e) {}
    }

    initEventListeners() {
      document.querySelectorAll('.menu-card').forEach(card => {
        const titleEl = card.querySelector('.menu-card-title');
        const name = titleEl ? titleEl.textContent.trim() : '';
        const actions = card.querySelector('.menu-actions');
        const priceAttr = actions ? actions.getAttribute('data-price') : null;
        const img = card.querySelector('img');
        const imgSrc = img ? img.getAttribute('src') : '';

        const inc = card.querySelector('.menu-inc');
        const dec = card.querySelector('.menu-dec');
        const add = card.querySelector('.menu-add');
        const qtyDisplay = card.querySelector('.menu-qty');

        if (inc) inc.addEventListener('click', e => { e.stopPropagation(); this.addToCart(name, priceAttr || 0, imgSrc); if (qtyDisplay) qtyDisplay.textContent = Number(qtyDisplay.textContent || 0) + 1; });
        if (dec) dec.addEventListener('click', e => { e.stopPropagation(); const found = this.cart.find(c => c.name === name); if (found) this.updateItemQuantity(found.id, found.quantity - 1); if (qtyDisplay) qtyDisplay.textContent = Math.max(0, (found ? found.quantity - 1 : 0)); });
        if (add) add.addEventListener('click', e => { e.stopPropagation(); this.addToCart(name, priceAttr || 0, imgSrc); const found = this.cart.find(c => c.name === name); if (qtyDisplay) qtyDisplay.textContent = found ? found.quantity : 1; });
      });

      ['customerName','customerPhone','notes'].forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener('input', e => { this.customerInfo[id.replace(/^customer/, '').toLowerCase()] = e.target.value; }); });

      const submitBtn = document.getElementById('submitOrder'); if (submitBtn) submitBtn.addEventListener('click', () => this.submitOrder());
      window.addEventListener('storage', e => { if (e.key === 'cart') this.loadCart(); });
    }

    addToCart(name, price, image) { const existing = this.cart.find(i => i.name === name); if (existing) existing.quantity += 1; else this.cart.push({ id: Date.now(), name, price: parseInt(price) || 0, quantity: 1, image: image || '' }); this.saveCart(); this.showCartNotification(); }

    removeFromCart(itemId) { this.cart = this.cart.filter(i => i.id !== itemId); this.saveCart(); }

    updateItemQuantity(itemId, quantity) { const item = this.cart.find(i => i.id === itemId); if (!item) return; if (quantity <= 0) this.removeFromCart(itemId); else { item.quantity = quantity; this.saveCart(); } }

    clearCart() { this.cart = []; this.customerInfo = { name: '', phone: '', notes: '' }; localStorage.removeItem('cart'); this.updateCartDisplay(); const cm = document.getElementById('cartModal'); if (cm) cm.classList.remove('show'); }

    toggleCartSidebar() { const cm = document.getElementById('cartModal'); if (!cm) return; cm.classList.toggle('show'); if (cm.classList.contains('show')) this.updateCartDisplay(); }

    updateCartDisplay() {
      const list = document.getElementById('cartItemsList'); if (!list) return; const badge = document.getElementById('cartCount'); const emptyEl = document.getElementById('emptyCart'); const checkoutSection = document.getElementById('checkoutSection');
      const totalItems = this.cart.reduce((s,it) => s + it.quantity, 0); if (badge) { badge.textContent = totalItems; badge.style.display = totalItems ? 'inline-block' : 'none'; }
      if (this.cart.length === 0) { list.innerHTML = '<p class="empty-message">Keranjang kosong</p>'; if (emptyEl) emptyEl.style.display = 'block'; if (checkoutSection) checkoutSection.style.display = 'none'; return; }
      if (emptyEl) emptyEl.style.display = 'none'; if (checkoutSection) checkoutSection.style.display = 'block'; let html = ''; let totalPrice = 0; this.cart.forEach(item => { const subtotal = item.price * item.quantity; totalPrice += subtotal; html += `<div class="cart-item"><div class="item-details">${ item.image ? `<img src="${item.image}" alt="${item.name}" class="checkout-item-img">` : '' }<h4>${item.name}</h4><p class="item-price">IDR ${item.price.toLocaleString('id-ID')}</p></div><div class="item-control"><div class="qty-control-inline"><button class="qty-btn-sm" onclick="orderManager.updateItemQuantity(${item.id}, ${item.quantity - 1})">-</button><span class="qty-display">${item.quantity}</span><button class="qty-btn-sm" onclick="orderManager.updateItemQuantity(${item.id}, ${item.quantity + 1})">+</button></div><p class="subtotal">IDR ${subtotal.toLocaleString('id-ID')}</p><button class="btn-remove" onclick="orderManager.removeFromCart(${item.id})">Hapus</button></div></div>`; });
      list.innerHTML = html; const totalPriceEl = document.getElementById('totalPrice'); if (totalPriceEl) totalPriceEl.textContent = `IDR ${totalPrice.toLocaleString('id-ID')}`;
    }

    showCartNotification() { const notif = document.createElement('div'); notif.className = 'cart-notification'; notif.textContent = '✅ Item ditambahkan ke keranjang!'; document.body.appendChild(notif); setTimeout(()=>notif.classList.add('show'),10); setTimeout(()=>{ notif.classList.remove('show'); setTimeout(()=>notif.remove(),300); },2000); }

    submitOrder() { if (this.cart.length === 0) { alert('❌ Keranjang kosong! Silakan tambah item terlebih dahulu.'); return; } const customerName = (this.customerInfo.name||'').trim(); const customerPhone = (this.customerInfo.phone||'').trim(); if (!customerName) { alert('❌ Mohon masukkan nama Anda!'); return; } if (!customerPhone) { alert('❌ Mohon masukkan nomor telepon Anda!'); return; } if (window.soundManager) window.soundManager.playSuccessSound(); this.showBillResult(); }

    showBillResult() { const customerName = this.customerInfo.name||''; const customerPhone = this.customerInfo.phone||''; const notes = this.customerInfo.notes||'-'; const now = new Date(); const dateTime = now.toLocaleString('id-ID',{year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'}); let totalPrice=0; let itemsHtml=''; this.cart.forEach(item=>{ const subtotal = item.price*item.quantity; totalPrice += subtotal; itemsHtml += `<div class="bill-item-row"><span>${item.name} x${item.quantity}</span><span>IDR ${subtotal.toLocaleString('id-ID')}</span></div>`; }); const billItemsContainer = document.getElementById('billItemsContainer'); if (billItemsContainer) billItemsContainer.innerHTML = itemsHtml; const resCust = document.getElementById('resultCustomer'); if (resCust) resCust.textContent = customerName; const resPhone = document.getElementById('resultPhone'); if (resPhone) resPhone.textContent = customerPhone; const resNotes = document.getElementById('resultNotes'); if (resNotes) resNotes.textContent = notes; const resTotal = document.getElementById('resultTotal'); if (resTotal) resTotal.textContent = `IDR ${totalPrice.toLocaleString('id-ID')}`; const orderTimeEl = document.getElementById('orderTime'); if (orderTimeEl) orderTimeEl.textContent = dateTime; const cartModal = document.getElementById('cartModal'); if (cartModal) cartModal.classList.remove('show'); const billModal = document.getElementById('billModal'); if (billModal) billModal.classList.add('show'); }

    printBill() { const customerName = this.customerInfo.name||''; const customerPhone = this.customerInfo.phone||''; const notes = this.customerInfo.notes||'-'; let totalPrice=0; let itemsHtml=''; this.cart.forEach(item=>{ const subtotal = item.price*item.quantity; totalPrice+=subtotal; itemsHtml += `<div class="item"><span>${item.name} x${item.quantity}</span><span>IDR ${subtotal.toLocaleString('id-ID')}</span></div>`; }); const printContent = `<!doctype html><html><head><meta charset="utf-8"><title>STRUK PESANAN</title><style>body{font-family:monospace;max-width:400px;margin:0 auto;padding:20px;background:#fff}.header{text-align:center;border-bottom:2px dashed #000;margin-bottom:10px;padding-bottom:10px}.title{font-weight:bold;font-size:16px}.divider{border-bottom:2px dashed #000;margin:10px 0}.item{display:flex;justify-content:space-between;margin:5px 0;font-size:12px}.total{font-weight:bold;display:flex;justify-content:space-between;margin:10px 0;padding:5px;background:#f0f0f0;font-size:14px}.footer{text-align:center;margin-top:15px;font-size:12px}.info{font-size:12px;margin:5px 0}</style></head><body><div class="header"><div class="title">🍔 MAKANAN CEPAT SAJI 🍔</div><div style="font-size:12px;margin-top:5px;">Terima kasih telah memesan</div></div><div class="divider"></div>${itemsHtml}<div class="divider"></div><div class="total"><span>TOTAL:</span><span>IDR ${totalPrice.toLocaleString('id-ID')}</span></div><div class="divider"></div><div class="info"><strong>Nama:</strong> ${customerName}</div><div class="info"><strong>No. HP:</strong> ${customerPhone}</div><div class="info"><strong>Catatan:</strong> ${notes}</div><div class="footer"><p>✅ Pesanan berhasil diterima</p><p>Kami akan memproses pesanan Anda dengan cepat</p></div></body></html>`; const w = window.open('','height=500,width=500'); w.document.write(printContent); w.document.close(); w.focus(); w.print(); if (window.soundManager) window.soundManager.playSuccessSound(); }
  }

  // instantiate
  let orderManager = null;
  document.addEventListener('DOMContentLoaded', () => { orderManager = new OrderManager(); });

  // Compatibility wrappers
  function addToCart(name, price, type) { if (window.orderManager) orderManager.addToCart(name, price, ''); else { let c = JSON.parse(localStorage.getItem('myCart')||'[]'); const ex = c.find(i=>i.name===name); if (ex) ex.qty+=1; else c.push({name, price: parseInt(price)||0, type, qty:1}); localStorage.setItem('myCart', JSON.stringify(c)); if (typeof updateCartUI==='function') updateCartUI(); }}
  function updateQty(name, change) { if (window.orderManager) { const f = orderManager.cart.find(i=>i.name===name); if (f) orderManager.updateItemQuantity(f.id, f.quantity+change); } else { let c = JSON.parse(localStorage.getItem('myCart')||'[]'); const idx = c.findIndex(i=>i.name===name); if (idx>-1) { c[idx].qty += change; if (c[idx].qty<=0) c.splice(idx,1); localStorage.setItem('myCart', JSON.stringify(c)); if (typeof updateCartUI==='function') updateCartUI(); } } }
  function saveCart() { if (window.orderManager) orderManager.saveCart(); }
  function updateCartUI() { if (window.orderManager) { orderManager.updateCartDisplay(); return; } const c = JSON.parse(localStorage.getItem('myCart')||'[]'); const bc = document.getElementById('cartCount'); const tot = c.reduce((s,i)=>(s+(i.qty||0)),0); if (bc) { bc.innerText = tot; bc.style.display = tot ? 'flex' : 'none'; } const list = document.getElementById('cartItemsList'); const totEl = document.getElementById('totalPrice'); if (list && totEl) { list.innerHTML=''; let total=0; if (c.length===0) { const emptyEl = document.getElementById('emptyCart'); if (emptyEl) emptyEl.style.display='block'; } else { const emptyEl = document.getElementById('emptyCart'); if (emptyEl) emptyEl.style.display='none'; c.forEach(item=>{ total += (item.price||0)*(item.qty||0); list.innerHTML += `<div class="cart-item"><div class="item-details"><h4>${item.name}</h4><p class="item-price">IDR ${Number(item.price).toLocaleString()}</p></div><div class="item-control"><div class="qty-control-inline"><button class="qty-btn-sm" onclick="updateQty('${item.name}', -1)">-</button><span class="qty-display">${item.qty}</span><button class="qty-btn-sm" onclick="updateQty('${item.name}', 1)">+</button></div><p class="subtotal">Total: IDR ${(item.price*item.qty).toLocaleString()}</p></div></div>`; }); } totEl.innerText = 'IDR ' + total.toLocaleString(); } }

  document.addEventListener('DOMContentLoaded', ()=>{ try{ updateCartUI(); }catch(e){} document.querySelectorAll('.menu-add').forEach(btn=>{ btn.addEventListener('click', ()=>{ const name = btn.getAttribute('data-name'); const price = btn.getAttribute('data-price')||btn.dataset.price; const type = btn.getAttribute('data-type')||btn.dataset.type; addToCart(name, price, type); btn.innerHTML = '✔ Masuk'; setTimeout(()=>btn.innerHTML = '➕ TAMBAH', 1000); }); }); });
    const resPhone = document.getElementById('resultPhone'); if (resPhone) resPhone.textContent = customerPhone;
    const resNotes = document.getElementById('resultNotes'); if (resNotes) resNotes.textContent = notes;
    const resTotal = document.getElementById('resultTotal'); if (resTotal) resTotal.textContent = `IDR ${totalPrice.toLocaleString('id-ID')}`;
    const orderTimeEl = document.getElementById('orderTime'); if (orderTimeEl) orderTimeEl.textContent = dateTime;

    const cartModal = document.getElementById('cartModal'); if (cartModal) cartModal.classList.remove('show');
    const billModal = document.getElementById('billModal'); if (billModal) billModal.classList.add('show');
  }

  printBill() {
    const customerName = this.customerInfo.name || '';
    const customerPhone = this.customerInfo.phone || '';
    const notes = this.customerInfo.notes || '-';
    let totalPrice = 0; let itemsHtml = '';
    this.cart.forEach(item => { const subtotal = item.price * item.quantity; totalPrice += subtotal; itemsHtml += `<div class="item"><span>${item.name} x${item.quantity}</span><span>IDR ${subtotal.toLocaleString('id-ID')}</span></div>`; });
    const printContent = `<!doctype html><html><head><meta charset="utf-8"><title>STRUK PESANAN</title><style>body{font-family:monospace;max-width:400px;margin:0 auto;padding:20px;background:#fff}.header{text-align:center;border-bottom:2px dashed #000;margin-bottom:10px;padding-bottom:10px}.title{font-weight:bold;font-size:16px}.divider{border-bottom:2px dashed #000;margin:10px 0}.item{display:flex;justify-content:space-between;margin:5px 0;font-size:12px}.total{font-weight:bold;display:flex;justify-content:space-between;margin:10px 0;padding:5px;background:#f0f0f0;font-size:14px}.footer{text-align:center;margin-top:15px;font-size:12px}.info{font-size:12px;margin:5px 0}</style></head><body><div class="header"><div class="title">🍔 MAKANAN CEPAT SAJI 🍔</div><div style="font-size:12px;margin-top:5px;">Terima kasih telah memesan</div></div><div class="divider"></div>${itemsHtml}<div class="divider"></div><div class="total"><span>TOTAL:</span><span>IDR ${totalPrice.toLocaleString('id-ID')}</span></div><div class="divider"></div><div class="info"><strong>Nama:</strong> ${customerName}</div><div class="info"><strong>No. HP:</strong> ${customerPhone}</div><div class="info"><strong>Catatan:</strong> ${notes}</div><div class="footer"><p>✅ Pesanan berhasil diterima</p><p>Kami akan memproses pesanan Anda dengan cepat</p></div></body></html>`;
    const w = window.open('', '', 'height=500,width=500'); w.document.write(printContent); w.document.close(); w.focus(); w.print(); if (window.soundManager) window.soundManager.playSuccessSound();
  }
}

// instantiate
let orderManager = null;
document.addEventListener('DOMContentLoaded', () => { orderManager = new OrderManager(); });

// Compatibility wrappers
function addToCart(name, price, type) { if (window.orderManager) orderManager.addToCart(name, price, ''); else { let c = JSON.parse(localStorage.getItem('myCart')||'[]'); const ex = c.find(i=>i.name===name); if (ex) ex.qty+=1; else c.push({name, price: parseInt(price)||0, type, qty:1}); localStorage.setItem('myCart', JSON.stringify(c)); if (typeof updateCartUI==='function') updateCartUI(); }}
function updateQty(name, change) { if (window.orderManager) { const f = orderManager.cart.find(i=>i.name===name); if (f) orderManager.updateItemQuantity(f.id, f.quantity+change); } else { let c = JSON.parse(localStorage.getItem('myCart')||'[]'); const idx = c.findIndex(i=>i.name===name); if (idx>-1) { c[idx].qty += change; if (c[idx].qty<=0) c.splice(idx,1); localStorage.setItem('myCart', JSON.stringify(c)); if (typeof updateCartUI==='function') updateCartUI(); } } }
function saveCart() { if (window.orderManager) orderManager.saveCart(); }
function updateCartUI() { if (window.orderManager) { orderManager.updateCartDisplay(); return; } const c = JSON.parse(localStorage.getItem('myCart')||'[]'); const bc = document.getElementById('cartCount'); const tot = c.reduce((s,i)=>(s+(i.qty||0)),0); if (bc) { bc.innerText = tot; bc.style.display = tot ? 'flex' : 'none'; } const list = document.getElementById('cartItemsList'); const totEl = document.getElementById('totalPrice'); if (list && totEl) { list.innerHTML=''; let total=0; if (c.length===0) { const emptyEl = document.getElementById('emptyCart'); if (emptyEl) emptyEl.style.display='block'; } else { const emptyEl = document.getElementById('emptyCart'); if (emptyEl) emptyEl.style.display='none'; c.forEach(item=>{ total += (item.price||0)*(item.qty||0); list.innerHTML += `<div class="cart-item"><div class="item-details"><h4>${item.name}</h4><p class="item-price">IDR ${Number(item.price).toLocaleString()}</p></div><div class="item-control"><div class="qty-control-inline"><button class="qty-btn-sm" onclick="updateQty('${item.name}', -1)">-</button><span class="qty-display">${item.qty}</span><button class="qty-btn-sm" onclick="updateQty('${item.name}', 1)">+</button></div><p class="subtotal">Total: IDR ${(item.price*item.qty).toLocaleString()}</p></div></div>`; }); } totEl.innerText = 'IDR ' + total.toLocaleString(); } }

document.addEventListener('DOMContentLoaded', ()=>{ try{ updateCartUI(); }catch(e){} document.querySelectorAll('.menu-add').forEach(btn=>{ btn.addEventListener('click', ()=>{ const name = btn.getAttribute('data-name'); const price = btn.getAttribute('data-price')||btn.dataset.price; const type = btn.getAttribute('data-type')||btn.dataset.type; addToCart(name, price, type); btn.innerHTML = '✔ Masuk'; setTimeout(()=>btn.innerHTML = '➕ TAMBAH', 1000); }); }); });
          e.stopPropagation();
          this.addToCart(
            name,
            priceAttr ||
              (card.querySelector(".menu-card-price")
                ? card
                    .querySelector(".menu-card-price")
                    .textContent.replace(/[^0-9]/g, "")
                : 0),
            imgSrc
          );
          // update qty display from cart
          const found = this.cart.find((c) => c.name === name);
          if (qtyDisplay) qtyDisplay.textContent = found ? found.quantity : 1;
          if (soundManager) soundManager.playClickSound();
        });
      }
    });

    // Modal close buttons
    const closeButtons = document.querySelectorAll(".close");
    closeButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const modal = btn.closest(".modal");
        if (modal) {
          modal.classList.remove("show");
          if (soundManager) soundManager.playClickSound();
        }
      });
    });

    // Modal background click to close
    const modals = document.querySelectorAll(".modal");
    modals.forEach((modal) => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) {
          modal.classList.remove("show");
        }
      });
    });

    // Cart sidebar toggle
    const cartBtn = document.getElementById("shopping-cart");
    if (cartBtn) {
      cartBtn.addEventListener("click", (e) => {
        e.preventDefault();
        this.toggleCartSidebar();
        if (soundManager) soundManager.playClickSound();
      });
    }

    // Input fields for customer info
    const customerNameInput = document.getElementById("customerName");
    const customerPhoneInput = document.getElementById("customerPhone");
    const notesInput = document.getElementById("notes");

    if (customerNameInput) {
      customerNameInput.addEventListener("input", (e) => {
        this.customerInfo.name = e.target.value;
      });
    }
    if (customerPhoneInput) {
      customerPhoneInput.addEventListener("input", (e) => {
        this.customerInfo.phone = e.target.value;
      });
    }
    if (notesInput) {
      notesInput.addEventListener("input", (e) => {
        this.customerInfo.notes = e.target.value;
      });
    }

    // Submit order button
    const submitBtn = document.getElementById("submitOrder");
    if (submitBtn) {
      submitBtn.addEventListener("click", () => {
        this.submitOrder();
      });
    }

    // Print button
    const printBtn = document.getElementById("printBill");
    if (printBtn) {
      printBtn.addEventListener("click", () => {
        this.printBill();
      });
    }

    // Close bill button
    const closeBillBtn = document.getElementById("closeBill");
    if (closeBillBtn) {
      closeBillBtn.addEventListener("click", () => {
        document.getElementById("billModal").classList.remove("show");
        document.getElementById("cartModal").classList.remove("show");
        this.clearCart();
        if (soundManager) soundManager.playClickSound();
      });
    }

    // Clear cart button
    const clearCartBtn = document.getElementById("clearCart");
    if (clearCartBtn) {
      clearCartBtn.addEventListener("click", () => {
        if (confirm("Hapus semua item dari keranjang?")) {
          this.clearCart();
          if (soundManager) soundManager.playClickSound();
        }
      });
    }

    // listen for storage changes (update UI when other tabs/scripts modify cart)
    window.addEventListener("storage", (e) => {
      if (e.key === "cart") {
        this.loadCart();
        this.updateMenuQuantities();
      }
    });
  }

  addToCart(name, price, image) {
    const existingItem = this.cart.find((item) => item.name === name);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.cart.push({
        id: Date.now(),
        name: name,
        price: parseInt(price),
        quantity: 1,
        image: image || "",
      });
    }

    this.saveCart();
    this.showCartNotification();
  }

  removeFromCart(itemId) {
    this.cart = this.cart.filter((item) => item.id !== itemId);
    this.saveCart();
    if (soundManager) soundManager.playClickSound();
  }

  updateItemQuantity(itemId, quantity) {
    const item = this.cart.find((item) => item.id === itemId);
    if (item) {
      if (quantity <= 0) {
        this.removeFromCart(itemId);
      } else {
        item.quantity = quantity;
        this.saveCart();
      }
    }
  }

  clearCart() {
    this.cart = [];
    this.customerInfo = { name: "", phone: "", notes: "" };
    localStorage.removeItem("cart");
    this.updateCartDisplay();
    document.getElementById("cartModal").classList.remove("show");
  }

  toggleCartSidebar() {
    const cartModal = document.getElementById("cartModal");
    if (!cartModal) {
      console.warn("Cart modal not found");
      return;
    }

    if (cartModal.classList.contains("show")) {
      cartModal.classList.remove("show");
    } else {
      cartModal.classList.add("show");
      this.updateCartDisplay();
    }
  }

  updateCartDisplay() {
    const cartItemsList = document.getElementById("cartItemsList");
    const cartCount = document.getElementById("cartCount");
    const emptyCart = document.getElementById("emptyCart");
    const checkoutSection = document.getElementById("checkoutSection");

    if (!cartItemsList) return;

    // Update cart count badge
    if (cartCount) {
      const totalItems = this.cart.reduce(
        (sum, item) => sum + item.quantity,
        0
      );
      cartCount.textContent = totalItems;
      cartCount.style.display = totalItems > 0 ? "inline-block" : "none";
    }

    if (this.cart.length === 0) {
      cartItemsList.innerHTML = '<p class="empty-message">Keranjang kosong</p>';
      if (emptyCart) emptyCart.style.display = "block";
      if (checkoutSection) checkoutSection.style.display = "none";
      return;
    }

    if (emptyCart) emptyCart.style.display = "none";
    if (checkoutSection) checkoutSection.style.display = "block";

    let html = "";
    let totalPrice = 0;

    this.cart.forEach((item) => {
      const subtotal = item.price * item.quantity;
      totalPrice += subtotal;

      html += `
        <div class="cart-item">
          <div class="item-details">
            ${
              item.image
                ? `<img src="${item.image}" alt="${item.name}" class="checkout-item-img">`
                : ""
            }
            <h4>${item.name}</h4>
            <p class="item-price">IDR ${item.price.toLocaleString("id-ID")}</p>
          </div>
          <div class="item-control">
            <div class="qty-control-inline">
              <button class="qty-btn-sm" onclick="orderManager.updateItemQuantity(${
                item.id
              }, ${item.quantity - 1})">-</button>
              <span class="qty-display">${item.quantity}</span>
              <button class="qty-btn-sm" onclick="orderManager.updateItemQuantity(${
                item.id
              }, ${item.quantity + 1})">+</button>
            </div>
            <p class="subtotal">IDR ${subtotal.toLocaleString("id-ID")}</p>
            <button class="btn-remove" onclick="orderManager.removeFromCart(${
              item.id
            })">Hapus</button>
          </div>
        </div>
      `;
    });

    cartItemsList.innerHTML = html;

    // Update total price
    const totalPriceEl = document.getElementById("totalPrice");
    if (totalPriceEl) {
      totalPriceEl.textContent = `IDR ${totalPrice.toLocaleString("id-ID")}`;
    }
  }

  showCartNotification() {
    const notif = document.createElement("div");
    notif.className = "cart-notification";
    notif.textContent = "✅ Item ditambahkan ke keranjang!";
    document.body.appendChild(notif);

    setTimeout(() => {
      notif.classList.add("show");
    }, 10);

    setTimeout(() => {
      notif.classList.remove("show");
      setTimeout(() => notif.remove(), 300);
    }, 2000);
  }

  submitOrder() {
    if (this.cart.length === 0) {
      alert("❌ Keranjang kosong! Silakan tambah item terlebih dahulu.");
      return;
    }

    const customerName = this.customerInfo.name.trim();
    const customerPhone = this.customerInfo.phone.trim();

    // Validation
    if (!customerName) {
      alert("❌ Mohon masukkan nama Anda!");
      return;
    }

    if (!customerPhone) {
      alert("❌ Mohon masukkan nomor telepon Anda!");
      return;
    }

    // Play success sound
    if (soundManager) soundManager.playSuccessSound();

    // Show bill modal
    this.showBillResult();
  }

  showBillResult() {
    const customerName = this.customerInfo.name;
    const customerPhone = this.customerInfo.phone;
    const notes = this.customerInfo.notes || "-";

    // Get current date and time
    const now = new Date();
    const dateTime = now.toLocaleString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    // Calculate totals
    let totalPrice = 0;
    let itemsHtml = "";

    this.cart.forEach((item) => {
      const subtotal = item.price * item.quantity;
      totalPrice += subtotal;

      itemsHtml += `
        <div class="bill-item-row">
          <span>${item.name} x${item.quantity}</span>
          <span>IDR ${subtotal.toLocaleString("id-ID")}</span>
        </div>
      `;
    });

    // Update result bill
    const billItemsContainer = document.getElementById("billItemsContainer");
    if (billItemsContainer) {
      billItemsContainer.innerHTML = itemsHtml;
    }

    document.getElementById("resultCustomer").textContent = customerName;
    document.getElementById("resultPhone").textContent = customerPhone;
    document.getElementById("resultNotes").textContent = notes;
    document.getElementById(
      "resultTotal"
    ).textContent = `IDR ${totalPrice.toLocaleString("id-ID")}`;
    document.getElementById("orderTime").textContent = dateTime;

    // Hide cart modal, show bill modal
    document.getElementById("cartModal").classList.remove("show");
    document.getElementById("billModal").classList.add("show");
  }

  printBill() {
    const customerName = this.customerInfo.name;
    const customerPhone = this.customerInfo.phone;
    const notes = this.customerInfo.notes || "-";

    let totalPrice = 0;
    let itemsHtml = "";

    this.cart.forEach((item) => {
      const subtotal = item.price * item.quantity;
      totalPrice += subtotal;
      itemsHtml += `
        <div class="item">
          <span>${item.name} x${item.quantity}</span>
          <span>IDR ${subtotal.toLocaleString("id-ID")}</span>
        </div>
      `;
    });

    const printContent = `
      <html>
        <head>
          <title>STRUK PESANAN</title>
          <style>
            body { 
              font-family: monospace; 
              max-width: 400px; 
              margin: 0 auto; 
              padding: 20px;
              background: #fff;
            }
            .header { 
              text-align: center; 
              border-bottom: 2px dashed #000;
              margin-bottom: 10px;
              padding-bottom: 10px;
            }
            .title { font-weight: bold; font-size: 16px; }
            .divider { border-bottom: 2px dashed #000; margin: 10px 0; }
            .item { display: flex; justify-content: space-between; margin: 5px 0; font-size: 12px; }
            .total { 
              font-weight: bold; 
              display: flex; 
              justify-content: space-between;
              margin: 10px 0;
              padding: 5px;
              background: #f0f0f0;
              font-size: 14px;
            }
            .footer { text-align: center; margin-top: 15px; font-size: 12px; }
            .info { font-size: 12px; margin: 5px 0; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">🍔 MAKANAN CEPAT SAJI 🍔</div>
            <div style="font-size: 12px; margin-top: 5px;">Terima kasih telah memesan</div>
          </div>
          
          <div class="divider"></div>
          
          ${itemsHtml}
          
          <div class="divider"></div>
          
          <div class="total">
            <span>TOTAL:</span>
            <span>IDR ${totalPrice.toLocaleString("id-ID")}</span>
          </div>
          
          <div class="divider"></div>
          
          <div class="info"><strong>Nama:</strong> ${customerName}</div>
          <div class="info"><strong>No. HP:</strong> ${customerPhone}</div>
          <div class="info"><strong>Catatan:</strong> ${notes}</div>
          
          <div class="footer">
            <p>✅ Pesanan berhasil diterima</p>
            <p>Kami akan memproses pesanan Anda dengan cepat</p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open("", "", "height=500,width=500");
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();

    if (soundManager) soundManager.playSuccessSound();
  }
}

// Initialize order manager when DOM is ready
let orderManager = null;
document.addEventListener("DOMContentLoaded", () => {
  orderManager = new OrderManager();
});
// js/order.js

// 1. Inisialisasi Keranjang
let cart = JSON.parse(localStorage.getItem("myCart")) || [];

// 2. Fungsi Menambah ke Keranjang (Dipakai di menu.html)
function addToCart(name, price, type) {
  // Cek apakah item sudah ada di cart
  const existingItem = cart.find((item) => item.name === name);

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({
      name: name,
      price: parseInt(price),
      type: type,
      qty: 1,
    });
  }

  saveCart();
  updateCartUI();
  playSound("add"); // Opsional: jika ada sound effect
}

// 3. Fungsi Kurangi/Hapus Item
function updateQty(name, change) {
  const itemIndex = cart.findIndex((item) => item.name === name);

  if (itemIndex > -1) {
    cart[itemIndex].qty += change;

    // Jika qty 0, hapus item
    if (cart[itemIndex].qty <= 0) {
      cart.splice(itemIndex, 1);
    }
  }

  saveCart();
  updateCartUI();
}

// 4. Simpan ke LocalStorage
function saveCart() {
  localStorage.setItem("myCart", JSON.stringify(cart));
}

// 5. Update Tampilan Cart Badge & Modal (Dipakai di semua halaman)
function updateCartUI() {
  // Update Badge di Navbar
  const cartCount = document.getElementById("cartCount");
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  if (cartCount) {
    cartCount.innerText = totalItems;
    cartCount.style.display = totalItems > 0 ? "flex" : "none";
  }

  // Update List di Modal Cart (Jika ada di halaman)
  const cartList = document.getElementById("cartItemsList");
  const totalPriceEl = document.getElementById("totalPrice");

  if (cartList && totalPriceEl) {
    cartList.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
      document.getElementById("emptyCart").style.display = "block";
    } else {
      document.getElementById("emptyCart").style.display = "none";

      cart.forEach((item) => {
        total += item.price * item.qty;
        cartList.innerHTML += `
                    <div class="cart-item">
                        <div class="item-details">
                            <h4>${item.name}</h4>
                            <p class="item-price">IDR ${item.price.toLocaleString()}</p>
                        </div>
                        <div class="item-control">
                            <div class="qty-control-inline">
                                <button class="qty-btn-sm" onclick="updateQty('${
                                  item.name
                                }', -1)">-</button>
                                <span class="qty-display">${item.qty}</span>
                                <button class="qty-btn-sm" onclick="updateQty('${
                                  item.name
                                }', 1)">+</button>
                            </div>
                            <p class="subtotal">Total: IDR ${(
                              item.price * item.qty
                            ).toLocaleString()}</p>
                        </div>
                    </div>
                `;
      });
    }
    totalPriceEl.innerText = "IDR " + total.toLocaleString();
  }
}

// Jalankan saat halaman dimuat
document.addEventListener("DOMContentLoaded", () => {
  updateCartUI();

  // Event Listener untuk tombol "Tambah" di menu.html
  const addButtons = document.querySelectorAll(".menu-add");
  addButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const name = btn.getAttribute("data-name");
      const price = btn.getAttribute("data-price");
      const type = btn.getAttribute("data-type");
      addToCart(name, price, type);

      // Efek visual tombol ditekan
      btn.innerHTML = "✔ Masuk";
      setTimeout(() => (btn.innerHTML = "➕ TAMBAH"), 1000);
    });
  });
});
