// AMBER ATELIER — carousels & nav

(function(){
  // ---- header scroll state ----
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      if (window.scrollY > 40) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ---- mobile nav ----
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      nav.classList.toggle('open');
    });
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => nav.classList.remove('open'));
    });
  }

  // ---- hero crossfade ----
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroDots   = document.querySelectorAll('.hero-dot');
  if (heroSlides.length > 1) {
    let i = 0;
    const setHero = (n) => {
      heroSlides.forEach((s, k) => s.classList.toggle('active', k === n));
      heroDots.forEach((d, k) => d.classList.toggle('active', k === n));
      i = n;
    };
    heroDots.forEach((d, k) => d.addEventListener('click', () => setHero(k)));
    let timer = setInterval(() => setHero((i + 1) % heroSlides.length), 6500);
    document.querySelector('.hero')?.addEventListener('mouseenter', () => clearInterval(timer));
    document.querySelector('.hero')?.addEventListener('mouseleave', () => {
      clearInterval(timer);
      timer = setInterval(() => setHero((i + 1) % heroSlides.length), 6500);
    });
  }

  // ---- carousels ----
  document.querySelectorAll('[data-carousel]').forEach(carousel => {
    const track   = carousel.querySelector('.carousel-track');
    const slides  = carousel.querySelectorAll('.slide');
    const prev    = carousel.querySelector('.carousel-nav.prev');
    const next    = carousel.querySelector('.carousel-nav.next');
    const dotsEl  = carousel.querySelector('.carousel-dots');
    const counter = carousel.querySelector('[data-counter]');
    if (!track || !slides.length) return;

    // dots
    if (dotsEl) {
      slides.forEach((_, k) => {
        const b = document.createElement('button');
        b.className = 'dot';
        b.setAttribute('aria-label', `Slide ${k + 1}`);
        b.addEventListener('click', () => scrollTo(k));
        dotsEl.appendChild(b);
      });
    }
    const dots = dotsEl ? dotsEl.querySelectorAll('.dot') : [];

    const setActive = (n) => {
      slides.forEach((s, k) => s.classList.toggle('active', k === n));
      dots.forEach((d, k) => d.classList.toggle('active', k === n));
      if (counter) counter.textContent = `${String(n + 1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;
    };

    const scrollTo = (n) => {
      const s = slides[n];
      if (!s) return;
      track.scrollTo({ left: s.offsetLeft, behavior: 'smooth' });
    };

    // observe current
    let raf;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const center = track.scrollLeft + track.clientWidth / 2;
        let best = 0, bestDist = Infinity;
        slides.forEach((s, k) => {
          const c = s.offsetLeft + s.clientWidth / 2;
          const d = Math.abs(c - center);
          if (d < bestDist) { bestDist = d; best = k; }
        });
        setActive(best);
      });
    });

    const current = () => {
      let best = 0, bestDist = Infinity;
      slides.forEach((s, k) => {
        const c = s.offsetLeft + s.clientWidth / 2;
        const d = Math.abs(c - (track.scrollLeft + track.clientWidth / 2));
        if (d < bestDist) { bestDist = d; best = k; }
      });
      return best;
    };

    prev?.addEventListener('click', () => scrollTo((current() - 1 + slides.length) % slides.length));
    next?.addEventListener('click', () => scrollTo((current() + 1) % slides.length));

    // keyboard
    carousel.tabIndex = 0;
    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); prev?.click(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); next?.click(); }
    });

    setActive(0);
  });
  // ---- lightbox for portfolio (section 06) ----
  const portfolioSection = document.getElementById('portfolio');
  if (portfolioSection) {
    // Collect all images: gallery figures + carousel slides
    const collectImgs = () => {
      const imgs = [...portfolioSection.querySelectorAll('.portfolio-gallery figure img, .portfolio-hero .slide img')];
      return imgs.map(img => img.src);
    };

    // Build lightbox once
    let lb = document.querySelector('.lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.innerHTML = `
        <button class="lightbox-close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <button class="lightbox-nav prev" aria-label="Previous"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 6l-6 6 6 6"/></svg></button>
        <img alt="">
        <button class="lightbox-nav next" aria-label="Next"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 6l6 6-6 6"/></svg></button>
        <span class="lightbox-counter"></span>
      `;
      document.body.appendChild(lb);
    }

    const lbImg = lb.querySelector('img');
    const lbCounter = lb.querySelector('.lightbox-counter');
    const lbPrev = lb.querySelector('.lightbox-nav.prev');
    const lbNext = lb.querySelector('.lightbox-nav.next');
    const lbClose = lb.querySelector('.lightbox-close');

    let currentList = [];
    let currentIdx = 0;
    const show = (idx) => {
      if (!currentList.length) return;
      currentIdx = (idx + currentList.length) % currentList.length;
      lbImg.src = currentList[currentIdx];
      lbCounter.textContent = `${String(currentIdx + 1).padStart(2, '0')} / ${String(currentList.length).padStart(2, '0')}`;
    };
    const open = (src) => {
      currentList = collectImgs();
      const idx = currentList.indexOf(src);
      show(idx >= 0 ? idx : 0);
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    };
    const close = () => {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    };

    portfolioSection.addEventListener('click', (e) => {
      const img = e.target.closest('.portfolio-gallery figure img, .portfolio-hero .slide img');
      if (img) {
        e.preventDefault();
        open(img.src);
      }
    });

    lbClose.addEventListener('click', close);
    lbPrev.addEventListener('click', () => show(currentIdx - 1));
    lbNext.addEventListener('click', () => show(currentIdx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(currentIdx - 1);
      if (e.key === 'ArrowRight') show(currentIdx + 1);
    });
  }
})();
