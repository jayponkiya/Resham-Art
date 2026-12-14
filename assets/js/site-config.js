/*
 * Resham Art: central business details (single place to change).
 * main.js reads this and updates, on every page: phone and email text and links, WhatsApp links (including the floating
 * button), address text, hours text, social links and the directions link. The same values are also written as static
 * HTML in the pages (header/footer partials, contact page) so the site works without JavaScript and for search engines.
 * JSON-LD in the page heads is static too; if you change a value here, also update it there (search for the old value).
 * Not provided yet (do not invent): LinkedIn, YouTube, Google Analytics ID.
 */
(function (root) {
  "use strict";

  var config = {
    name: "Resham Art",
    url: "https://reshamart.in",
    phone: { display: "+91 82383 02010", tel: "+918238302010" },
    whatsapp: {
      number: "918238302010",
      url: "https://wa.me/918238302010",
      defaultText: "Hi Resham Art, I need a quote"
    },
    email: "reshamart2002@gmail.com",
    address: {
      full: "Resham Art, Muktiram Complex, Opp. Uday Multispeciality Hospital, Rashtriya Shala Main Road, Rajkot - 360002, Gujarat, India",
      lines: ["Resham Art, Muktiram Complex,", "Opp. Uday Multispeciality Hospital,", "Rashtriya Shala Main Road,", "Rajkot - 360002, Gujarat, India"],
      street: "Muktiram Complex, Opp. Uday Multispeciality Hospital, Rashtriya Shala Main Road",
      locality: "Rajkot",
      region: "Gujarat",
      postalCode: "360002",
      country: "IN"
    },
    social: {
      facebook: "https://www.facebook.com/share/1K9rvCHH9P/",
      instagram: "https://www.instagram.com/reshamart"
    },
    hours: "Mon-Sat 10:00 AM - 7:00 PM", // placeholder, confirm with the client
    maps: {
      embed: "https://www.google.com/maps?q=Muktiram+Complex+Rashtriya+Shala+Main+Road+Rajkot&output=embed",
      directions: "https://www.google.com/maps/dir/?api=1&destination=Muktiram+Complex+Rashtriya+Shala+Main+Road+Rajkot+360002"
    }
  };

  root.RESHAM_SITE = config;
  if (typeof module !== "undefined" && module.exports) module.exports = config;
})(typeof window !== "undefined" ? window : globalThis);
