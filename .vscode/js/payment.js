// payment.js - handles pendingOrder payment flow
document.addEventListener("DOMContentLoaded", () => {
  const pendingRaw = localStorage.getItem("pendingOrder");
  // If there's a pendingOrder, use it; otherwise fall back to current localStorage cart
  let pending = null;
  if (pendingRaw) {
    try {
      pending = JSON.parse(pendingRaw);
    } catch (e) {
      pending = null;
    }
  }

  if (!pending) {
    // build pending object from `cart` in localStorage so payment page can be used standalone
    let cartFallback = [];
    try {
      cartFallback = JSON.parse(localStorage.getItem("cart")) || [];
    } catch (e) {
      cartFallback = [];
    }
    const totalFallback = cartFallback.reduce(
      (s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 0),
      0
    );
    pending = {
      cart: cartFallback,
      customer: { name: "", phone: "", notes: "" },
      total: totalFallback,
      createdAt: new Date().toISOString(),
    };
  }
  const pendingSummary = document.getElementById("pendingSummary");
  const paidInput = document.getElementById("paidAmountInput");
  const confirmBtn = document.getElementById("confirmPayment");

  function formatIDR(v) {
    return `IDR ${Number(v).toLocaleString("id-ID")}`;
  }

  // render summary
  function renderSummary() {
    const items = pending.cart || [];
    const groups = {};
    items.forEach((it) => {
      const t = it.type || it.category || "Lainnya";
      if (!groups[t]) groups[t] = [];
      groups[t].push(it);
    });

    let html = '<div class="order-preview">';
    html += `<h3>Ringkasan Pesanan</h3>`;

    Object.keys(groups).forEach((type) => {
      html += `<h4 style="margin-top:0.6rem">${type}</h4>`;
      groups[type].forEach((i) => {
        html += `<div class="bill-item" style="display:flex;align-items:center;gap:0.8rem;margin-bottom:0.4rem;">
          ${
            i.image
              ? `<img src="${i.image}" alt="${i.name}" style="width:56px;height:42px;object-fit:cover;border-radius:6px">`
              : ""
          }
          <div style="flex:1">
            <div style="font-weight:700;color:#ffd700">${i.name}</div>
            <div style="color:#fff;font-size:0.9rem">${
              i.quantity
            } x ${formatIDR(i.price)}</div>
          </div>
          <div style="font-weight:700;color:#ffd700">${formatIDR(
            i.price * i.quantity
          )}</div>
        </div>`;
      });
    });

    html += `<div class="bill-divider"></div>`;
    html += `<div style="display:flex;justify-content:space-between;font-weight:800;margin-top:0.8rem"><span>Total</span><span style="color:#ffd700">${formatIDR(
      pending.total
    )}</span></div>`;
    html += "</div>";

    pendingSummary.innerHTML = html;
  }

  renderSummary();

  // populate main customer inputs if present
  try {
    const mainName = document.getElementById("mainCustomerName");
    const mainPhone = document.getElementById("mainCustomerPhone");
    const mainNotes = document.getElementById("mainNotes");
    if (mainName) mainName.value = pending.customer.name || "";
    if (mainPhone) mainPhone.value = pending.customer.phone || "";
    if (mainNotes) mainNotes.value = pending.customer.notes || "";
  } catch (e) {}

  // react to cart/pending changes in other tabs or pages
  window.addEventListener("storage", () => {
    const newPendingRaw = localStorage.getItem("pendingOrder");
    if (newPendingRaw) {
      try {
        pending = JSON.parse(newPendingRaw);
      } catch (e) {}
    } else {
      try {
        pending.cart = JSON.parse(localStorage.getItem("cart")) || [];
      } catch (e) {
        pending.cart = [];
      }
      pending.total = (pending.cart || []).reduce(
        (s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 0),
        0
      );
    }
    renderSummary();
  });

  confirmBtn.addEventListener("click", () => {
    const paid = Number(paidInput.value) || 0;
    if (isNaN(paid)) {
      alert("Masukkan nominal yang valid");
      return;
    }
    if (paid < pending.total) {
      if (!confirm("Jumlah yang dibayar kurang dari total. Lanjutkan?")) return;
    }

    // capture customer info from main inputs if present
    const mainNameEl = document.getElementById("mainCustomerName");
    const mainPhoneEl = document.getElementById("mainCustomerPhone");
    const mainNotesEl = document.getElementById("mainNotes");
    if (mainNameEl) pending.customer.name = mainNameEl.value.trim();
    if (mainPhoneEl) pending.customer.phone = mainPhoneEl.value.trim();
    if (mainNotesEl) pending.customer.notes = mainNotesEl.value.trim();

    const change = paid - pending.total;

    // populate bill modal (grouped by type)
    const listEl = document.getElementById("paymentBillList");
    listEl.innerHTML = "";
    const items = pending.cart || [];
    const groups = {};
    items.forEach((it) => {
      const t = it.type || it.category || "Lainnya";
      if (!groups[t]) groups[t] = [];
      groups[t].push(it);
    });

    let billHtml = "";
    Object.keys(groups).forEach((type) => {
      billHtml += `<div class="bill-type-header" style="font-weight:800;margin-top:0.4rem">${type}</div>`;
      groups[type].forEach((i) => {
        billHtml += `<div class="bill-item-row"><span>${i.name} x${
          i.quantity
        }</span><span>${formatIDR(i.price * i.quantity)}</span></div>`;
      });
    });
    listEl.innerHTML = billHtml;

    document.getElementById("paymentBillTotal").textContent = formatIDR(
      pending.total
    );
    document.getElementById("paymentBillPaid").textContent = formatIDR(paid);
    document.getElementById("paymentBillChange").textContent = formatIDR(
      Math.max(0, change)
    );
    document.getElementById("paymentBillName").textContent =
      pending.customer.name || "-";
    document.getElementById("paymentBillPhone").textContent =
      pending.customer.phone || "-";
    document.getElementById("paymentBillNotes").textContent =
      pending.customer.notes || "-";
    document.getElementById("paymentBillTime").textContent =
      new Date().toLocaleString("id-ID");

    // show modal
    document.getElementById("paymentBillModal").classList.add("show");
    if (window.soundManager) window.soundManager.playSuccessSound();
  });

  // print
  document.getElementById("printPaymentBill").addEventListener("click", () => {
    const billHtml = document.querySelector("#paymentBillResult").outerHTML;
    const popup = window.open("", "_blank");
    popup.document.write(
      `<html><head><title>Bill</title></head><body>${billHtml}</body></html>`
    );
    popup.document.close();
    popup.print();
    if (window.soundManager) window.soundManager.playSuccessSound();
  });

  // close handlers: finish and clear
  function finishAndClear() {
    localStorage.removeItem("pendingOrder");
    localStorage.removeItem("cart");
    // redirect to menu after a short delay
    window.location.href = "menu.html";
  }

  document
    .getElementById("closePaymentComplete")
    .addEventListener("click", () => {
      document.getElementById("paymentBillModal").classList.remove("show");
      finishAndClear();
    });

  document.getElementById("closePaymentBill").addEventListener("click", () => {
    document.getElementById("paymentBillModal").classList.remove("show");
  });

  // --- MENU SHEET / QUICK ADD (open when clicking cart icon in navbar) ---
  const shoppingCartBtn = document.getElementById("shopping-cart");
  const openMenuBtn = document.getElementById("openMenuSheet");
  const menuSheet = document.getElementById("menuSheet");
  const menuSheetList = document.getElementById("menuSheetList");
  const cartCountBadge = document.getElementById("cartCount");

  // menu items cache - attempt to load from `menu.html` dynamically, fallback to static list
  let MENU_ITEMS_CACHE = null;

  function getMenuItems() {
    if (MENU_ITEMS_CACHE) return MENU_ITEMS_CACHE;

    // fallback static list (used immediately)
    MENU_ITEMS_CACHE = [
      {
        name: "Kentang Goreng",
        price: 20000,
        image: "img/kentang1.jpg",
        type: "Makanan",
      },
      {
        name: "Paket Burger 1",
        price: 65000,
        image: "img/gambar2.jpg",
        type: "Makanan",
      },
      {
        name: "Kentang",
        price: 25000,
        image: "img/Kentang.jpg",
        type: "Makanan",
      },
      {
        name: "Cocola",
        price: 15000,
        image: "img/minuman.jpg",
        type: "Minuman",
      },
      {
        name: "Burger Black Paper Double Cheese",
        price: 35000,
        image: "img/burger1.jpg",
        type: "Makanan",
      },
    ];

    // try to fetch menu.html and parse menu items to keep lists in sync
    fetch("menu.html")
      .then((res) => {
        if (!res.ok) throw new Error("fetch failed");
        return res.text();
      })
      .then((htmlText) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, "text/html");
        const cards = doc.querySelectorAll(".menu-card");
        const parsed = [];
        cards.forEach((c) => {
          const nameEl =
            c.querySelector(".menu-card-title") ||
            c.querySelector(".menu-card-tittle") ||
            c.querySelector("h3");
          const priceEl = c.querySelector(".menu-card-price");
          const imgEl = c.querySelector("img");
          const actionsEl = c.querySelector(".menu-actions");
          const name = nameEl ? nameEl.textContent.trim() : null;
          let price = null;
          if (priceEl) {
            // remove non-digits
            const raw = priceEl.textContent.replace(/[^0-9]/g, "");
            price = raw ? Number(raw) : null;
          }
          const image = imgEl ? imgEl.getAttribute("src") || "" : "";
          // try to read type from actions wrapper
          const type = actionsEl
            ? actionsEl.getAttribute("data-type") || null
            : null;
          if (name && price) parsed.push({ name, price, image, type });
        });
        if (parsed.length) {
          MENU_ITEMS_CACHE = parsed;
          // re-render sheet if open
          try {
            renderMenuSheet();
          } catch (e) {}
        }
      })
      .catch(() => {
        // ignore fetch errors, keep fallback list
      });

    return MENU_ITEMS_CACHE;
  }

  function loadCartLocal() {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch (e) {
      return [];
    }
  }

  function saveCartLocal(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartBadge();
  }

  function updateCartBadge() {
    const cart = loadCartLocal();
    const totalQty = cart.reduce((s, i) => s + (i.quantity || 0), 0);
    if (cartCountBadge) cartCountBadge.textContent = totalQty ? totalQty : "";
  }

  function adjustItemInCart(item, delta) {
    const cart = loadCartLocal();
    const found = cart.find((c) => c.name === item.name);
    if (found) {
      found.quantity = Math.max(0, (found.quantity || 0) + delta);
      if (found.quantity === 0) {
        const idx = cart.indexOf(found);
        if (idx >= 0) cart.splice(idx, 1);
      }
    } else if (delta > 0) {
      cart.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        name: item.name,
        price: Number(item.price),
        image: item.image || "",
        quantity: delta,
      });
    }
    saveCartLocal(cart);
    // notify other windows/tabs
    try {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "cart",
          newValue: JSON.stringify(cart),
        })
      );
    } catch (e) {}
    // also update pending summary on this page immediately
    updatePendingFromCartAndRender();
    return cart;
  }

  function updatePendingFromCartAndRender() {
    try {
      const latestCart = loadCartLocal();
      pending.cart = latestCart;
      pending.total = (latestCart || []).reduce(
        (s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 0),
        0
      );
      renderSummary();
      updateCartBadge();
    } catch (e) {}
  }

  function renderMenuSheet() {
    const items = getMenuItems();
    const cart = loadCartLocal();
    menuSheetList.innerHTML = "";
    items.forEach((it) => {
      const current = cart.find((c) => c.name === it.name);
      const qty = current ? current.quantity : 0;
      const card = document.createElement("div");
      card.className = "menu-card card";
      card.style.padding = "0.6rem";
      card.innerHTML = `
        <img src="${it.image}" alt="${
        it.name
      }" class="menu-card-img" style="width:100%;height:120px;object-fit:cover;border-radius:6px;">
        <h3 class="menu-card-title" style="margin-top:0.5rem">${it.name}</h3>
        <p class="menu-card-price">IDR ${Number(it.price).toLocaleString(
          "id-ID"
        )}</p>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:0.5rem">
          <div class="qty-control-inline">
            <button class="qty-btn-sm ms-btn" data-name="${
              it.name
            }" data-op="dec">-</button>
            <span class="qty-display" data-name="${it.name}">${qty}</span>
            <button class="qty-btn-sm ps-btn" data-name="${
              it.name
            }" data-op="inc">+</button>
          </div>
          <button class="btn" data-name="${it.name}" data-price="${
        it.price
      }" data-image="${it.image}">Tambahkan</button>
        </div>
      `;
      menuSheetList.appendChild(card);
    });
  }

  // open menu sheet when cart icon clicked
  if (shoppingCartBtn) {
    shoppingCartBtn.addEventListener("click", (e) => {
      e.preventDefault();
      renderMenuSheet();
      menuSheet.classList.add("show");
    });
  }

  if (openMenuBtn) {
    openMenuBtn.addEventListener("click", (e) => {
      e.preventDefault();
      renderMenuSheet();
      menuSheet.classList.add("show");
      if (window.soundManager) window.soundManager.playClickSound();
    });
  }

  // delegate clicks inside menu sheet for plus/minus/add
  if (menuSheetList) {
    menuSheetList.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const op = btn.getAttribute("data-op");
      const name = btn.getAttribute("data-name");
      const price = btn.getAttribute("data-price");
      const image = btn.getAttribute("data-image");

      if (op === "inc") {
        const menu = getMenuItems().find((m) => m.name === name);
        adjustItemInCart(menu, 1);
        // update qty display
        const qEl = menuSheetList.querySelector(
          `.qty-display[data-name="${name}"]`
        );
        if (qEl) qEl.textContent = Number(qEl.textContent || 0) + 1;
        if (window.soundManager) window.soundManager.playClickSound();
        return;
      }

      if (op === "dec") {
        const menu = getMenuItems().find((m) => m.name === name);
        adjustItemInCart(menu, -1);
        const qEl = menuSheetList.querySelector(
          `.qty-display[data-name="${name}"]`
        );
        if (qEl)
          qEl.textContent = Math.max(0, Number(qEl.textContent || 0) - 1);
        if (window.soundManager) window.soundManager.playClickSound();
        return;
      }

      // 'Tambahkan' button: adds 1 and updates display
      if (btn.hasAttribute("data-price") && name) {
        const menu = { name, price: Number(price), image };
        adjustItemInCart(menu, 1);
        const qEl = menuSheetList.querySelector(
          `.qty-display[data-name="${name}"]`
        );
        if (qEl) qEl.textContent = Number(qEl.textContent || 0) + 1;
        if (window.soundManager) window.soundManager.playClickSound();
      }
    });
  }

  // initial badge update
  updateCartBadge();
});
