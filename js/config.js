/**
 * TEFFACH — Central Brand Configuration
 * --------------------------------------------------------------------------
 * Replace placeholders in this file when approved brand assets, founder
 * details, product photography and official contact channels are supplied.
 * Product merchandising data lives separately in js/products.js.
 */

window.TEFFACH = window.TEFFACH || {};

window.TEFFACH.config = {
  /**
   * PHOTO UPLOADS from the admin page. Pick ONE provider; the photo is uploaded there
   * and only its link is saved in the product.
   *   "inline"     — no account needed; the photo is embedded in your products file (keep photos few/small)
   *   "catbox"     — free, no account needed (userhash optional). Hobby host: no uptime promise,
   *                  and it may block uploads made straight from a browser page.
   *   "imgbb"      — free, needs an API key from imgbb.com
   *   "cloudinary" — free tier, needs cloudName + an UNSIGNED upload preset (most reliable)
   * If an upload fails the admin shows why; you can always paste an image link instead.
   */
  uploads: {
    provider: "inline",
    catbox: { userhash: "" },
    imgbb: { apiKey: "" },
    cloudinary: { cloudName: "", uploadPreset: "" }
  },

  /**
   * ADMIN LOGIN — DEVELOPMENT ONLY.
   * This password is visible to anyone who views the source. It only hides the
   * admin page, so don't rely on it for security once the site is live.
   */
  admin: {
    email: "admin@teffach.com",
    password: "admin123"
  },

  brand: {
    name: "TEFFACH",
    mark: "TF",
    tagline: "Wear Your Identity.",
    descriptor: "Contemporary fashion, neckwear, socks and considered essentials."
  },

  // Public site address (e.g. "https://teffach.com"). When set, each product in the
  // WhatsApp order message includes a link to its page. Leave empty while on localhost.
  siteUrl: "",

  contact: {
    // Placeholders: replace with approved official channels.
    email: "hello@teffach.example",
    emailDisplay: "hello@teffach.example",
    whatsappDisplay: "+234 813 419 1282",
    whatsappNumber: "2348134191282",
    location: "Lagos, Nigeria",
    hours: "Monday – Saturday · 9:00 – 18:00 WAT"
  },

  social: {
    instagram: "https://www.instagram.com/teffach",
    tiktok: "https://www.tiktok.com/@teffach",
    whatsapp: "https://wa.me/2348134191282",
    email: "mailto:hello@teffach.example"
  },

  navigation: [
    { label: "Shop", href: "shop.html" },
    { label: "Collections", href: "shop.html#collections" },
    { label: "Our Story", href: "about.html" },
    { label: "Founders", href: "founders.html" },
    { label: "Contact", href: "contact.html" }
  ],

  /**
   * Central image registry.
   */
  images: {
    heroPrimary: "https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=1200&q=85",
    heroSecondary: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=85",
    storyPortrait: "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1000&q=85",
    campaign: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=85",
    material: "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1000&q=85",
    atelier: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85",
    editorialOne: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=85",
    editorialTwo: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85",
    editorialThree: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85",
    editorialFour: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=85",
    editorialFive: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=85",
    editorialSix: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",

    products: {
      necktieMidnight: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=85",
      necktieOlive: "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=900&q=85",
      necktieStone: "https://images.unsplash.com/photo-1589756823695-278bc923f962?auto=format&fit=crop&w=900&q=85",
      formalDetail: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=85",
      socksBlack: "https://images.unsplash.com/photo-1586350977771-b3b0abd50c40?auto=format&fit=crop&w=900&q=85",
      socksWhite: "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=900&q=85",
      shirtWhite: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85",
      shirtBlue: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85",
      linen: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=85",
      blazer: "https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=900&q=85",
      tee: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",
      teeAlt: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=85",
      scarf: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",
      pocketSquare: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=85",
      leather: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=85",
      leatherAlt: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",
      cap: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=85",
      capAlt: "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=900&q=85",
      tote: "https://images.unsplash.com/photo-1590874103328-a29560b72e4d?auto=format&fit=crop&w=900&q=85",
      toteAlt: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85"
    }
  },

  faqs: [
    {
      category: "Orders",
      question: "How do I place an order?",
      answer: "Add your selected pieces to the bag and tap Order on WhatsApp. Your order is sent to TEFFACH on WhatsApp, where we confirm availability, delivery fee and payment. No payment is taken on the website."
    },
    {
      category: "Orders",
      question: "Can I change my order after submitting it?",
      answer: "Send a message immediately through the official TEFFACH WhatsApp channel. Changes can only be made before the order has been packed or dispatched."
    },
    {
      category: "Payment",
      question: "How do I pay?",
      answer: "Payment instructions will be shared after your order is reviewed and confirmed. Do not transfer money to any channel not officially communicated by TEFFACH."
    },
    {
      category: "Delivery",
      question: "Where do you deliver?",
      answer: "TEFFACH is preparing nationwide delivery within Nigeria. Exact locations, fees and delivery timelines will be confirmed with your order."
    },
    {
      category: "Delivery",
      question: "How long does delivery take?",
      answer: "Standard delivery is estimated at 3–5 business days after confirmation. This may change during launches, holidays or high-demand periods."
    },
    {
      category: "Returns",
      question: "What is the returns policy?",
      answer: "Approved return information will be published before launch. For now, contact TEFFACH within 48 hours of delivery if an item arrives damaged or incomplete."
    },
    {
      category: "Exchanges",
      question: "Can I exchange a size or colour?",
      answer: "Exchanges are subject to availability and the final returns policy. Keep items unworn, unwashed and in original packaging until the approved policy is confirmed."
    },
    {
      category: "Product availability",
      question: "Are all website items available now?",
      answer: "Availability is shown on each product page. If you have a question about a specific item, message TEFFACH on WhatsApp before ordering and we will confirm it."
    }
  ]
};
