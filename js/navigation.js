
/** TEFFACH V2 — Navigation, drawers and shared header behaviour. */
const Navigation = {
  init() {
    this.header = document.querySelector(".site-header");
    this.menuToggle = document.querySelector(".menu-toggle");
    this.mobileNav = document.querySelector(".nav-mobile");
    this.cartDrawer = document.querySelector(".cart-drawer");
    this.cartOverlay = document.querySelector(".cart-drawer-overlay");
    this.bind();
    this.setActiveLink();
    this.handleScroll();
  },

  bind() {
    window.addEventListener("scroll", () => this.handleScroll(), { passive: true });
    this.menuToggle?.addEventListener("click", () => this.toggleMenu());
    this.mobileNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => this.closeMenu()));

    document.querySelectorAll("[data-cart-toggle]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        this.openCart();
      });
    });

    document.querySelector(".cart-drawer-close")?.addEventListener("click", () => this.closeCart());
    this.cartOverlay?.addEventListener("click", () => this.closeCart());

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      this.closeMenu();
      this.closeCart();
      document.querySelector(".search-overlay")?.classList.remove("open");
      document.body.classList.remove("search-locked");
    });
  },

  handleScroll() {
    if (!this.header) return;
    this.header.classList.toggle("scrolled", window.scrollY > 20 || document.body.classList.contains("page-inner"));
  },

  toggleMenu() {
    const isOpen = this.mobileNav.classList.contains("open");
    isOpen ? this.closeMenu() : this.openMenu();
  },

  openMenu() {
    this.mobileNav.classList.add("open");
    this.menuToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("menu-locked");
  },

  closeMenu() {
    if (!this.mobileNav) return;
    this.mobileNav.classList.remove("open");
    this.menuToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-locked");
  },

  openCart() {
    window.TEFFACH?.cart?.renderDrawer();
    this.cartDrawer?.classList.add("open");
    this.cartOverlay?.classList.add("open");
    document.body.classList.add("drawer-locked");
  },

  closeCart() {
    this.cartDrawer?.classList.remove("open");
    this.cartOverlay?.classList.remove("open");
    document.body.classList.remove("drawer-locked");
  },

  setActiveLink() {
    const current = window.location.pathname.split("/").pop() || "index.html";
    const currentFile = current.endsWith(".html") ? current : `${current || "index"}.html`;
    document.querySelectorAll(".nav-link, .nav-mobile-link").forEach((link) => {
      const href = link.getAttribute("href") || "";
      const target = href.split("#")[0];
      link.classList.toggle("active", target === current || target === currentFile || (current === "" && target === "index.html"));
    });
  }
};

window.TEFFACH = window.TEFFACH || {};
window.TEFFACH.navigation = Navigation;
