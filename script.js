(function () {
  var root = document.documentElement;
  var isEn = root.lang === 'en';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* Theme toggle (persists via localStorage) */
  var themeBtn = $('#themeToggle');
  function applyTheme(next) {
    root.setAttribute('data-theme', next === 'dark' ? 'dark' : 'light');
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(next === 'dark'));
  }
  applyTheme(root.getAttribute('data-theme') || 'light');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('ni-theme', next); } catch (e) {}
      applyTheme(next);
    });
  }

  /* Sticky header elevation + top scroll progress hairline */
  var header = $('header.site-header');
  var progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progressBar);

  var scrollTick = false;
  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function () {
      scrollTick = false;
      var y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle('scrolled', y > 10);
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var pct = Math.min(1, Math.max(0, y / max));
      progressBar.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Progressive scroll-triggered staggered reveals */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var groups = [
      '.sec-head',
      '.feat-grid .feat-card',
      '.steps-grid .step-card',
      '.info-banner',
      '.quote-left',
      '.pricing-card',
      '.portfolio-grid .proj-card',
      '.product-card',
      '.faq-box .faq-item',
      '.support-grid .support-card',
      '.content-card',
      '.case-meta-strip',
      '.compare-table-wrap',
      '.related-grid .feat-card'
    ];
    var targets = [];
    groups.forEach(function (sel) {
      $$(sel).forEach(function (el, idx) {
        if (el.dataset.rvInit) return;
        el.dataset.rvInit = '1';
        el.style.setProperty('--stagger', String(idx % 6));
        targets.push(el);
      });
    });

    var vh = window.innerHeight || 800;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

    targets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top > vh * 0.92) {
        el.classList.add('will-reveal');
        io.observe(el);
      }
    });
  }

  /* Subtle pointer-tracking sheen on interactive cards (desktop fine pointer) */
  if (finePointer && !reduceMotion) {
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest && e.target.closest('.feat-card, .step-card, .support-card, .proj-card');
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
    }, { passive: true });
  }

  /* Mobile navigation drawer */
  var burgerBtn = $('#burgerBtn');
  var mobileNav = $('#mobileNav');
  function closeMobileNav() {
    if (!mobileNav || !burgerBtn) return;
    mobileNav.classList.remove('open');
    burgerBtn.setAttribute('aria-expanded', 'false');
  }
  if (burgerBtn && mobileNav) {
    burgerBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = mobileNav.classList.toggle('open');
      burgerBtn.setAttribute('aria-expanded', String(open));
    });
    $$('a', mobileNav).forEach(function (a) {
      a.addEventListener('click', closeMobileNav);
    });
    document.addEventListener('click', function (e) {
      if (mobileNav.classList.contains('open') && !mobileNav.contains(e.target) && !burgerBtn.contains(e.target)) {
        closeMobileNav();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMobileNav();
    });
  }

  /* Interactive Hero Quick Project Estimator */
  var estimator = $('#estimator');
  if (estimator) {
    var CHECK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>';
    var SERVICES = {
      landing: {
        name: 'Landing Page',
        price: 'RM 1,500',
        desc: isEn
          ? 'Single-page site for campaigns, products, or events built for WhatsApp enquiries.'
          : 'Laman satu halaman untuk kempen, produk atau acara dengan fokus WhatsApp.',
        points: isEn
          ? ['Custom single-page layout', 'Mobile-first speed & basic SEO', 'Direct WhatsApp enquiry flow']
          : ['Reka bentuk satu halaman tersuai', 'Responsif penuh & asas SEO', 'Butang WhatsApp terus'],
        url: isEn ? '/en/services/landing-page/' : '/servis/landing-page/'
      },
      corporate: {
        name: 'Corporate Website',
        price: 'RM 3,500',
        desc: isEn
          ? 'Company website with clear service structure, bilingual option, and technical SEO.'
          : 'Laman web syarikat dengan struktur servis jelas, pilihan dwibahasa dan SEO asas.',
        points: isEn
          ? ['Multi-section company architecture', 'Optional BM & English static pages', 'Search Console & schema setup']
          : ['Struktur profil & servis syarikat', 'Pilihan dwibahasa BM & Inggeris', 'Asas SEO teknikal & schema'],
        url: isEn ? '/en/services/corporate-website/' : '/servis/corporate-website/'
      },
      ecommerce: {
        name: 'E-commerce Website',
        price: 'RM 4,000',
        desc: isEn
          ? 'Online store with product catalogue, checkout flow, and CHIP payment integration.'
          : 'Kedai online dengan katalog produk, checkout selamat dan integrasi bayaran CHIP.',
        points: isEn
          ? ['Product catalogue & variant controls', 'Mobile-friendly cart & checkout', 'CHIP Malaysian payment gateway']
          : ['Pengurusan katalog & stok produk', 'Troli & checkout mesra telefon', 'Gerbang bayaran tempatan CHIP'],
        url: isEn ? '/en/services/ecommerce/' : '/servis/ecommerce/'
      },
      custom: {
        name: 'Custom Website',
        price: 'RM 4,500',
        desc: isEn
          ? 'Designed and coded from scratch around your brief without rigid templates.'
          : 'Direka dan dikod dari asas mengikut keperluan projek tanpa templat siap.',
        points: isEn
          ? ['Bespoke UI/UX from scratch', 'Tailored interactive workflows', 'Clean, maintainable codebase']
          : ['Reka bentuk unik dari kosong', 'Aliran interaksi khas mengikut brief', 'Kod bersih mudah diselenggara'],
        url: isEn ? '/en/services/custom-website/' : '/servis/custom-website/'
      },
      pwa: {
        name: 'Web App PWA',
        price: 'RM 4,500',
        desc: isEn
          ? 'Installable web app that launches fast on phones and works offline.'
          : 'Aplikasi web boleh dipasang di telefon, pantas dan menyokong mod luar talian.',
        points: isEn
          ? ['Add-to-home-screen manifest', 'Service worker caching & offline base', 'Responsive app-like mobile UX']
          : ['Boleh dipasang ke skrin telefon', 'Cache pantas & sokongan offline asas', 'Antaramuka mesra sentuhan'],
        url: isEn ? '/en/services/web-app-pwa/' : '/servis/web-app-pwa/'
      },
      system: {
        name: 'Web System Website',
        price: 'RM 5,000',
        desc: isEn
          ? 'Internal systems, admin dashboards, and customer portals with Laravel & MySQL.'
          : 'Sistem dalaman, dashboard & portal pelanggan menggunakan Laravel dan MySQL.',
        points: isEn
          ? ['Laravel, PHP & MySQL architecture', 'Role-based login & admin controls', 'Optional CHIP payment integration']
          : ['Backend Laravel, PHP & MySQL', 'Log masuk & kawalan peranan pengguna', 'Pilihan integrasi bayaran CHIP'],
        url: isEn ? '/en/services/web-system/' : '/servis/sistem-web/'
      }
    };

    var cselect = $('.cselect', estimator);
    var cbtn = $('.cselect-btn', estimator);
    var cval = $('.cselect-val', estimator);
    var cmenu = $('.cselect-menu', estimator);
    var opts = $$('.cselect-opt', estimator);
    var estSummary = $('.est-summary', estimator);
    var estPrice = $('#estPrice');
    var estDesc = $('#estDesc');
    var estList = $('#estList');
    var estDetail = $('#estDetailLink');
    var estWa = $('#estWaBtn');

    function closeDropdown() {
      if (!cselect) return;
      cselect.classList.remove('open');
      if (cbtn) cbtn.setAttribute('aria-expanded', 'false');
    }

    function selectService(key, animate) {
      var svc = SERVICES[key] || SERVICES.landing;
      opts.forEach(function (o) {
        o.setAttribute('aria-selected', String(o.getAttribute('data-value') === key));
      });
      if (cval) cval.textContent = svc.name + ' (' + svc.price + '+)';
      if (estPrice) estPrice.textContent = svc.price;
      if (estDesc) estDesc.textContent = svc.desc;
      if (estList) {
        estList.innerHTML = svc.points.map(function (pt) {
          return '<li>' + CHECK_ICON + '<span>' + pt + '</span></li>';
        }).join('');
      }
      if (estDetail) estDetail.setAttribute('href', svc.url);
      if (estWa) {
        var msg = isEn
          ? 'Hi NI Studio Technology, I would like a quote for ' + svc.name + ' (starting from ' + svc.price + ').'
          : 'Hai NI Studio Technology, saya berminat untuk sebut harga ' + svc.name + ' (bermula ' + svc.price + ').';
        estWa.setAttribute('href', 'https://wa.me/601112085054?text=' + encodeURIComponent(msg));
        estWa.textContent = isEn
          ? 'Request ' + svc.name + ' Quote'
          : 'Sebut Harga ' + svc.name;
      }
      if (animate && estSummary && !reduceMotion) {
        estSummary.classList.remove('is-swapping');
        void estSummary.offsetWidth;
        estSummary.classList.add('is-swapping');
      }
    }

    if (cbtn && cmenu) {
      cbtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var isOpen = cselect.classList.toggle('open');
        cbtn.setAttribute('aria-expanded', String(isOpen));
      });
      opts.forEach(function (opt, idx) {
        opt.addEventListener('click', function () {
          selectService(opt.getAttribute('data-value'), true);
          closeDropdown();
          cbtn.focus();
        });
        opt.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            opts[(idx + 1) % opts.length].focus();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            opts[(idx - 1 + opts.length) % opts.length].focus();
          } else if (e.key === 'Escape') {
            closeDropdown();
            cbtn.focus();
          }
        });
      });
      cbtn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          if (!cselect.classList.contains('open')) {
            e.preventDefault();
            cselect.classList.add('open');
            cbtn.setAttribute('aria-expanded', 'true');
            if (opts[0]) opts[0].focus();
          }
        }
      });
      document.addEventListener('click', function (e) {
        if (!cselect.contains(e.target)) closeDropdown();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeDropdown();
      });
    }

    selectService('landing', false);
  }

  /* Portfolio category filter (all cards stay in static HTML for SEO) */
  var pfButtons = $$('[data-pf-filter]');
  var pfCards = $$('.proj-card[data-cat]');
  var pfCount = $('#pfCount');
  if (pfButtons.length && pfCards.length) {
    pfButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-pf-filter');
        pfButtons.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        var shown = 0;
        pfCards.forEach(function (card) {
          var cats = (card.getAttribute('data-cat') || '').split(/\s+/);
          var match = filter === 'all' || cats.indexOf(filter) !== -1;
          card.hidden = !match;
          if (match) {
            card.classList.add('is-visible');
            shown++;
          }
        });
        if (pfCount) {
          pfCount.textContent = isEn
            ? shown + (shown === 1 ? ' project shown' : ' projects shown')
            : shown + ' projek dipaparkan';
        }
      });
    });
  }

  /* FAQ category filter */
  var faqButtons = $$('[data-faq-filter]');
  var faqItems = $$('details[data-faq-cat]');
  if (faqButtons.length && faqItems.length) {
    faqButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-faq-filter');
        faqButtons.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        faqItems.forEach(function (item) {
          var cat = item.getAttribute('data-faq-cat');
          var match = filter === 'all' || cat === filter;
          item.hidden = !match;
          if (match) item.classList.add('is-visible');
        });
      });
    });
  }

  /* Product preview tab switcher (Bilzy) */
  var prodTabs = $$('[data-prod-tab]');
  if (prodTabs.length) {
    prodTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-prod-tab');
        var scope = tab.closest('.product-preview-body') || document;
        prodTabs.forEach(function (t) {
          t.setAttribute('aria-selected', String(t === tab));
        });
        $$('.prod-panel', scope).forEach(function (panel) {
          var active = panel.id === 'prod-panel-' + target;
          panel.classList.toggle('is-active', active);
          panel.hidden = !active;
        });
      });
    });
  }

  /* Copy-to-clipboard with toast feedback */
  var toast = $('#toast');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2000);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }

  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy') || '';
      var done = function (ok) {
        var msg = ok
          ? (isEn ? 'Copied: ' + val : 'Disalin: ' + val)
          : (isEn ? 'Select text to copy' : 'Pilih teks untuk salin');
        showToast(msg);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () { done(true); }, function () { done(fallbackCopy(val)); });
      } else {
        done(fallbackCopy(val));
      }
    });
  });
})();
