/* Malergeschäft Stefan Metzger · Bedienung der Website
   Kein Tracking, keine Cookies, kein localStorage, kein innerHTML. */
(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  // Basis-Adresse der Website (funktioniert auf eigener Domain und in Unterordnern, z. B. GitHub Pages)
  const base = (document.currentScript && document.currentScript.src || location.href).replace(/js\/main\.js.*$/, '');

  /* ---------- Sanftes Einblenden beim Scrollen ---------- */
  const revealables = $$('[data-reveal]');
  if ('IntersectionObserver' in window && revealables.length && !reduceMotion.matches) {
    // Was schon sichtbar ist, sofort zeigen (kein Aufblitzen)
    revealables.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('is-in'); });
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    revealables.forEach(el => { if (!el.classList.contains('is-in')) io.observe(el); });
    // Bei Sprung über einen Anker: Ziel sofort sichtbar machen
    addEventListener('hashchange', () => {
      const t = location.hash && document.getElementById(location.hash.slice(1));
      if (t) $$('[data-reveal]', t).concat(t.matches('[data-reveal]') ? [t] : []).forEach(el => el.classList.add('is-in'));
    });
  }

  /* ---------- Menü (mobil) ---------- */
  const menu = $('.menu'), nav = $('#navigation');
  if (menu && nav) {
    const toggleMenu = show => { menu.setAttribute('aria-expanded', String(show)); nav.classList.toggle('open', show); };
    menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) toggleMenu(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { toggleMenu(false); menu.focus(); }
    });
    document.addEventListener('click', e => { if (nav.classList.contains('open') && !e.target.closest('header')) toggleMenu(false); });
    matchMedia('(min-width: 941px)').addEventListener('change', () => toggleMenu(false));

    /* Aktiven Abschnitt in der Navigation markieren */
    const links = $$('a[href^="#"]', nav);
    const sections = links.map(a => document.getElementById(a.hash.slice(1))).filter(s => s && s.tagName === 'SECTION');
    if ('IntersectionObserver' in window && sections.length) {
      const spy = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          links.forEach(a => a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach(s => spy.observe(s));
    }
  }

  /* Wischgeste (links/rechts) */
  function onSwipe(el, cb) {
    let x0 = null, y0 = 0;
    el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } }, { passive: true });
    el.addEventListener('pointerup', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) cb(dx < 0 ? 1 : -1);
    }, { passive: true });
    el.addEventListener('pointercancel', () => { x0 = null; }, { passive: true });
  }

  /* Bild weich einblenden */
  function fadeIn(img) {
    if (!reduceMotion.matches && img.animate) img.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
  }

  /* ---------- Projektbilder im Kopfbereich ---------- */
  const slides = [
    { src: 'fassade-balkon', gross: true, title: 'Fassade mit Holzbalkon', alt: 'Helle Fassade mit Holzbalkon, davor das Firmenfahrzeug' },
    { src: 'fassade-giebel-rotbraun', title: 'Holzfassade mit Fensterläden', alt: 'Rotbraunes Holzhaus mit grünen Fensterläden' },
    { src: 'innen-kueche-rot', gross: true, title: 'Farbe in der Küche', alt: 'Glänzend rote Küchenfronten vor einer warmgelben Wand' },
    { src: 'innen-wohnzimmer', gross: true, title: 'Ein Wohnraum in Naturtönen', alt: 'Wohnraum mit cremefarbenen Wänden und Holzmöbeln' },
    { src: 'innen-farblinien', gross: true, title: 'Linien an der Wand', alt: 'Violette und rosa Farbstreifen entlang einer Innenwand' }
  ];
  const photo = $('#project');
  if (photo) {
    const source = $('#projectsource'), caption = $('#caption'), count = $('#count');
    let active = 0, preloaded = false;
    const preload = () => {
      if (preloaded) return; preloaded = true;
      slides.slice(1).forEach(s => { const i = new Image(); i.src = base + 'img/' + s.src + (supportsAvif ? '.avif' : '.webp'); });
    };
    const supportsAvif = !!(photo.currentSrc && photo.currentSrc.endsWith('.avif'));
    const changeSlide = step => {
      active = (active + step + slides.length) % slides.length;
      const s = slides[active];
      const set = ext => base + 'img/' + s.src + '.' + ext + (s.gross ? ' 900w, ' + base + 'img/' + s.src + '-gross.' + ext + ' 1800w' : '');
      if (source) source.srcset = set('avif');
      photo.srcset = set('webp');
      photo.src = base + 'img/' + s.src + '.webp';
      photo.alt = s.alt;
      caption.textContent = s.title;
      count.textContent = (active + 1) + ' / ' + slides.length;
      fadeIn(photo);
    };
    $('#prev').addEventListener('click', () => changeSlide(-1));
    $('#next').addEventListener('click', () => changeSlide(1));
    ['pointerenter', 'focusin', 'touchstart'].forEach(ev => $('.project-nav').addEventListener(ev, preload, { once: true, passive: true }));
    onSwipe(photo, changeSlide);
  }

  /* ---------- Vorher / Nachher (Schieberegler) ---------- */
  const compare = $('#compare');
  if (compare) {
    const range = $('.compare-range', compare);
    const set = v => {
      v = Math.min(100, Math.max(0, Number(v)));
      compare.style.setProperty('--pos', v + '%');
      range.setAttribute('aria-valuetext', Math.round(v) + ' % Vorher, ' + Math.round(100 - v) + ' % Nachher');
    };
    range.addEventListener('input', () => set(range.value));
    // Ziehen an beliebiger Stelle im Bild (Maus und Finger), Seite bleibt vertikal scrollbar
    let dragging = false;
    const fromPointer = e => {
      const r = compare.getBoundingClientRect();
      range.value = ((e.clientX - r.left) / r.width) * 100;
      set(range.value);
    };
    range.addEventListener('pointerdown', e => {
      e.preventDefault(); range.focus({ preventScroll: true });
      dragging = true; range.setPointerCapture(e.pointerId); fromPointer(e);
    });
    range.addEventListener('pointermove', e => { if (dragging) fromPointer(e); });
    ['pointerup', 'pointercancel'].forEach(ev => range.addEventListener(ev, () => { dragging = false; }));
    set(range.value);
  }

  /* ---------- Bildergalerie ---------- */
  const tiles = $$('.tile'), filters = $$('.filters button'), more = $('#more'), box = $('#lightbox');
  if (tiles.length && box) {
    const big = $('#large'), bigCaption = $('#largecaption');
    let group = 'Alle', limit = 6, picture = 0;
    const selection = () => tiles.filter(t => group === 'Alle' || t.dataset.group === group);
    const updateGallery = () => {
      const selected = selection(), visible = selected.slice(0, limit);
      tiles.forEach(t => { t.hidden = !visible.includes(t); });
      more.hidden = limit >= selected.length;
      filters.forEach(b => b.setAttribute('aria-pressed', String(b.textContent === group)));
    };
    filters.forEach(b => b.addEventListener('click', () => { group = b.textContent; limit = 6; updateGallery(); }));
    more.addEventListener('click', () => {
      const first = limit; limit += 6; updateGallery();
      const next = selection()[first];
      if (next) next.focus({ preventScroll: false });
    });
    const viewPicture = i => {
      const selected = selection();
      picture = (i + selected.length) % selected.length;
      const img = $('img', selected[picture]);
      const shown = img.currentSrc || img.src;
      big.src = img.dataset.full ? base + img.dataset.full + (shown.endsWith('.avif') ? '.avif' : '.webp') : shown;
      const text = img.dataset.alt || img.alt;
      big.alt = text;
      bigCaption.textContent = text + ' · ' + (picture + 1) + ' / ' + selected.length;
      fadeIn(big);
    };
    tiles.forEach(t => t.addEventListener('click', () => { viewPicture(selection().indexOf(t)); box.showModal(); }));
    $('#closebox').addEventListener('click', () => box.close());
    $('#backpic').addEventListener('click', () => viewPicture(picture - 1));
    $('#nextpic').addEventListener('click', () => viewPicture(picture + 1));
    box.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') viewPicture(picture - 1);
      if (e.key === 'ArrowRight') viewPicture(picture + 1);
    });
    // Klick auf den dunklen Hintergrund schliesst die Grossansicht
    box.addEventListener('click', e => { if (e.target === box) box.close(); });
    onSwipe(big, step => viewPicture(picture + step));
    updateGallery();
  }

  /* ---------- Kontaktformular ---------- */
  const form = $('#request');
  if (form) {
    const send = $('#send'), feedback = $('#feedback'), started = performance.now();
    const label = Array.from(send.childNodes, n => n.cloneNode(true));
    const messages = {
      name: 'Bitte geben Sie Ihren Namen ein.',
      email: 'Bitte geben Sie eine gültige E-Mail-Adresse ein, z. B. name@beispiel.ch.',
      phone: 'Bitte nur Ziffern, Leerzeichen und + ( ) / - verwenden.',
      message: 'Bitte beschreiben Sie kurz Ihr Vorhaben.'
    };
    const phonePattern = /^[0-9+()\/.\s-]*$/;
    const showError = (field, text) => {
      const out = document.getElementById(field.name + '-error');
      field.setAttribute('aria-invalid', text ? 'true' : 'false');
      if (out) out.textContent = text;
    };
    const check = field => {
      let ok = field.checkValidity();
      if (ok && field.name === 'phone') ok = phonePattern.test(field.value);
      if (ok && field.required) ok = field.value.trim() !== '';
      showError(field, ok ? '' : messages[field.name]);
      return ok;
    };
    const fields = $$('input[name]:not([type=hidden]):not([name=website]), textarea', form);
    form.noValidate = true; // eigene, verständliche Fehlermeldungen direkt beim Feld
    fields.forEach(f => {
      f.addEventListener('blur', () => { if (f.value) check(f); });
      f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); });
    });

    const setFeedback = (text, kind) => { feedback.textContent = text; feedback.className = kind || ''; };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const invalid = fields.filter(f => !check(f));
      if (invalid.length) { invalid[0].focus(); setFeedback('Bitte prüfen Sie die markierten Felder.', 'err'); return; }
      form.elements.elapsed.value = String(Math.round(performance.now() - started));
      send.disabled = true; send.textContent = 'Anfrage wird gesendet …'; setFeedback('');
      try {
        const r = await fetch(form.action, {
          method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, credentials: 'same-origin'
        });
        const data = await r.json().catch(() => null);
        if (!r.ok || !data || data.ok !== true) throw new Error(data && data.message ? data.message : '');
        form.reset();
        setFeedback('Vielen Dank! Ihre Anfrage ist angekommen. Ich melde mich so bald wie möglich bei Ihnen.', 'ok');
      } catch (err) {
        setFeedback((err && err.message) || 'Der Versand hat leider nicht geklappt. Ihre Eingaben bleiben erhalten. Bitte versuchen Sie es erneut oder rufen Sie an: 079 446 42 83.', 'err');
      } finally {
        send.disabled = false; send.replaceChildren(...label.map(n => n.cloneNode(true)));
      }
    });
  }
})();
