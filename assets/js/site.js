/* Hampton Tutoring: small progressive enhancements. The site works without this file;
   it adds the email link, the mobile menu and sending the contact form without a page reload. */
(function () {
  "use strict";

  /* ---- Email address ----
     The address never appears in the HTML, and it isn't added to the page until someone
     clicks an email link, so bots that read the page (with or without running scripts)
     don't find it. It's stored reversed and put together here. */
  var EMAIL = ["moc.kooltuo", "gnirotut.notpmah"].map(function (s) {
    return s.split("").reverse().join("");
  }).reverse().join("@");

  var emailLinks = document.querySelectorAll("[data-email]");
  var revealed = false;
  var revealEmail = function () {
    revealed = true;
    emailLinks.forEach(function (el) {
      el.setAttribute("href", "mailto:" + EMAIL);
      if (el.hasAttribute("data-email-text")) {
        // <wbr> lets the address break after the @ in narrow spaces like the footer
        var parts = EMAIL.split("@");
        el.textContent = "";
        el.append(parts[0] + "@", document.createElement("wbr"), parts[1]);
      }
      if (el.hasAttribute("data-email-copy")) { addCopyButton(el); }
    });
  };

  /* A small "Copy" button next to the revealed address, for people with no mail app set up. */
  var addCopyButton = function (link) {
    if (!navigator.clipboard) { return; }
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "Copy";
    btn.addEventListener("click", function () {
      navigator.clipboard.writeText(EMAIL).then(function () {
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = "Copy"; }, 2000);
      });
    });
    link.insertAdjacentElement("afterend", btn);
  };
  emailLinks.forEach(function (el) {
    el.addEventListener("click", function (e) {
      if (revealed) { return; } // once shown, it's a normal mailto link
      e.preventDefault();
      revealEmail(); // the first click only shows the address
    });
  });

  /* ---- Mobile menu ---- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { setOpen(false); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---- Contact form (Web3Forms) ----
     The access key from web3forms.com goes in the form's hidden "access_key" field in
     index.html. Messages are delivered to the inbox that key was created for. Without
     JavaScript the form still posts straight to Web3Forms. */
  var form = document.getElementById("contact-form");
  if (!form) { return; }
  var status = form.querySelector(".form__status");
  var button = form.querySelector("button[type=submit]");
  var keyField = form.querySelector("[name=access_key]");
  var key = keyField ? keyField.value : "";

  var show = function (kind, text) {
    status.className = "form__status form__status--" + kind;
    status.textContent = text;
  };

  /* ---- hCaptcha (spam check) ----
     Uses the free hCaptcha site key that Web3Forms provides. hCaptcha's script is only
     loaded when the form comes near the screen, so the rest of the page doesn't wait for it.
     Turn on hCaptcha in the Web3Forms dashboard so submissions without it are refused. */
  var SITEKEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";
  var captchaEl = form.querySelector(".h-captcha");
  var captcha = {
    id: null,
    failed: false,
    token: function () { return captcha.id === null ? "" : window.hcaptcha.getResponse(captcha.id); },
    reset: function () { if (captcha.id !== null) { window.hcaptcha.reset(captcha.id); } }
  };
  var captchaRequested = false;

  window.hamptonCaptchaReady = function () {
    captcha.id = window.hcaptcha.render(captchaEl, {
      sitekey: SITEKEY,
      theme: "light",
      size: captchaEl.offsetWidth < 303 ? "compact" : "normal",
      callback: function () { status.className = "form__status"; status.textContent = ""; }
    });
  };

  var loadCaptcha = function () {
    if (captchaRequested || !captchaEl) { return; }
    captchaRequested = true;
    var s = document.createElement("script");
    s.src = "https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&hl=en&onload=hamptonCaptchaReady";
    s.async = true;
    s.onerror = function () { captcha.failed = true; };
    document.head.appendChild(s);
  };

  if ("IntersectionObserver" in window) {
    var watcher = new IntersectionObserver(function (entries) {
      if (entries.some(function (en) { return en.isIntersecting; })) { watcher.disconnect(); loadCaptcha(); }
    }, { rootMargin: "800px 0px" });
    watcher.observe(form);
  } else {
    loadCaptcha();
  }
  form.addEventListener("focusin", loadCaptcha);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.reportValidity()) { return; }

    if (!key || key.indexOf("YOUR_") === 0) {
      show("error", "The form isn't connected yet. Please email me instead at " + EMAIL + ".");
      return;
    }

    var data = Object.fromEntries(new FormData(form).entries());
    if (data.botcheck) { return; } // honeypot: real people never fill it in

    if (captcha.failed) {
      show("error", "The spam check couldn't load (an ad blocker can stop it). Please email me instead at " + EMAIL + ".");
      return;
    }
    var token = captcha.token();
    if (!token) {
      loadCaptcha();
      show("error", "Please tick the box to show you're not a robot, then press Send message again.");
      return;
    }
    data["h-captcha-response"] = token;
    data.subject = "New enquiry from " + (data.name || "the website");

    button.disabled = true;
    button.textContent = "Sending…";

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.success) { throw new Error(res.message || "Not sent"); }
        form.reset();
        captcha.reset();
        show("ok", "Thank you, your message has been sent. I'll get back to you at the time you suggested.");
      })
      .catch(function () {
        captcha.reset(); // each hCaptcha answer can only be used once
        show("error", "Sorry, your message didn't send. Please try again, or email me at " + EMAIL + ".");
      })
      .then(function () {
        button.disabled = false;
        button.textContent = "Send message";
      });
  });
})();
