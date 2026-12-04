/* Details on the Loop — small, dependency-free behaviour */
(function () {
  'use strict';
  var PHONE = '+15803206500';
  var EMAIL = 'nlee4918@gmail.com';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* year */
  $$('.js-year').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* mobile menu */
  var burger = $('.burger'), nav = $('#nav');
  function closeNav() { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

  /* reveal on scroll: only for things below the first screen, so nothing visible ever blinks */
  var rvTargets = $$('.sec__head, .menu__row, .ba__pair, .gal li, .val, .fleet__photos, .fleet__copy, .said blockquote, .quote, .book__intro, .find__copy, .find__map');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    rvTargets.forEach(function (el, i) {
      if (el.getBoundingClientRect().top < vh) return;
      el.classList.add('rv');
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib % 4, 3) * 70 + 'ms';
      io.observe(el);
    });
    /* failsafe: never leave content hidden (background tabs, odd browsers) */
    setTimeout(function () { $$('.rv').forEach(function (el) { el.classList.add('is-in'); }); }, 6000);
  }

  /* floating "Get a quote" (desktop): show after the hero, hide while the form is on screen */
  var fq = $('.float-quote'), hero = $('.hero'), book = $('#book');
  function floatCheck() {
    var past = hero.getBoundingClientRect().bottom < 80;
    var r = book.getBoundingClientRect();
    var atForm = r.top < window.innerHeight * 0.85 && r.bottom > 0;
    fq.classList.toggle('is-on', past && !atForm);
  }
  window.__floatCheck = floatCheck;
  window.addEventListener('scroll', floatCheck, { passive: true });
  window.addEventListener('resize', floatCheck);
  floatCheck();

  /* quote form */
  var form = $('#quote');
  var fleetField = $('.field--fleet', form);
  var err = $('.quote__err', form);
  var done = $('.quote__done', form);

  function setVehicle(v) {
    var r = $('input[name="vehicle"][value="' + v + '"]', form);
    if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  form.addEventListener('change', function (e) {
    if (e.target.name === 'vehicle') {
      fleetField.hidden = e.target.value !== 'Work truck';
      $('.chips', form).classList.remove('is-bad');
    }
    if (e.target.getAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid');
  });
  form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid'); });
  $$('[data-vehicle]').forEach(function (a) {
    a.addEventListener('click', function () { setVehicle(a.getAttribute('data-vehicle')); });
  });

  function buildMessage(d) {
    var lines = ["Hi, I'd like a quote for a detail."];
    lines.push('Vehicle: ' + d.vehicle + (d.vehicle === 'Work truck' && d.count ? ' (' + d.count + ' vehicles)' : ''));
    lines.push('Preferred day: ' + d.day);
    lines.push('Name: ' + d.name);
    lines.push('Phone: ' + d.phone);
    if (d.notes) lines.push('Notes: ' + d.notes);
    return lines.join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var d = {
      vehicle: fd.get('vehicle') || '',
      count: (fd.get('count') || '').trim(),
      day: fd.get('day') || '',
      name: (fd.get('name') || '').trim(),
      phone: (fd.get('phone') || '').trim(),
      notes: (fd.get('notes') || '').trim()
    };
    var missing = [];
    if (!d.vehicle) { missing.push('vehicle type'); $('.chips', form).classList.add('is-bad'); }
    if (!d.day) { missing.push('preferred day'); $('#q-day').setAttribute('aria-invalid', 'true'); }
    if (!d.name) { missing.push('name'); $('#q-name').setAttribute('aria-invalid', 'true'); }
    if (d.phone.replace(/\D/g, '').length < 7) { missing.push('phone number'); $('#q-phone').setAttribute('aria-invalid', 'true'); }
    if (missing.length) {
      err.textContent = 'Please add your ' + missing.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.';
      err.hidden = false;
      return;
    }
    err.hidden = true;

    var msg = buildMessage(d);
    var sms = 'sms:' + PHONE + '?&body=' + encodeURIComponent(msg);
    var mail = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Detail quote: ' + d.vehicle + ', ' + d.day) + '&body=' + encodeURIComponent(msg);
    $('.quote__msg', form).textContent = msg;
    $('.js-sms', form).href = sms;
    $('.js-mail', form).href = mail;
    done.hidden = false;
    done.focus({ preventScroll: true });
    done.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    if (matchMedia('(pointer: coarse)').matches) window.location.href = sms;
  });

  $('.js-copy', form).addEventListener('click', function (e) {
    var btn = e.currentTarget, text = $('.quote__msg', form).textContent;
    var ok = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, function () {});
  });

  /* lightbox */
  var lb = $('.lb');
  if (lb && typeof lb.showModal === 'function') {
    var items = $$('.gal li');
    var img = $('img', lb), cap = $('.lb__cap', lb), cur = 0;
    function show(i) {
      cur = (i + items.length) % items.length;
      var b = $('button', items[cur]), t = $('img', items[cur]);
      img.src = b.getAttribute('data-full');
      img.alt = t.alt;
      cap.textContent = $('span', items[cur]).textContent + '  ·  ' + (cur + 1) + ' / ' + items.length;
    }
    items.forEach(function (li, i) {
      $('button', li).addEventListener('click', function () { show(i); lb.showModal(); });
    });
    $('.lb__x', lb).addEventListener('click', function () { lb.close(); });
    $('.lb__prev', lb).addEventListener('click', function () { show(cur - 1); });
    $('.lb__next', lb).addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }
})();
