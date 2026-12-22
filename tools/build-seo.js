#!/usr/bin/env node
/**
 * TEFFACH — SEO build (no dependencies). Run from the project root: node tools/build-seo.js
 * Idempotent. Regenerates: head metadata + JSON-LD in every public page (between the
 * <!--seo:start--> / <!--seo:end--> markers), products/<slug>/index.html, sitemap.xml, robots.txt.
 * Absolute-URL features (canonical, og:url, JSON-LD urls, sitemap) switch on only when
 * seo.config.json "siteUrl" is set. Run again after editing js/products-data.js.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const clip = (s, n) => { s = String(s).replace(/\s+/g, " ").trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…"; };

const cfg = JSON.parse(read("seo.config.json"));
const SITE = (cfg.siteUrl || "").replace(/\/+$/, "");
if (SITE && !/^https:\/\//.test(SITE)) throw new Error("siteUrl must start with https://");
const abs = (p) => SITE + "/" + String(p).replace(/^\/+/, "");

const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(read("js/products-data.js"), sandbox);
const products = sandbox.window.TEFFACH.productData;

const BRAND = "TEFFACH";
const HOME_DESC = "Discover TEFFACH Fashion, a contemporary fashion brand offering distinctive clothing, neckties, socks and accessories. Wear Your Identity.";

// path: URL path relative to site root ("" = homepage). index:false => noindex.
const PAGES = [
  { file: "index.html", path: "", title: "TEFFACH Fashion | Official Website", desc: HOME_DESC, home: true },
  { file: "shop.html", path: "shop.html", title: "Shop Fashion & Accessories | TEFFACH", desc: "Explore TEFFACH's fashion collections, including distinctive neckties, socks, clothing and accessories." },
  { file: "about.html", path: "about.html", title: "About TEFFACH | Our Fashion Brand & Story", desc: "Discover the story of TEFFACH, a contemporary fashion brand built around individuality, creativity and personal style. Wear Your Identity." },
  { file: "founders.html", path: "founders.html", title: "Board of Founders | TEFFACH", desc: "Meet the TEFFACH Board of Founders: Akwe Christopher, Favour, Angel and Temiloluwa Omobomi." },
  { file: "contact.html", path: "contact.html", title: "Contact TEFFACH Fashion | Official Enquiries", desc: "Contact TEFFACH Fashion through WhatsApp, social channels or the customer enquiry form." },
  { file: "faq.html", path: "faq.html", title: "Frequently Asked Questions | TEFFACH", desc: "Answers to common questions about TEFFACH orders, payment, delivery, returns and product availability." },
  { file: "cart.html", title: "Shopping Bag | TEFFACH", desc: "Review your TEFFACH shopping bag.", index: false },
  // Shell page for the dynamic ?id= view. Indexable product pages live at products/<slug>/.
  { file: "product.html", title: "Product | TEFFACH Fashion", desc: "Explore a TEFFACH product in detail.", index: false, follow: true }
];

const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;
const ogImage = (img) => (img ? (/^https?:\/\//.test(img) ? img : SITE ? abs(img) : "") : "");

function headBlock(p) {
  const out = [];
  out.push(`<title>${esc(p.title)}</title>`);
  out.push(`<meta name="description" content="${esc(p.desc)}">`);
  out.push(`<link rel="icon" href="favicon.ico" sizes="any">`, `<link rel="icon" type="image/png" sizes="32x32" href="assets/icons/favicon-32.png">`, `<link rel="apple-touch-icon" href="assets/icons/apple-touch-icon.png">`);
  const follow = p.follow ? "noindex, follow" : "noindex, nofollow";
  if (p.index === false) out.push(`<meta name="robots" content="${follow}">`);
  const url = p.index === false || !SITE ? "" : abs(p.path);
  if (url) out.push(`<link rel="canonical" href="${url}">`);
  if (p.index !== false) {
    out.push(`<meta property="og:site_name" content="${BRAND}">`, `<meta property="og:locale" content="en_NG">`,
      `<meta property="og:type" content="${p.product ? "product" : "website"}">`,
      `<meta property="og:title" content="${esc(p.title)}">`, `<meta property="og:description" content="${esc(p.desc)}">`);
    if (url) out.push(`<meta property="og:url" content="${url}">`);
    const img = ogImage(p.image || cfg.ogImage);
    if (img) out.push(`<meta property="og:image" content="${esc(img)}">`, `<meta property="og:image:alt" content="${esc(p.imageAlt || BRAND + " Fashion")}">`);
    out.push(`<meta name="twitter:card" content="${img ? "summary_large_image" : "summary"}">`,
      `<meta name="twitter:title" content="${esc(p.title)}">`, `<meta name="twitter:description" content="${esc(p.desc)}">`);
    if (img) out.push(`<meta name="twitter:image" content="${esc(img)}">`);
    if (cfg.twitterSite) out.push(`<meta name="twitter:site" content="${esc(cfg.twitterSite)}">`);
  }
  if (SITE && p.home) {
    const org = { "@context": "https://schema.org", "@type": "Organization", "@id": SITE + "/#organization", name: BRAND, alternateName: "TEFFACH Fashion", url: SITE + "/", slogan: "Wear Your Identity.", description: "TEFFACH is a contemporary fashion brand offering distinctive neckties, socks, clothing and accessories." };
    if (cfg.logo) org.logo = ogImage(cfg.logo);
    if (cfg.sameAs && cfg.sameAs.length) org.sameAs = cfg.sameAs;
    out.push(ld(org));
    out.push(ld({ "@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "/#website", name: "TEFFACH Fashion", url: SITE + "/", publisher: { "@id": SITE + "/#organization" }, inLanguage: "en" }));
  }
  if (p.jsonld) p.jsonld.forEach((o) => out.push(ld(o)));
  return "<!--seo:start-->\n  " + out.join("\n  ") + "\n  <!--seo:end-->";
}

function applyHead(html, p) {
  html = html.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->\s*/g, "");
  html = html.replace(/\s*<title>[\s\S]*?<\/title>/, "").replace(/\s*<meta name="description"[^>]*>/, "").replace(/\s*<meta name="robots"[^>]*>/, "");
  return html.replace(/(<meta name="viewport"[^>]*>)/, `$1\n  ${headBlock(p)}`);
}

// ---- main pages
for (const p of PAGES) write(p.file, applyHead(read(p.file), p));

// ---- static product pages (products/<slug>/index.html)
const template = read("product.html");
const sitemap = PAGES.filter((p) => p.index !== false).map((p) => p.path);
for (const pr of products) {
  if (!pr.slug) continue;
  const rel = `products/${pr.slug}/`;
  const desc = clip(`${pr.name} from TEFFACH Fashion. ${pr.shortDescription || pr.description || ""}`, 158);
  const img = (pr.images || [])[0];
  const meta = {
    title: `${pr.name} | TEFFACH Fashion`, desc, path: rel, product: true, image: img, imageAlt: pr.name,
    jsonld: SITE ? [
      { "@context": "https://schema.org", "@type": "Product", name: pr.name, description: clip(pr.description || pr.shortDescription || pr.name, 500), sku: pr.id, image: (pr.images || []).filter(Boolean), brand: { "@type": "Brand", name: BRAND }, url: abs(rel),
        ...(pr.categoryLabel ? { category: pr.categoryLabel } : {}),
        ...(typeof pr.price === "number" ? { offers: { "@type": "Offer", url: abs(rel), price: String(pr.price), priceCurrency: pr.currency || "NGN", availability: "https://schema.org/" + (pr.inStock ? "InStock" : "OutOfStock") } } : {}) },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: abs("") + "/" },
        { "@type": "ListItem", position: 2, name: "Shop", item: abs("shop.html") },
        { "@type": "ListItem", position: 3, name: pr.name, item: abs(rel) } ] }
    ] : []
  };
  let html = applyHead(template, meta);
  html = html.replace(/<meta name="robots"[^>]*>\s*/g, "");
  // Root-absolute base so CSS, JS and links resolve on /products/<slug> and
  // /products/<slug>/ alike. A relative ../../ base shifts when the slash is missing.
  html = html.replace(/<base\s+href="[^"]*"\s*\/?>/i, '<base href="/">');
  if (!/<base\s/i.test(html)) html = html.replace("<head>", `<head>\n  <base href="/">`);
  html = html.replace('<body data-page="product"', `<body data-page="product" data-product-slug="${esc(pr.slug)}"`);
  html = html.replace(/href="#([^"]*)"/g, `href="${rel}#$1"`);
  write(`${rel}index.html`, html);
  sitemap.push(rel);
}

// ---- sitemap.xml / robots.txt
if (SITE) {
  const urls = sitemap.map((u) => `  <url><loc>${u === "" ? SITE + "/" : abs(u)}</loc></url>`).join("\n");
  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
} else if (fs.existsSync(path.join(ROOT, "sitemap.xml"))) fs.unlinkSync(path.join(ROOT, "sitemap.xml"));
write("robots.txt", `User-agent: *\nAllow: /\n${SITE ? `\nSitemap: ${SITE}/sitemap.xml\n` : "\n# Add the Sitemap line by setting siteUrl in seo.config.json and re-running tools/build-seo.js\n"}`);

console.log(`Built ${PAGES.length} pages, ${products.length} product pages${SITE ? ", sitemap.xml" : " (siteUrl not set: canonical/OG url/JSON-LD/sitemap skipped)"}.`);
