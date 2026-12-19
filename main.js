(function () {
  'use strict';

  /* ===== إعدادات ===== */
  let PHONE = '201274109088';   // رقم الواتساب
  let CURRENCY = 'ج.م';
  let STORAGE_KEY = 'bakery-corner-cart';

  /* ===== أدوات مساعدة ===== */
  function toEnDigits(s) {
    return String(s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
  }
  function parsePrice(text) {
    var m = toEnDigits(text).match(/\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : 0;
  }
  function esc(s) {
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }
  function clean(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  /* ===== حالة السلة ===== */
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch (e) { cart = []; }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function totalCount() { return cart.reduce(function (n, i) { return n + i.qty; }, 0); }
  function totalPrice() { return cart.reduce(function (n, i) { return n + i.qty * i.price; }, 0); }

  /* ===== بناء الواجهة ===== */
  var fab = document.createElement('button');
  fab.id = 'bc-fab';
  fab.type = 'button';
  fab.setAttribute('aria-label', 'عرض السلة');
  fab.innerHTML =
    '<i class="fa-solid fa-cart-shopping"></i>' +
    '<span class="bc-badge" id="bc-badge">0</span>' +
    '<span class="bc-fab-total" id="bc-fab-total"></span>';
  document.body.appendChild(fab);

  var overlay = document.createElement('div');
  overlay.id = 'bc-overlay';
  overlay.innerHTML =
    '<div class="bc-modal" role="dialog" aria-modal="true" aria-label="سلة الطلبات">' +
      '<div class="bc-head">' +
        '<h3>طلباتك</h3>' +
        '<button type="button" class="bc-close" aria-label="إغلاق">&times;</button>' +
      '</div>' +
      '<div class="bc-items" id="bc-items"></div>' +
      '<div class="bc-foot">' +
        '<div class="bc-total">الإجمالي: <strong id="bc-total">0</strong> ' + CURRENCY + '</div>' +
        '<button type="button" class="bc-send" id="bc-send"><i class="fa-brands fa-whatsapp"></i> اطلب على واتساب</button>' +
        '<button type="button" class="bc-clear" id="bc-clear">تفريغ السلة</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(overlay);

  var itemsEl = overlay.querySelector('#bc-items');

  /* ===== رسم السلة ===== */
  function render() {
    var count = totalCount();
    var total = totalPrice();

    var badge = document.getElementById('bc-badge');
    badge.textContent = count;
    document.getElementById('bc-fab-total').textContent = count ? total + ' ' + CURRENCY : '';
    fab.classList.toggle('bc-has-items', count > 0);

    document.getElementById('bc-total').textContent = total;

    if (!cart.length) {
      itemsEl.innerHTML = '<p class="bc-empty">السلة فاضية، ضيف حاجة من المنيو 🍰</p>';
    } else {
      itemsEl.innerHTML = cart.map(function (item, idx) {
        return (
          '<div class="bc-item">' +
            (item.img ? '<img src="' + esc(item.img) + '" alt="">' : '') +
            '<div class="bc-info">' +
              '<div class="bc-name">' + esc(item.title) + '</div>' +
              (item.details ? '<div class="bc-details">' + esc(item.details) + '</div>' : '') +
              '<div class="bc-price">' + item.price + ' ' + CURRENCY + '</div>' +
            '</div>' +
            '<div class="bc-qty">' +
              '<button type="button" data-act="inc" data-i="' + idx + '" aria-label="زيادة">+</button>' +
              '<span>' + item.qty + '</span>' +
              '<button type="button" data-act="dec" data-i="' + idx + '" aria-label="تقليل">&minus;</button>' +
            '</div>' +
            '<button type="button" class="bc-remove" data-act="del" data-i="' + idx + '" aria-label="حذف"><i class="fa-solid fa-trash"></i></button>' +
          '</div>'
        );
      }).join('');
    }
    save();
  }

  function bump() {
    fab.classList.remove('bc-bump');
    void fab.offsetWidth; // إعادة تشغيل الأنيميشن
    fab.classList.add('bc-bump');
  }

  /* ===== إضافة للسلة ===== */
  function addFromCard(card) {
    var imgEl = card.querySelector('img');
    var img = imgEl ? imgEl.getAttribute('src') : '';
    var titleEl = card.querySelector('.title');
    var title = clean(titleEl ? titleEl.textContent : '');
    var details = clean((card.querySelector('.details') || {}).textContent);
    var price = parsePrice((card.querySelector('.price') || {}).textContent || '');

    // الصورة هي المفتاح لأن اسم "جاتوه" متكرر بأسعار مختلفة
    var key = img || (title + '|' + price);
    var found = cart.filter(function (i) { return i.key === key; })[0];
    if (found) {
      found.qty++;
    } else {
      cart.push({ key: key, title: title, details: details, price: price, img: img, qty: 1 });
    }
    render();
    bump();
  }

  /* ===== الأحداث ===== */
  document.addEventListener('click', function (e) {
    var addBtn = e.target.closest('.card .cart');
    if (addBtn) {
      addFromCard(addBtn.closest('.card'));
    }
  });

  itemsEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var i = parseInt(btn.getAttribute('data-i'), 10);
    var act = btn.getAttribute('data-act');
    if (act === 'inc') cart[i].qty++;
    if (act === 'dec') { cart[i].qty--; if (cart[i].qty <= 0) cart.splice(i, 1); }
    if (act === 'del') cart.splice(i, 1);
    render();
  });

  function openModal() {
    overlay.classList.add('bc-open');
    document.body.classList.add('bc-lock');
  }
  function closeModal() {
    overlay.classList.remove('bc-open');
    document.body.classList.remove('bc-lock');
  }

  fab.addEventListener('click', openModal);
  overlay.querySelector('.bc-close').addEventListener('click', closeModal);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  document.getElementById('bc-clear').addEventListener('click', function () {
    cart = [];
    render();
  });

  document.getElementById('bc-send').addEventListener('click', function () {
    if (!cart.length) return;
    var lines = ['*طلب جديد من موقع Bakery Corner* 🛒', ''];
    cart.forEach(function (item) {
      lines.push('• ' + item.qty + ' × ' + item.title + (item.details ? ' (' + item.details + ')' : '') +
        ' — ' + (item.qty * item.price) + ' ' + CURRENCY);
    });
    lines.push('', '*الإجمالي: ' + totalPrice() + ' ' + CURRENCY + '*');
    var url = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(lines.join('\n'));
    window.open(url, '_blank');
  });

  render();
})();