(function () {
  var root = document.documentElement;
  var isEn = root.lang === 'en';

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
    var SERVICES = {
      landing: {
        name: isEn ? 'Landing Page' : 'Landing Page',
        price: 'RM 1,500',
        pct: 30,
        desc: isEn
          ? 'Focused single-page campaign or product site engineered for WhatsApp enquiries and mobile speed.'
          : 'Laman kempen atau produk satu halaman berfokus penukaran pantas & integrasi WhatsApp.',
        url: isEn ? '/en/services/landing-page/' : '/servis/landing-page/'
      },
      corporate: {
        name: isEn ? 'Corporate Website' : 'Corporate Website',
        price: 'RM 3,500',
        pct: 70,
        desc: isEn
          ? 'Multi-section company website with credible architecture, bilingual option, and technical SEO setup.'
          : 'Laman web syarikat rasmi dengan struktur meyakinkan, sokongan dwibahasa & asas SEO teknikal.',
        url: isEn ? '/en/services/corporate-website/' : '/servis/corporate-website/'
      },
      ecommerce: {
        name: isEn ? 'E-commerce Website' : 'E-commerce Website',
        price: 'RM 4,000',
        pct: 80,
        desc: isEn
          ? 'Online store with product catalogue, secure checkout flow, and CHIP Malaysian payment gateway.'
          : 'Kedai dalam talian dengan katalog produk, checkout selamat & gerbang pembayaran CHIP Malaysia.',
        url: isEn ? '/en/services/ecommerce/' : '/servis/ecommerce/'
      },
      custom: {
        name: isEn ? 'Custom Website' : 'Custom Website',
        price: 'RM 4,500',
        pct: 90,
        desc: isEn
          ? 'Bespoke website designed and coded from scratch around your brief without rigid templates.'
          : 'Dibina khas dari asas mengikut keperluan jenama anda tanpa bergantung pada templat siap.',
        url: isEn ? '/en/services/custom-website/' : '/servis/custom-website/'
      },
      pwa: {
        name: isEn ? 'Web App PWA' : 'Web App PWA',
        price: 'RM 4,500',
        pct: 90,
        desc: isEn
          ? 'Installable Progressive Web App that launches fast on phones and supports offline workflows.'
          : 'Aplikasi web boleh dipasang di telefon pintar dengan muatan pantas dan sokongan luar talian.',
        url: isEn ? '/en/services/web-app-pwa/' : '/servis/web-app-pwa/'
      },
      system: {
        name: isEn ? 'Web System Website' : 'Web System Website',
        price: 'RM 5,000',
        pct: 100,
        desc: isEn
          ? 'Internal business system, admin dashboard, or customer portal built with Laravel, PHP & MySQL.'
          : 'Sistem pengurusan dalaman, dashboard & portal pelanggan menggunakan Laravel, PHP & MySQL.',
        url: isEn ? '/en/services/web-system/' : '/servis/sistem-web/'
      }
    };

    var cselect = $('.cselect', estimator);
    var cbtn = $('.cselect-btn', estimator);
    var cval = $('.cselect-val', estimator);
    var cmenu = $('.cselect-menu', estimator);
    var opts = $$('.cselect-opt', estimator);
    var estPrice = $('#estPrice');
    var estDesc = $('#estDesc');
    var estProg = $('#estProg');
    var estDetail = $('#estDetailLink');
    var estWa = $('#estWaBtn');

    function closeDropdown() {
      if (!cselect) return;
      cselect.classList.remove('open');
      if (cbtn) cbtn.setAttribute('aria-expanded', 'false');
    }

    function selectService(key) {
      var svc = SERVICES[key] || SERVICES.landing;
      opts.forEach(function (o) {
        o.setAttribute('aria-selected', String(o.getAttribute('data-value') === key));
      });
      if (cval) cval.textContent = svc.name + ' (' + svc.price + '+)';
      if (estPrice) estPrice.textContent = svc.price;
      if (estDesc) estDesc.textContent = svc.desc;
      if (estProg) estProg.style.width = svc.pct + '%';
      if (estDetail) estDetail.setAttribute('href', svc.url);
      if (estWa) {
        var msg = isEn
          ? 'Hi NI Studio Technology, I would like a quote for ' + svc.name + ' (starting from ' + svc.price + ').'
          : 'Hai NI Studio Technology, saya berminat untuk sebut harga ' + svc.name + ' (bermula ' + svc.price + ').';
        estWa.setAttribute('href', 'https://wa.me/601112085054?text=' + encodeURIComponent(msg));
        estWa.textContent = isEn
          ? 'Request ' + svc.name + ' Quote →'
          : 'Mohon Sebut Harga ' + svc.name + ' →';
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
          selectService(opt.getAttribute('data-value'));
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

    selectService('landing');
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
          if (match) shown++;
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
          item.hidden = !(filter === 'all' || cat === filter);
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
