// VECTOR Color Studio · Paint match — zero dependencies.
// The markup in index.html is Mina Park's living room at 14 Elm Row on Sun, Dec 20, 2026: one wall painted Clay 24.
// Compare: drag the line across the photo — warm lamp light on the left, daylight on the right, the same paint on both sides.
// Lighting: Daylight, Neutral and Warm lamp relight the whole room at once; the inspector reads the new shade of the wall.
// Save sample keeps the paint with the light it was judged in; the card leads to a real paint sample.
// The colour environment behind the app follows the light: petrol, sand, plum.
;(() => {
  'use strict';

  const mount = (root) => {
    const cfg = JSON.parse(root.dataset.cfg);
    const q = (s, el = root) => el.querySelector(s), qa = (s, el = root) => [...el.querySelectorAll(s)];
    const st = { view: 'compare', light: 'daylight', split: cfg.split, saved: null, ordered: false };
    let drag = null;
    const text = (el, v) => { if (el) el.textContent = v; };

    const phase = () => root.dataset.env = st.view === 'compare' ? cfg.phase.compare : st.view === 'lighting' ? cfg.phase[st.light] : cfg.phase[st.view];

    // ——— views ———
    const setView = (v) => {
      st.view = v;
      qa('.pm-view').forEach(el => el.classList.toggle('is-on', el.dataset.v === v));
      qa('[data-nav]').forEach(a => a.dataset.nav === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      phase();
    };
    qa('[data-nav]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); setView(a.dataset.nav); }));

    // ——— Compare: the split ———
    const stage = q('[data-stage]'), knob = q('[data-split] .pm-knob');
    const tagA = q('.pm-tag.is-a', stage), tagB = q('.pm-tag.is-b', stage), labA = q('.pm-lab.is-a', stage), labB = q('.pm-lab.is-b', stage);
    const LO = .04, HI = .96;
    // past the ends the line resists instead of stopping dead (rubber band)
    const band = (f) => f < LO ? LO - (LO - f) * .2 / (1 + (LO - f) * 4) : f > HI ? HI + (f - HI) * .2 / (1 + (f - HI) * 4) : f;
    const setSplit = (f) => {
      st.split = f;
      stage.style.setProperty('--at', `${(f * 100).toFixed(2)}%`);
      const w = stage.offsetWidth;
      tagA.classList.toggle('is-hide', f * w < 150); labA.classList.toggle('is-hide', f * w < 200);
      tagB.classList.toggle('is-hide', (1 - f) * w < 150); labB.classList.toggle('is-hide', (1 - f) * w < 200);
      knob.setAttribute('aria-valuenow', Math.round(f * 100));
    };
    knob.setAttribute('role', 'slider'); knob.setAttribute('tabindex', '0');
    knob.setAttribute('aria-label', 'Light split: warm lamp on the left, daylight on the right');
    knob.setAttribute('aria-valuemin', '4'); knob.setAttribute('aria-valuemax', '96');
    const frac = (e) => { const r = stage.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
    stage.addEventListener('pointerdown', (e) => {
      const r = stage.getBoundingClientRect(), lineX = r.left + st.split * r.width;
      if (Math.abs(e.clientX - lineX) > 30 * r.width / stage.offsetWidth) return;   // grab the line or its knob, not the photo
      drag = { dx: frac(e) - st.split };
      stage.classList.add('is-drag');
      try { stage.setPointerCapture(e.pointerId); } catch (_) { /* synthetic pointer */ }
      e.preventDefault();
    });
    const move = (e) => { if (drag) setSplit(band(frac(e) - drag.dx)); };
    const end = () => {
      if (!drag) return;
      drag = null;
      stage.classList.remove('is-drag');
      if (st.split < LO || st.split > HI) settle(Math.min(HI, Math.max(LO, st.split)));
    };
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    // back inside the ends with a critically damped spring from where the line is now
    let raf = 0;
    const settle = (to) => {
      cancelAnimationFrame(raf);
      let x = st.split, v = 0, last = performance.now();
      const w = 2 * Math.PI / .35;
      const step = (now) => {
        const dt = Math.min(.032, (now - last) / 1000); last = now;
        v += (-w * w * (x - to) - 2 * w * v) * dt; x += v * dt;
        if (Math.abs(x - to) < .0005 && Math.abs(v) < .001) { setSplit(to); return; }
        setSplit(x); raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    knob.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: -.02, ArrowRight: .02, Home: -1, End: 1 }[e.key];
      if (d === undefined) return;
      e.preventDefault();
      cancelAnimationFrame(raf);
      setSplit(Math.min(HI, Math.max(LO, st.split + d)));
    });

    // ——— Lighting ———
    const lit = q('.pm-view[data-v="lighting"]');
    const pill = q('[data-litname]', lit), mark = q('[data-mark]', lit), saveTitle = q('.pm-savec b', lit);
    const setLight = (k) => {
      st.light = k;
      qa('[data-light]', lit).forEach(im => im.classList.toggle('is-on', im.dataset.light === k));
      qa('[data-preset]', lit).forEach(b => { b.classList.toggle('is-on', b.dataset.preset === k); b.setAttribute('aria-pressed', b.dataset.preset === k); });
      // the mark rides the Kelvin bar on transform, not left: left stays 0, the bar's own width sets the distance
      mark.style.left = '0';
      mark.style.transform = `translateX(${((6500 - cfg.k[k]) / (6500 - 2200) * mark.parentElement.offsetWidth).toFixed(1)}px)`;
      pill.lastChild.textContent = `${cfg.names[k]} · ${cfg.k[k]} K`;
      lit.dataset.state = k;
      q('.pm-insp [data-looks]', lit).style.setProperty('--c', cfg.looks[k]);
      text(q('.pm-insp [data-looks-hex]', lit), cfg.looks[k]);
      text(q('.pm-insp [data-shift]', lit), `ΔE ${cfg.shift[k].toFixed(1)} vs daylight`);
      qa('.pm-mats li', lit).forEach((li, i) => { q('.pm-sw', li).style.setProperty('--c', cfg.mats[k][i]); text(q('em', li), cfg.mats[k][i]); });
      text(saveTitle, `${cfg.paint} · ${cfg.names[k]}`);
      q('[data-save]', lit).classList.toggle('is-hot', k === 'warm');
      phase();
    };
    qa('[data-preset]', lit).forEach(b => b.addEventListener('click', () => setLight(b.dataset.preset)));

    // ——— Save sample → Saved samples ———
    const grid = q('.pm-sgrid'), tpl = q('template[data-tpl="new"]'), navSaved = q('[data-navn="saved"]'), navOrder = q('[data-navn="order"]');
    const segAll = q('.pm-sav .pm-seg .is-on');
    const home = { saved: navSaved.textContent, order: navOrder.textContent, count: q('.pm-sav .pm-vh p').textContent, all: segAll.textContent };
    const save = () => {
      const k = st.light, name = cfg.names[k];
      if (st.saved) { st.saved.card.remove(); st.saved.gone?.classList.remove('is-out'); }   // one sample per paint: saving again replaces it
      const card = tpl.content.firstElementChild.cloneNode(true);
      const [img] = qa('.pm-th img', card), [cap] = qa('.pm-th figcaption', card);
      img.src = img.getAttribute('src').replace(/room-\d+/, `room-${cfg.k[k]}`);
      cap.textContent = name;
      text(q('.pm-sc-h b', card), `${cfg.paint} · ${name}`);
      const cards = qa('.pm-sc:not(.is-out)', grid), gone = cards.length >= 4 ? cards[cards.length - 1] : null;
      gone?.classList.add('is-out');                      // a full 2 × 2 grid lets its oldest card go at once, the others move up
      grid.prepend(card);
      void card.offsetWidth; card.classList.add('is-in');
      st.saved = { card, gone, light: k };
      navSaved.textContent = String(+home.saved + 1);
      segAll.textContent = home.all.replace(/\d+/, String(+home.saved + 1));
      text(q('.pm-sav .pm-vh p'), home.count.replace(/^\d+/, String(+home.count.match(/^\d+/)[0] + 1)));
      q('[data-order]', card).addEventListener('click', toOrder);
      setView('saved');
    };
    q('[data-save]', lit).addEventListener('click', save);

    // ——— Order ———
    const ord = q('.pm-view[data-v="order"]'), ordBtn = q('.pm-pcard [data-order]', ord), ordHint = q('.pm-pcard .pm-hint', ord);
    const ordHome = { h: q('.pm-pcard h2', ord).textContent, p: q('.pm-pcard > p', ord).textContent, img: q('.pm-ordst img', ord).getAttribute('src'),
      lab: q('.pm-ordst .pm-lab', ord).lastChild.textContent, btn: ordBtn.lastChild.textContent };
    const toOrder = () => {
      const k = st.saved ? st.saved.light : st.light, name = cfg.names[k];
      text(q('.pm-pcard h2', ord), `${cfg.paint} · ${name}`);
      text(q('.pm-pcard > p', ord), ordHome.p.replace(/#[0-9A-F]{6} under the [a-z ]+$/i, `${cfg.looks[k]} under the ${k === 'daylight' ? 'daylight' : k === 'neutral' ? 'neutral light' : 'evening lamp'}`));
      q('.pm-ordst img', ord).src = ordHome.img.replace(/room-\d+/, `room-${cfg.k[k]}`);
      q('.pm-ordst .pm-lab', ord).lastChild.textContent = `${name} · ${cfg.k[k]} K`;
      setView('order');
    };
    ordBtn.addEventListener('click', () => {
      if (st.ordered) return;
      st.ordered = true;
      ordBtn.classList.add('is-done');
      ordBtn.lastChild.textContent = 'Sample ordered · Dec 22';
      navOrder.textContent = String(+home.order + 1);
      // the confirmation in words large enough to read on a phone, where the hint was
      const done = document.createElement('p');
      done.className = 'pm-done';
      done.innerHTML = '<b>✓ Ordered</b><span>Real paint card, arrives Tue, Dec 22</span>';
      q('.pm-pcard .pm-hint', ord).replaceWith(done);
      st.done = done;
    });

    // ——— reset: frame 0 again, without transitions ———
    const reset = () => {
      cancelAnimationFrame(raf); drag = null; stage.classList.remove('is-drag');
      root.classList.add('is-cut');
      if (st.saved) { st.saved.card.remove(); st.saved.gone?.classList.remove('is-out'); st.saved = null; }
      navSaved.textContent = home.saved; navOrder.textContent = home.order; segAll.textContent = home.all; text(q('.pm-sav .pm-vh p'), home.count);
      if (st.done) { st.done.replaceWith(ordHint); st.done = null; }
      st.ordered = false; ordBtn.classList.remove('is-done'); ordBtn.lastChild.textContent = ordHome.btn;
      text(q('.pm-pcard h2', ord), ordHome.h); text(q('.pm-pcard > p', ord), ordHome.p);
      q('.pm-ordst img', ord).src = ordHome.img; q('.pm-ordst .pm-lab', ord).lastChild.textContent = ordHome.lab;
      setSplit(cfg.split); setLight('daylight'); setView('compare');
      void root.offsetWidth;
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('is-cut')));
    };

    root.pm = { reset, setView, setLight, setSplit, save, toOrder, state: st };
    reset();
  };

  document.querySelectorAll('.pm[data-live]').forEach(mount);
})();
