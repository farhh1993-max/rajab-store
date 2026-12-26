/* =========================================================
   Storefront template — renders every page from products.json
   Nothing here is specific to one product category.
   ========================================================= */
(function () {
  'use strict';

  var ICON = {
    wa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.74.46 3.44 1.32 4.94L2 22l5.36-1.4a9.8 9.8 0 0 0 4.68 1.2h.01c5.43 0 9.84-4.4 9.84-9.84C21.89 6.4 17.48 2 12.04 2Zm0 17.96h-.01a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.07.8.82-3-.2-.31a8.13 8.13 0 0 1-1.24-4.3c0-4.5 3.66-8.16 8.16-8.16 2.18 0 4.23.85 5.77 2.4a8.1 8.1 0 0 1 2.39 5.77c0 4.5-3.66 8.15-8.16 8.15Zm4.48-6.11c-.25-.12-1.45-.72-1.68-.8-.22-.08-.39-.12-.55.13-.16.24-.63.8-.77.96-.14.16-.28.18-.53.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.24.25-.4.08-.16.04-.3-.02-.43-.06-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.12 3.64.58.25 1.02.4 1.37.5.58.19 1.1.16 1.51.1.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.23-.16-.48-.28Z"/></svg>',
    check: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.5 5 5L20 6.5"/></svg>',
    truck: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 6.5h11v10h-11z"/><path d="M12.5 9.5h4l3 3v4h-7z"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>',
    card: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/></svg>',
    chat: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.7-.8L3 21l1.9-5a8.2 8.2 0 0 1-.9-3.8 8.4 8.4 0 0 1 8.5-8.2 8.4 8.4 0 0 1 8.5 8.2Z"/></svg>'
  };

  var data = null;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function $(id) { return document.getElementById(id); }

  function money(n) {
    var cur = (data.store && data.store.currency) || '';
    var num = Number(n);
    return (isFinite(num) ? num.toLocaleString('en-US') : String(n)) + ' ' + cur;
  }

  function shippingSummary() {
    return (data.store.shipping || []).map(function (s) {
      return s.label + ' ' + money(s.price);
    }).join(' · ');
  }

  function waNumber() {
    return String((data.store && data.store.whatsapp) || '').replace(/[^0-9]/g, '');
  }

  function waLink(text) {
    return 'https://wa.me/' + waNumber() + '?text=' + encodeURIComponent(text);
  }

  function orderMessage(p) {
    var lines = [
      'مرحبًا ' + data.store.name + '، عايز أطلب: ' + p.name + ' (' + money(p.price) + ').',
      'الشحن: ' + shippingSummary() + '.'
    ];
    lines.push(p.order_note ? p.order_note : 'ممكن تبعتلي بيانات التحويل وطريقة الشحن؟');
    return lines.join('\n');
  }

  function genericMessage() {
    return 'مرحبًا ' + data.store.name + '، عايز أستفسر عن المنتجات المتاحة.';
  }

  function setText(id, value) {
    var el = $(id);
    if (el) el.textContent = value == null ? '' : value;
  }

  function chatUrl() {
    return String((data.store && data.store.chat_url) || '');
  }

  function chatLinkHTML(cls, style) {
    return '<a class="btn ' + cls + ' chat-cta" href="' + esc(chatUrl()) + '" target="_blank" rel="noopener"' +
      (style ? ' style="' + style + '"' : '') + '>' + ICON.chat + '<span>اسأل عن المنتج</span></a>';
  }

  /* Customer chat button: one on the home page, one on every product page, one in the footer. */
  function mountChat() {
    if (!chatUrl()) return;
    var hero = document.querySelector('.hero-actions');
    if (hero && !hero.querySelector('.chat-cta')) {
      hero.insertAdjacentHTML('beforeend', chatLinkHTML('btn-ghost'));
    }
    var panel = document.querySelector('.cta-panel');
    if (panel && !panel.querySelector('.chat-cta')) {
      panel.insertAdjacentHTML('beforeend', chatLinkHTML('btn-ghost btn-block', 'margin-top:10px'));
    }
    var contact = document.querySelector('.footer-contact');
    if (contact && !contact.querySelector('.chat-cta')) {
      contact.insertAdjacentHTML('beforeend', chatLinkHTML('btn-ghost', 'min-height:42px;padding:8px 16px'));
    }
  }

  /* ---------------- shared chrome ---------------- */

  function renderChrome() {
    var s = data.store;
    document.title = (document.body.dataset.page === 'home')
      ? s.name + ' · ' + (s.tagline || '')
      : document.title;

    setText('brand-name', s.name);
    setText('footer-name', s.name);
    setText('brand-mark', s.logo_letter || (s.name || 'م').trim().charAt(0));
    setText('footer-mark', s.logo_letter || (s.name || 'م').trim().charAt(0));
    setText('footer-note', s.footer_note || '');

    var phone = $('footer-phone');
    if (phone) {
      phone.textContent = s.whatsapp_display || ('+' + waNumber());
      phone.href = waLink(genericMessage());
      phone.target = '_blank';
      phone.rel = 'noopener';
    }

    ['header-wa', 'footer-wa'].forEach(function (id) {
      var el = $(id);
      if (el) { el.href = waLink(genericMessage()); el.target = '_blank'; el.rel = 'noopener'; }
    });

    var payList = $('pay-list');
    if (payList) {
      payList.innerHTML = (s.payment_lines || []).map(function (line) {
        return '<li>' + ICON.check + '<span>' + esc(line) + '</span></li>';
      }).join('');
    }

    var table = $('ship-table');
    if (table) {
      table.innerHTML = (s.shipping || []).map(function (row) {
        return '<tr><td>' + esc(row.label) + '</td><td>' + esc(money(row.price)) + '</td></tr>';
      }).join('');
    }
    setText('ship-note', s.shipping_note || '');

    var faq = $('faq-list');
    if (faq) {
      faq.innerHTML = (s.faq || []).map(function (item) {
        return '<details class="q"><summary>' + esc(item.q) + '</summary><div class="a">' + esc(item.a) + '</div></details>';
      }).join('');
    }

    mountChat();
  }

  /* ---------------- cards ---------------- */

  function cardHTML(p) {
    var img = (p.images && p.images[0]) || '';
    var href = 'p/' + encodeURIComponent(p.id) + '/';
    var out = !p.in_stock;
    var badge = p.badge ? '<span class="badge">' + esc(p.badge) + '</span>' : '';
    var compare = (p.compare_price && Number(p.compare_price) > Number(p.price))
      ? '<span class="compare">' + esc(money(p.compare_price)) + '</span>' : '';
    var cta = out
      ? '<span class="stock-out">غير متوفر حاليًا</span>'
      : '<a class="btn btn-primary" href="' + waLink(orderMessage(p)) + '" target="_blank" rel="noopener">' + ICON.wa + '<span>اطلب على واتساب</span></a>';

    return '<article class="card">' +
      '<a class="card-media" href="' + href + '" aria-label="' + esc(p.name) + '">' +
        '<img src="' + esc(img) + '" alt="' + esc(p.name) + '" loading="lazy" width="800" height="800">' + badge +
      '</a>' +
      '<div class="card-body">' +
        (p.category ? '<span class="card-cat">' + esc(p.category) + '</span>' : '') +
        '<h3 class="card-title"><a href="' + href + '">' + esc(p.name) + '</a></h3>' +
        '<p class="card-desc">' + esc(p.short || '') + '</p>' +
        '<div class="price-row"><span class="price">' + esc(money(p.price)) + '</span>' + compare + '</div>' +
        '<div class="card-actions">' + cta +
          '<a class="link-more" href="' + href + '">التفاصيل <span aria-hidden="true">←</span></a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderGrid(el, products) {
    if (!el) return;
    el.innerHTML = products.map(cardHTML).join('');
  }

  /* ---------------- home ---------------- */

  function renderHome() {
    var s = data.store;

    setText('hero-eyebrow', s.hero && s.hero.eyebrow);
    setText('hero-title', s.hero && s.hero.title);
    setText('hero-sub', s.hero && s.hero.subtitle);

    var heroImg = $('hero-img');
    if (heroImg && s.hero && s.hero.image) {
      heroImg.src = s.hero.image;
      heroImg.alt = s.hero.image_alt || 'منتج من كتالوج المتجر';
    }
    var heroWa = $('hero-wa');
    if (heroWa) { heroWa.href = waLink(genericMessage()); }

    var trust = $('trust');
    if (trust) {
      var icons = [ICON.truck, ICON.card, ICON.chat];
      trust.innerHTML = (s.trust || []).map(function (t, i) {
        return '<div class="trust-item">' + (icons[i] || ICON.check) +
          '<div><strong>' + esc(t.title) + '</strong><span>' + esc(t.text) + '</span></div></div>';
      }).join('');
    }

    var why = $('why-grid');
    if (why) {
      why.innerHTML = (s.benefits || []).map(function (b, i) {
        return '<div class="why-item"><span class="why-num">' + (i + 1) + '</span>' +
          '<h3>' + esc(b.title) + '</h3><p>' + esc(b.text) + '</p></div>';
      }).join('');
    }

    var list = data.products || [];
    var avail = list.filter(function (p) { return p.in_stock !== false; }).length;
    setText('products-sub', avail + ' منتجات متوفرة دلوقتي، بسعرها النهائي.');

    renderGrid($('grid'), list);
    renderChrome();
    document.title = s.name + (s.tagline ? ' · ' + s.tagline : '');
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', (s.hero && s.hero.subtitle) || s.tagline || '');
  }

  /* ---------------- product page ---------------- */

  function currentId() {
    var m = location.pathname.match(/\/p\/([^\/]+)\/?$/);
    if (m) return decodeURIComponent(m[1]);
    var q = new URLSearchParams(location.search).get('id');
    return q || null;
  }

  /* product-page overrides: specs, payment, shipping note, exchange, faq */
  function applyProductOverrides(p) {
    /* per-product overrides: specs, payment, shipping note, exchange, faq */
    var specs = $('p-specs');
    if (specs && p.specs && p.specs.length) {
      specs.innerHTML = p.specs.map(function (s) {
        return '<tr><td>' + esc(s.label) + '</td><td>' + esc(s.value) + '</td></tr>';
      }).join('');
    } else {
      var specsBlock = $('specs-block');
      if (specsBlock) specsBlock.style.display = 'none';
    }

    var payList = $('pay-list');
    if (payList && p.payment_lines && p.payment_lines.length) {
      payList.innerHTML = p.payment_lines.map(function (line) {
        return '<li>' + ICON.check + '<span>' + esc(line) + '</span></li>';
      }).join('');
    }

    if (p.shipping_note) setText('ship-note', p.shipping_note);

    var exchange = $('exchange-note');
    if (exchange && p.exchange_note) {
      exchange.textContent = p.exchange_note;
      exchange.hidden = false;
      setText('pay-title', 'الدفع والاستبدال');
    }

    if (p.faq && p.faq.length) {
      var pfaq = $('faq-list');
      if (pfaq) {
        pfaq.innerHTML = p.faq.map(function (item) {
          return '<details class="q"><summary>' + esc(item.q) + '</summary><div class="a">' + esc(item.a) + '</div></details>';
        }).join('');
      }
    }
  }

  function renderProduct() {
    var id = currentId();
    var p = (data.products || []).filter(function (x) { return x.id === id; })[0];
    var wrapEl = document.querySelector('.pdp .wrap');

    if (!p) {
      document.title = 'المنتج غير موجود — ' + data.store.name;
      if (wrapEl) {
        wrapEl.innerHTML = '<div class="panel" style="margin-top:30px">' +
          '<h1 style="font-size:24px">المنتج ده مش موجود</h1>' +
          '<p style="margin-top:10px;color:#565d68">يمكن اللينك قديم أو المنتج اتشال من المتجر.</p>' +
          '<a class="btn btn-primary" style="margin-top:16px" href="./#products">شوف كل المنتجات</a></div>';
      }
      var bar = document.querySelector('.sticky-bar');
      if (bar) bar.style.display = 'none';
      renderChrome();
      return;
    }

    document.title = p.name + ' — ' + data.store.name;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', (p.short || '') + ' السعر: ' + money(p.price) + '.');

    var main = $('p-img');
    if (main) {
      main.src = (p.images && p.images[0]) || '';
      main.alt = p.name;
    }

    var thumbs = $('p-thumbs');
    if (thumbs) {
      if (p.images && p.images.length > 1) {
        thumbs.innerHTML = p.images.map(function (src, i) {
          return '<button class="thumb" type="button" aria-pressed="' + (i === 0) + '" data-src="' + esc(src) + '">' +
            '<img src="' + esc(src) + '" alt="' + esc(p.name + ' — صورة ' + (i + 1)) + '" loading="lazy" width="80" height="80"></button>';
        }).join('');
        thumbs.addEventListener('click', function (e) {
          var btn = e.target.closest('.thumb');
          if (!btn || !main) return;
          main.src = btn.dataset.src;
          Array.prototype.forEach.call(thumbs.querySelectorAll('.thumb'), function (b) {
            b.setAttribute('aria-pressed', String(b === btn));
          });
        });
      } else {
        thumbs.style.display = 'none';
      }
    }

    setText('p-cat', p.category || '');
    setText('p-name', p.name);
    setText('p-short', p.short || '');
    setText('p-price', money(p.price));

    var compare = $('p-compare');
    if (compare) {
      if (p.compare_price && Number(p.compare_price) > Number(p.price)) {
        compare.textContent = money(p.compare_price);
        compare.hidden = false;
      } else {
        compare.hidden = true;
      }
    }

    setText('p-ship', 'الشحن: ' + shippingSummary());

    var out = p.in_stock === false;
    ['p-wa', 'p-wa-2', 'sticky-wa'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      if (out) {
        el.setAttribute('aria-disabled', 'true');
        el.removeAttribute('href');
        el.textContent = 'غير متوفر حاليًا';
      } else {
        el.href = waLink(orderMessage(p));
        el.target = '_blank';
        el.rel = 'noopener';
        el.innerHTML = ICON.wa + '<span>اطلب على واتساب</span>';
      }
    });

    setText('cta-line', out
      ? 'المنتج ده مش متوفر دلوقتي. كلمنا ونقولك إمتى يرجع.'
      : 'السعر ' + money(p.price) + ' + الشحن. ابعتلنا على واتساب وإحنا نأكدلك الطلب.');

    var benefits = $('p-benefits');
    if (benefits) {
      var lines = (p.benefits && p.benefits.length ? p.benefits : (data.store.product_benefits || []));
      benefits.innerHTML = lines.map(function (b) {
        return '<li>' + ICON.check + '<span>' + esc(b) + '</span></li>';
      }).join('');
    }

    setText('p-long', p.long || p.short || '');

    var stickyPrice = $('sticky-price');
    if (stickyPrice) stickyPrice.textContent = money(p.price);
    if (!out) document.body.classList.add('has-sticky');

    var others = (data.products || []).filter(function (x) { return x.id !== p.id; }).slice(0, 3);
    var relatedBlock = $('related-block');
    if (others.length) {
      renderGrid($('related'), others);
    } else if (relatedBlock) {
      relatedBlock.style.display = 'none';
    }

    renderChrome();
    applyProductOverrides(p);
  }

  /* ---------------- boot ---------------- */

  function fail(msg) {
    var el = document.querySelector('main .wrap') || document.body;
    var box = document.createElement('div');
    box.className = 'panel';
    box.style.margin = '30px auto';
    box.innerHTML = '<strong>الصفحة مش حملت صح.</strong><p style="margin-top:8px;color:#565d68">' +
      esc(msg) + ' جرّب تحديث الصفحة.</p>';
    el.prepend(box);
  }

  fetch('products.json', { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error('products.json: HTTP ' + r.status);
      return r.json();
    })
    .then(function (json) {
      data = json;
      if (document.body.dataset.page === 'product') renderProduct();
      else renderHome();
    })
    .catch(function (err) {
      fail(err.message || String(err));
    });
})();
