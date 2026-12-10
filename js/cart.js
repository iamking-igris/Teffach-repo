
/**
 * TEFFACH V2 — Cart Module
 * Frontend prototype with localStorage persistence and WhatsApp order handoff.
 */

const Cart = {
  storageKey: "teffach_cart_v2",
  items: [],

  init() {
    this.load();
    this.updateUI();
  },

  load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      this.items = Array.isArray(parsed) ? parsed.filter((item) => item && item.productId) : [];
    } catch (error) {
      console.warn("Cart could not be loaded and was reset.", error);
      this.items = [];
    }
  },

  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.items));
    } catch (error) {
      console.warn("Cart could not be saved.", error);
    }
    this.updateUI();
  },

  add(productId, options = {}) {
    const product = window.TEFFACH?.products?.getById(productId);
    if (!product) return false;

    const color = options.color || product.colors?.[0]?.name || "";
    const size = options.size || product.sizes?.[0] || "";
    const quantity = Math.max(1, parseInt(options.quantity, 10) || 1);

    const existing = this.items.find((item) =>
      item.productId === productId && item.color === color && item.size === size
    );

    if (existing) existing.quantity += quantity;
    else {
      this.items.push({
        productId,
        name: product.name,
        price: product.price,
        image: product.images?.[0] || "",
        color,
        size,
        quantity,
        slug: product.slug
      });
    }

    this.save();
    this.showToast(`${product.name} added to your bag`);
    return true;
  },

  remove(index) {
    const item = this.items[index];
    if (!item) return;
    this.items.splice(index, 1);
    this.save();
    this.showToast(`${item.name} removed`);
  },

  updateQuantity(index, quantity) {
    const item = this.items[index];
    if (!item) return;
    const qty = parseInt(quantity, 10);
    if (!Number.isFinite(qty)) return;
    if (qty < 1) this.remove(index);
    else {
      item.quantity = qty;
      this.save();
    }
  },

  clear() {
    if (!this.items.length) return;
    this.items = [];
    this.save();
    this.showToast("Your bag has been cleared");
  },

  getCount() { return this.items.reduce((sum, item) => sum + item.quantity, 0); },
  getSubtotal() { return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0); },

  updateUI() {
    document.querySelectorAll(".cart-count").forEach((badge) => {
      const count = this.getCount();
      badge.textContent = count;
      badge.classList.toggle("hidden", count === 0);
      badge.setAttribute("aria-label", `${count} items in bag`);
    });
    this.renderDrawer();
    this.renderCartPage();
    this.injectWhatsAppButtons();
  },

  /** Adds an 'Order on WhatsApp' button to the bag drawer and bag page (no HTML edits needed). */
  injectWhatsAppButtons() {
    [document.querySelector("#cart-drawer-footer .cart-actions"),
     document.querySelector("#cart-page-summary .summary-actions")].forEach((host) => {
      if (!host || host.querySelector('[data-cart-action="whatsapp"]')) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-whatsapp btn-full cart-whatsapp";
      button.dataset.cartAction = "whatsapp";
      button.textContent = "Order on WhatsApp";
      host.appendChild(button);
    });
  },

  renderDrawer() {
    const body = document.getElementById("cart-drawer-body");
    const footer = document.getElementById("cart-drawer-footer");
    const subtotal = document.getElementById("cart-subtotal-value");
    if (!body || !footer) return;

    if (!this.items.length) {
      body.innerHTML = `
        <div class="cart-empty">
          <p>Your bag is currently empty.</p>
          <a class="btn btn-secondary" href="shop.html">Explore Collection</a>
        </div>`;
      footer.style.display = "none";
      return;
    }

    body.innerHTML = this.items.map((item, index) => `
      <article class="cart-item">
        <a href="product.html?id=${item.productId}">
          <img class="cart-item-image" src="${item.image}" alt="${item.name}" loading="lazy">
        </a>
        <div>
          <p class="cart-item-name">${item.name}</p>
          <p class="cart-item-meta">${[item.color, item.size].filter(Boolean).join(" · ")}</p>
          <div class="cart-item-actions">
            <div class="qty-control" aria-label="Quantity selector">
              <button type="button" class="qty-btn" data-cart-action="decrease" data-index="${index}" aria-label="Decrease quantity">−</button>
              <span class="qty-value">${item.quantity}</span>
              <button type="button" class="qty-btn" data-cart-action="increase" data-index="${index}" aria-label="Increase quantity">+</button>
            </div>
            <span class="cart-item-price">${window.TEFFACH.products.formatPrice(item.price * item.quantity)}</span>
          </div>
          <button type="button" class="cart-item-remove" data-cart-action="remove" data-index="${index}">Remove</button>
        </div>
      </article>`).join("");

    if (subtotal) subtotal.textContent = window.TEFFACH.products.formatPrice(this.getSubtotal());
    footer.style.display = "block";
  },

  renderCartPage() {
    const container = document.getElementById("cart-page-items");
    const summary = document.getElementById("cart-page-summary");
    const subtotal = document.getElementById("cart-page-subtotal");
    if (!container) return;

    if (!this.items.length) {
      container.innerHTML = `
        <div class="cart-empty">
          <p>Your bag is currently empty.</p>
          <a class="btn btn-primary" href="shop.html">Shop Collection</a>
        </div>`;
      if (summary) summary.style.display = "none";
      return;
    }

    container.innerHTML = this.items.map((item, index) => `
      <article class="cart-page-item">
        <a href="product.html?id=${item.productId}">
          <img class="cart-page-item-image" src="${item.image}" alt="${item.name}" loading="lazy">
        </a>
        <div>
          <h3 class="cart-page-item-name">${item.name}</h3>
          <p class="cart-page-item-meta">${[item.color, item.size].filter(Boolean).join(" · ")}</p>
          <div class="qty-control" aria-label="Quantity selector">
            <button type="button" class="qty-btn" data-cart-action="decrease" data-index="${index}" aria-label="Decrease quantity">−</button>
            <span class="qty-value">${item.quantity}</span>
            <button type="button" class="qty-btn" data-cart-action="increase" data-index="${index}" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="cart-item-remove" data-cart-action="remove" data-index="${index}">Remove</button>
        </div>
        <div class="cart-page-item-price">${window.TEFFACH.products.formatPrice(item.price * item.quantity)}</div>
      </article>`).join("");

    if (subtotal) subtotal.textContent = window.TEFFACH.products.formatPrice(this.getSubtotal());
    if (summary) summary.style.display = "block";
  },

  bindDelegatedEvents() {
    document.addEventListener("click", (event) => {
      const control = event.target.closest("[data-cart-action]");
      if (!control) return;
      if (control.dataset.cartAction === "whatsapp") { this.sendToWhatsApp({}); return; }
      const index = parseInt(control.dataset.index, 10);
      const action = control.dataset.cartAction;
      if (action === "increase") this.updateQuantity(index, this.items[index].quantity + 1);
      if (action === "decrease") this.updateQuantity(index, this.items[index].quantity - 1);
      if (action === "remove") this.remove(index);
    });

    const clear = document.getElementById("clear-cart");
    clear?.addEventListener("click", () => this.clear());
  },

  showToast(message) {
    let holder = document.querySelector(".toast-container");
    if (!holder) {
      holder = document.createElement("div");
      holder.className = "toast-container";
      holder.setAttribute("aria-live", "polite");
      document.body.appendChild(holder);
    }
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    holder.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("show"));
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  },

  generateWhatsAppMessage(customer = {}) {
    const products = window.TEFFACH.products;
    const fmt = (amount) => products.formatPrice(amount);
    const siteUrl = (window.TEFFACH?.config?.siteUrl || "").replace(/\/+$/, "");

    const lines = ["*TEFFACH Order Request*", "", "Hello TEFFACH, I'd like to order the following:", ""];

    this.items.forEach((item, index) => {
      const product = products.getById(item.productId) || {};
      lines.push(`*${index + 1}. ${item.name}*`);
      lines.push(`   Ref: ${item.productId}${product.categoryLabel ? ` · ${product.categoryLabel}` : ""}`);
      if (item.color) lines.push(`   Colour: ${item.color}`);
      if (item.size) lines.push(`   Size: ${item.size}`);
      lines.push(`   Qty: ${item.quantity} × ${fmt(item.price)} = ${fmt(item.price * item.quantity)}`);
      if (product.shortDescription) lines.push(`   About: ${product.shortDescription}`);
      if (siteUrl) lines.push(`   Link: ${siteUrl}/${product.slug ? `products/${product.slug}/` : `product.html?id=${encodeURIComponent(item.productId)}`}`);
      lines.push("");
    });

    lines.push(`*Total items:* ${this.getCount()}`);
    lines.push(`*Subtotal:* ${fmt(this.getSubtotal())}`);

    const place = [customer.city, customer.state].filter(Boolean).join(", ");
    const details = [
      customer.name && `Name: ${customer.name}`,
      customer.phone && `Phone: ${customer.phone}`,
      customer.email && `Email: ${customer.email}`,
      customer.address && `Address: ${customer.address}`,
      place && `City / State: ${place}`,
      customer.notes && `Notes: ${customer.notes}`
    ].filter(Boolean);
    if (details.length) lines.push("", "*Delivery details*", ...details);

    lines.push("", "Please confirm availability, delivery fee and payment details. Thank you!");
    return lines.join("\n");
  },

  sendToWhatsApp(customer = {}) {
    if (!this.items.length) { this.showToast("Your bag is empty"); return; }
    // Official number placeholder lives in js/config.js.
    const number = window.TEFFACH?.config?.contact?.whatsappNumber || "2340000000000";
    const message = this.generateWhatsAppMessage(customer);
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  }
};

window.TEFFACH = window.TEFFACH || {};
window.TEFFACH.cart = Cart;
