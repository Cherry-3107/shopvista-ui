/* ============================================================
   script.js — eGov Landing Page Scripts
   Sections:
     1. Image Error Fallback
     2. Navbar Scroll Shadow
     3. Smooth Scroll for anchor links
     4. Intersection Observer — scroll-triggered card animations
============================================================ */


/* ============================================================
   1. IMAGE ERROR FALLBACK
   If any <img> fails to load, replace its src with a CSS-drawn
   coloured placeholder so the layout never collapses.
============================================================ */
document.querySelectorAll("img[data-fallback-color]").forEach((img) => {
  img.addEventListener("error", function () {
    // Create an inline SVG that exactly matches the img dimensions
    const w   = this.getAttribute("width")  || 680;
    const h   = this.getAttribute("height") || 420;
    const bg  = this.dataset.fallbackColor  || "#dbeafe";
    const fg  = this.dataset.fallbackText   || "#1a6eff";
    const txt = this.alt || "Image";

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <rect width="100%" height="100%" fill="${bg}"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
          font-family="DM Sans, sans-serif" font-size="18" fill="${fg}" font-weight="600">
          ${txt}
        </text>
      </svg>`.trim();

    this.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    // Remove the error listener so the fallback itself doesn't trigger another error
    this.removeEventListener("error", arguments.callee);
  });
});


/* ============================================================
   2. NAVBAR SCROLL SHADOW
   Add a drop-shadow to the sticky nav after the user scrolls
   past 10px so it visually lifts off the page content.
============================================================ */
(function () {
  const nav = document.querySelector(".site-nav");
  if (!nav) return;

  function onScroll() {
    if (window.scrollY > 10) {
      nav.style.boxShadow = "0 2px 16px rgba(13,15,26,0.08)";
    } else {
      nav.style.boxShadow = "none";
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); // run once on load
})();


/* ============================================================
   3. SMOOTH SCROLL FOR ANCHOR LINKS
   Bootstrap 5 handles collapsing the mobile menu, but we also
   want any <a href="#section"> click to close the menu before
   scrolling — avoids the menu staying open over the content.
============================================================ */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const target = document.querySelector(this.getAttribute("href"));
    if (!target) return;

    // Close Bootstrap mobile navbar if it is open
    const navbarCollapse = document.querySelector(".navbar-collapse");
    if (navbarCollapse && navbarCollapse.classList.contains("show")) {
      // Use Bootstrap's Collapse API if available, otherwise remove class
      const bsCollapse = window.bootstrap?.Collapse.getInstance(navbarCollapse);
      bsCollapse ? bsCollapse.hide() : navbarCollapse.classList.remove("show");
    }

    // Slight delay so menu closes before scroll starts
    setTimeout(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);

    e.preventDefault();
  });
});


/* ============================================================
   4. INTERSECTION OBSERVER — SCROLL-TRIGGERED ANIMATIONS
   Cards and section headings fade-slide-up when they enter
   the viewport. This avoids animating elements that are never
   seen and works on all modern browsers.
============================================================ */
(function () {
  // Elements to animate on scroll
  const SELECTORS = [
    ".feature-card",
    ".product-card",
    ".stat-item",
    ".section-title",
    ".section-label",
  ];

  // Initial hidden state applied via JS (not CSS) so elements
  // are visible if JS is disabled (progressive enhancement).
  const targets = document.querySelectorAll(SELECTORS.join(", "));

  targets.forEach((el) => {
    el.style.opacity  = "0";
    el.style.transform = "translateY(24px)";
    el.style.transition = "opacity 0.55s ease, transform 0.55s ease";
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity   = "1";
          entry.target.style.transform = "translateY(0)";
          observer.unobserve(entry.target); // animate once only
        }
      });
    },
    {
      threshold: 0.12,   // trigger when 12% of the element is visible
      rootMargin: "0px 0px -40px 0px",  // slight bottom offset
    }
  );

  targets.forEach((el) => observer.observe(el));
})();
