// ===== LANGUAGE SWITCHER =====
let currentLang = localStorage.getItem('sova-lang') || 'en';

function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('sova-lang', lang);
  document.documentElement.lang = lang;

  const locationPhoto = document.querySelector('.location-photo');
  const locationPhotos = { en: 'images/building-en.webp', lv: 'images/building-lv.webp', ru: 'images/building.webp' };
  if (locationPhoto && locationPhotos[lang]) {
    locationPhoto.setAttribute('src', locationPhotos[lang]);
  }

  // The shop opens in the same language as this site
  document.querySelectorAll('[data-shop-link]').forEach(link => {
    link.href = `https://sovastore.lv/?lang=${lang}`;
  });

  // Update all translatable elements
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = translations[lang][key];
      } else {
        el.innerHTML = translations[lang][key];
      }
    }
  });

  // Update translatable placeholders
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const key = el.getAttribute('data-i18n-ph');
    if (translations[lang] && translations[lang][key]) {
      el.placeholder = translations[lang][key];
    }
  });

  // Update active state on switcher buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
    btn.setAttribute('aria-pressed', btn.dataset.lang === lang);
  });
  moveLangThumb();

  // Re-render open procedure modal if active
  if (typeof updateModalContent === 'function') {
    updateModalContent();
  }

}

// The coloured thumb slides to the chosen language
function moveLangThumb() {
  document.querySelectorAll('.lang-switcher').forEach(box => {
    const active = box.querySelector('.lang-btn.active');
    if (!active || !active.offsetWidth) return;
    let thumb = box.querySelector('.lang-thumb');
    if (!thumb) {
      thumb = document.createElement('span');
      thumb.className = 'lang-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      box.prepend(thumb);
      box.classList.add('has-thumb');
      // Button sizes change with the font and the screen, so keep the thumb in place without a slide
      new ResizeObserver(() => {
        thumb.classList.remove('is-ready');
        moveLangThumb();
      }).observe(box);
    }
    thumb.style.width = `${active.offsetWidth}px`;
    thumb.style.height = `${active.offsetHeight}px`;
    thumb.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
    requestAnimationFrame(() => requestAnimationFrame(() => thumb.classList.add('is-ready')));
  });
}

// Init language on load
document.addEventListener('DOMContentLoaded', () => {
  // Set up lang buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
  });
  setLanguage(currentLang);
});

// ===== NAVBAR SCROLL =====
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

// ===== MOBILE MENU =====
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
const navBackdrop = document.getElementById('navBackdrop');
const drawerClose = document.getElementById('drawerClose');

function toggleMobileMenu() {
  navToggle.classList.toggle('active');
  navToggle.setAttribute('aria-expanded', navToggle.classList.contains('active'));
  navLinks.classList.toggle('active');
  if (navBackdrop) navBackdrop.classList.toggle('active');
  document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
}

function closeMobileMenu() {
  navToggle.classList.remove('active');
  navToggle.setAttribute('aria-expanded', 'false');
  navLinks.classList.remove('active');
  if (navBackdrop) navBackdrop.classList.remove('active');
  document.body.style.overflow = '';
}

navToggle.addEventListener('click', toggleMobileMenu);
if (drawerClose) drawerClose.addEventListener('click', closeMobileMenu);
if (navBackdrop) navBackdrop.addEventListener('click', closeMobileMenu);

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});

// ===== SCROLL REVEAL =====
const revealElements = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const href = this.getAttribute('href');
    const target = href === '#' ? document.getElementById('hero') : document.querySelector(href);
    if (target) {
      const offset = 80;
      const position = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: position, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
  });
});

// ===== COUNTER ANIMATION =====
const counters = document.querySelectorAll('.about-stat-number');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const target = entry.target;
      const endValue = target.dataset.count;
      const suffix = target.dataset.suffix || '';
      let current = 0;
      const increment = Math.ceil(parseInt(endValue) / 40);
      const timer = setInterval(() => {
        current += increment;
        if (current >= parseInt(endValue)) {
          target.textContent = endValue + suffix;
          clearInterval(timer);
        } else {
          target.textContent = current + suffix;
        }
      }, 40);
      counterObserver.unobserve(target);
    }
  });
}, { threshold: 0.5 });

counters.forEach(c => counterObserver.observe(c));

// ===== PRICE ACCORDION & TABS =====
document.addEventListener('DOMContentLoaded', () => {
  const priceTabsContainer = document.getElementById('priceTabs');
  const priceTabs = document.querySelectorAll('.price-tab');
  const accordionCards = document.querySelectorAll('.price-accordion-card');
  let isTabClicking = false;
  let tabClickTimeout = null;

  // Center active tab horizontally in the tab bar without affecting window scroll
  function centerTabInBar(tab) {
    if (!priceTabsContainer || !tab) return;
    const tabOffset = tab.offsetLeft;
    const tabWidth = tab.offsetWidth;
    const containerWidth = priceTabsContainer.clientWidth;
    priceTabsContainer.scrollTo({
      left: tabOffset - (containerWidth / 2) + (tabWidth / 2),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }

  // Toggle card expand/collapse
  accordionCards.forEach(card => {
    const header = card.querySelector('.price-card-header');
    if (!header) return;
    header.addEventListener('click', () => {
      const isOpen = card.classList.toggle('open');
      header.setAttribute('aria-expanded', isOpen);
    });
  });

  // Quick jump tabs
  priceTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      isTabClicking = true;
      if (tabClickTimeout) clearTimeout(tabClickTimeout);

      const targetId = tab.dataset.target;
      const targetCard = document.getElementById(targetId);

      // Active tab styling
      priceTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      centerTabInBar(tab);

      if (targetCard) {
        // Expand target card if closed
        if (!targetCard.classList.contains('open')) {
          targetCard.classList.add('open');
          const header = targetCard.querySelector('.price-card-header');
          if (header) header.setAttribute('aria-expanded', 'true');
        }

        // Smooth scroll to target card with navbar offset
        const offset = 90;
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = targetCard.getBoundingClientRect().top;
        const elementPosition = elementRect - bodyRect;
        const offsetPosition = elementPosition - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
        });
      }

      tabClickTimeout = setTimeout(() => {
        isTabClicking = false;
      }, 1000);
    });
  });

  // IntersectionObserver to highlight active tab as user scrolls naturally
  const observer = new IntersectionObserver(entries => {
    if (isTabClicking) return; // Don't conflict with tab click smooth scroll

    entries.forEach(entry => {
      if (entry.isIntersecting && entry.target.classList.contains('open')) {
        const id = entry.target.id;
        priceTabs.forEach(tab => {
          const isActive = tab.dataset.target === id;
          if (isActive && !tab.classList.contains('active')) {
            tab.classList.add('active');
            centerTabInBar(tab);
          } else if (!isActive) {
            tab.classList.remove('active');
          }
        });
      }
    });
  }, { rootMargin: '-20% 0px -50% 0px', threshold: 0.1 });

  accordionCards.forEach(card => observer.observe(card));
});

// ===== PROCEDURE DETAILS MODAL =====
let currentModalProcKey = null;

function openProcedureModal(procKey) {
  if (typeof procedureDescriptions === 'undefined' || !procedureDescriptions[procKey]) {
    console.warn('Procedure description not found for key:', procKey);
    return;
  }

  currentModalProcKey = procKey;
  updateModalContent();

  const modalOverlay = document.getElementById('procedureModal');
  if (modalOverlay) {
    modalOverlay.classList.add('active');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }
}

function closeProcedureModal() {
  const modalOverlay = document.getElementById('procedureModal');
  if (modalOverlay) {
    modalOverlay.classList.remove('active');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }
  currentModalProcKey = null;
}

function updateModalContent() {
  if (!currentModalProcKey || typeof procedureDescriptions === 'undefined') return;
  const procData = procedureDescriptions[currentModalProcKey];
  if (!procData) return;

  const lang = (typeof currentLang !== 'undefined' ? currentLang : 'ru');
  const langData = procData[lang] || procData['ru'] || procData['lv'] || procData['en'];
  if (!langData) return;

  const badgeEl = document.getElementById('modalProcBadge');
  const titleEl = document.getElementById('modalProcTitle');
  const summaryEl = document.getElementById('modalProcSummary');
  const benefitsSec = document.getElementById('modalSectionBenefits');
  const benefitsList = document.getElementById('modalProcBenefits');
  const stepsSec = document.getElementById('modalSectionSteps');
  const stepsList = document.getElementById('modalProcSteps');
  const suitableSec = document.getElementById('modalSectionSuitable');
  const suitableTags = document.getElementById('modalProcSuitable');

  if (badgeEl) badgeEl.textContent = langData.category || '';
  if (titleEl) titleEl.textContent = langData.title || '';
  if (summaryEl) summaryEl.textContent = langData.summary || '';

  // Benefits
  if (benefitsSec && benefitsList) {
    if (langData.benefits && langData.benefits.length > 0) {
      benefitsSec.style.display = 'block';
      benefitsList.innerHTML = langData.benefits.map(b => `<li>${b}</li>`).join('');
    } else {
      benefitsSec.style.display = 'none';
    }
  }

  // Steps
  if (stepsSec && stepsList) {
    if (langData.steps && langData.steps.length > 0) {
      stepsSec.style.display = 'block';
      stepsList.innerHTML = langData.steps.map(s => `<li>${s}</li>`).join('');
    } else {
      stepsSec.style.display = 'none';
    }
  }

  // Suitable for
  if (suitableSec && suitableTags) {
    if (langData.suitableFor && langData.suitableFor.length > 0) {
      suitableSec.style.display = 'block';
      suitableTags.innerHTML = langData.suitableFor.map(t => `<span class="procedure-modal-tag">${t}</span>`).join('');
    } else {
      suitableSec.style.display = 'none';
    }
  }
}

// Bind modal listeners
document.addEventListener('DOMContentLoaded', () => {
  // Delegate clicks on info buttons
  document.addEventListener('click', (e) => {
    const infoBtn = e.target.closest('.price-info-btn');
    if (infoBtn) {
      e.preventDefault();
      e.stopPropagation();
      const procKey = infoBtn.getAttribute('data-procedure');
      if (procKey) {
        openProcedureModal(procKey);
      }
    }
  });

  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalSecondaryClose = document.getElementById('modalSecondaryClose');

  if (modalBackdrop) modalBackdrop.addEventListener('click', closeProcedureModal);
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProcedureModal);
  if (modalSecondaryClose) modalSecondaryClose.addEventListener('click', closeProcedureModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProcedureModal();
    }
  });
});




// Keep the mobile navigation usable with a keyboard and after rotation.
document.addEventListener('keydown', event => { if (event.key === 'Escape' && navLinks.classList.contains('active')) { closeMobileMenu(); navToggle.focus(); } });
window.matchMedia('(min-width: 1101px)').addEventListener('change', event => { if (event.matches) closeMobileMenu(); });

// Online booking: on tablets and phones the pill hides over the hero (it has its own button) and over the prices.
const bookTab = document.getElementById('bookTab');
[['hero', 'is-over-hero'], ['price', 'is-over-prices']].forEach(([id, cls]) => {
  const section = document.getElementById(id);
  if (bookTab && section) new IntersectionObserver(([e]) => bookTab.classList.toggle(cls, e.isIntersecting)).observe(section);
});

// Shop "what you will find" cards: always open on desktop/tablet; on phones tap to open (first one open)
// with a smooth slide of the description.
(() => {
  const cards = [...document.querySelectorAll('.shop-gift')];
  if (!cards.length) return;
  const phone = window.matchMedia('(max-width: 600px)');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(.25, .46, .45, .94)';
  const sync = () => {
    cards.forEach((card, i) => {
      card._anim?.cancel();
      card._textAnim?.cancel();
      card.style.height = '';
      card.open = phone.matches ? i === 0 : true;
      card.classList.toggle('is-open', card.open);
      card.querySelector('summary').tabIndex = phone.matches ? 0 : -1;
    });
  };
  const toggle = card => {
    const summary = card.querySelector('summary');
    const text = card.querySelector('p');
    const opening = !card.classList.contains('is-open');
    card.classList.toggle('is-open', opening);
    if (calm.matches || !card.animate) { card.open = opening; return; }
    const from = card.offsetHeight;
    card._anim?.cancel();
    if (opening) card.open = true;
    const to = opening ? card.scrollHeight : summary.offsetHeight;
    card._textAnim?.cancel();
    // fill: 'forwards' keeps the last frame until we finish, so the closed card never
    // jumps back to full height (and shows its text) for a frame.
    card._anim = card.animate({ height: [from + 'px', to + 'px'] }, { duration: 380, easing: EASE, fill: 'forwards' });
    card._textAnim = text?.animate(opening
      ? { opacity: [0, .85], transform: ['translateY(-6px)', 'none'] }
      : { opacity: [.85, 0] }, { duration: opening ? 380 : 220, easing: EASE, fill: 'forwards' });
    card._anim.onfinish = () => {
      if (!opening) card.open = false;
      card._anim.cancel(); card._anim = null;
      card._textAnim?.cancel(); card._textAnim = null;
    };
  };
  cards.forEach(card => card.querySelector('summary').addEventListener('click', e => {
    e.preventDefault();
    if (phone.matches) toggle(card);
  }));
  sync();
  phone.addEventListener('change', sync);
})();
