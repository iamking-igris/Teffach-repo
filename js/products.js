/**
 * TEFFACH — Product catalogue logic.
 * --------------------------------------------------------------------------
 * The catalogue itself lives in js/products-data.js (the file you swap).
 * Edits made in admin.html are kept as a DRAFT in this browser so you can preview
 * them right away. Tap "Export products" in the admin, replace js/products-data.js
 * with the downloaded file, and deploy. A draft is ignored automatically once the
 * data file changes, so a swapped-in file always wins.
 */
(function () {
  const DRAFT_KEY = "teffach_products_draft_v1";
  const FILE_HEADER = `/**
 * TEFFACH — Product data (the file you swap).
 * --------------------------------------------------------------------------
 * This file IS your catalogue. Edit products in admin.html, tap "Export products",
 * and replace this file (js/products-data.js) with the downloaded one, then deploy.
 * Do not rename it. Keep the first line below as is.
 */
window.TEFFACH = window.TEFFACH || {};
window.TEFFACH.productData = `;

  const FILE_PRODUCTS = Array.isArray(window.TEFFACH?.productData) ? window.TEFFACH.productData : [];

  function hashOf(value) {
    const text = JSON.stringify(value);
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
    return String(h);
  }
  const FILE_HASH = hashOf(FILE_PRODUCTS);

  function readDraft() {
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (draft && draft.base === FILE_HASH && Array.isArray(draft.items)) return draft.items;
    } catch (e) { /* storage blocked or corrupt */ }
    return null;
  }

  let TEFFACH_PRODUCTS = readDraft() || [...FILE_PRODUCTS];

  const LABELS = { neckties: "Neckwear", socks: "Socks", clothing: "Essentials", accessories: "Accessories", merchandise: "Merchandise" };

  function buildCategories() {
    const ids = [...new Set(["neckties", "socks", "clothing", "accessories", "merchandise", ...TEFFACH_PRODUCTS.map((p) => p.category)])];
    return [
      { id: "all", label: "All Pieces", count: TEFFACH_PRODUCTS.length },
      ...ids.map((id) => ({
        id,
        label: LABELS[id] || id.charAt(0).toUpperCase() + id.slice(1),
        count: TEFFACH_PRODUCTS.filter((p) => p.category === id).length
      }))
    ];
  }

  function formatPrice(amount, currency = "NGN") {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }

  function byId(id) { return TEFFACH_PRODUCTS.find((p) => p.id === id) || null; }
  function bySlug(slug) { return TEFFACH_PRODUCTS.find((p) => p.slug === slug) || null; }
  function url(p) { return p && p.slug ? `products/${p.slug}/` : `product.html?id=${encodeURIComponent(p.id)}`; }
  function byCategory(category) {
    if (!category || category === "all") return [...TEFFACH_PRODUCTS];
    return TEFFACH_PRODUCTS.filter((p) => p.category === category);
  }
  function featured(limit = 8) { return TEFFACH_PRODUCTS.filter((p) => p.isFeatured).slice(0, limit); }
  function newest(limit = 8) { return TEFFACH_PRODUCTS.filter((p) => p.isNew).slice(0, limit); }
  function search(query) {
    if (!query || !query.trim()) return [...TEFFACH_PRODUCTS];
    const q = query.toLowerCase().trim();
    return TEFFACH_PRODUCTS.filter((p) =>
      p.name.toLowerCase().includes(q) ||
      (p.description || "").toLowerCase().includes(q) ||
      (p.categoryLabel || "").toLowerCase().includes(q) ||
      (p.tags || []).some((tag) => tag.includes(q))
    );
  }
  function sort(items, sortBy = "featured") {
    const sorted = [...items];
    switch (sortBy) {
      case "price-asc": return sorted.sort((a, b) => a.price - b.price);
      case "price-desc": return sorted.sort((a, b) => b.price - a.price);
      case "name-asc": return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case "newest": return sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
      case "featured":
      default:
        return sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
  }

  function refresh() {
    api.all = TEFFACH_PRODUCTS;
    api.categories = buildCategories();
  }

  /** Saves the admin's working list as a draft in this browser. Returns false if storage is full/blocked. */
  function saveDraft(items) {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ base: FILE_HASH, items }));
    } catch (e) {
      return false;
    }
    TEFFACH_PRODUCTS = items;
    refresh();
    return true;
  }
  function clearDraft() {
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) { /* ignore */ }
    TEFFACH_PRODUCTS = [...FILE_PRODUCTS];
    refresh();
  }

  const api = {
    all: TEFFACH_PRODUCTS,
    categories: buildCategories(),
    formatPrice,
    getById: byId,
    getBySlug: bySlug,
    url,
    getByCategory: byCategory,
    getFeatured: featured,
    getNew: newest,
    search,
    sort,
    fileProducts: () => FILE_PRODUCTS,
    hasDraft: () => readDraft() !== null,
    saveDraft,
    clearDraft,
    exportFile: (items) => FILE_HEADER + JSON.stringify(items, null, 2) + ";\n",
    ready: Promise.resolve(TEFFACH_PRODUCTS)
  };

  window.TEFFACH = window.TEFFACH || {};
  window.TEFFACH.products = api;
})();
