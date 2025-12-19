/* Premium script aligned to the provided HTML
   - AOS init
   - theme toggle persisted
   - smooth scroll for nav links
   - header hide-on-scroll
   - parallax simple (parallax element)
   - lazy-loading images (img.lazy with data-src)
   - KPI counters (on intersection)
   - contact form and newsletter demo (placeholder fetch)
   - simple portfolio lightbox
*/

document.addEventListener("DOMContentLoaded", () => {
  // AOS init (if loaded)
  if (window.AOS) AOS.init({ duration: 700, once: true, offset: 120 });

  const header = document.querySelector("header");
  const themeToggle = document.getElementById("themeToggle");
  const navAnchors = document.querySelectorAll('a[href^="#"]');
  const parallax = document.querySelector(".parallax");
  const lazyImgs = document.querySelectorAll("img.lazy");
  const statsSection = document.getElementById("stats");
  const counters = document.querySelectorAll(".stat h3");
  const contactForm = document.getElementById("contactForm");
  const newsletterForm = document.querySelector(".newsletter form");

  // THEME: use class on html (mdia-light / mdia-dark)
  const THEME_KEY = "mdia_theme";
  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const setTheme = (t) => {
    const html = document.documentElement;
    if (t === "dark") {
      html.classList.remove("mdia-light");
      html.classList.add("mdia-dark");
      themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
      localStorage.setItem(THEME_KEY, "dark");
    } else {
      html.classList.remove("mdia-dark");
      html.classList.add("mdia-light");
      themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
      localStorage.setItem(THEME_KEY, "light");
    }
  };
  // init theme
  const stored = localStorage.getItem(THEME_KEY);
  if (stored) setTheme(stored);
  else setTheme(prefersDark ? "dark" : "light");

  themeToggle?.addEventListener("click", () => {
    const isDark = document.documentElement.classList.contains("mdia-dark");
    setTheme(isDark ? "light" : "dark");
    if (window.AOS) AOS.refresh();
  });

  // SMOOTH SCROLL
  navAnchors.forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href.startsWith("#")) return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (!target) return;
      const offset = header ? header.offsetHeight + 10 : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });

  // HEADER hide on scroll
  let lastY = window.scrollY;
  window.addEventListener(
    "scroll",
    throttle(() => {
      const y = window.scrollY;
      if (y > 80) header.classList.add("scrolled");
      else header.classList.remove("scrolled");
      if (y > lastY && y > 150) header.classList.add("hide");
      else header.classList.remove("hide");
      lastY = y;
    }, 50)
  );

  // PARALLAX: move parallax background slightly
  if (parallax) {
    window.addEventListener(
      "scroll",
      throttle(() => {
        const y = window.scrollY;
        parallax.style.transform = `translateY(${y * 0.2}px)`;
      }, 16)
    );
  }

  // LAZY LOAD images (IntersectionObserver)
  if ("IntersectionObserver" in window && lazyImgs.length) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const img = entry.target;
          const src = img.dataset.src;
          if (src) {
            img.src = src;
            img.addEventListener("load", () => {
              img.classList.add("loaded");
            });
          }
          obs.unobserve(img);
        });
      },
      { rootMargin: "200px" }
    );

    lazyImgs.forEach((i) => io.observe(i));
  } else {
    // fallback: load immediately
    lazyImgs.forEach((img) => {
      img.src = img.dataset.src;
      img.classList.add("loaded");
    });
  }

  // KPI counters (animate once when stats visible)
  if (statsSection && counters.length) {
    const ioStats = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            animateCounters();
            obs.disconnect();
          }
        });
      },
      { threshold: 0.35 }
    );
    ioStats.observe(statsSection);
  }

  // CONTACT FORM submit (placeholder)
  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector(
        'button[type="submit"], .btn-primary'
      );
      toggleLoading(btn, true);
      const formData = new FormData(contactForm);
      const payload = {};
      formData.forEach((v, k) => (payload[k] = v));
      try {
        // Replace with your endpoint
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Network error");
        const json = await res.json();
        contactForm.querySelector(".form-message").textContent =
          json.message || "Message envoyé 🎉";
        contactForm.querySelector(".form-message").style.color = "#34D399";
        contactForm.reset();
      } catch (err) {
        console.error(err);
        contactForm.querySelector(".form-message").textContent =
          "Erreur: Impossible d’envoyer. Réessaye plus tard.";
        contactForm.querySelector(".form-message").style.color = "#F87171";
      } finally {
        toggleLoading(btn, false);
        if (window.AOS) AOS.refresh();
      }
    });
  }

  // NEWSLETTER (form in .newsletter)
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input[type="email"]');
      const btn = newsletterForm.querySelector("button");
      if (!input || !validateEmail(input.value)) {
        alert("Email invalide");
        return;
      }
      toggleLoading(btn, true);
      try {
        // Replace with your subscription endpoint
        const res = await fetch("/api/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: input.value }),
        });
        if (!res.ok) throw new Error("Subscribe failed");
        alert("Merci ! Inscription réussie.");
        newsletterForm.reset();
      } catch (err) {
        console.error(err);
        alert("Impossible de s’inscrire pour le moment.");
      } finally {
        toggleLoading(btn, false);
      }
    });
  }

  // PORTFOLIO LIGHTBOX (basic)
  const items = document.querySelectorAll(".portfolio-item");
  items.forEach((item) => {
    item.setAttribute("tabindex", "0");
    item.addEventListener("click", () => openLightbox(item));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") openLightbox(item);
    });
  });

  // Helpers
  function animateCounters() {
    counters.forEach((h) => {
      const raw = h.textContent
        .replace(/\+/g, "")
        .replace(/[^0-9]/g, "")
        .trim();
      const target = parseInt(raw) || 0;
      const start = 0;
      const duration = 1400;
      const startTime = performance.now();
      function step(now) {
        const t = Math.min((now - startTime) / duration, 1);
        const val = Math.floor(easeOutCubic(t) * target);
        // append + when original had +
        h.textContent =
          (val === target ? target : val) +
          (/\+/.test(h.textContent) ? "+" : "");
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function openLightbox(item) {
    const title = item.querySelector(".overlay h3")?.textContent || "";
    const desc = item.querySelector(".overlay p")?.textContent || "";
    const imgSrc =
      item.querySelector("img")?.src ||
      item.querySelector("img")?.dataset?.src ||
      "";
    const modal = document.createElement("div");
    modal.className = "mdia-modal";
    modal.innerHTML = `<div class="mdia-modal-inner" role="dialog" aria-modal="true">
        <button class="mdia-modal-close" aria-label="Fermer">&times;</button>
        ${
          imgSrc
            ? `<img src="${imgSrc}" alt="${escapeHtml(
                title
              )}" style="max-width:100%;border-radius:8px;margin-bottom:12px">`
            : ""
        }
        <h3 style="margin:0 0 8px;color:var(--orange)">${escapeHtml(title)}</h3>
        <p style="color:var(--muted)">${escapeHtml(desc)}</p>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector(".mdia-modal-close").focus();
    function close() {
      modal.remove();
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) {
      if (e.key === "Escape") close();
    }
    modal.addEventListener("click", (ev) => {
      if (ev.target === modal) close();
    });
    modal.querySelector(".mdia-modal-close").addEventListener("click", close);
    document.addEventListener("keydown", onKey);
  }

  function escapeHtml(s = "") {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function validateEmail(e) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  }
  function toggleLoading(btn, on) {
    if (!btn) return;
    if (on) {
      btn.dataset.orig = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = "Envoi...";
      btn.classList.add("loading");
    } else {
      btn.disabled = false;
      btn.innerHTML = btn.dataset.orig || btn.innerHTML;
      btn.classList.remove("loading");
    }
  }
  function throttle(fn, wait = 50) {
    let last = 0;
    return function (...args) {
      const now = Date.now();
      if (now - last >= wait) {
        last = now;
        fn.apply(this, args);
      }
    };
  }
});
