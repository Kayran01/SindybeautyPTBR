/* ==========================================================================
   Sindy Soares Studio Beauty · Página estática (somente front-end, sem backend)
   JavaScript sem dependências. Todas as animações acontecem no navegador.
   ========================================================================== */
(() => {
  'use strict';

  /* ------------------------------------------------------------------
     CONFIGURAÇÃO — edite aqui os dados de contato e as mensagens.
     Os href do HTML já incluem o link como alternativa sem JS.
     ------------------------------------------------------------------ */
  const SITE = {
    whatsapp: '5577988026036',                                   // +55 77 98802-6036
    instagram: 'https://www.instagram.com/studiosindysoares',
    maps: 'https://maps.app.goo.gl/4zM9FJMAvdPVfFzS6',           // botão "Ver localização"
    msgGeneral: 'Olá! Gostaria de agendar um horário no Sindy Soares Studio Beauty. Quais dias e horários estão disponíveis?',
    msgProcedure: (name) => `Olá! Gostaria de agendar um horário para ${name}. Quais dias e horários estão disponíveis?`
  };
  const waLink = (msg) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;

  /* ---------- utilidades ---------- */
  const doc = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const pad = (n) => String(n).padStart(2, '0');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fx = doc.classList.contains('fx');
  const safe = (fn) => { try { fn(); } catch (err) { console.error(err); } };

  /* ---------- 1. Enlaces (WhatsApp, Instagram, Maps) ---------- */
  function bindLinks() {
    $$('[data-wa]').forEach((a) => {
      const name = a.getAttribute('data-wa');
      a.href = waLink(name ? SITE.msgProcedure(name) : SITE.msgGeneral);
      a.target = '_blank';
      a.rel = 'noopener';
    });
    $$('[data-ig]').forEach((a) => { a.href = SITE.instagram; });
    $$('[data-maps]').forEach((a) => { a.href = SITE.maps; });
  }

  /* ---------- 2. Títulos palavra por palavra ---------- */
  function splitWords(el) {
    const probe = el.cloneNode(true);
    probe.querySelectorAll('br').forEach((b) => b.replaceWith(' '));
    const label = probe.textContent.replace(/\s+/g, ' ').trim();
    let n = 0;
    (function walk(node) {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            w.setAttribute('aria-hidden', 'true');
            const i = document.createElement('span');
            i.className = 'w__i';
            i.textContent = part;
            i.style.setProperty('--w', n++);
            w.appendChild(i);
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    })(el);
    el.setAttribute('aria-label', label);
  }

  /* ---------- 3. Entrada ao rolar a página ---------- */
  function initReveal() {
    $$('[data-stagger]').forEach((g) => {
      const step = parseFloat(g.dataset.stagger) || 90;
      Array.from(g.children).forEach((c, i) => c.style.setProperty('--d', ((i * step) / 1000).toFixed(2) + 's'));
    });
    if (fx) $$('[data-split]').forEach(splitWords);
    const items = $$('[data-reveal],[data-split],[data-draw]');
    if (!fx) { items.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        io.unobserve(el);
        el.classList.add('is-in');
        if (el.hasAttribute('data-reveal')) {
          const d = parseFloat(el.style.getPropertyValue('--d')) || 0;
          // ao terminar a entrada, o elemento é liberado para que os efeitos de hover funcionem sem atraso
          setTimeout(() => { el.removeAttribute('data-reveal'); el.style.removeProperty('--d'); }, (d + 1.9) * 1000);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => io.observe(el));
  }

  /* ---------- 4. Números animados ---------- */
  function initCount() {
    $$('[data-count]').forEach((el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      if (!fx) { el.textContent = target; return; }
      el.textContent = '0';
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now) => {
          const p = clamp((now - t0) / 1600);
          el.textContent = Math.round(easeOut(p) * target);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, { threshold: 0.6 });
      io.observe(el);
    });
  }

  /* ---------- 5. Partículas douradas (bem sutis) ---------- */
  function initDust() {
    if (!fx) return;
    $$('[data-dust]').forEach((box) => {
      const n = window.innerWidth < 760 ? 8 : 15;
      for (let i = 0; i < n; i++) {
        const s = document.createElement('i');
        const size = 3 + Math.random() * 7;
        s.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;` +
          `width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;--t:${(9 + Math.random() * 10).toFixed(1)}s;` +
          `--dl:${(-Math.random() * 14).toFixed(1)}s;--dx:${(Math.random() * 40 - 20).toFixed(0)}px`;
        box.appendChild(s);
      }
    });
  }

  /* ---------- 6. Menu para celular ---------- */
  function initMenu() {
    const btn = $('[data-menu-toggle]');
    const menu = $('[data-menu]');
    if (!btn || !menu) return;
    const set = (open) => {
      menu.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      menu.setAttribute('aria-hidden', String(!open));
      if ('inert' in menu) menu.inert = !open;
      doc.classList.toggle('is-locked', open);
    };
    set(false);
    btn.addEventListener('click', () => set(!menu.classList.contains('is-open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) set(false); });
    window.matchMedia('(min-width: 1101px)').addEventListener('change', (e) => { if (e.matches) set(false); });
  }

  /* ---------- 7. Motor de scroll: capas, parallax, escenas fijas ---------- */
  function initScroll() {
    const header = $('[data-header]');
    const hero = $('[data-hero]');
    const heroPhoto = $('[data-hero-photo]');
    const heroContent = $('[data-hero-content]');
    const heroGold = $('[data-hero-gold]');
    const navLinks = $$('[data-nav]');

    const sc = (() => {
      const el = $('[data-scene]');
      if (!el) return null;
      const media = $('[data-scene-media]', el);
      return { el, media, img: $('img', media), title: $('[data-scene-title]', el), word: $('[data-scene-word]', el), hint: $('[data-scene-hint]', el), top: 0, h: 0 };
    })();
    const ft = (() => {
      const el = $('[data-feat]');
      if (!el) return null;
      const slides = $$('.feat__slide', el);
      return { el, slides, stage: $('.feat__stage', el), top: 0, h: 0, idx: 0 };
    })();
    const par = $$('[data-parallax]').map((el) => ({ el, host: el.parentElement, speed: parseFloat(el.dataset.parallax) || 0.08, top: 0, h: 0 }));
    const spies = $$('[data-spy]').map((el) => ({ el, key: el.dataset.spy, top: 0, hero: el.hasAttribute('data-hero') }));

    let VH = window.innerHeight;
    let VW = window.innerWidth;
    let ticking = false;
    let scrolled = null;
    let heroHidden = false;
    let spyKey = null;

    function drawRings() {
      $$('.feat__ring').forEach((svg) => {
        const w = svg.clientWidth;
        const h = svg.clientHeight;
        if (!w || !h) return;
        const r = (w - 1) / 2;
        const rb = 44;
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        svg.firstElementChild.setAttribute('d', `M.5 ${r + 0.5} A${r} ${r} 0 0 1 ${w - 0.5} ${r + 0.5} V${h - rb} Q${w - 0.5} ${h - 0.5} ${w - rb} ${h - 0.5} H${rb} Q.5 ${h - 0.5} .5 ${h - rb} Z`);
      });
    }

    function measure() {
      VH = window.innerHeight;
      VW = window.innerWidth;
      const sy = window.scrollY;
      par.forEach((o) => { const r = o.host.getBoundingClientRect(); o.top = r.top + sy; o.h = r.height; });
      spies.forEach((o) => { o.top = o.hero ? 0 : o.el.getBoundingClientRect().top + sy; });
      drawRings();
      if (sc) { const r = sc.el.getBoundingClientRect(); sc.top = r.top + sy; sc.h = r.height; }
      if (ft) { const r = ft.el.getBoundingClientRect(); ft.top = r.top + sy; ft.h = r.height; }
      frame();
    }

    function frame() {
      ticking = false;
      const y = window.scrollY;

      // Cabeçalho translúcido durante a rolagem
      const s = y > 40;
      if (s !== scrolled) { scrolled = s; header.classList.toggle('is-scrolled', s); }

      // Link ativo do menu
      let key = spies[0] ? spies[0].key : null;
      const probe = y + VH * 0.4;
      spies.forEach((o) => { if (o.top <= probe) key = o.key; });
      if (key !== spyKey) { spyKey = key; navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === key)); }

      if (!fx) return;

      // HERO: fica fixo enquanto a próxima camada sobe por cima
      if (hero) {
        const p = clamp(y / VH);
        const hide = y > VH * 1.25;
        if (hide !== heroHidden) { heroHidden = hide; hero.style.visibility = hide ? 'hidden' : ''; }
        if (!hide) {
          heroPhoto.style.transform = `translate3d(0,${(y * 0.16).toFixed(1)}px,0) scale(${(1.07 - p * 0.05).toFixed(4)})`;
          heroContent.style.transform = `translate3d(0,${(-y * 0.2).toFixed(1)}px,0)`;
          heroContent.style.opacity = clamp(1 - p * 1.3).toFixed(3);
          heroGold.style.transform = `translate3d(0,${(-y * 0.3).toFixed(1)}px,0)`;
        }
      }

      // Paralaxe das imagens (velocidades diferentes = profundidade)
      par.forEach((o) => {
        const c = y + VH / 2 - (o.top + o.h / 2);
        if (Math.abs(c) > VH + o.h) return;
        const max = o.h * 0.065;
        o.el.style.transform = `translate3d(0,${clamp(-c * o.speed, -max, max).toFixed(1)}px,0)`;
      });

      // CENA: a imagem em tela cheia se reduz a um arco e revela "Procedimentos"
      if (sc && y > sc.top - VH && y < sc.top + sc.h) {
        const p = clamp((y - sc.top) / Math.max(1, sc.h - VH));
        const e = easeIO(clamp(p / 0.66));
        const mobile = VW < 760;
        const iy = e * (mobile ? 0.15 : 0.11) * VH;
        const ix = e * (mobile ? 0.12 : 0.33) * VW;
        const rt = Math.min(e * e * 999, (VW - 2 * ix) / 2);
        const rb = e * 26;
        sc.media.style.clipPath = `inset(${iy.toFixed(1)}px ${ix.toFixed(1)}px ${iy.toFixed(1)}px ${ix.toFixed(1)}px round ${rt.toFixed(0)}px ${rt.toFixed(0)}px ${rb.toFixed(0)}px ${rb.toFixed(0)}px)`;
        // a "câmera" sobe do pescoço até o rosto enquanto a imagem se fecha em arco
        if (mobile) {
          sc.img.style.objectPosition = `${(50 + 50 * e).toFixed(1)}% 50%`;
          sc.img.style.transform = `translate3d(0,${(150 * e).toFixed(1)}px,0) scale(${(1.22 + 0.03 * e).toFixed(4)})`;
        } else {
          sc.img.style.objectPosition = `50% ${(86 - 74 * e).toFixed(1)}%`;
          sc.img.style.transform = `translate3d(${(-0.203 * e * VW).toFixed(1)}px,0,0) scale(${(1.22 - 0.2 * e).toFixed(4)})`;
        }
        const tp = clamp((p - 0.34) / 0.24);
        sc.title.style.opacity = (1 - tp).toFixed(3);
        sc.title.style.transform = `translate3d(0,${(-tp * 70).toFixed(1)}px,0) scale(${(1 + tp * 0.05).toFixed(4)})`;
        sc.word.style.opacity = clamp((p - 0.3) / 0.35).toFixed(3);
        sc.word.style.transform = `scale(${(1.05 - 0.05 * e).toFixed(4)})`;
        sc.hint.style.opacity = clamp((p - 0.72) / 0.2).toFixed(3);
      }

      // DESTAQUES: o cenário fica fixo e muda de procedimento durante a rolagem
      if (ft && y > ft.top - VH && y < ft.top + ft.h) {
        const n = ft.slides.length;
        const p = clamp((y - ft.top) / Math.max(1, ft.h - VH));
        const idx = Math.min(n - 1, Math.floor(p * n));
        if (idx !== ft.idx) {
          ft.idx = idx;
          ft.slides.forEach((s2, i) => s2.classList.toggle('is-active', i === idx));
        }
        ft.slides[idx].style.setProperty('--lp', clamp(p * n - idx).toFixed(3));
      }
    }

    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    let rz;
    const later = () => { clearTimeout(rz); rz = setTimeout(measure, 140); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', later);
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    if ('ResizeObserver' in window) new ResizeObserver(later).observe(document.body);
    measure();
  }

  /* ---------- 8. Modal de procedimento ---------- */
  function initModal() {
    const dlg = $('[data-modal]');
    if (!dlg) return;
    const cards = $$('.card[data-proc]');
    const el = {
      img: $('#pm-img'), title: $('#pm-title'), desc: $('#pm-desc'), note: $('#pm-note'),
      price: $('#pm-price'), cta: $('#pm-cta'), count: $('#pm-count')
    };
    let cur = 0;
    let last = null;
    let closing = false;

    const fill = (i) => {
      const n = cards.length;
      cur = (i + n) % n;
      const c = cards[cur];
      const d = c.dataset;
      const im = $('.card__img img', c);
      el.img.src = im.currentSrc || im.src;
      el.img.alt = im.alt;
      el.title.textContent = d.name;
      el.desc.textContent = $('.card__desc', c).textContent.trim();
      el.price.textContent = d.price;
      if (d.note) { el.note.textContent = d.note; el.note.hidden = false; } else { el.note.hidden = true; }
      el.cta.href = waLink(SITE.msgProcedure(d.msg || d.name));
      el.count.textContent = `${pad(cur + 1)} / ${pad(n)}`;
    };
    const swap = async (i) => {
      el.img.style.opacity = '0';
      await wait(reduce ? 0 : 180);
      fill(i);
      el.img.style.opacity = '1';
    };
    const open = (id, trigger) => {
      const i = cards.findIndex((c) => c.dataset.proc === id);
      if (i < 0) return;
      last = trigger || document.activeElement;
      fill(i);
      if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else { dlg.setAttribute('open', ''); }
      doc.classList.add('is-locked');
      requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add('is-open')));
    };
    const close = () => {
      if (!dlg.open || closing) return;
      closing = true;
      dlg.classList.remove('is-open');
      setTimeout(() => {
        if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
        doc.classList.remove('is-locked');
        closing = false;
        if (last && last.focus) last.focus({ preventScroll: true });
      }, reduce ? 0 : 380);
    };

    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-open]');
      if (t) { e.preventDefault(); open(t.dataset.open, t); }
    });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    $('[data-close]', dlg).addEventListener('click', close);
    $('[data-mprev]', dlg).addEventListener('click', () => swap(cur - 1));
    $('[data-mnext]', dlg).addEventListener('click', () => swap(cur + 1));
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') swap(cur - 1);
      if (e.key === 'ArrowRight') swap(cur + 1);
    });
  }

  /* ---------- 9. Resultados: antes / depois ---------- */
  function initResults() {
    const root = $('[data-results]');
    if (!root) return;
    const tabs = $$('[role="tab"]', root);
    const cmp = $('[data-cmp]', root);
    const stack = $('[data-cmp-stack]', root);
    const range = $('[data-cmp-range]', root);
    const imgB = $('.cmp__img--before', root);
    const imgA = $('.cmp__img--after', root);
    const cap = $('[data-cap]', root);
    const countEl = $('[data-count-label]', root);
    const btns = $$('.ba button', root);
    let cur = 0;
    let token = 0;
    let anim = 0;

    const setPos = (v) => {
      v = clamp(v, 0, 100);
      cmp.style.setProperty('--pos', v + '%');
      range.value = v;
      range.setAttribute('aria-valuetext', v > 96 ? 'Exibindo o antes' : v < 4 ? 'Exibindo o depois' : `${Math.round(v)}% antes`);
      btns[0].setAttribute('aria-pressed', String(v >= 96));
      btns[1].setAttribute('aria-pressed', String(v <= 4));
    };
    const animate = (to, dur = 900) => {
      cancelAnimationFrame(anim);
      const from = parseFloat(range.value);
      if (reduce) { setPos(to); return; }
      const t0 = performance.now();
      const tick = (now) => {
        const p = clamp((now - t0) / dur);
        setPos(from + (to - from) * easeIO(p));
        if (p < 1) anim = requestAnimationFrame(tick);
      };
      anim = requestAnimationFrame(tick);
    };
    const preload = (src) => new Promise((res) => { const i = new Image(); i.onload = i.onerror = () => res(); i.src = src; });

    async function show(i) {
      const n = tabs.length;
      i = (i + n) % n;
      const t = tabs[i];
      const my = ++token;
      cur = i;
      tabs.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
      countEl.textContent = `${pad(i + 1)} / ${pad(n)}`;
      cap.textContent = t.dataset.label;
      $$('[data-result-photos]', root).forEach((set) => { set.hidden = Number(set.dataset.resultPhotos) !== i; });
      stack.classList.add('is-swap');
      await wait(reduce ? 0 : 300);
      await Promise.all([preload(t.dataset.before), preload(t.dataset.after)]);
      if (my !== token) return;
      imgB.src = t.dataset.before;
      imgA.src = t.dataset.after;
      imgB.alt = 'Antes: ' + t.dataset.alt;
      imgA.alt = 'Depois: ' + t.dataset.alt;
      setPos(100);
      stack.classList.remove('is-swap');
      await wait(reduce ? 0 : 140);
      if (my === token) animate(50, 1000);
    }

    range.addEventListener('input', () => { cancelAnimationFrame(anim); setPos(parseFloat(range.value)); });
    btns.forEach((b) => b.addEventListener('click', () => animate(parseFloat(b.dataset.to), 700)));
    tabs.forEach((b, k) => {
      b.addEventListener('click', () => { if (k !== cur) show(k); });
      b.addEventListener('keydown', (e) => {
        const map = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
        if (map[e.key]) { e.preventDefault(); show(cur + map[e.key]); tabs[(cur + map[e.key] + tabs.length) % tabs.length].focus(); }
        if (e.key === 'Home') { e.preventDefault(); show(0); tabs[0].focus(); }
        if (e.key === 'End') { e.preventDefault(); show(tabs.length - 1); tabs[tabs.length - 1].focus(); }
      });
    });
    $('[data-prev]', root).addEventListener('click', () => show(cur - 1));
    $('[data-next]', root).addEventListener('click', () => show(cur + 1));

    // estado inicial + animação sutil do controle na primeira visualização
    cap.textContent = tabs[0].dataset.label;
    $$('[data-result-photos]', root).forEach((set) => { set.hidden = Number(set.dataset.resultPhotos) !== 0; });
    setPos(fx ? 100 : 50);
    if (fx) {
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setTimeout(() => animate(50, 1400), 500);
      }, { threshold: 0.5 });
      io.observe(cmp);
    }
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1800));
    idle(() => tabs.forEach((t) => { preload(t.dataset.before); preload(t.dataset.after); }));
  }

  /* ---------- 10. Depoimentos ---------- */
  function initVoices() {
    const track = $('[data-voices-track]');
    const ctrl = $('[data-voices-ctrl]');
    if (!track || !ctrl) return;
    const items = $$('.voice', track);
    if (items.length > 1) ctrl.hidden = false;
    const step = () => (items[0] ? items[0].getBoundingClientRect().width + 20 : 320);
    const behavior = reduce ? 'auto' : 'smooth';
    $('[data-vprev]', ctrl).addEventListener('click', () => track.scrollBy({ left: -step(), behavior }));
    $('[data-vnext]', ctrl).addEventListener('click', () => track.scrollBy({ left: step(), behavior }));
  }

  /* ---------- 11. WhatsApp flotante ---------- */
  function initFab() {
    const fab = $('[data-fab]');
    if (!fab) return;
    setTimeout(() => fab.classList.add('is-in'), fx ? 1400 : 0);
  }

  /* ---------- arranque ---------- */
  safe(bindLinks);
  safe(initReveal);
  safe(initCount);
  safe(initDust);
  safe(initMenu);
  safe(initScroll);
  safe(initModal);
  safe(initResults);
  safe(initVoices);
  safe(initFab);
  window.__ss = 1;
})();
