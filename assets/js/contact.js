/* Resham Art: contact page. Populates the service list, validates the quote form and hands the request to WhatsApp (no backend). */
(function () {
  "use strict";

  var form = document.getElementById("quote-form");
  if (!form) return;

  var WA_NUMBER = (window.RESHAM_SITE && window.RESHAM_SITE.whatsapp.number) || "918238302010";
  var data = window.RESHAM_SERVICES;
  var select = form.elements.service;
  var status = document.getElementById("form-status");
  var summary = document.getElementById("form-summary");

  // Service options grouped by category
  if (data && select) {
    data.categories.forEach(function (c) {
      var group = document.createElement("optgroup");
      group.label = c.label;
      data.services.filter(function (s) { return s.category === c.id; }).forEach(function (s) {
        var o = document.createElement("option");
        o.value = s.slug;
        o.textContent = s.title;
        group.appendChild(o);
      });
      select.appendChild(group);
    });
    var other = document.createElement("option");
    other.value = "other";
    other.textContent = "Other / not sure yet";
    select.appendChild(other);

    // ?service=slug
    var wanted = new URLSearchParams(location.search).get("service");
    if (wanted && select.querySelector('option[value="' + wanted.replace(/[^a-z0-9-]/gi, "") + '"]')) {
      select.value = wanted.replace(/[^a-z0-9-]/gi, "");
    }
  }

  var rules = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your name."; },
    phone: function (v) {
      var d = v.replace(/\D/g, "");
      if (d.length === 12 && d.indexOf("91") === 0) d = d.slice(2);
      if (d.length === 11 && d.charAt(0) === "0") d = d.slice(1);
      return /^[6-9]\d{9}$/.test(d) ? "" : "Please enter a valid 10 digit mobile number.";
    },
    email: function (v) { return !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address, or leave it blank."; },
    service: function (v) { return v ? "" : "Please choose a service."; }
  };

  function errEl(field) { return document.getElementById("err-" + field.name); }

  function validateField(field) {
    var rule = rules[field.name];
    if (!rule) return true;
    var msg = rule(field.value);
    var el = errEl(field);
    field.setAttribute("aria-invalid", msg ? "true" : "false");
    if (el) { el.textContent = msg; el.hidden = !msg; }
    return !msg;
  }

  Object.keys(rules).forEach(function (n) {
    var f = form.elements[n];
    if (!f) return;
    f.addEventListener("blur", function () { validateField(f); });
    f.addEventListener("input", function () { if (f.getAttribute("aria-invalid") === "true") validateField(f); });
  });

  function serviceLabel() {
    var o = select.options[select.selectedIndex];
    return o ? o.textContent : "";
  }

  function buildMessage() {
    var v = function (n) { return (form.elements[n].value || "").trim(); };
    var lines = ["Hi Resham Art, I would like a quote.", "",
      "Name: " + v("name"),
      "Phone: " + v("phone")];
    if (v("email")) lines.push("Email: " + v("email"));
    lines.push("Service: " + serviceLabel());
    if (v("quantity")) lines.push("Quantity / size: " + v("quantity"));
    if (v("message")) lines.push("", "Details:", v("message"));
    return lines.join("\n");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (status) { status.hidden = true; status.innerHTML = ""; }

    var bad = [];
    Object.keys(rules).forEach(function (n) {
      var f = form.elements[n];
      if (f && !validateField(f)) bad.push(f);
    });

    if (bad.length) {
      if (summary) {
        summary.hidden = false;
        summary.textContent = "Please fix " + bad.length + (bad.length === 1 ? " field" : " fields") + " before sending.";
      }
      bad[0].focus();
      return;
    }
    if (summary) { summary.hidden = true; summary.textContent = ""; }

    var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(buildMessage());
    window.open(url, "_blank", "noopener,noreferrer");

    if (status) {
      status.hidden = false;
      status.innerHTML = "<strong>Thank you!</strong> We are opening WhatsApp with your request. Just press send there and we will reply soon. " +
        'If nothing opened, <a href="' + url + '" target="_blank" rel="noopener noreferrer">tap here to open WhatsApp</a>.';
      status.setAttribute("tabindex", "-1");
      status.focus();
    }
    form.reset();
    Object.keys(rules).forEach(function (n) {
      var f = form.elements[n];
      if (f) f.setAttribute("aria-invalid", "false");
    });
  });
})();
