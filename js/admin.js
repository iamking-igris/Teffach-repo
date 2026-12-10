/**
 * TEFFACH — Admin dashboard.
 * Login is a DEVELOPMENT-ONLY check against js/config.js (admin.email / admin.password).
 * Edits are kept as a draft in this browser; "Export products" downloads js/products-data.js.
 */
(function () {
  const $ = (sel) => document.querySelector(sel);
  const T = window.TEFFACH;
  const cfg = T.config;
  const P = T.products;
  const fmt = T.products.formatPrice;
  const SESSION_KEY = "teffach_admin_session";
  const PREFIX = { neckties: "nt", socks: "sk", clothing: "cl", accessories: "ac", merchandise: "mr" };

  let items = [];
  let editing = null;
  let form = { images: [], colors: [], sizes: [] };

  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slugify = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  function toast(message) {
    let holder = document.querySelector(".toast-container");
    if (!holder) { holder = document.createElement("div"); holder.className = "toast-container"; document.body.appendChild(holder); }
    const el = document.createElement("div");
    el.className = "toast"; el.textContent = message;
    holder.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => { el.classList.remove("show"); setTimeout(() => el.remove(), 300); }, 3200);
  }

  /* ---------------- Login ---------------- */
  function session(action) {
    try {
      if (action === "get") return sessionStorage.getItem(SESSION_KEY);
      if (action === "set") sessionStorage.setItem(SESSION_KEY, "1");
      if (action === "clear") sessionStorage.removeItem(SESSION_KEY);
    } catch (e) { /* storage blocked */ }
    return null;
  }
  function showApp() {
    $("#ad-login").hidden = true;
    $("#ad-app").hidden = false;
    loadProducts();
  }
  $("#ad-login-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const email = $("#ad-email").value.trim().toLowerCase();
    const pass = $("#ad-password").value;
    const ok = email === String(cfg.admin?.email || "").toLowerCase() && pass === cfg.admin?.password;
    if (!ok) { $("#ad-login-error").textContent = "Wrong email or password."; return; }
    $("#ad-login-error").textContent = "";
    session("set");
    showApp();
  });
  $("#ad-logout").addEventListener("click", () => {
    session("clear");
    $("#ad-app").hidden = true;
    $("#ad-login").hidden = false;
    $("#ad-password").value = "";
  });
  if (session("get")) showApp();

  /* ---------------- Load + list ---------------- */
  function setNotice(html) {
    const box = $("#ad-notice");
    box.hidden = !html;
    box.innerHTML = html || "";
  }
  function refreshStatus() {
    const dirty = P.hasDraft();
    const badge = $("#ad-source");
    badge.className = "ad-source " + (dirty ? "demo" : "live");
    badge.textContent = dirty ? "Edited · not exported" : "From file";
    $("#ad-reset").disabled = !dirty;
    setNotice(dirty
      ? "<span>You have changes that aren't in your products file yet. Tap <b>Export products</b>, replace <b>js/products-data.js</b> with the downloaded file, then deploy.</span>"
      : "");
  }
  function loadProducts() {
    items = JSON.parse(JSON.stringify(P.all));
    refreshStatus();
    render();
  }

  function render() {
    const q = $("#ad-search").value.trim().toLowerCase();
    const shown = items.filter((p) => !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || (p.categoryLabel || "").toLowerCase().includes(q));
    $("#ad-count").textContent = `${shown.length} of ${items.length}`;
    $("#ad-list").innerHTML = shown.length ? shown.map((p) => `
      <article class="ad-item" data-id="${esc(p.id)}">
        ${p.images?.[0] ? `<img src="${esc(p.images[0])}" alt="" loading="lazy">` : '<div class="ad-noimg"></div>'}
        <div class="ad-item-info">
          <strong>${esc(p.name)}</strong>
          <span class="ad-item-meta">${esc(p.categoryLabel || p.category)} · ${fmt(p.price)}</span>
          <span class="ad-status ${p.inStock ? "ok" : "off"}">${p.inStock ? "Available" : "Not available"}</span>
        </div>
        <div class="ad-item-actions">
          <label class="ad-switch"><input type="checkbox" data-act="toggle" ${p.inStock ? "checked" : ""}><i></i><span>Available</span></label>
          <div class="ad-item-buttons">
            <button type="button" class="ad-btn" data-act="edit">Edit</button>
            <button type="button" class="ad-btn danger" data-act="delete">Delete</button>
          </div>
        </div>
      </article>`).join("") : '<p class="ad-empty">No products found.</p>';
  }
  $("#ad-search").addEventListener("input", render);

  /* ---------------- Persist (browser draft) ---------------- */
  const FULL_MSG = "Browser storage is full. Use image links/paths instead of uploaded photos, or export now.";
  function commit(next) {
    if (!P.saveDraft(next)) throw new Error(FULL_MSG);
    items = next;
    refreshStatus();
  }
  async function persist(product, isNew) {
    commit(isNew ? [product, ...items] : items.map((p) => (p.id === product.id ? product : p)));
    return product;
  }

  $("#ad-list").addEventListener("change", async (event) => {
    if (event.target.dataset.act !== "toggle") return;
    const id = event.target.closest(".ad-item").dataset.id;
    const product = items.find((p) => p.id === id);
    if (!product) return;
    const next = { ...product, inStock: event.target.checked };
    try { await persist(next, false); toast(next.inStock ? "Marked available" : "Marked not available"); }
    catch (error) { toast(error.message); }
    render();
  });

  $("#ad-list").addEventListener("click", async (event) => {
    const btn = event.target.closest("[data-act]");
    if (!btn || btn.dataset.act === "toggle") return;
    const id = btn.closest(".ad-item").dataset.id;
    const product = items.find((p) => p.id === id);
    if (!product) return;
    if (btn.dataset.act === "edit") return openEditor(product);
    if (btn.dataset.act === "delete") {
      if (!window.confirm(`Delete "${product.name}"? This can't be undone.`)) return;
      try {
        commit(items.filter((p) => p.id !== id));
        toast("Product deleted");
        render();
      } catch (error) { toast(error.message); }
    }
  });

  /* ---------------- Export / copy / discard ---------------- */
  $("#ad-export").addEventListener("click", () => {
    const blob = new Blob([P.exportFile(items)], { type: "text/javascript" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "products-data.js";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast("Downloaded products-data.js. Replace js/products-data.js with it.");
  });
  $("#ad-copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(P.exportFile(items));
      toast("Copied. Paste it over the contents of js/products-data.js.");
    } catch (error) { toast("Copy was blocked by the browser. Use Export instead."); }
  });
  $("#ad-reset").addEventListener("click", () => {
    if (!window.confirm("Discard your unexported edits and go back to the products file?")) return;
    P.clearDraft();
    loadProducts();
    toast("Back to the products file");
  });

  /* ---------------- Editor ---------------- */
  const modal = $("#ad-modal");
  function openEditor(product) {
    editing = product || null;
    $("#ad-form-title").textContent = product ? "Edit product" : "Add product";
    $("#f-name").value = product?.name || "";
    $("#f-price").value = product?.price ?? "";
    $("#f-category").value = product?.category || "neckties";
    $("#f-id").value = product?.id || "";
    $("#f-id").disabled = !!product;
    $("#f-short").value = product?.shortDescription || "";
    $("#f-desc").value = product?.description || "";
    $("#f-tags").value = (product?.tags || []).join(", ");
    $("#f-stock").checked = product ? !!product.inStock : true;
    $("#f-new").checked = !!product?.isNew;
    $("#f-featured").checked = !!product?.isFeatured;
    form = { images: [...(product?.images || [])], colors: (product?.colors || []).map((c) => ({ ...c })), sizes: [...(product?.sizes || [])] };
    $("#ad-form-error").textContent = "";
    $("#f-img-note").textContent = "";
    renderImages(); renderColors(); renderSizes();
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-locked");
    setTimeout(() => $("#f-name").focus({ preventScroll: true }), 60);
  }
  function closeEditor() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-locked");
  }
  $("#ad-new").addEventListener("click", () => openEditor(null));
  modal.addEventListener("click", (event) => { if (event.target.closest("[data-ad-close]")) closeEditor(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && modal.classList.contains("open")) closeEditor(); });

  function renderImages() {
    $("#f-images").innerHTML = form.images.map((src, i) => `
      <div class="ad-img ${i === 0 ? "main" : ""}">
        ${i === 0 ? '<span class="ad-img-tag">MAIN</span>' : ""}
        <img src="${esc(src)}" alt="">
        <div class="ad-img-actions">
          ${i === 0 ? "<span></span>" : `<button type="button" data-main="${i}">Make main</button>`}
          <button type="button" data-del="${i}" aria-label="Remove image">Remove</button>
        </div>
      </div>`).join("");
  }
  $("#f-images").addEventListener("click", (event) => {
    const main = event.target.closest("[data-main]");
    const del = event.target.closest("[data-del]");
    if (main) { const [img] = form.images.splice(+main.dataset.main, 1); form.images.unshift(img); }
    else if (del) form.images.splice(+del.dataset.del, 1);
    else return;
    renderImages();
  });
  $("#f-img-add").addEventListener("click", () => {
    const input = $("#f-img-url");
    const url = input.value.trim();
    if (!url) return;
    form.images.push(url);
    input.value = "";
    renderImages();
  });
  $("#f-img-url").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("#f-img-add").click(); } });

  /** Shrinks a photo (max 900px, JPEG) so uploads stay light. Returns a Blob. */
  function resizeToBlob(file, max = 800, quality = 0.8) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not process that image"))), "image/jpeg", quality);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read that image")); };
      img.src = url;
    });
  }
  const blobToDataUrl = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read that image"));
    reader.readAsDataURL(blob);
  });

  const UPLOADERS = {
    inline: { label: "your products file", run: (blob) => blobToDataUrl(blob) },

    catbox: {
      label: "Catbox",
      async run(blob) {
        const body = new FormData();
        body.append("reqtype", "fileupload");
        const hash = cfg.uploads?.catbox?.userhash;
        if (hash) body.append("userhash", hash);
        body.append("fileToUpload", blob, `teffach-${Date.now()}.jpg`);
        const res = await fetch("https://catbox.moe/user/api.php", { method: "POST", body });
        const text = (await res.text()).trim();
        if (!res.ok || !/^https?:\/\//i.test(text)) throw new Error(text.slice(0, 120) || `Catbox error ${res.status}`);
        return text;
      }
    },

    imgbb: {
      label: "ImgBB",
      async run(blob) {
        const key = cfg.uploads?.imgbb?.apiKey;
        if (!key) throw new Error("Add your ImgBB apiKey in js/config.js (uploads.imgbb.apiKey).");
        const body = new FormData();
        body.append("image", blob, `teffach-${Date.now()}.jpg`);
        const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`, { method: "POST", body });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json?.data?.url) throw new Error(json?.error?.message || `ImgBB error ${res.status}`);
        return json.data.url;
      }
    },

    cloudinary: {
      label: "Cloudinary",
      async run(blob) {
        const { cloudName, uploadPreset } = cfg.uploads?.cloudinary || {};
        if (!cloudName || !uploadPreset) throw new Error("Add cloudName and uploadPreset in js/config.js (uploads.cloudinary).");
        const body = new FormData();
        body.append("file", blob, `teffach-${Date.now()}.jpg`);
        body.append("upload_preset", uploadPreset);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, { method: "POST", body });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.secure_url) throw new Error(json?.error?.message || `Cloudinary error ${res.status}`);
        return json.secure_url;
      }
    }
  };

  $("#f-img-file").addEventListener("change", async (event) => {
    const files = [...event.target.files];
    event.target.value = "";
    if (!files.length) return;
    const uploader = UPLOADERS[cfg.uploads?.provider] || UPLOADERS.inline;
    const note = $("#f-img-note");
    let done = 0;
    try {
      for (const file of files) {
        note.textContent = `Uploading ${done + 1}/${files.length} to ${uploader.label}…`;
        form.images.push(await uploader.run(await resizeToBlob(file)));
        done++;
        renderImages();
      }
      note.textContent = uploader === UPLOADERS.inline
        ? "Photo is embedded in your products file. For lighter pages, put image files in assets/images/products/ and paste their path, or set an upload host in js/config.js."
        : `Uploaded to ${uploader.label}.`;
    } catch (error) {
      const blocked = error instanceof TypeError;
      note.textContent = blocked
        ? `Couldn't reach ${uploader.label} (offline, or it doesn't allow uploads from the browser). Paste an image link instead, or switch provider in js/config.js.`
        : `Upload failed: ${error.message}`;
    }
  });

  function renderColors() {
    $("#f-colors").innerHTML = form.colors.map((c, i) => `
      <span class="ad-chip"><i style="background:${esc(c.value)}"></i>${esc(c.name)}<button type="button" data-del="${i}" aria-label="Remove ${esc(c.name)}">×</button></span>`).join("");
  }
  $("#f-colors").addEventListener("click", (event) => {
    const del = event.target.closest("[data-del]");
    if (del) { form.colors.splice(+del.dataset.del, 1); renderColors(); }
  });
  $("#f-color-add").addEventListener("click", () => {
    const name = $("#f-color-name").value.trim();
    if (!name) return;
    form.colors.push({ name, value: $("#f-color-value").value });
    $("#f-color-name").value = "";
    renderColors();
  });
  $("#f-color-name").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("#f-color-add").click(); } });

  function renderSizes() {
    $("#f-sizes").innerHTML = form.sizes.map((s, i) => `
      <span class="ad-chip">${esc(s)}<button type="button" data-del="${i}" aria-label="Remove ${esc(s)}">×</button></span>`).join("");
  }
  $("#f-sizes").addEventListener("click", (event) => {
    const del = event.target.closest("[data-del]");
    if (del) { form.sizes.splice(+del.dataset.del, 1); renderSizes(); }
  });
  $("#f-size-add").addEventListener("click", () => {
    const size = $("#f-size-input").value.trim();
    if (!size || form.sizes.includes(size)) return;
    form.sizes.push(size);
    $("#f-size-input").value = "";
    renderSizes();
  });
  $("#f-size-input").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("#f-size-add").click(); } });

  $("#ad-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const err = $("#ad-form-error");
    err.textContent = "";
    const name = $("#f-name").value.trim();
    const price = Number($("#f-price").value);
    if (!name) { err.textContent = "Enter a product name."; return; }
    if (!Number.isFinite(price) || price < 0) { err.textContent = "Enter a valid price."; return; }
    if (!form.images.length) { err.textContent = "Add at least one image."; return; }

    const category = $("#f-category").value;
    const categoryLabel = $("#f-category").selectedOptions[0].textContent;
    const id = editing ? editing.id : ($("#f-id").value.trim() || `tf-${PREFIX[category] || "pr"}-${Date.now().toString(36).slice(-5)}`);
    if (!editing && items.some((p) => p.id === id)) { err.textContent = "That product ID already exists."; return; }

    const product = {
      id, name, slug: editing?.slug || slugify(name) || id,
      category, categoryLabel, price: Math.round(price), currency: "NGN",
      description: $("#f-desc").value.trim(), shortDescription: $("#f-short").value.trim(),
      images: [...form.images], colors: [...form.colors], sizes: [...form.sizes],
      inStock: $("#f-stock").checked, isNew: $("#f-new").checked, isFeatured: $("#f-featured").checked,
      tags: $("#f-tags").value.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)
    };

    const saveBtn = $("#ad-save");
    saveBtn.disabled = true; saveBtn.textContent = "Saving…";
    try {
      await persist(product, !editing);
      toast(editing ? "Product updated" : "Product added");
      closeEditor();
      render();
    } catch (error) {
      err.textContent = error.message;
    } finally {
      saveBtn.disabled = false; saveBtn.textContent = "Save product";
    }
  });
})();
