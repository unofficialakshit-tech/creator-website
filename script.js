(() => {
  'use strict';

  const menuButton = document.getElementById('menuToggle');
  const navigation = document.getElementById('navLinks');
  const backToTop = document.getElementById('backToTop');
  const videoModal = document.getElementById('videoModal');
  const videoFrame = document.getElementById('videoFrame');
  const imageModal = document.getElementById('imageModal');
  const lightboxImage = document.getElementById('lightboxImage');

  // EDIT THESE THREE ENTRIES to use different hero photos. Local image files
  // can live in assets/hero/; full image URLs also work.
  const heroSlides = [
    {
      src: 'assets/hero/jess-portrait.jpg',
      alt: 'Jess smiling at her desk',
      position: 'center 35%'
    },
    {
      src: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=85',
      alt: 'A hiker looking out across a mountain valley',
      position: 'center 48%'
    },
    {
      src: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1400&q=85',
      alt: 'A peaceful mountain lake surrounded by forest',
      position: 'center 50%'
    }
  ];

  const heroCarousel = document.querySelector('[data-hero-carousel]');
  if (heroCarousel) {
    const heroPhoto = document.getElementById('heroPhoto');
    const dotsContainer = document.getElementById('heroSlideDots');
    const slideCounter = document.getElementById('heroSlideCounter');
    const previousButton = heroCarousel.querySelector('[data-hero-prev]');
    const nextButton = heroCarousel.querySelector('[data-hero-next]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const slideInterval = 5200;
    let activeSlide = 0;
    let autoplayTimer = null;
    let isPointerOver = false;
    let hasFocus = false;

    // Preload the next photos so transitions feel smooth after the first view.
    heroSlides.forEach((slide) => {
      const preload = new Image();
      preload.src = slide.src;
    });

    function renderDots() {
      if (!dotsContainer) return;
      dotsContainer.replaceChildren();
      heroSlides.forEach((slide, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot';
        dot.setAttribute('aria-label', `Show photo ${index + 1}: ${slide.alt}`);
        dot.setAttribute('aria-pressed', String(index === activeSlide));
        dot.addEventListener('click', () => {
          showSlide(index);
          restartAutoplay();
        });
        dotsContainer.appendChild(dot);
      });
    }

    function showSlide(index) {
      if (!heroPhoto || heroSlides.length === 0) return;
      activeSlide = (index + heroSlides.length) % heroSlides.length;
      const slide = heroSlides[activeSlide];
      heroPhoto.classList.add('is-switching');
      const nextImage = new Image();
      nextImage.onload = () => {
        heroPhoto.src = slide.src;
        heroPhoto.alt = slide.alt;
        heroPhoto.style.objectPosition = slide.position || 'center';
        window.requestAnimationFrame(() => heroPhoto.classList.remove('is-switching'));
      };
      nextImage.onerror = () => {
        // Keep the currently visible image if a remote slide cannot be reached.
        heroPhoto.classList.remove('is-switching');
      };
      nextImage.src = slide.src;

      if (slideCounter) {
        slideCounter.textContent = `${String(activeSlide + 1).padStart(2, '0')} / ${String(heroSlides.length).padStart(2, '0')}`;
      }
      if (dotsContainer) {
        dotsContainer.querySelectorAll('.carousel-dot').forEach((dot, dotIndex) => {
          dot.setAttribute('aria-pressed', String(dotIndex === activeSlide));
        });
      }
    }

    function stopAutoplay() {
      if (autoplayTimer !== null) {
        window.clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function startAutoplay() {
      stopAutoplay();
      if (reducedMotion.matches || document.hidden || isPointerOver || hasFocus || heroSlides.length < 2) return;
      autoplayTimer = window.setInterval(() => showSlide(activeSlide + 1), slideInterval);
    }

    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    renderDots();
    showSlide(0);

    if (previousButton) {
      previousButton.addEventListener('click', () => {
        showSlide(activeSlide - 1);
        restartAutoplay();
      });
    }
    if (nextButton) {
      nextButton.addEventListener('click', () => {
        showSlide(activeSlide + 1);
        restartAutoplay();
      });
    }

    heroCarousel.addEventListener('pointerenter', () => {
      isPointerOver = true;
      stopAutoplay();
    });
    heroCarousel.addEventListener('pointerleave', () => {
      isPointerOver = false;
      startAutoplay();
    });
    heroCarousel.addEventListener('focusin', () => {
      hasFocus = true;
      stopAutoplay();
    });
    heroCarousel.addEventListener('focusout', (event) => {
      if (!heroCarousel.contains(event.relatedTarget)) {
        hasFocus = false;
        startAutoplay();
      }
    });
    document.addEventListener('visibilitychange', startAutoplay);
    reducedMotion.addEventListener?.('change', startAutoplay);
    startAutoplay();
  }
  // Homepage gallery: a gentle, scroll-linked photo zoom.
  // The image frame stays fixed; only the photo inside it scales. Because the
  // scale is calculated from each card's position, scrolling back reverses it.
  const galleryImages = Array.from(document.querySelectorAll('.gallery-item img'));
  const galleryReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (galleryImages.length && !galleryReducedMotion.matches) {
    let galleryFrame = null;

    function updateGalleryZoom() {
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const isSmallScreen = window.matchMedia('(max-width: 600px)').matches;
      const maxScale = isSmallScreen ? 1.095 : 1.13;
      const startLine = viewportHeight * 1.02;
      const finishLine = viewportHeight * 0.25;
      const distance = startLine - finishLine;

      galleryImages.forEach((image) => {
        const frame = image.closest('.gallery-item');
        if (!frame) return;
        const top = frame.getBoundingClientRect().top;
        const progress = Math.min(1, Math.max(0, (startLine - top) / distance));
        const scale = 1 + ((maxScale - 1) * progress);
        image.style.setProperty('--gallery-scroll-scale', scale.toFixed(3));
      });

      galleryFrame = null;
    }

    function scheduleGalleryZoom() {
      if (galleryFrame !== null) return;
      galleryFrame = window.requestAnimationFrame(updateGalleryZoom);
    }

    window.addEventListener('scroll', scheduleGalleryZoom, { passive: true });
    window.addEventListener('resize', scheduleGalleryZoom, { passive: true });
    scheduleGalleryZoom();

    // If the visitor enables reduced motion while the page is open, remove
    // the scroll transform immediately and stop listening for scroll updates.
    galleryReducedMotion.addEventListener?.('change', (event) => {
      if (event.matches) {
        if (galleryFrame !== null) window.cancelAnimationFrame(galleryFrame);
        galleryFrame = null;
        galleryImages.forEach((image) => image.style.removeProperty('--gallery-scroll-scale'));
        window.removeEventListener('scroll', scheduleGalleryZoom);
        window.removeEventListener('resize', scheduleGalleryZoom);
      } else {
        window.addEventListener('scroll', scheduleGalleryZoom, { passive: true });
        window.addEventListener('resize', scheduleGalleryZoom, { passive: true });
        scheduleGalleryZoom();
      }
    });
  }

  let lastFocusedElement = null;

  function setMenu(open) {
    if (!menuButton || !navigation) return;
    navigation.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    // Keep the button's icon node stable so the document-level outside-click
    // handler can still recognise taps on the icon itself.
    menuButton.classList.toggle('is-open', open);
  }

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('click', (event) => {
      if (!navigation.contains(event.target) && !menuButton.contains(event.target)) {
        setMenu(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 760) setMenu(false);
    });
  }

  function updateBackToTop() {
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 500);
  }
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  updateBackToTop();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const year = document.getElementById('currentYear');
  if (year) year.textContent = new Date().getFullYear();

  function openModal(modal) {
    if (!modal) return;
    lastFocusedElement = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    const closeButton = modal.querySelector('.modal-close');
    if (closeButton) closeButton.focus();
  }

  function closeModal(modal, type) {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (type === 'video' && videoFrame) videoFrame.src = '';
    if (type === 'image' && lightboxImage) lightboxImage.src = '';
    if (!document.querySelector('.modal.open')) document.body.classList.remove('modal-open');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') lastFocusedElement.focus();
  }

  document.querySelectorAll('[data-video]').forEach((button) => {
    button.addEventListener('click', () => {
      const videoId = button.dataset.video;
      if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId || '') || !videoFrame) return;
      videoFrame.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
      videoFrame.title = button.dataset.title || 'Video player';
      openModal(videoModal);
    });
  });

  document.querySelectorAll('[data-image]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!lightboxImage) return;
      lightboxImage.src = button.dataset.image;
      lightboxImage.alt = button.querySelector('img')?.alt || 'Expanded gallery photograph';
      openModal(imageModal);
    });
  });

  document.querySelectorAll('[data-close="video"]').forEach((button) => {
    button.addEventListener('click', () => closeModal(videoModal, 'video'));
  });
  document.querySelectorAll('[data-close="image"]').forEach((button) => {
    button.addEventListener('click', () => closeModal(imageModal, 'image'));
  });

  [[videoModal, 'video'], [imageModal, 'image']].forEach(([modal, type]) => {
    if (!modal) return;
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal(modal, type);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (videoModal?.classList.contains('open')) closeModal(videoModal, 'video');
      if (imageModal?.classList.contains('open')) closeModal(imageModal, 'image');
      if (navigation?.classList.contains('open')) setMenu(false);
    }
  });
})();
