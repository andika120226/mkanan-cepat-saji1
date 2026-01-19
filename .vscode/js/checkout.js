// checkout.js - renders cart on dedicated order page, handles payment step
document.addEventListener("DOMContentLoaded", () => {
  const checkoutItemsEl = document.getElementById("checkoutItems");
  const checkoutTotalEl = document.getElementById("checkoutTotal");

  function loadCart() {
    const raw = localStorage.getItem("cart");
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
  }

  function getImageForName(name) {
    const map = {
      "Kentang Goreng": "img/kentang1.jpg",
      "Paket Burger 1": "img/gambar2.jpg",
      Kentang: "img/Kentang.jpg",
      Cocola: "img/minuman.jpg",
      "Burger Black Paper Double Cheese": "img/burger1.jpg",
    };
    return map[name] || "";
  }

  function renderCart() {
    const cart = loadCart();
    checkoutItemsEl.innerHTML = "";
    if (!cart || cart.length === 0) {
      checkoutItemsEl.innerHTML =
        '<p class="empty-message">Keranjang kosong. Kembali ke <a href="menu.html">Menu</a></p>';
      checkoutTotalEl.textContent = "IDR 0";
      return;
    }

    let total = 0;
    cart.forEach((item) => {
      const subtotal = item.price * item.quantity;
      total += subtotal;

      const itemEl = document.createElement("div");
      itemEl.className = "cart-item";
      const imgSrc = item.image || getImageForName(item.name) || "";
      itemEl.innerHTML = `
        <div class="item-details">
          ${
            imgSrc
              ? `<img src="${imgSrc}" alt="${item.name}" class="checkout-item-img">`
              : ""
          }
          <h4>${item.name}</h4>
          <p class="item-price">IDR ${item.price.toLocaleString("id-ID")}</p>
        </div>
        <div class="item-control">
          <div class="qty-control-inline">
            <button class="qty-btn-sm" data-id="${
              item.id
            }" data-op="dec">-</button>
            <span class="qty-display">${item.quantity}</span>
            <button class="qty-btn-sm" data-id="${
              item.id
            }" data-op="inc">+</button>
          </div>
          <p class="subtotal">IDR ${subtotal.toLocaleString("id-ID")}</p>
          <button class="btn-remove" data-id="${item.id}">Hapus</button>
        </div>
      `;

      checkoutItemsEl.appendChild(itemEl);
    });

    checkoutTotalEl.textContent = `IDR ${total.toLocaleString("id-ID")}`;
  }

  // delegate clicks for qty and remove
  checkoutItemsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const id = Number(btn.getAttribute("data-id"));
    const op = btn.getAttribute("data-op");
    const cart = loadCart();

    if (btn.classList.contains("btn-remove")) {
      const updated = cart.filter((i) => i.id !== id);
      saveCart(updated);
      if (window.soundManager) window.soundManager.playClickSound();
      return;
    }

    if (op === "inc") {
      const found = cart.find((i) => i.id === id);
      if (found) {
        found.quantity += 1;
        saveCart(cart);
      }
      if (window.soundManager) window.soundManager.playClickSound();
      return;
    }

    if (op === "dec") {
      const found = cart.find((i) => i.id === id);
      if (found) {
        found.quantity = Math.max(0, found.quantity - 1);
        if (found.quantity === 0) {
          const updated = cart.filter((i) => i.id !== id);
          saveCart(updated);
        } else {
          saveCart(cart);
        }
      }
      if (window.soundManager) window.soundManager.playClickSound();
      return;
    }
  });

  // clear cart page
  const clearBtn = document.getElementById("clearCartPage");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (confirm("Hapus semua item dari keranjang?")) {
        localStorage.removeItem("cart");
        renderCart();
        if (window.soundManager) window.soundManager.playClickSound();
      }
    });
  }

  // send order: save pending order and redirect to payment page
  const sendBtn = document.getElementById("sendOrder");
  if (sendBtn) {
    sendBtn.addEventListener("click", () => {
      const cart = loadCart();
      if (!cart || cart.length === 0) {
        alert("Keranjang kosong");
        return;
      }
      const name = document.getElementById("customerName").value.trim();
      const phone = document.getElementById("customerPhone").value.trim();
      const notes = document.getElementById("notes").value.trim();
      if (!name) {
        alert("Masukkan nama pemesan");
        return;
      }
      if (!phone) {
        alert("Masukkan nomor telepon");
        return;
      }
      const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
      const pending = {
        cart,
        customer: { name, phone, notes },
        total,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem("pendingOrder", JSON.stringify(pending));
      window.location.href = "payment.html";
    });
  }

  // listen for storage changes
  window.addEventListener("storage", () => renderCart());

  // initial render
  renderCart();
});
// js/checkout.js

document.addEventListener("DOMContentLoaded", () => {
  loadCheckoutItems();
});

function loadCheckoutItems() {
  const cart = JSON.parse(localStorage.getItem("myCart")) || [];
  const container = document.getElementById("checkoutItems");
  const totalEl = document.getElementById("checkoutTotal");

  if (!container) return; // Stop jika elemen tidak ada

  container.innerHTML = "";
  let grandTotal = 0;

  if (cart.length === 0) {
    container.innerHTML =
      '<p style="text-align:center; color:#fff;">Belum ada pesanan.</p>';
  } else {
    cart.forEach((item) => {
      const subtotal = item.price * item.qty;
      grandTotal += subtotal;

      container.innerHTML += `
                <div style="background: rgba(255,255,255,0.05); padding: 1rem; margin-bottom: 0.5rem; border-radius: 8px; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h4 style="color: #ffd700; margin:0;">${item.name}</h4>
                        <small style="color: #ccc;">${
                          item.qty
                        } x IDR ${item.price.toLocaleString()}</small>
                    </div>
                    <div style="text-align: right;">
                        <strong style="color: #fff;">IDR ${subtotal.toLocaleString()}</strong>
                    </div>
                </div>
            `;
    });
  }

  if (totalEl) {
    totalEl.innerText = "IDR " + grandTotal.toLocaleString();
    // Simpan total ke atribut agar mudah diambil nanti
    totalEl.setAttribute("data-value", grandTotal);
  }
}

// Logika Tombol "Kirim Pesanan" / Bayar
document.getElementById("sendOrder")?.addEventListener("click", () => {
  const name = document.getElementById("customerName").value;
  const phone = document.getElementById("customerPhone").value;
  const notes = document.getElementById("notes").value;
  const paidInput = document.getElementById("amountPaid").value;
  const totalEl = document.getElementById("checkoutTotal");
  const totalAmount = parseInt(totalEl.getAttribute("data-value") || 0);

  if (!name || totalAmount === 0) {
    alert("Mohon lengkapi nama dan pastikan keranjang tidak kosong.");
    return;
  }

  // Hitung Kembalian (Logic Kasir)
  const paidAmount = parseInt(paidInput) || 0;
  const change = paidAmount - totalAmount;

  if (paidAmount < totalAmount) {
    alert("Uang pembayaran kurang!");
    return;
  }

  // Tampilkan Data di Modal Struk (Bill)
  document.getElementById("billName").innerText = name;
  document.getElementById("billPhone").innerText = phone;
  document.getElementById("billNotes").innerText = notes || "-";
  document.getElementById("billTotal").innerText =
    "IDR " + totalAmount.toLocaleString();
  document.getElementById("billPaid").innerText =
    "IDR " + paidAmount.toLocaleString();
  document.getElementById("billChange").innerText =
    "IDR " + change.toLocaleString();

  // Tampilkan rincian item di struk
  const billList = document.getElementById("billList");
  const cart = JSON.parse(localStorage.getItem("myCart")) || [];
  billList.innerHTML = "";
  cart.forEach((item) => {
    billList.innerHTML += `
            <div class="bill-item-small">
                <span>${item.qty}x ${item.name}</span>
                <span>${(item.price * item.qty).toLocaleString()}</span>
            </div>
        `;
  });

  // Tampilkan Waktu
  const now = new Date();
  document.getElementById("billTime").innerText = now.toLocaleString("id-ID");

  // Buka Modal
  document.getElementById("orderBillModal").classList.add("show");

  // Opsional: Reset Cart setelah berhasil
  // localStorage.removeItem('myCart');
});

// Tutup Modal
document.getElementById("closeBillBtn")?.addEventListener("click", () => {
  document.getElementById("orderBillModal").classList.remove("show");
  window.location.href = "index.html"; // Kembali ke home setelah selesai
});
