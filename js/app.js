
/** TEFFACH V2 — Page controllers and shared renderers. */


function hydrateConfigContent() {
  const config = window.TEFFACH.config || {};
  const readPath = (source, path) => {
    const parts = path.split('.');
    if (parts[0] === 'products' && config.images?.products) {
      return parts.slice(1).reduce((value, key) => value?.[key], config.images.products);
    }
    return parts.reduce((value, key) => value?.[key], source);
  };

  document.querySelectorAll('[data-config-image]').forEach((element) => {
    const value = readPath(config.images || {}, element.dataset.configImage);
    if (typeof value === 'string') element.src = value;
  });
  document.querySelectorAll('[data-config-href]').forEach((element) => {
    const value = readPath(config, element.dataset.configHref);
    if (typeof value === 'string') element.href = value;
  });
  document.querySelectorAll('[data-config-text]').forEach((element) => {
    const value = readPath(config, element.dataset.configText);
    if (typeof value === 'string') element.textContent = value;
  });
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
}

document.addEventListener("DOMContentLoaded", async () => {
  try { await window.TEFFACH.products.ready; } catch (e) { console.warn(e); }
  hydrateConfigContent();
  window.TEFFACH.cart?.init();
  window.TEFFACH.cart?.bindDelegatedEvents();
  window.TEFFACH.navigation?.init();
  window.TEFFACH.interactions?.init();
  QuickView.init();

  const page = document.body.dataset.page;
  if (page === "home") initHomePage();
  if (page === "shop") initShopPage();
  if (page === "product") initProductPage();
  if (page === "checkout") initCheckoutPage();
  initContactForm();
});

function initHomePage() {
  const grid = document.getElementById("featured-products");
  if (!grid) return;
  grid.innerHTML = window.TEFFACH.products.getFeatured(4).map(renderProductCard).join("");
  window.TEFFACH.interactions.refreshReveals();
}

function initShopPage() {
  const grid = document.getElementById("shop-grid");
  if (!grid) return;
  const count = document.getElementById("shop-count");
  const search = document.getElementById("shop-search");
  const sort = document.getElementById("shop-sort");
  const pills = [...document.querySelectorAll("[data-filter]")];
  const state = { category: "all", query: "", sort: "featured" };

  function render() {
    let items = window.TEFFACH.products.getByCategory(state.category);
    if (state.query) items = window.TEFFACH.products.search(state.query).filter((item) => state.category === "all" || item.category === state.category);
    items = window.TEFFACH.products.sort(items, state.sort);
    count.textContent = `${items.length} piece${items.length === 1 ? "" : "s"}`;
    grid.innerHTML = items.length ? items.map(renderProductCard).join("") : `
      <div class="shop-empty">
        <h3>No pieces match your search</h3>
        <p class="small">Try a different keyword or browse the full collection.</p>
      </div>`;
    window.TEFFACH.interactions.refreshReveals();
  }

  pills.forEach((pill) => pill.addEventListener("click", () => {
    state.category = pill.dataset.filter;
    pills.forEach((item) => item.classList.toggle("active", item === pill));
    render();
  }));

  let timer;
  search?.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.query = search.value.trim(); render(); }, 180);
  });
  sort?.addEventListener("change", () => { state.sort = sort.value; render(); });

  const params = new URLSearchParams(window.location.search);
  const requested = params.get("category");
  if (requested && pills.some((pill) => pill.dataset.filter === requested)) {
    state.category = requested;
    pills.forEach((pill) => pill.classList.toggle("active", pill.dataset.filter === requested));
  }
  render();
}

function initProductPage() {
  const container = document.getElementById("product-detail");
  if (!container) return;
  const slug = document.body.dataset.productSlug;
  const id = new URLSearchParams(window.location.search).get("id");
  const product = slug ? window.TEFFACH.products.getBySlug(slug) : window.TEFFACH.products.getById(id);

  if (!product) {
    container.innerHTML = `
      <section class="page-shell section">
        <div class="container" style="text-align:center">
          <p class="eyebrow" style="justify-content:center">Product unavailable</p>
          <h1 style="font-size:clamp(3rem,8vw,7rem)">Piece not found</h1>
          <p class="lede" style="margin:1.2rem auto 2rem">The item may have been removed, or the link may be incorrect.</p>
          <a class="btn btn-primary" href="shop.html">Back to Collection</a>
        </div>
      </section>`;
    return;
  }

  document.title = `${product.name} | TEFFACH Fashion`;
  const badge = product.isNew ? `<span class="product-badge new">New Arrival</span>` : product.isFeatured ? `<span class="product-badge">Featured</span>` : "";

  container.innerHTML = `
    <section class="page-shell section-tight">
      <div class="container product-layout">
        <div class="product-gallery" data-reveal>
          <div class="product-gallery-main">${badge}<img id="product-main-image" src="${product.images[0]}" alt="${product.name}"></div>
          ${product.images.length > 1 ? `<div class="product-gallery-thumbs">${product.images.map((image, index) => `
            <button type="button" class="gallery-thumb ${index === 0 ? "active" : ""}" data-src="${image}" aria-label="View image ${index + 1}">
              <img src="${image}" alt="" loading="lazy">
            </button>`).join("")}</div>` : ""}
        </div>

        <div class="product-info-panel" data-reveal data-reveal-delay="1">
          <p class="eyebrow">${product.categoryLabel}</p>
          <h1 class="product-title">${product.name}</h1>
          <p class="product-price-lg">${window.TEFFACH.products.formatPrice(product.price)}</p>
          <p class="product-description">${product.description}</p>

          <div class="product-option">
            <span class="form-label">Colour</span>
            <div class="swatch-group">${product.colors.map((color, index) => `
              <button type="button" class="swatch ${index === 0 ? "active" : ""}" data-color="${color.name}" style="background:${color.value}" title="${color.name}" aria-label="${color.name}"></button>`).join("")}</div>
          </div>

          <div class="product-option">
            <span class="form-label">Size</span>
            <div class="size-group">${product.sizes.map((size, index) => `
              <button type="button" class="size-btn ${index === 0 ? "active" : ""}" data-size="${size}">${size}</button>`).join("")}</div>
          </div>

          <div class="product-option">
            <span class="form-label">Quantity</span>
            <div class="product-qty qty-control" style="margin-top:.6rem">
              <button type="button" data-qty-decrease aria-label="Decrease quantity">−</button>
              <span class="qty-value" data-qty-value>1</span>
              <button type="button" data-qty-increase aria-label="Increase quantity">+</button>
            </div>
          </div>

          <div class="product-actions">
            <button type="button" class="btn btn-primary btn-full" id="add-to-bag" ${product.inStock ? "" : "disabled"}>
              ${product.inStock ? "Add to Bag" : "Currently Unavailable"}
            </button>
            <a class="text-link" href="cart.html">View shopping bag</a>
          </div>

          <div class="product-meta-info">
            <div class="meta-row"><strong>Status</strong><span>${product.inStock ? "Available" : "Unavailable"}</span></div>
            <div class="meta-row"><strong>Delivery</strong><span>Delivery fees and timelines are confirmed through the official TEFFACH channel after order review.</span></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <p class="eyebrow">Complete the look</p>
            <h2>Related Pieces</h2>
          </div>
          <a class="text-link" href="shop.html">View all</a>
        </div>
        <div class="product-grid" id="related-products"></div>
      </div>
    </section>`;

  document.querySelectorAll(".gallery-thumb").forEach((button) => button.addEventListener("click", () => {
    document.querySelectorAll(".gallery-thumb").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    document.getElementById("product-main-image").src = button.dataset.src;
  }));

  window.TEFFACH.interactions.initQuantitySelectors();
  window.TEFFACH.interactions.initOptionSelectors();
  document.getElementById("add-to-bag")?.addEventListener("click", () => {
    const color = document.querySelector(".swatch.active")?.dataset.color || product.colors[0]?.name || "";
    const size = document.querySelector(".size-btn.active")?.dataset.size || product.sizes[0] || "";
    const quantity = parseInt(document.querySelector("[data-qty-value]").textContent, 10) || 1;
    window.TEFFACH.cart.add(product.id, { color, size, quantity });
  });

  const related = window.TEFFACH.products
    .getByCategory(product.category)
    .filter((item) => item.id !== product.id)
    .slice(0, 4);
  document.getElementById("related-products").innerHTML = related.map(renderProductCard).join("");
  window.TEFFACH.interactions.refreshReveals();
}

function initCheckoutPage() {
  const form = document.getElementById("checkout-form");
  const summary = document.getElementById("checkout-summary");
  const whatsapp = document.getElementById("whatsapp-order");
  if (!form || !summary) return;

  function renderSummary() {
    if (!window.TEFFACH.cart.items.length) {
      summary.innerHTML = `
        <p class="small" style="margin-bottom:1rem">Your bag is empty.</p>
        <a class="btn btn-secondary" href="shop.html">Continue Shopping</a>`;
      form.querySelectorAll("button").forEach((button) => button.disabled = true);
      return;
    }
    summary.innerHTML = `
      ${window.TEFFACH.cart.items.map((item) => `
        <div class="checkout-item">
          <img class="checkout-item-image" src="${item.image}" alt="${item.name}" loading="lazy">
          <div>
            <p class="checkout-item-name">${item.name}</p>
            <p class="checkout-item-meta">${[item.color, item.size].filter(Boolean).join(" · ")} × ${item.quantity}</p>
          </div>
          <div class="checkout-item-price">${window.TEFFACH.products.formatPrice(item.price * item.quantity)}</div>
        </div>`).join("")}
      <div class="summary-row summary-total"><span>Subtotal</span><strong>${window.TEFFACH.products.formatPrice(window.TEFFACH.cart.getSubtotal())}</strong></div>
      <p class="checkout-note">No online payment is taken in this phase. Your details are prepared for WhatsApp confirmation.</p>`;
  }

  function valid() {
    let ok = true;
    form.querySelectorAll("[required]").forEach((field) => {
      const group = field.closest(".form-group");
      const empty = !field.value.trim();
      const badEmail = field.type === "email" && field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
      group.classList.toggle("has-error", empty || badEmail);
      if (empty || badEmail) ok = false;
    });
    if (!ok) form.querySelector(".has-error input, .has-error textarea")?.focus();
    return ok;
  }

  const submit = (event) => {
    event.preventDefault();
    if (!valid()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    window.TEFFACH.cart.sendToWhatsApp(data);
  };

  form.addEventListener("submit", submit);
  whatsapp?.addEventListener("click", submit);
  renderSummary();
}

function initContactForm() {
  const form = document.querySelector(".contact-form");
  if (!form || form.dataset.bound) return;
  form.dataset.bound = "true";
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let valid = true;
    form.querySelectorAll("[required]").forEach((field) => {
      const bad = !field.value.trim() || (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value));
      field.closest(".form-group").classList.toggle("has-error", bad);
      if (bad) valid = false;
    });
    if (!valid) return;
    const data = Object.fromEntries(new FormData(form).entries());
    const message = [
      "*TEFFACH Customer Enquiry*",
      "",
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Subject: ${data.subject || "General enquiry"}`,
      "",
      data.message
    ].join("\n");
    const number = window.TEFFACH.config.contact.whatsappNumber;
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
    window.TEFFACH.cart.showToast("Opening WhatsApp with your enquiry.");
  });
}

function renderProductCard(product) {
  const badge = !product.inStock ? `<span class="product-badge">Unavailable</span>` : product.isNew ? `<span class="product-badge new">New</span>` : product.isFeatured ? `<span class="product-badge">Featured</span>` : "";
  return `
    <article class="product-card" data-reveal>
      <a class="product-card-link" href="${window.TEFFACH.products.url(product)}" aria-label="View ${product.name}">
        <div class="product-image-wrap">
          ${badge}
          <img class="product-image product-image-primary" src="${product.images[0]}" alt="${product.name}" loading="lazy">
          ${product.images[1] ? `<img class="product-image product-image-secondary" src="${product.images[1]}" alt="" loading="lazy" aria-hidden="true">` : ""}
        </div>
        <div class="product-info">
          <p class="product-category">${product.categoryLabel}</p>
          <h3 class="product-name">${product.name}</h3>
          <p class="product-price">${window.TEFFACH.products.formatPrice(product.price)}</p>
        </div>
      </a>
    </article>`;
}

window.TEFFACH.renderProductCard = renderProductCard;


/* ==========================================================================
   Product popup (quick view): size, colour, quantity, add to bag
   Opens when a product card or search result is clicked.
   ========================================================================== */
const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
));

const QuickView = {
  el: null,
  product: null,
  state: { color: "", size: "", qty: 1 },
  lastFocus: null,

  productFromLink(link) {
    const products = window.TEFFACH?.products;
    if (!products) return null;
    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch (e) {
      return null;
    }
    const id = url.searchParams.get("id");
    if (id) {
      const byId = products.getById(id);
      if (byId) return byId;
    }
    const parts = url.pathname.split("/").filter(Boolean);
    const index = parts.lastIndexOf("products");
    const slug = index >= 0 ? decodeURIComponent(parts[index + 1] || "") : "";
    if (slug && slug !== "index.html") {
      const bySlug = products.getBySlug(slug);
      if (bySlug) return bySlug;
    }
    return null;
  },

  init() {
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest("a.product-card-link, a.search-result-item");
      if (!link) return;
      const product = this.productFromLink(link);
      if (product && this.open(product.id)) event.preventDefault();
    });
  },

  build() {
    if (this.el) return;
    const wrap = document.createElement("div");
    wrap.className = "qv";
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = `
      <div class="qv-backdrop" data-qv-close></div>
      <div class="qv-dialog" role="dialog" aria-modal="true" aria-labelledby="qv-title">
        <button type="button" class="qv-close" data-qv-close aria-label="Close product">×</button>
        <div class="qv-body"></div>
      </div>`;
    document.body.appendChild(wrap);
    this.el = wrap;
    this.body = wrap.querySelector(".qv-body");

    wrap.addEventListener("click", (event) => {
      if (event.target.closest("[data-qv-close]")) return this.close();
      const thumb = event.target.closest("[data-qv-thumb]");
      if (thumb) {
        this.body.querySelector(".qv-main-img").src = thumb.dataset.qvThumb;
        this.body.querySelectorAll(".qv-thumb").forEach((t) => t.classList.toggle("active", t === thumb));
        return;
      }
      const swatch = event.target.closest(".swatch");
      if (swatch) {
        this.state.color = swatch.dataset.color;
        this.body.querySelectorAll(".swatch").forEach((s) => s.classList.toggle("active", s === swatch));
        this.body.querySelector(".qv-color-name").textContent = swatch.dataset.color;
        return;
      }
      const size = event.target.closest(".size-btn");
      if (size) {
        this.state.size = size.dataset.size;
        this.body.querySelectorAll(".size-btn").forEach((s) => s.classList.toggle("active", s === size));
        return;
      }
      if (event.target.closest("[data-qv-inc]")) return this.setQty(this.state.qty + 1);
      if (event.target.closest("[data-qv-dec]")) return this.setQty(this.state.qty - 1);
      if (event.target.closest("[data-qv-add]")) return this.addToBag();
    });

    document.addEventListener("keydown", (event) => {
      if (!this.isOpen()) return;
      if (event.key === "Escape") return this.close();
      if (event.key !== "Tab") return;
      const focusable = [...this.el.querySelectorAll("button:not([disabled]), a[href]")].filter((n) => n.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
  },

  isOpen() { return !!this.el && this.el.classList.contains("open"); },

  open(id) {
    const product = window.TEFFACH?.products?.getById(id);
    if (!product) return false;
    this.build();
    this.product = product;
    this.state = { color: product.colors?.[0]?.name || "", size: product.sizes?.[0] || "", qty: 1 };
    this.render();

    // If the search overlay launched this, close it first.
    document.querySelector(".search-overlay")?.classList.remove("open");
    document.body.classList.remove("search-locked");

    this.lastFocus = document.activeElement;
    this.el.classList.add("open");
    this.el.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-locked");
    this.el.querySelector(".qv-close").focus({ preventScroll: true });
    return true;
  },

  close() {
    if (!this.isOpen()) return;
    this.el.classList.remove("open");
    this.el.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-locked");
    this.lastFocus?.focus?.({ preventScroll: true });
  },

  setQty(value) {
    this.state.qty = Math.max(1, Math.min(99, value));
    this.body.querySelector("[data-qv-qty]").textContent = this.state.qty;
  },

  addToBag() {
    const { color, size, qty } = this.state;
    if (!window.TEFFACH.cart.add(this.product.id, { color, size, quantity: qty })) return;
    this.close();
    window.TEFFACH.navigation?.openCart();
  },

  render() {
    const p = this.product, s = this.state;
    const fmt = window.TEFFACH.products.formatPrice;
    const images = (p.images || []).filter(Boolean);
    const badge = p.isNew ? `<span class="product-badge new">New Arrival</span>` : p.isFeatured ? `<span class="product-badge">Featured</span>` : "";

    this.body.innerHTML = `
      <div class="qv-gallery">
        <div class="qv-main">${badge}<img class="qv-main-img" src="${escapeHTML(images[0] || "")}" alt="${escapeHTML(p.name)}"></div>
        ${images.length > 1 ? `<div class="qv-thumbs">${images.map((src, i) => `
          <button type="button" class="qv-thumb ${i === 0 ? "active" : ""}" data-qv-thumb="${escapeHTML(src)}" aria-label="View image ${i + 1}"><img src="${escapeHTML(src)}" alt=""></button>`).join("")}</div>` : ""}
      </div>
      <div class="qv-info">
        <div class="qv-scroll">
          <p class="eyebrow">${escapeHTML(p.categoryLabel)}</p>
          <h2 class="qv-title" id="qv-title">${escapeHTML(p.name)}</h2>
          <p class="qv-price">${fmt(p.price)}</p>
          <p class="qv-desc">${escapeHTML(p.description)}</p>

          <div class="qv-option">
            <span class="qv-label">Colour · <b class="qv-color-name">${escapeHTML(s.color)}</b></span>
            <div class="swatch-group">${(p.colors || []).map((c, i) => `
              <button type="button" class="swatch ${i === 0 ? "active" : ""}" data-color="${escapeHTML(c.name)}" style="background:${escapeHTML(c.value)}" title="${escapeHTML(c.name)}" aria-label="${escapeHTML(c.name)}"></button>`).join("")}</div>
          </div>

          <div class="qv-option">
            <span class="qv-label">Size</span>
            <div class="size-group">${(p.sizes || []).map((size, i) => `
              <button type="button" class="size-btn ${i === 0 ? "active" : ""}" data-size="${escapeHTML(size)}">${escapeHTML(size)}</button>`).join("")}</div>
          </div>

          <div class="qv-option">
            <span class="qv-label">Quantity</span>
            <div class="qty-control">
              <button type="button" class="qty-btn" data-qv-dec aria-label="Decrease quantity">−</button>
              <span class="qty-value" data-qv-qty>1</span>
              <button type="button" class="qty-btn" data-qv-inc aria-label="Increase quantity">+</button>
            </div>
          </div>
        </div>

        <div class="qv-actions">
          <button type="button" class="btn btn-primary btn-full" data-qv-add ${p.inStock ? "" : "disabled"}>${p.inStock ? "Add to Bag" : "Currently Unavailable"}</button>
          <a class="text-link" href="${window.TEFFACH.products.url(p)}">View full details</a>
        </div>
      </div>`;
  }
};
