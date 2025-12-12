/* =======================
   LOADER (only on cold open) + fireflies
   ======================= */
/* =========================================
   LOADER — only run on HOME (index.html)
   ========================================= */
(function loaderAndFireflies() {

  // Only show loader on homepage
  const isHome =
    location.pathname.endsWith("/") ||
    location.pathname.endsWith("index.html");

  if (!isHome) {
    // Do NOT show loader.
    // Ensure page becomes visible.
    document.body.classList.remove("is-loading");

    const loader = document.getElementById("loader");
    if (loader) loader.style.display = "none";

    return;
  }

  // ---------- If we ARE on home, run full loader ----------
  const LOADER_DURATION = 3500;
  const FADE_OUT_MS = 450;

  document.body.classList.add("is-loading");

  const loader = document.getElementById("loader");
  if (!loader) {
    setTimeout(() => document.body.classList.remove("is-loading"), LOADER_DURATION);
    return;
  }

  // FIRELY LOADER CODE (unchanged from earlier) ---------------------

  let fireflyField = document.createElement("div");
  fireflyField.id = "loader-firefly-field";
  loader.appendChild(fireflyField);

  const ICON_DIR = "assets/food/";
  const ICONS = ["juice.png","cupcake.png","fries.png","taco.png","pizza.png","burger.png","soup.png"];

  const COUNT = 16;
  const MIN_DURATION = 5000;
  const MAX_DURATION = 12000;

  const rand = (a,b)=>Math.random()*(b-a)+a;
  const pick = arr => arr[Math.floor(Math.random()*arr.length)];

  function spawnFirefly() {
    const el = document.createElement("div");
    el.className = "loader-firefly medium";
    el.style.backgroundImage = `url("${ICON_DIR}${pick(ICONS)}")`;
    fireflyField.appendChild(el);

    const startX = rand(0, window.innerWidth);
    const startY = rand(0, window.innerHeight);
    const endX = rand(0, window.innerWidth);
    const endY = rand(0, window.innerHeight);

    const duration = rand(MIN_DURATION, MAX_DURATION);
    const t0 = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - t0) / duration);
      const x = startX + (endX - startX) * t;
      const y = startY + (endY - startY) * t;

      el.style.transform = `translate(${x}px, ${y}px)`;
      el.style.opacity = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1;

      if (t < 1) requestAnimationFrame(frame);
      else el.remove();
    }

    requestAnimationFrame(frame);
  }

  const spawnInterval = setInterval(() => {
    if (fireflyField.children.length < COUNT) spawnFirefly();
  }, 400);

  // end loader after duration
  function endLoader() {
    clearInterval(spawnInterval);
    loader.style.transition = `opacity ${FADE_OUT_MS}ms`;
    loader.style.opacity = "0";

    setTimeout(() => {
      loader.style.display = "none";
      document.body.classList.remove("is-loading");
    }, FADE_OUT_MS + 40);
  }

  setTimeout(endLoader, LOADER_DURATION);

})();


/* =========================
   VIDEO PLAYBACK + FALLBACK
   ========================= */
(function ensureBgVideoPlays() {
  const bg = document.getElementById("bg-video");
  const fallbackImg = document.getElementById("video-fallback");
  const overlay = document.querySelector(".bg-overlay");
  if (!bg) return;

  function useFallback() {
    try { bg.style.display = "none"; } catch(e){}
    if (fallbackImg) fallbackImg.style.display = "block";
    if (overlay) overlay.style.background = "linear-gradient(180deg, rgba(0,0,0,0.5), rgba(10,6,6,0.6))";
  }

  async function tryPlay() {
    try { await bg.play(); return true; }
    catch (err1) {
      bg.muted = true;
      try { await bg.play(); return true; }
      catch (err2) { return false; }
    }
  }

  tryPlay().then(ok => { if (!ok) useFallback(); });
  bg.addEventListener("error", () => useFallback());
})();

/* ===========================
   PARALLAX + HOVER TILT (after load)
   =========================== */
(function afterLoadEffects() {
  function init() {
    // parallax
    const photos = document.querySelectorAll(".float-photo");
    if (photos.length) {
      document.addEventListener("mousemove", (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 8;
        const y = (e.clientY / window.innerHeight - 0.5) * 8;
        photos.forEach((photo) => {
          photo.style.transform = `translate(${x}px, ${y}px)`;
        });
      });
    }

    // hover tilt
    const cards = document.querySelectorAll(".float-photo");
    cards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rotateX = ((y / rect.height) - 0.5) * 10;
        const rotateY = ((x / rect.width) - 0.5) * -10;
        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.07)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = `rotateX(0deg) rotateY(0deg) scale(1)`;
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    // wait until loader is removed
    const poll = setInterval(() => {
      if (!document.body.classList.contains("is-loading")) {
        clearInterval(poll);
        setTimeout(init, 120);
      }
    }, 120);
  });
})();

/* ===========================
   CONTACT FORM: validation (fixed regex)
   =========================== */
(function contactFormHandler(){
  const form = document.getElementById('contactForm');
  if (!form) return;
  const formMsg = document.getElementById('formMsg');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (formMsg) formMsg.textContent = '';

    const name = (form.name && form.name.value || '').trim();
    const email = (form.email && form.email.value || '').trim();
    const message = (form.message && form.message.value || '').trim();

    if (!name || !email || !message) {
      if (formMsg) formMsg.textContent = 'Please fill all fields.';
      return;
    }

    // Correct email regex (not double-escaped)
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(email)) {
      if (formMsg) formMsg.textContent = 'Please enter a valid email.';
      return;
    }

    // Simulate sending
    if (formMsg) formMsg.textContent = 'Sending...';
    setTimeout(() => {
      if (formMsg) formMsg.textContent = 'Thanks — we received your message.';
      form.reset();
    }, 900);
  });
})();

/* ================= Footer show-on-bottom script (fixed) ================= */
/* ================= Footer show-on-bottom script (robust) ================= */
/* ================= Footer show-on-bottom script (robust + debug) ================= */
(function footerOnScroll() {
  const footer = document.querySelector('.footer');
  if (!footer) {
    console.warn('[footer] no footer element found');
    return;
  }

  const DEBUG = true;           // set false to silence console.debug
  const SHOW_THRESHOLD = 0.97;  // fraction (0..1) of scroll to trigger footer (97%)

  // helper: compute reliable doc heights
  function getDocInfo() {
    const doc = document.documentElement;
    const body = document.body;
    const scrollTop = window.pageYOffset || doc.scrollTop || body.scrollTop || 0;
    const innerH = window.innerHeight || doc.clientHeight;
    // use the larger of body & doc scrollHeight to handle quirks
    const scrollH = Math.max(doc.scrollHeight, body.scrollHeight, doc.offsetHeight, body.offsetHeight);
    return { scrollTop, innerH, scrollH };
  }

  function fractionScrolled() {
    const { scrollTop, innerH, scrollH } = getDocInfo();
    const maxScrollable = Math.max(1, scrollH - innerH);
    return scrollTop / maxScrollable;
  }

  function isShortPage() {
    const { innerH, scrollH } = getDocInfo();
    return scrollH <= innerH + 2;
  }

  function showFooter() {
    if (!footer.classList.contains('footer-visible')) {
      footer.classList.add('footer-visible');
      footer.setAttribute('aria-hidden', 'false');
      if (DEBUG) console.debug('[footer] shown');
    }
  }

  function hideFooter() {
    if (footer.classList.contains('footer-visible')) {
      footer.classList.remove('footer-visible');
      footer.setAttribute('aria-hidden', 'true');
      if (DEBUG) console.debug('[footer] hidden');
    }
  }

  // Core check: show footer when user has scrolled near bottom; hide otherwise.
  function check() {
    // If page is very short, keep footer hidden (per your previous instruction)
    if (isShortPage()) {
      if (DEBUG) console.debug('[footer] short page -> keep hidden');
      hideFooter();
      return;
    }

    const frac = fractionScrolled();
    if (DEBUG) console.debug(`[footer] fraction ${frac.toFixed(3)} (threshold ${SHOW_THRESHOLD})`);

    if (frac >= SHOW_THRESHOLD) showFooter();
    else hideFooter();
  }

  // Debounced using rAF for smoothness
  let rafId = null;
  function scheduleCheck() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(check);
  }

  // show on End key (handy)
  function onKey(e) {
    if (e.key === 'End') {
      scheduleCheck();
      // Immediately reveal so user sees it if at bottom
      check();
    }
  }

  // If the footer never shows, do a one-time debug reveal (2s) so you can see it and confirm CSS is okay.
  // This helps determine whether the problem is JS detection or CSS stacking.
  function oneTimeDebugReveal() {
    if (DEBUG) {
      // only if page is tall enough to scroll (avoid showing on short pages)
      if (!isShortPage()) {
        footer.classList.add('footer-visible');
        setTimeout(() => {
          // hide again if not at bottom
          const frac = fractionScrolled();
          if (frac < SHOW_THRESHOLD) footer.classList.remove('footer-visible');
        }, 2000); // visible for 2s
        console.debug('[footer] one-time debug reveal (2s)');
      } else {
        console.debug('[footer] not performing debug reveal (short page)');
      }
    }
  }

  // attach listeners
  window.addEventListener('scroll', scheduleCheck, { passive: true });
  window.addEventListener('resize', scheduleCheck);
  document.addEventListener('keydown', onKey);
  document.addEventListener('DOMContentLoaded', () => {
    // initial check after layout settles
    setTimeout(() => {
      check();
      // do one-time debug reveal so you can visually confirm styling (remove in production)
      oneTimeDebugReveal();
    }, 120);
  });

  // initial safety check right away
  check();

})();
