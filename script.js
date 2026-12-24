/* ============================================
   ARA DIGITAL — interactions
   ============================================ */
(function () {
  "use strict";

  const PHONE = "918939577780";

  /* ---------- Sticky header state ---------- */
  const header = document.getElementById("siteHeader");
  const onScroll = () => {
    if (window.scrollY > 12) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile navigation ---------- */
  const nav = document.getElementById("mainNav");
  const navToggle = document.getElementById("navToggle");

  const closeNav = () => {
    nav.classList.remove("is-open");
    navToggle.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  };

  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    navToggle.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  nav.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", closeNav)
  );

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNav();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 960) closeNav();
  });

  /* ---------- Active nav link on scroll ---------- */
  const navLinks = Array.from(nav.querySelectorAll('ul a[href^="#"]'));
  const linkedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && linkedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) =>
            a.classList.toggle(
              "is-active",
              a.getAttribute("href") === "#" + entry.target.id
            )
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    linkedSections.forEach((s) => navObserver.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const siblings = Array.from(el.parentElement.children).filter((c) =>
            c.classList.contains("reveal")
          );
          const index = Math.max(0, siblings.indexOf(el));
          el.style.transitionDelay = Math.min(index * 70, 350) + "ms";
          el.classList.add("is-visible");
          obs.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Hero slideshow ---------- */
  const showcase = document.getElementById("heroShowcase");
  if (showcase) {
    const slides = Array.from(showcase.querySelectorAll(".showcase-slide"));
    const dotsWrap = showcase.querySelector(".showcase-dots");
    const countEl = showcase.querySelector(".showcase-count");
    const prevBtn = showcase.querySelector(".showcase-prev");
    const nextBtn = showcase.querySelector(".showcase-next");
    const INTERVAL = 3000;
    let current = 0;
    let timer = null;
    let hovered = false;
    let focused = false;
    let inView = true;

    const dots = slides.map((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "showcase-dot";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "Show photo " + (i + 1) + " of " + slides.length);
      dot.addEventListener("click", () => {
        show(i);
        restart();
      });
      dotsWrap.appendChild(dot);
      return dot;
    });

    const show = (index) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === current;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
        if (active) slide.removeAttribute("aria-hidden");
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === current);
        dot.setAttribute("aria-selected", i === current ? "true" : "false");
      });
      if (countEl) countEl.textContent = current + 1 + " / " + slides.length;
    };

    const canAutoPlay = () =>
      !reduceMotion && slides.length > 1 && !hovered && !focused && inView && !document.hidden;

    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const start = () => {
      if (!canAutoPlay() || timer) return;
      timer = setInterval(() => show(current + 1), INTERVAL);
    };

    const restart = () => {
      stop();
      start();
    };

    prevBtn.addEventListener("click", () => {
      show(current - 1);
      restart();
    });
    nextBtn.addEventListener("click", () => {
      show(current + 1);
      restart();
    });

    showcase.addEventListener("mouseenter", () => {
      hovered = true;
      stop();
    });
    showcase.addEventListener("mouseleave", () => {
      hovered = false;
      start();
    });
    showcase.addEventListener("focusin", () => {
      focused = true;
      stop();
    });
    showcase.addEventListener("focusout", (e) => {
      if (showcase.contains(e.relatedTarget)) return;
      focused = false;
      start();
    });
    showcase.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        show(current - 1);
        restart();
      } else if (e.key === "ArrowRight") {
        show(current + 1);
        restart();
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          inView = entries[0].isIntersecting;
          if (inView) start();
          else stop();
        },
        { threshold: 0.15 }
      ).observe(showcase);
    }

    /* Swipe on touch screens */
    let touchX = null;
    showcase.addEventListener(
      "touchstart",
      (e) => {
        touchX = e.changedTouches[0].clientX;
        stop();
      },
      { passive: true }
    );
    showcase.addEventListener(
      "touchend",
      (e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
        start();
      },
      { passive: true }
    );

    show(0);
    start();
  }

  /* ---------- Contact form ---------- */
  const form = document.getElementById("enquiryForm");
  const nameInput = document.getElementById("name");
  const phoneInput = document.getElementById("phone");
  const serviceSelect = document.getElementById("service");
  const messageInput = document.getElementById("message");
  const successBox = document.getElementById("formSuccess");
  const waSend = document.getElementById("waSend");
  const nameError = document.getElementById("nameError");
  const phoneError = document.getElementById("phoneError");
  const serviceError = document.getElementById("serviceError");

  const setError = (input, errorEl, message) => {
    const field = input.closest(".field");
    field.classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
    errorEl.textContent = message || "";
  };

  const clearError = (input, errorEl) => setError(input, errorEl, "");

  const validateName = () => {
    const value = nameInput.value.trim();
    if (!value) return setError(nameInput, nameError, "Please enter your name."), false;
    if (value.length < 2)
      return setError(nameInput, nameError, "Name looks a little short."), false;
    if (value.length > 60)
      return setError(nameInput, nameError, "Please keep the name under 60 characters."), false;
    if (!/[a-zA-Z\u00C0-\u024F\u0900-\u097F]/.test(value))
      return setError(nameInput, nameError, "Please enter a valid name."), false;
    clearError(nameInput, nameError);
    return true;
  };

  const validatePhone = () => {
    const digits = phoneInput.value.replace(/[^\d]/g, "");
    const cleaned = digits.replace(/^91(?=\d{10}$)/, "");
    if (!cleaned) return setError(phoneInput, phoneError, "Please enter your phone number."), false;
    if (!/^[6-9]\d{9}$/.test(cleaned))
      return setError(
        phoneInput,
        phoneError,
        "Enter a valid 10-digit Indian mobile number."
      ), false;
    clearError(phoneInput, phoneError);
    return true;
  };

  const validateService = () => {
    if (!serviceSelect.value)
      return setError(serviceSelect, serviceError, "Please choose a service."), false;
    clearError(serviceSelect, serviceError);
    return true;
  };

  nameInput.addEventListener("blur", () => {
    if (nameInput.value.trim()) validateName();
  });
  phoneInput.addEventListener("blur", () => {
    if (phoneInput.value.trim()) validatePhone();
  });
  /* Keep the phone field numeric-friendly and clear errors as the user types */
  phoneInput.addEventListener("input", () => {
    phoneInput.value = phoneInput.value.replace(/[^\d\s+-]/g, "");
    if (phoneInput.value.trim()) clearError(phoneInput, phoneError);
  });
  nameInput.addEventListener("input", () => {
    if (nameInput.value.trim()) clearError(nameInput, nameError);
  });
  serviceSelect.addEventListener("change", () => clearError(serviceSelect, serviceError));

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const okName = validateName();
    const okPhone = validatePhone();
    const okService = validateService();

    if (!(okName && okPhone && okService)) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      successBox.hidden = true;
      return;
    }

    const name = nameInput.value.trim();
    const phone = phoneInput.value.replace(/[^\d]/g, "").replace(/^91(?=\d{10}$)/, "");
    const service = serviceSelect.value;
    const message = messageInput.value.trim();

    const lines = [
      "New enquiry for ARA DIGITAL",
      "",
      "Name: " + name,
      "Phone: " + phone,
      "Service: " + service,
    ];
    if (message) lines.push("Message: " + message);

    waSend.href = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(lines.join("\n"));

    successBox.hidden = false;
    successBox.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  });

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
