/*
 * Resham Art: single source of truth for services.
 * Used by services.html (cards, filters) and reusable by later phases (service pages, home, footer).
 * `icon` is the inner markup of a 24x24 stroke icon (stroke="currentColor", width 2, round caps).
 */
(function (root) {
  "use strict";

  var categories = [
    { id: "branding", label: "Branding" },
    { id: "stationery", label: "Stationery" },
    { id: "print-marketing", label: "Print Marketing" },
    { id: "packaging", label: "Packaging" },
    { id: "digital", label: "Digital" },
    { id: "outdoor-events", label: "Outdoor and Events" }
  ];

  var services = [
    // Branding
    { slug: "custom-logo", title: "Custom Logo", category: "branding",
      desc: "A memorable logo built from your story, delivered in every format you need.",
      icon: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/>' },
    { slug: "identity-card", title: "Identity Card", category: "branding",
      desc: "Professional ID cards for staff, students and members, printed to last.",
      icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.5 17c.6-2 2-3 3.5-3s2.9 1 3.5 3"/><line x1="15" y1="9" x2="18" y2="9"/><line x1="15" y1="13" x2="18" y2="13"/>' },
    { slug: "pocket-badge", title: "Pocket Badge", category: "branding",
      desc: "Neat pocket and lapel badges that carry your brand on every uniform.",
      icon: '<path d="M6 3h12v10l-6 5-6-5z"/><line x1="9.5" y1="8" x2="14.5" y2="8"/>' },

    // Stationery
    { slug: "business-card", title: "Business Card", category: "stationery",
      desc: "Premium cards in matt, gloss, spot UV and textured finishes.",
      icon: '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="6" y1="10" x2="12" y2="10"/><line x1="6" y1="14" x2="10" y2="14"/>' },
    { slug: "letter-head", title: "Letter Head", category: "stationery",
      desc: "Branded letterheads that make every letter and invoice look official.",
      icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>' },
    { slug: "envelope", title: "Envelope", category: "stationery",
      desc: "Custom envelopes in standard and special sizes, matched to your letterhead.",
      icon: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>' },
    { slug: "stationary-combo", title: "Stationary Combo", category: "stationery",
      desc: "Business card, letterhead and envelope designed together as one set.",
      icon: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>' },
    { slug: "doctors-file", title: "Doctors File", category: "stationery",
      desc: "Patient files and folders for clinics and hospitals, in durable stock.",
      icon: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/>' },
    { slug: "certificate", title: "Certificate", category: "stationery",
      desc: "Elegant certificates for awards, courses and achievements, with fine borders.",
      icon: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>' },
    { slug: "gift-voucher", title: "Gift Voucher", category: "stationery",
      desc: "Attractive gift vouchers and coupons that bring customers back.",
      icon: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>' },

    // Print Marketing
    { slug: "flyer", title: "Flyer", category: "print-marketing",
      desc: "Eye-catching flyers for offers and events, printed in any quantity.",
      icon: '<path d="M3 11v2a1 1 0 0 0 1 1h3l8 5V5L7 10H4a1 1 0 0 0-1 1z"/><path d="M19 9a4 4 0 0 1 0 6"/>' },
    { slug: "brochure", title: "Brochure", category: "print-marketing",
      desc: "Bi-fold, tri-fold and multi-page brochures that explain your business well.",
      icon: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>' },
    { slug: "school-diary", title: "School Diary", category: "print-marketing",
      desc: "Custom school diaries with your calendar, rules and branding inside.",
      icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
    { slug: "corporate-annual-report-book", title: "Corporate Annual Report Book", category: "print-marketing",
      desc: "Clear, polished annual reports with data layouts and premium binding.",
      icon: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>' },
    { slug: "magazine-adv-page", title: "Magazine Adv Page", category: "print-marketing",
      desc: "Full-page magazine advertisements designed to stop the reader.",
      icon: '<path d="M4 4h12a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2z"/><path d="M18 8h2v10a2 2 0 0 1-2 2"/><rect x="7" y="7" width="8" height="5"/><line x1="7" y1="16" x2="15" y2="16"/>' },
    { slug: "table-wall-calendar", title: "Table and Wall Calendar", category: "print-marketing",
      desc: "Branded desk and wall calendars that keep you in sight all year.",
      icon: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' },
    { slug: "marketing-stickers", title: "Marketing Stickers", category: "print-marketing",
      desc: "Die-cut and sheet stickers for promotions, giveaways and packaging.",
      icon: '<path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V9z"/><path d="M15 3v4a2 2 0 0 0 2 2h4"/><path d="M8.5 15c1 1.2 2.5 1.2 3.5 0"/>' },
    { slug: "invitation-card", title: "Invitation Card", category: "print-marketing",
      desc: "Wedding, birthday and event invitations with a refined, personal look.",
      icon: '<path d="M3 9l9-6 9 6v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="3 9 12 15 21 9"/>' },
    { slug: "target-and-wishes-card", title: "Target and Wishes Card", category: "print-marketing",
      desc: "Greeting and festival cards that send your wishes in style.",
      icon: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>' },
    { slug: "menu", title: "Menu", category: "print-marketing",
      desc: "Restaurant and cafe menus designed to look great and sell more.",
      icon: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>' },

    // Packaging
    { slug: "product-labeling", title: "Product Labeling", category: "packaging",
      desc: "Sharp, durable labels for bottles, jars, boxes and every kind of product.",
      icon: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>' },
    { slug: "product-packaging", title: "Product Packaging", category: "packaging",
      desc: "Custom boxes and cartons shaped around your product and your brand.",
      icon: '<line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>' },
    { slug: "pouch-packaging", title: "Pouch Packaging", category: "packaging",
      desc: "Printed stand-up and flat pouches for food, spices and retail goods.",
      icon: '<path d="M6 3h12l-1 4c0 1 1 2 1 3v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9c0-1 1-2 1-3z"/><line x1="7" y1="7" x2="17" y2="7"/>' },
    { slug: "craft-nonwoven-bag", title: "Craft and Nonwoven Bag", category: "packaging",
      desc: "Eco-friendly craft paper and non-woven bags printed with your logo.",
      icon: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>' },

    // Digital
    { slug: "social-media-post", title: "Social Media Post", category: "digital",
      desc: "Scroll-stopping posts, stories and campaign kits for every platform.",
      icon: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>' },

    // Outdoor and Events
    { slug: "stall-design", title: "Stall Design", category: "outdoor-events",
      desc: "Exhibition stall designs that draw crowds and show off your products.",
      icon: '<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/>' },
    { slug: "flex-design", title: "Flex Design", category: "outdoor-events",
      desc: "Large flex banners and standees with bold artwork and sharp print.",
      icon: '<rect x="2" y="4" width="20" height="12" rx="1"/><line x1="6" y1="16" x2="6" y2="21"/><line x1="18" y1="16" x2="18" y2="21"/>' },
    { slug: "out-door-branding", title: "Out Door Branding", category: "outdoor-events",
      desc: "Hoardings, signboards and vehicle branding that get noticed from afar.",
      icon: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>' },
    { slug: "dangler", title: "Dangler", category: "outdoor-events",
      desc: "In-store danglers and door hangers that promote offers at the point of sale.",
      icon: '<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="8" r="2"/><line x1="9" y1="14" x2="15" y2="14"/><line x1="9" y1="17" x2="13" y2="17"/>' }
  ];

  var data = { categories: categories, services: services };
  root.RESHAM_SERVICES = data;
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
