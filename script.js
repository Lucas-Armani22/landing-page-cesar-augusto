(function () {
  "use strict";

  /* ============================================================
     CONFIG
     ============================================================ */
  // Número: (17) 3322-3430 -> código do país 55 + DDD 17 + 33223430
  var WHATSAPP_DIGITS = "551733223430";

  var WHATSAPP_MESSAGES = {
    geral: "Olá! Gostaria de saber mais sobre o atendimento e agendar uma avaliação.",
    agendar: "Olá! Gostaria de agendar uma avaliação odontológica."
  };

  /* Opening hours: 0 = Sunday ... 6 = Saturday. null = closed */
  var OPENING_HOURS = {
    0: null,
    1: { open: 8, close: 20 },
    2: { open: 8, close: 18 },
    3: { open: 8, close: 18 },
    4: { open: 8, close: 20 },
    5: { open: 8, close: 18 },
    6: null
  };

  /* ============================================================
     WHATSAPP LINKS
     ============================================================ */
  function buildWhatsAppLinks() {
    var links = document.querySelectorAll("[data-whatsapp]");
    links.forEach(function (link) {
      var kind = link.getAttribute("data-wa-msg") || "geral";
      var text = WHATSAPP_MESSAGES[kind] || WHATSAPP_MESSAGES.geral;
      var url = "https://wa.me/" + WHATSAPP_DIGITS + "?text=" + encodeURIComponent(text);
      link.setAttribute("href", url);
    });
  }

  /* ============================================================
     MOBILE MENU
     ============================================================ */
  function initMobileMenu() {
    var toggle = document.getElementById("navToggle");
    var menu = document.getElementById("mobileMenu");
    if (!toggle || !menu) return;

    function closeMenu() {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }
    function openMenu() {
      menu.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }

    toggle.addEventListener("click", function () {
      var isOpen = menu.classList.contains("is-open");
      if (isOpen) { closeMenu(); } else { openMenu(); }
    });

    menu.querySelectorAll("[data-close]").forEach(function (item) {
      item.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ============================================================
     STICKY NAVBAR SHADOW
     ============================================================ */
  function initNavbarScroll() {
    var navbar = document.getElementById("navbar");
    if (!navbar) return;
    function update() {
      if (window.scrollY > 12) {
        navbar.classList.add("is-scrolled");
      } else {
        navbar.classList.remove("is-scrolled");
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  /* ============================================================
     ACTIVE NAV LINK ON SCROLL
     ============================================================ */
  function initActiveNav() {
    var sections = document.querySelectorAll("main section[id]");
    var navLinks = document.querySelectorAll('[data-nav]');
    if (!sections.length || !navLinks.length || !("IntersectionObserver" in window)) return;

    var map = {};
    navLinks.forEach(function (link) {
      var id = link.getAttribute("href").replace("#", "");
      if (!map[id]) map[id] = [];
      map[id].push(link);
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          navLinks.forEach(function (l) { l.classList.remove("is-active"); });
          (map[id] || []).forEach(function (l) { l.classList.add("is-active"); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ============================================================
     REVEAL ON SCROLL
     ============================================================ */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });

    items.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 4, 3) * 0.08) + "s";
      observer.observe(el);
    });
  }

  /* ============================================================
     BACK TO TOP
     ============================================================ */
  function initBackToTop() {
    var btn = document.getElementById("backToTop");
    if (!btn) return;

    function update() {
      if (window.scrollY > 700) {
        btn.classList.add("is-visible");
      } else {
        btn.classList.remove("is-visible");
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ============================================================
     OPENING HOURS STATUS
     ============================================================ */
  function initHoursStatus() {
    var statusEl = document.getElementById("hoursStatus");
    var textEl = document.getElementById("hoursStatusText");
    var list = document.getElementById("hoursList");
    if (!statusEl || !textEl) return;

    function pad(n) { return n < 10 ? "0" + n : "" + n; }

    function update() {
      var now = new Date();
      var day = now.getDay();
      var hours = now.getHours() + now.getMinutes() / 60;
      var todaySchedule = OPENING_HOURS[day];
      var isOpen = !!todaySchedule && hours >= todaySchedule.open && hours < todaySchedule.close;

      statusEl.classList.toggle("is-open", isOpen);
      statusEl.classList.toggle("is-closed", !isOpen);

      if (isOpen) {
        textEl.textContent = "Aberto agora · fecha às " + pad(todaySchedule.close) + ":00";
      } else {
        textEl.textContent = "Fechado agora";
      }

      if (list) {
        var items = list.querySelectorAll("li[data-day]");
        items.forEach(function (li) {
          li.classList.toggle("is-today", parseInt(li.getAttribute("data-day"), 10) === day);
        });
      }
    }

    update();
    setInterval(update, 60000);
  }

  /* ============================================================
     TESTIMONIAL CAROUSEL (native scroll + buttons + dots)
     ============================================================ */
  function initReviewsCarousel() {
    var track = document.getElementById("reviewTrack");
    var prevBtn = document.getElementById("reviewPrev");
    var nextBtn = document.getElementById("reviewNext");
    var dotsWrap = document.getElementById("reviewDots");
    if (!track) return;

    var cards = Array.prototype.slice.call(track.children);

    function cardStep() {
      if (!cards.length) return 0;
      var card = cards[0];
      var style = window.getComputedStyle(track);
      var gap = parseFloat(style.columnGap || style.gap || "20") || 20;
      return card.getBoundingClientRect().width + gap;
    }

    function scrollByCards(dir) {
      track.scrollBy({ left: dir * cardStep(), behavior: "smooth" });
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { scrollByCards(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { scrollByCards(1); });

    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { scrollByCards(1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { scrollByCards(-1); e.preventDefault(); }
    });

    /* Dots (only meaningful / shown on small screens via CSS) */
    if (dotsWrap && cards.length) {
      cards.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", "Ir para avaliação " + (i + 1));
        if (i === 0) dot.classList.add("is-active");
        dot.addEventListener("click", function () {
          cards[i].scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
        });
        dotsWrap.appendChild(dot);
      });

      var dotButtons = Array.prototype.slice.call(dotsWrap.children);
      var ticking = false;
      track.addEventListener("scroll", function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          var trackLeft = track.getBoundingClientRect().left;
          var closest = 0;
          var closestDist = Infinity;
          cards.forEach(function (card, i) {
            var dist = Math.abs(card.getBoundingClientRect().left - trackLeft);
            if (dist < closestDist) { closestDist = dist; closest = i; }
          });
          dotButtons.forEach(function (d, i) { d.classList.toggle("is-active", i === closest); });
          ticking = false;
        });
      }, { passive: true });
    }
  }

  /* ============================================================
     SMOOTH ANCHOR SCROLL (offset for sticky navbar)
     ============================================================ */
  function initSmoothAnchors() {
    var navbar = document.getElementById("navbar");
    var links = document.querySelectorAll('a[href^="#"]');

    links.forEach(function (link) {
      link.addEventListener("click", function (e) {
        var hash = link.getAttribute("href");
        if (!hash || hash === "#" || hash.length < 2) return;
        var target = document.querySelector(hash);
        if (!target) return;

        e.preventDefault();
        var offset = navbar ? navbar.offsetHeight : 0;
        var top = target.getBoundingClientRect().top + window.pageYOffset - offset - 12;
        window.scrollTo({ top: top, behavior: "smooth" });
        history.pushState(null, "", hash);
      });
    });
  }

  /* ============================================================
     INIT
     ============================================================ */
  document.addEventListener("DOMContentLoaded", function () {
    buildWhatsAppLinks();
    initMobileMenu();
    initNavbarScroll();
    initActiveNav();
    initReveal();
    initBackToTop();
    initHoursStatus();
    initReviewsCarousel();
    initSmoothAnchors();
  });
})();
