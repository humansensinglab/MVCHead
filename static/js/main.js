/* ═══════════════════════════════════════════════════════════
   Academic Project Page — main.js
   PDF viewer, BibTeX copy, scroll animations.
   No edits needed unless you want to customize behavior.
   ═══════════════════════════════════════════════════════════ */

// ── PDF Viewer ──────────────────────────────────────────

function openPDF(url, title) {
  var overlay = document.getElementById('pdfOverlay');
  var frame   = document.getElementById('pdfFrame');

  document.getElementById('pdfTitle').textContent    = title || 'PDF';
  document.getElementById('pdfDownload').href         = url;
  document.getElementById('pdfNewTab').href           = url;
  frame.src = url;

  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';

  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      overlay.classList.add('show');
    });
  });
}

function closePDF() {
  var overlay = document.getElementById('pdfOverlay');
  overlay.classList.remove('show');
  document.body.style.overflow = '';

  setTimeout(function () {
    overlay.classList.remove('active');
    document.getElementById('pdfFrame').src = '';
  }, 250);
}

// Close on Escape
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closePDF();
});

// Close on backdrop click
document.getElementById('pdfOverlay').addEventListener('click', function (e) {
  if (e.target === e.currentTarget) closePDF();
});


// ── Copy BibTeX ─────────────────────────────────────────

function copyBibtex() {
  var el  = document.getElementById('bibtex');
  var bib = el.innerText.replace('Copy', '').trim();

  navigator.clipboard.writeText(bib).then(function () {
    var btn = document.querySelector('.copy-btn');
    btn.textContent = 'Copied!';
    setTimeout(function () { btn.textContent = 'Copy'; }, 2000);
  });
}


// ── Scroll Fade-In ──────────────────────────────────────

var observer = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.fade-in').forEach(function (el) {
  observer.observe(el);
});


(() => {
  const elImg = document.querySelector("#imgSource");
  const elMag = document.querySelector("#magnifier");
  const elMagImg = document.querySelector("#magImg");
  if (!elImg || !elMag || !elMagImg) return;

  const zoom = 2.5;
  let radius = elMag.offsetWidth / 2;
  let rect = null;
  let lastEvt = null;
  let raf = 0;

  function syncRectAndSource() {
    rect = elImg.getBoundingClientRect();
    radius = elMag.offsetWidth / 2;
    elMagImg.style.width  = rect.width + "px";
    elMagImg.style.height = rect.height + "px";
    const src = elImg.currentSrc || elImg.src;
    if (elMagImg.src !== src) elMagImg.src = src;
  }

  function tick() {
    raf = 0;
    if (!lastEvt || !rect) return;
    const cx = lastEvt.clientX, cy = lastEvt.clientY;
    const x = cx - rect.left;
    const y = cy - rect.top;

    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      elMag.style.transform = "translate3d(-9999px, -9999px, 0)";
      return;
    }

    elMag.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    elMagImg.style.transform =
      `translate3d(${radius}px, ${radius}px, 0) ` +
      `scale(${zoom}) ` +
      `translate3d(${-x}px, ${-y}px, 0)`;
  }

  function onMove(e) {
    lastEvt = e;
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function onResizeOrScroll() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => { syncRectAndSource(); tick(); });
  }

  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerdown", onMove, { passive: true });

  elImg.addEventListener("pointerleave", () => {
    elMag.style.transform = "translate3d(-9999px, -9999px, 0)";
  }, { passive: true });
  window.addEventListener("resize", onResizeOrScroll, { passive: true });
  window.addEventListener("scroll",  onResizeOrScroll, { passive: true });

  if (elImg.complete) syncRectAndSource();
  else elImg.addEventListener("load", syncRectAndSource);
})();
