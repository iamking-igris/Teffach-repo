
/** TEFFACH V2 — Micro-interactions, search, reveal and forms. */
const Interactions = {
  init() {
    this.refreshReveals();
    this.initFAQ();
    this.initSearch();
    this.initQuantitySelectors();
    this.initOptionSelectors();
    this.initNewsletter();
  },

  refreshReveals() {
    const elements = document.querySelectorAll("[data-reveal]:not(.revealed)");
    if (!elements.length) return;
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("revealed"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    elements.forEach((element) => observer.observe(element));
  },

  initFAQ() {
    document.querySelectorAll(".faq-question").forEach((button) => {
      if (button.dataset.faqBound) return;
      button.dataset.faqBound = "true";
      button.addEventListener("click", () => {
        const item = button.closest(".faq-item");
        const answer = item.querySelector(".faq-answer");
        const wasOpen = item.classList.contains("open");
        item.closest(".faq-list")?.querySelectorAll(".faq-item.open").forEach((openItem) => {
          openItem.classList.remove("open");
          openItem.querySelector(".faq-answer").style.maxHeight = null;
          openItem.querySelector(".faq-question").setAttribute("aria-expanded", "false");
        });
        if (!wasOpen) {
          item.classList.add("open");
          answer.style.maxHeight = `${answer.scrollHeight}px`;
          button.setAttribute("aria-expanded", "true");
        }
      });
    });
  },

  initSearch() {
    const overlay = document.querySelector(".search-overlay");
    const input = document.querySelector(".search-input");
    const results = document.querySelector(".search-results");
    const toggle = document.querySelector("[data-search-toggle]");
    if (!overlay || !toggle) return;

    const open = () => {
      overlay.classList.add("open");
      document.body.classList.add("search-locked");
      setTimeout(() => input?.focus(), 100);
    };
    const close = () => {
      overlay.classList.remove("open");
      document.body.classList.remove("search-locked");
      if (input) input.value = "";
      if (results) results.innerHTML = "";
    };

    toggle.addEventListener("click", (event) => { event.preventDefault(); open(); });
    overlay.querySelector(".search-close")?.addEventListener("click", close);
    overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });

    let timer;
    input?.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const query = input.value.trim();
        if (!query) { results.innerHTML = ""; return; }
        const found = window.TEFFACH.products.search(query).slice(0, 7);
        results.innerHTML = found.length ? found.map((product) => `
          <a class="search-result-item" href="${window.TEFFACH.products.url(product)}">
            <img class="search-result-image" src="${product.images[0]}" alt="${product.name}" loading="lazy">
            <span>
              <span class="search-result-name">${product.name}</span><br>
              <span class="search-result-category">${product.categoryLabel}</span>
            </span>
            <span class="search-result-price">${window.TEFFACH.products.formatPrice(product.price)}</span>
          </a>`).join("") : `<p class="search-empty">No pieces found for “${query}”.</p>`;
      }, 180);
    });
  },

  initQuantitySelectors() {
    document.querySelectorAll(".product-qty").forEach((control) => {
      if (control.dataset.qtyBound) return;
      control.dataset.qtyBound = "true";
      const value = control.querySelector("[data-qty-value]");
      control.querySelector("[data-qty-decrease]")?.addEventListener("click", () => {
        const current = parseInt(value.textContent, 10) || 1;
        if (current > 1) value.textContent = current - 1;
      });
      control.querySelector("[data-qty-increase]")?.addEventListener("click", () => {
        value.textContent = (parseInt(value.textContent, 10) || 1) + 1;
      });
    });
  },

  initOptionSelectors() {
    document.querySelectorAll(".swatch-group").forEach((group) => {
      group.querySelectorAll(".swatch").forEach((button) => {
        if (button.dataset.optionBound) return;
        button.dataset.optionBound = "true";
        button.addEventListener("click", () => {
          group.querySelectorAll(".swatch").forEach((item) => item.classList.remove("active"));
          button.classList.add("active");
        });
      });
    });
    document.querySelectorAll(".size-group").forEach((group) => {
      group.querySelectorAll(".size-btn").forEach((button) => {
        if (button.dataset.optionBound) return;
        button.dataset.optionBound = "true";
        button.addEventListener("click", () => {
          group.querySelectorAll(".size-btn").forEach((item) => item.classList.remove("active"));
          button.classList.add("active");
        });
      });
    });
  },

  initNewsletter() {
    document.querySelectorAll(".newsletter-form").forEach((form) => {
      if (form.dataset.bound) return;
      form.dataset.bound = "true";
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const email = input.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          input.focus();
          window.TEFFACH.cart.showToast("Enter a valid email address.");
          return;
        }
        window.TEFFACH.cart.showToast("Thank you — your details are ready for the future mailing list.");
        form.reset();
      });
    });
  }
};

window.TEFFACH = window.TEFFACH || {};
window.TEFFACH.interactions = Interactions;
