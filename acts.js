/* =====================================================================
   ACTIVIDADES — cada una devuelve {c: correctas, t: total, skill, missed}
   ===================================================================== */
(function () {
  const M = window.M1;
  const { $, $$, h, esc, shuffle, sample, sleep, photo, play, stop, sfx, sheet, good, bad, praise } = M;

  /* ---------- shared bits ---------- */
  function ml10(p, onDone, opt) {
    const ML10 = window.MRML10 && MRML10[(+M.MOD.n || 1) + '-' + p.id]; const ML10S = ML10 && (ML10[M.ageGroup()] || ML10.adult);
    if (!(ML10S && ML10S.length)) return null; { /* v463 · mini lección nueva: regla en una línea + error tachado + frases correctas con audio */
      const I = (n) => window.MRI ? MRI(n) : '', em = (t) => esc(t).replace(/\*([^*]+)\*/g, '<em>$1</em>');
      const XI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>', OKI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>';
      M.loadAudio(['ml' + (+M.MOD.n || 1) + '_' + p.topic]).catch(() => { });
      let si = 0; const N = ML10S.length;
      /* v896 · regla en español o en inglés: M1–M2 empiezan en español, M3–M4 en inglés; la plataforma recuerda la elección por módulo */
      const MODN = +M.MOD.n || 1, LK = 'mra_rl_' + MODN, ENM = window.MRML10EN || {};
      let LANG = (() => { try { const v = localStorage.getItem(LK); if (v === 'es' || v === 'en') return v; } catch (e) { } return MODN >= 3 ? 'en' : 'es'; })();
      const TR = (t) => LANG === 'en' && t ? (ENM[t] || t) : t;
      const LGI = '<svg class="mri" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>';
      const ml = h(`<div class="ml10"><div class="ml10-h"><button type="button" class="ml10-au">${I('vol')}Escuchar</button><button type="button" class="ml10-lang"></button></div><div class="ml10-s"></div>
        <div class="ml10-f"><span class="ml10-d">${ML10S.map(() => '<i></i>').join('')}</span><button type="button" class="ml10-p">Atrás</button><button type="button" class="ml10-x">Siguiente</button></div></div>`);
      const draw = () => { const x = ML10S[si]; const box = $('.ml10-s', ml);
        /* v817 · regla más clara: ¿para qué sirve? + palabra clave con su significado + cada ejemplo con su traducción + por qué está mal el error */
        const KW = []; String(x.r || '').replace(/\*([^*]+)\*/g, (m0, g) => { g.split(/\s*(?:\/|,)\s*/).forEach(t => { t = t.trim().replace(/[.?!…]+$/, '').replace(/\.\.\.$/, ''); if (t.length > 1 && /^[A-Za-z']/.test(t)) KW.push(t); }); return m0; });
        KW.sort((a, b) => b.length - a.length);
        const RXK = KW.length ? new RegExp('(^|[^A-Za-z\'])(' + KW.map(k => esc(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-z])', 'gi') : null;
        const hl = (t) => RXK ? esc(t).replace(RXK, (m1, a1, b1) => a1 + '<em>' + b1 + '</em>') : esc(t);
        const rr = (t) => em(t).replace(/\(([^)]+)\)/g, '<i class="ml10-m">($1)</i>');
        const EN = LANG === 'en'; { const lb = $('.ml10-lang', ml); if (lb) lb.innerHTML = LGI + (EN ? 'Ver en español' : 'Ver en inglés'); }
        box.innerHTML = `${x.p ? `<div class="ml10-sp"><small>${EN ? 'WHAT IS IT FOR?' : '¿PARA QUÉ SIRVE?'}</small><span>${esc(TR(x.p))}</span></div>` : ''}<div class="ml10-r">${rr(TR(x.r2 || x.r))}</div>${x.oj ? `<div class="ml10-oj">${em(TR(x.oj))}</div>` : ''}<div class="ml10-c">${x.no ? `<div class="ml10-no"><s>${esc(x.no)}</s>${x.nw ? `<small>${esc(TR(x.nw))}</small>` : ''}</div>` : ''}${x.ok.map((y, j) => `<button type="button" class="ml10-ok" data-j="${j}"><span class="ml10-ck">${OKI}</span><span class="ml10-t"><b>${hl(y[0])}</b>${y[2] && !EN ? `<small>${esc(y[2])}</small>` : ''}</span><i>${I('vol')}</i></button>`).join('')}</div>${x.n ? `<div class="ml10-n">${I('bulb')}<span>${em(TR(x.n))}</span></div>` : ''}`;
        box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
        $$('.ml10-ok', box).forEach(b => b.onclick = () => { stop(); const y = x.ok[+b.dataset.j]; if (y && y[1]) play(y[1], { btn: b }); });
        $$('.ml10-d i', ml).forEach((d, j) => d.className = j < si ? 'ok' : j === si ? 'on' : ''); $('.ml10-p', ml).disabled = !si; $('.ml10-x', ml).textContent = si < N - 1 ? 'Siguiente' : 'A practicar'; $('.ml10-x', ml).style.display = opt && opt.noFinal && si >= N - 1 ? 'none' : ''; }; /* v474: en Kids/Teens el último paso lo cierra «¡Ya entendí!» */
      $('.ml10-au', ml).onclick = () => { stop(); const x = ML10S[si]; M.playSeq(x.ok.map(y => y[1]).filter(Boolean), 350); };
      $('.ml10-lang', ml).onclick = () => { sfx('tap'); LANG = LANG === 'en' ? 'es' : 'en'; try { localStorage.setItem(LK, LANG); } catch (e) { } draw(); };
      $('.ml10-p', ml).onclick = () => { if (si) { si--; draw(); } };
      $('.ml10-x', ml).onclick = () => { sfx('tap'); if (si < N - 1) { si++; draw(); } else { ml.classList.add('done'); onDone && onDone(); } };
      draw(); return ml;
    }
  }
  function head(stage, { lbl, title, ins, count }) {
    stage.innerHTML = `<div class="hd"><span class="lbl">${lbl}</span>${count ? `<span class="qcount">${count}</span>` : ''}</div>
      <h2>${title}</h2>${ins ? `<p class="ins">${ins}</p>` : ''}<div class="body"></div>`;
    return $('.body', stage);
  }
  const playBtn = (au, big = true) => {
    const b = h(big ? `<button class="play" aria-label="Escuchar">🔊</button>` : `<button class="aud" aria-label="Escuchar">🔊</button>`);
    b.onclick = (e) => { e.stopPropagation(); if (b.classList.contains('playing')) { stop(); return; } sfx('tap'); play(au, { btn: b }); }; return b;
  };
  const slowBtn = (au) => { const b = h(`<button class="slowbtn">🐢 Lento</button>`); b.onclick = () => play(au, { rate: .72 }); return b; };
  const hasPhoto = (it) => it.img && !it.img.startsWith('#');
  const label = (it) => it.en;
  function result(c, t, skill, missed = []) { return { c, t, skill, missed }; }
  function onePerKey(items, key = 'en') { const seen = new Set(); return items.filter(x => { const k = x[key]; if (seen.has(k)) return false; seen.add(k); return true; }); }

  async function feedback(ok, correctTxt, tip, au) {
    if (ok) { sfx('ok'); if (Math.random() < .35) praise(); }
    else sfx('bad');
    await sheet({ ok, title: ok ? good() : bad(), msg: ok ? '' : (correctTxt ? `Respuesta correcta: <b>${esc(correctTxt)}</b>` : ''), tip: ok ? '' : tip });
  }

  /* ================= 1. LEARN (Explanation) ================= */
  async function learn(stage, p, o = {}) {
    if (window.__V9 && p.vocab && p.vocab.length > 13) p = Object.assign({}, p, { vocab: p.vocab.slice(0, 13) }); // v438: las tarjetas ya vienen recortadas (hw9.js · trazabilidad) // o: { noTip, title, ins } (Kids/Teens ya vieron la regla en su cómic / historias)
    try { /* v768: las 4 obligatorias = las palabras/frases que más se usan en el resto de la lección (Key questions, llamada, lectura, misión, writing, juegos) */
      const V = p.vocab || [], isTiny = (v) => /^\s*(\S{1,2}|\d+)\s*$/.test(String(v.en || ''));
      if (V.length > 4 && !V.some(isTiny)) {
        const rest = (() => { const out = [], seen = new WeakSet(); const walk = (x, d) => { if (d > 8 || x == null) return; if (typeof x === 'string') { out.push(x); return; } if (typeof x !== 'object' || seen.has(x) || (window.Node && x instanceof Node)) return; seen.add(x); for (const k in x) { if ((k === 'vocab' && d === 0) || k[0] === '_') continue; try { walk(x[k], d + 1); } catch (e) { } } }; walk(p, 0); return out.join(' ').toLowerCase(); })();
        const nrm = (x) => ' ' + String(x || '').toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
        const R = ' ' + rest.replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
        const cnt = (t) => { if (t.trim().length < 2) return 0; let k = 0, q = 0; while ((q = R.indexOf(t, q)) >= 0) { k++; q += t.length - 1; } return k; };
        const STOP = new Set(['the', 'and', 'you', 'your', 'are', 'for', 'with', 'this', 'that', 'have', 'has', 'was', 'were', 'what', 'how', 'its', "it's", 'not', 'can', 'will', 'from', 'they', 'she', 'his', 'her', 'our', 'their', 'there', 'some', 'very', 'been', 'into', 'about']);
        const sc = V.map((v, i) => { const t = nrm(String(v.en || '').replace(/\.\.\.|…/g, ' ')); const ws = t.trim().split(' ').filter(w => w.length > 2 && !STOP.has(w)); const full = cnt(t); const part = ws.length ? ws.reduce((a, w) => a + cnt(' ' + w + ' '), 0) / ws.length : 0; return { i, s: full * 3 + part }; });
        const fw = (k) => String(V[k].en || '').toLowerCase().trim().split(/\s+/)[0], div = (L) => new Set(L.map(fw)).size; /* solo se cambia una obligatoria si NO se usa en el resto de la lección y la nueva sí se usa (≥ 1 vez completa); se conserva la variedad (ej. a / an) */
        let top = [0, 1, 2, 3]; const cand = sc.slice(4).filter(x => x.s >= 4).sort((a, b) => b.s - a.s || a.i - b.i);
        for (const c of cand) { const out = top.map(k => sc[k]).filter(x => x.s <= 1 && c.s >= x.s + 4).sort((a, b) => b.i - a.i); for (const o of out) { const nt = top.map(k => k === o.i ? c.i : k); if (div(nt) >= Math.min(div(top), 4)) { top = nt; break; } } }
        top = top.sort((a, b) => a - b);
        if (sc.some(x => x.s > 0) && top.join() !== '0,1,2,3') p = Object.assign({}, p, { vocab: [...top.map(k => V[k]), ...V.filter((_, k) => !top.includes(k))] });
      }
    } catch (e) { }
    const isPl = !!p.plurals;
    // escuchar + grabar la voz del estudiante repitiendo + calificación con voz (o autoevaluación si el navegador no reconoce voz)
    const canRec = !!(window.MRMEL && MRMEL.can()); // v516: motor de melodía
    const body = head(stage, { lbl: 'Explanation', title: o.title || 'Listen and repeat', ins: o.ins ? o.ins : canRec
      ? `Toca cada tarjeta para <b>escuchar</b> la pronunciación. Luego toca <b>🎙️ Repetir</b> y dila en voz alta: verás tu melodía junto a la del modelo.`
      : 'Toca cada tarjeta para escuchar la pronunciación y <b>repítela en voz alta</b>.' });
    const tools = h(`<div class="row ce-ltools"><span class="ce-lcnt" id="cnt"></span>${canRec ? '<span class="ce-lcnt ce-lok" id="cnt2"></span>' : ''}</div>`);
    body.appendChild(tools);
    if (false) body.appendChild(h('<p class="ce-lnosr">🎧 Tu navegador no puede calificar la voz. Igual puedes <b>grabarte y escucharte</b> para compararte con el modelo. (En Chrome te califico automáticamente.)</p>'));
    // v500 · flashcards: una palabra a la vez con la foto grande + tira de miniaturas (cabe completo en celular y PC)
    const grid = h(`<div class="lrc"><div class="lrc-card"><div class="lrc-ph"></div><div class="lrc-bd"><img class="lrc-mini" alt=""><div class="lrc-w"><b class="lrc-en"></b><span class="lrc-es"></span><div class="lrc-res"></div></div>
      <div class="lrc-ctr"><button type="button" class="lrc-au"><i>${window.MRI ? MRI('vol') : '🔊'}</i><small>Escuchar</small></button>${canRec ? `<button type="button" class="lrc-mic"><i>${window.MRI ? MRI('mic') : '🎙️'}</i><small>Repetir</small></button>` : ''}</div><div class="lrc-fl"><button type="button" class="lrc-flip"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>Voltear y repetir</button><button type="button" class="lrc-back"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>Ver la imagen otra vez</button></div></div></div>
      <div class="lrc-nav"><button type="button" class="lrc-ar lrc-pv" aria-label="Anterior">‹</button><div class="lrc-th"></div><button type="button" class="lrc-ar lrc-nx" aria-label="Siguiente">›</button></div><p class="lrc-need" hidden></p></div>`); body.appendChild(grid); tools.classList.add('lrc-tools');
    const needN = canRec && !(window.MRTEACH && MRTEACH.on()) ? Math.min(4, p.vocab.length) : 0; // v763: 4 frases principales · v754: 5 frases principales (2 intentos cada una); las demás son opcionales
    let tries = 0; const triedNo = new Set(); const att = {}; const REQ = needN; const dn = (j) => said.has(j) || (att[j] || 0) >= 2; const reqDone = () => { let k = 0; for (let j = 0; j < REQ; j++) if (dn(j)) k++; return k; }; // v625: intentos reales con voz · frases que intentó y no logró
    const heard = new Set(), said = new Set(); const n = p.vocab.length; let cur = 0; const st = {};
    const upd = () => { $('#cnt', tools).textContent = `👂 ${heard.size} / ${n} escuchadas`; if (canRec) $('#cnt2', tools).textContent = REQ ? `🎙️ ${[...said].filter(j => j < REQ).length} / ${REQ} repetidas` : `🎙️ ${said.size} / ${n} repetidas`;
      { const nd = $('.lrc-need', grid); if (nd && needN) { const okN = reqDone() >= REQ; nd.hidden = false; nd.classList.toggle('ok', okN); nd.textContent = okN ? '✓ ¡Listo! Ya puedes avanzar' : n > REQ ? `Repite las ${REQ} frases principales para avanzar · las demás son opcionales` : `Repite las ${REQ} frases para avanzar · tienes 2 intentos por frase`; } }
      $$('.lrc-t', grid).forEach((t, j) => { t.classList.toggle('lrc-on', j === cur); t.classList.toggle('lrc-dn', said.has(j)); t.classList.toggle('lrc-hd', heard.has(j)); t.classList.toggle('lrc-opt', !!REQ && j >= REQ); }); };
    const ph = $('.lrc-ph', grid), enEl = $('.lrc-en', grid), esEl = $('.lrc-es', grid), res = $('.lrc-res', grid), mic = $('.lrc-mic', grid), card = $('.lrc-card', grid);
    $('.lrc-th', grid).innerHTML = p.vocab.map((it, i) => `<button type="button" class="lrc-t" aria-label="${esc(it.en)}">${String(it.img || '').startsWith('#') || /^\d+$/.test(String(it.en).trim()) ? `<span>${esc(String(it.img || '').startsWith('#') ? it.img.slice(1) : String(it.en).trim())}</span>` : `<img loading="lazy" alt="" src="${M.imgURL(it.img, 160, 120)}" onerror="this.style.opacity=0">`}</button>`).join('');
    const sayIt = async (i) => { const it = p.vocab[i]; heard.add(i); upd(); if (isPl) { await play(it.sgau); await sleep(200); } await play(it.au); };
    const show = (i, auto) => { stop(); cur = (i + n) % n; const it = p.vocab[cur]; const badge = it.x === 'near' ? '👉 cerca' : it.x === 'far' ? '👉 lejos' : '';
      ph.innerHTML = photo(/^\d+$/.test(String(it.en).trim()) ? '#' + String(it.en).trim() : it.img, { badge }) + `<span class="lrc-n">${REQ && cur >= REQ ? 'Opcional' : `${cur + 1} / ${REQ || n}`}</span>`;
      enEl.innerHTML = isPl ? `${esc(it.sg)} → <u>${esc(it.en)}</u>` : esc(it.en); esEl.textContent = it.es || ''; if (isPl) { let c = $('.pl9-say', grid); if (!c) { c = h('<div class="pl9-say"></div>'); esEl.after(c); } c.innerHTML = `${window.MRI ? MRI('mic') : '🎙️'}<span>Tú di solo el plural: <b>${esc(it.en)}</b></span>`; } /* v761: queda claro que solo se dice el plural */
      { /* v763 · tarjeta volteable: al frente la foto COMPLETA (sin recorte) con su nombre; atrás, escuchar y repetir */ card.classList.remove('lrc-bk', 'lrc-turn'); card.classList.add('lrc-fr'); ph.setAttribute('data-nofull', ''); const im = ph.querySelector('img'), src = String(it.img || '');
        if (im && src.startsWith('u:')) { im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.src = `https://images.unsplash.com/${src.slice(2)}?w=900&fit=max&q=82&auto=format`; }
        const mini = $('.lrc-mini', grid); if (mini) { if (src.startsWith('u:')) { mini.src = M.imgURL(src, 160, 160); mini.hidden = false; } else mini.hidden = true; } }
      const s0 = st[cur]; card.classList.remove('ce-st-ok', 'ce-st-mid', 'ce-st-bad'); res.innerHTML = s0 ? s0.html : ''; if (s0) card.classList.add(s0.cls); bindRes();
      if (mic) { mic.disabled = false; $('small', mic).textContent = said.has(cur) ? 'Otra vez' : 'Repetir'; }
      const th = $$('.lrc-t', grid)[cur]; if (th) th.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      upd(); if (auto !== false) return sayIt(cur); };
    const bindRes = () => { const mo = res.querySelector('.ce-mo'), ag = res.querySelector('.ce-ag'); if (mo) mo.onclick = (ev) => { ev.stopPropagation(); stop(); play(p.vocab[cur].au); }; if (ag) ag.onclick = (ev) => { ev.stopPropagation(); sfx('tap'); doRec(); }; };
    const markOk = (i) => { said.add(i); upd(); };
    const nextReq = (i) => { if (!REQ || i >= REQ) return; let j = -1; for (let k = 1; k <= REQ; k++) { const q = (i + k) % REQ; if (!dn(q)) { j = q; break; } } if (j < 0) return; setTimeout(() => { if (cur === i && grid.isConnected && !(mic && mic.classList.contains('rec'))) show(j); }, 1800); }; /* v754: al lograr una frase (o usar sus 2 intentos), la siguiente sale sola */
    const doRec = async () => { // v516 · motor de melodía: sin reconocimiento de voz, nunca bloquea
      if (!mic || mic.disabled) return; const i = cur, it = p.vocab[i]; stop(); if (window.MRMEL) MRMEL.stop(); mic.disabled = true; card.classList.remove('ce-st-ok', 'ce-st-mid', 'ce-st-bad');
      res.innerHTML = ''; const v = MRMEL.view(res); mic.classList.add('rec'); $('small', mic).textContent = 'Te escucho…';
      let r = null; try { r = await MRMEL.take(it.au, v); } catch (e) { r = { err: 'x' }; }
      mic.classList.remove('rec'); mic.disabled = false; $('small', mic).textContent = 'Otra vez'; if (cur !== i) return;
      if (r.err) { res.innerHTML = ''; $('small', mic).textContent = 'Repetir'; M.toast('Permite el acceso al micrófono'); return; }
      if (r.silent) { v.el.insertAdjacentHTML('afterend', '<div class="lrc-fb"><b>No te escuché bien.</b> Acércate al micrófono y dilo un poco más fuerte.</div>'); $('small', mic).textContent = 'Repetir'; if (r.quiet) { tries++; upd(); } return; }
      if (isPl && !r.ok && !r.unv) r.tip = `Di solo el plural: <b>${esc(it.en)}</b>`; /* v761 */ const cls = r.unv ? 'ce-st-mid' : !r.ok ? 'ce-st-bad' : r.r + r.it >= 5 ? 'ce-st-ok' : 'ce-st-mid'; card.classList.add(cls);
      v.el.insertAdjacentHTML('afterend', MRMEL.resultHTML(r) + '<div class="mel9-bt"><button type="button" class="btn w sm mel9-me">▶ Tu voz</button><button type="button" class="btn w sm ce-mo">▶ Modelo</button></div>');
      res.querySelector('.mel9-me').onclick = (ev) => { ev.stopPropagation(); stop(); MRMEL.play(r.buf); };
      res.querySelector('.ce-mo').onclick = (ev) => { ev.stopPropagation(); MRMEL.stop(); play(it.au); };
      tries++; att[i] = (att[i] || 0) + 1; // v625: cuenta el intento (aunque no lo apruebe) · v754: 2 intentos por frase
      st[i] = { html: MRMEL.resultHTML(r), cls }; if (r.unv) { markOk(i); return; } /* v520: si la revisión de palabras no está disponible, cuenta como practicada (sin marcarla correcta) para no bloquear */ if (!r.ok) { triedNo.add(i); upd(); sfx('bad'); if (att[i] >= 2) nextReq(i); return; } sfx(cls === 'ce-st-ok' ? 'ok' : 'tap'); triedNo.delete(i); markOk(i); nextReq(i);
    };
    if (mic) mic.onclick = (e) => { e.stopPropagation(); sfx('tap'); doRec(); };
    const turn = (back) => { if (card.classList.contains('lrc-turn')) return; stop(); sfx('tap'); card.classList.add('lrc-turn'); setTimeout(() => { card.classList.toggle('lrc-bk', back); card.classList.toggle('lrc-fr', !back); card.classList.remove('lrc-turn'); }, 190); }; /* v763 */
    $('.lrc-flip', grid).onclick = (e) => { e.stopPropagation(); turn(true); };
    $('.lrc-back', grid).onclick = (e) => { e.stopPropagation(); turn(false); };
    $('.lrc-au', grid).onclick = () => { stop(); sayIt(cur); };
    ph.onclick = () => { stop(); sayIt(cur); };
    $('.lrc-pv', grid).onclick = () => { sfx('tap'); show(cur - 1); };
    $('.lrc-nx', grid).onclick = () => { sfx('tap'); show(cur + 1); };
    $$('.lrc-t', grid).forEach((t, j) => t.onclick = () => { sfx('tap'); show(j); });
    show(0, false);
    if ($('#all', tools)) $('#all', tools).onclick = async (e) => { const b = e.currentTarget; if (b._run) { b._run = false; stop(); b.textContent = '▶ Continuar'; return; } b._run = true; b.textContent = '⏹ Detener'; const onStop = () => { b._run = false; }; window.addEventListener('m1-audio-stop', onStop, { once: true }); const hideF = M.floatStop(b);
      let k = b._i || 0; /* ▶️ retoma desde la tarjeta donde se detuvo */
      for (; k < n; k++) { if (!b._run || !b.isConnected) break; b._i = k; show(k, false); window.addEventListener('m1-audio-stop', onStop, { once: true }); await sayIt(k); if (!b._run) break; await sleep(700); }
      hideF(); const done = k >= n; b._i = done ? 0 : b._i; b._run = false; b.textContent = done ? '▶ Escuchar todo' : '▶ Continuar'; };
    // mini lesson + tips
    // v428: mini lección ARRIBA y dinámica (diapositivas con Mr. Arrieta), luego se practican las palabras
    const ml10el = !o.noTip ? ml10(p, () => { if (stage._lrtSet) { stage._lrtSet('p'); return; } const el = body.querySelector('.ml10'); if (el) { el.classList.add('ml10-min'); const hd = el.querySelector('.ml10-h'); if (hd && !hd._v) { hd._v = 1; hd.addEventListener('click', ev => { if (ev.target.closest('.ml10-au')) return; el.classList.toggle('ml10-min'); }); } } try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { } }) : null; // v484: al terminar la regla se pliega y las tarjetas quedan a la vista
    const lrTabs = (mlEl) => { /* v639: la regla y las frases en pestañas: todo cabe en pantalla sin bajar */ if (!mlEl || !grid) return; const tb = h(`<div class="lrt"><button type="button" data-t="r">1 · La regla</button><button type="button" data-t="p">2 · Repite las frases</button></div>`); body.insertBefore(tb, mlEl);
      const set = (t) => { const was = stage.classList.contains('lrt-p'); if (t === 'p' && !was && tb._ok && window.MRRP) MRRP.page(stage, 'rule'); /* v867: la regla se guarda para verla al volver atrás */ stage.classList.toggle('lrt-r', t === 'r'); if (t === 'p' && !was && tb._ok) setTimeout(() => { if (stage.isConnected && stage.classList.contains('lrt-p') && !(mic && mic.classList.contains('rec'))) { stop(); sayIt(cur); } }, 350); /* v757: la 1ª frase también suena sola */ stage.classList.toggle('lrt-p', t === 'p'); $$('button', tb).forEach(b => b.classList.toggle('on', b.dataset.t === t)); if (window.MRRP) { if (t === 'p') MRRP.mark(stage, 'frases'); else delete stage.dataset.rpPart; } };
      $$('button', tb).forEach(b => b.onclick = () => { sfx('tap'); set(b.dataset.t); }); const rpF = window.MRRP && MRRP.take('frases'); set('r'); tb._ok = 1; if (rpF) set('p'); stage._lrtSet = set; }; /* v866: «Repetir» de Repite las frases vuelve a las frases */
    if (ml10el) { body.insertBefore(ml10el, tools); lrTabs(ml10el);
    } else
    if (!o.noTip && (p.tip || (p.tips && p.tips.length))) {
      const P = String(p.tip || '').split(/<\/p>/i).map(x => x.replace(/<p[^>]*>/gi, '').trim()).filter(x => x.replace(/<[^>]+>/g, '').trim().length > 2);
      for (let j = 0; j < P.length - 1; j++) if (/:\s*$/.test(P[j].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim())) { P[j] = P[j] + '<br>' + P[j + 1]; P.splice(j + 1, 1); } // v438: «…estos pares:» va junto con su ejemplo
      const SL = P.map(t => ({ k: 'LA REGLA', t })).concat((p.tips || []).map(t => ({ k: 'TIP DEL PROFE', t })));
      const POSE = ['idea', 'point', 'present', 'wink', 'smile', 'thumbs']; let si = 0;
      const ml = h(`<div class="ml9"><div class="ml9-h"><b>Mini lección de Mr. Arrieta</b><span class="ml9-n"></span></div><div class="ml9-b"><img class="ml9-m" alt="Mr. Arrieta"><div class="ml9-c"><small class="ml9-k"></small><div class="ml9-t"></div></div></div><div class="ml9-f"><span class="ml9-d">${SL.map(() => '<i></i>').join('')}</span><div><button type="button" class="btn w sm ml9-p">Atrás</button><button type="button" class="btn k sm ml9-x">Siguiente</button></div></div></div>`);
      const draw = () => { const x = SL[si]; $('.ml9-n', ml).textContent = `${si + 1} de ${SL.length}`; $('.ml9-k', ml).textContent = x.k; const t = $('.ml9-t', ml); t.innerHTML = x.t; t.classList.remove('in'); void t.offsetWidth; t.classList.add('in');
        $('.ml9-m', ml).src = 'mra-' + POSE[si % POSE.length] + '.webp'; $$('.ml9-d i', ml).forEach((d, j) => d.className = j < si ? 'ok' : j === si ? 'on' : ''); $('.ml9-p', ml).disabled = !si; $('.ml9-x', ml).textContent = si < SL.length - 1 ? 'Siguiente' : '¡Entendido! A practicar'; };
      $('.ml9-p', ml).onclick = () => { if (si) { si--; draw(); } };
      $('.ml9-x', ml).onclick = () => { sfx('tap'); if (si < SL.length - 1) { si++; draw(); } else { ml.classList.add('done'); if (stage._lrtSet) stage._lrtSet('p'); else tools.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
      body.insertBefore(ml, tools); draw(); lrTabs(ml);
    }
    if (grid && !body.querySelector('.lrt')) setTimeout(() => { if (grid.isConnected && cur === 0 && !heard.has(0)) { stop(); sayIt(0); } }, 450); // v757: sin regla, la 1ª frase suena sola
    // 🎙️ v625: repetir con su voz UNA frase para continuar; si después de 3 intentos no lo logra, avanza igual (nunca es un bloqueo) y esas frases vuelven en el repaso
    const need = needN;
    const saveMiss = () => { try { const L = [...triedNo].filter(j => !said.has(j)).map(j => p.vocab[j] && p.vocab[j].au).filter(Boolean); if (!L.length) return; const k = 'mra_rev_miss_' + String((M.code && M.code()) || (window.MRAC && MRAC.code && MRAC.code()) || ''); const old = JSON.parse(localStorage.getItem(k) || '[]'); localStorage.setItem(k, JSON.stringify([...new Set(L.concat(old))].slice(0, 20))); } catch (e) { } };
    await waitNext(stage, 'Ya practiqué, ¡continuar!', () => {
      if (reqDone() >= need) { saveMiss(); if ([...triedNo].some(j => !said.has(j))) M.toast('¡Buen esfuerzo! Las frases que no salieron volverán en tu repaso.'); return true; }
      const falta = need - reqDone();
      const m = M.modal(`<div class="center">${M.mascot('mascot', 'point')}</div><h3 class="center">🎙️ ¡Primero practica con tu voz!</h3>
        <p class="center" style="font-size:17px">Para continuar, <b>repite con tu voz las ${need} frases principales</b> tocando <b>🎙️ Repetir</b>. ${falta === 1 ? 'Te falta <b>1</b>.' : `Te faltan <b>${falta}</b>.`}</p>
        <p class="center muted">Cada frase tiene <b>2 intentos</b>: si no te sale, pasas a la siguiente igual. Aquí aprendes inglés HABLANDO 💪</p>
        <p class="center muted" style="font-size:13px">Si no te deja grabar, permite el uso del micrófono en tu navegador (ícono 🔒 junto a la dirección).</p>
        <button class="btn k block lg" id="mk">¡Entendido, voy a repetir!</button>`, { x: true });
      $('#mk', m).onclick = () => { m.remove(); let j = 0; while (j < REQ && dn(j)) j++; if (j < n && j !== cur) show(j, false); grid.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
      return false;
    });
    return null; // not scored
  }
  function waitNext(stage, txt = 'Continuar', guard) {
    return new Promise(res => { const bar = h(`<div class="actionbar"><button class="btn k lg">${txt} →</button></div>`); stage.appendChild(bar); $('button', bar).onclick = () => { if (guard && !guard()) return; stop(); res(); }; });
  }

  /* ---------- generic question loop ---------- */
  async function qloop(stage, meta, items, renderQ) {
    if (window.__V9 && items.length > 3) items = items.slice(0, 3); // lección corta: máximo 3 preguntas
    let c = 0; const missed = [];
    for (let i = 0; i < items.length; i++) {
      if (!stage.isConnected) break;
      const body = head(stage, Object.assign({}, meta, { count: `${i + 1} / ${items.length}` }));
      const ok = await renderQ(body, items[i], i);
      if (ok === true) { c++; M.okWeak(items[i].en || items[i].w); } else if (ok === false) { missed.push(items[i]); M.addWeak(items[i].en || items[i].w || items[i].full, items[i].au); }
    }
    return { c, missed };
  }
  // waits for one click among option buttons; returns chosen index
  function choose(btns) { return new Promise(res => btns.forEach((b, i) => b.onclick = () => { btns.forEach(x => x.disabled = true); res(i); })); }

  /* ================= 2. LISTEN & CHOOSE ================= */
  async function listenChoose(stage, p) {
    const pool = onePerKey(p.vocab);
    const usePh = pool.filter(hasPhoto).length >= pool.length * .6;
    const items = sample(pool, Math.min(6, pool.length));
    const r = await qloop(stage, { lbl: 'Listening', title: 'Listen and choose', ins: 'Escucha el audio y elige la opción correcta.' }, items, async (body, it) => {
      body.appendChild(playBtn(it.au));
      const opts = shuffle([it, ...sample(pool.filter(x => x.en !== it.en && x.img !== it.img), 3)]);
      const wrap = h(`<div class="opts"></div>`); body.appendChild(wrap);
      const big = p.letters || p.numbers;
      const btns = opts.map(o => { const b = h(usePh ? `<button class="opt imgopt">${photo(o.img)}<span class="imglbl">${esc(label(o))}</span></button>` : `<button class="opt ${big ? 'big' : ''}">${esc(label(o))}</button>`); wrap.appendChild(b); return b; });
      setTimeout(() => play(it.au), 350);
      const i = await choose(btns); const ok = opts[i] === it;
      btns[opts.indexOf(it)].classList.add('right'); if (!ok) btns[i].classList.add('wrong'); btns.forEach((b, k) => { if (opts[k] !== it && k !== i) b.classList.add('dim'); });
      await feedback(ok, `${it.en} (${it.es})`, 'Escucha otra vez con el botón 🔊 y fíjate en cada sonido.'); return ok;
    });
    return result(r.c, items.length, 'listening', r.missed);
  }

  /* ================= 3. CHOOSE & LISTEN (pick word) ================= */
  async function pickWord(stage, p) {
    const pool = onePerKey(p.vocab);
    const items = sample(pool, Math.min(6, pool.length));
    const r = await qloop(stage, { lbl: 'Reading', title: 'Choose and listen', ins: 'Lee la palabra en español y elige cómo se dice en inglés. ¡Luego escúchala!' }, items, async (body, it) => {
      body.appendChild(h(`<div class="mainph" style="max-width:300px">${photo(it.img)}</div>`));
      body.appendChild(h(`<div class="sent" style="margin-top:-4px">${esc(it.es)}</div>`));
      const opts = shuffle([it, ...sample(pool.filter(x => x.en !== it.en), 3)]);
      const wrap = h(`<div class="opts"></div>`); body.appendChild(wrap);
      const btns = opts.map(o => { const b = h(`<button class="opt">${esc(o.en)}</button>`); wrap.appendChild(b); return b; });
      const i = await choose(btns); const ok = opts[i] === it;
      btns[opts.indexOf(it)].classList.add('right'); if (!ok) btns[i].classList.add('wrong');
      await play(it.au); await feedback(ok, `${it.en} = ${it.es}`); return ok;
    });
    return result(r.c, items.length, 'reading', r.missed);
  }

  /* ================= 4. LISTEN & TYPE (word / letter / number / sentence / phone / spelled name) ================= */
  function typeQ(body, { au, answer, img, hint, mode, showLen = true, numeric }) {
    return new Promise(res => {
      body.appendChild(playBtn(au));
      if (img) body.appendChild(h(`<div class="mainph" style="max-width:300px">${photo(img)}</div>`));
      if (hint) body.appendChild(h(`<p class="center"><span class="hint">${hint}</span></p>`));
      const plain = answer.replace(/[^A-Za-z0-9 ]/g, '');
      const hl = h(`<div class="hintline ${showLen && mode !== 'sentence' ? '' : 'hidden'}"></div>`); body.appendChild(hl);
      const drawLine = (n) => { hl.innerHTML = plain.split('').map((ch, k) => ch === ' ' ? '&nbsp;' : (k < n ? `<b>${esc(ch)}</b>` : '_')).join(' '); };
      drawLine(0);
      const hintBox = h(`<p class="center hidden" style="margin:-4px 0 10px"><span class="hint"></span></p>`); body.appendChild(hintBox);
      const inp = h(`<input class="inp" autocomplete="off" autocapitalize="off" spellcheck="false" ${numeric ? 'inputmode="numeric"' : ''} placeholder="${mode === 'sentence' ? 'Escribe la oración que escuchas…' : 'Escribe aquí…'}">`);
      body.appendChild(inp);
      const bar = h(`<div class="actionbar"><button class="btn w" id="hintb">💡 Pista</button><button class="btn k lg" id="chk">Comprobar ✓</button></div>`); body.appendChild(bar);
      setTimeout(() => { play(au); inp.focus({ preventScroll: true }); }, 350);
      let hints = 0;
      // la pista NUNCA escribe la respuesta: solo muestra una ayuda; el estudiante debe escribirla completa
      $('#hintb', bar).onclick = () => {
        hints++; play(au); const ch = plain.replace(/ /g, '');
        if (mode === 'sentence') {
          const w = answer.replace(/[.?!,]/g, '').split(' '); const n = Math.min(w.length - 1, hints * Math.max(1, Math.ceil(w.length / 4)));
          $('.hint', hintBox).innerHTML = `💡 Empieza así: <b>${esc(w.slice(0, n).join(' '))} …</b> (${w.length} palabras)`; hintBox.classList.remove('hidden');
          if (n >= w.length - 1) $('#hintb', bar).disabled = true;
        } else if (ch.length <= 1) {
          const AB = numeric ? '0123456789' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; const k = AB.indexOf(ch.toUpperCase());
          $('.hint', hintBox).innerHTML = k > 0 && k < AB.length - 1 ? `💡 Está entre <b>${AB[k - 1]}</b> y <b>${AB[k + 1]}</b> ${numeric ? '' : 'en el abecedario'}` : `💡 Es ${k === 0 ? 'la primera' : 'la última'} ${numeric ? 'cifra' : 'letra del abecedario'}`;
          hintBox.classList.remove('hidden'); $('#hintb', bar).disabled = true;
        } else {
          const n = Math.min(plain.length - 1, hints * Math.max(1, Math.ceil(plain.length / 4))); drawLine(n); hl.classList.remove('hidden');
          if (hints >= 3 || n >= plain.length - 1) $('#hintb', bar).disabled = true;
        }
        inp.focus();
      };
      const check = async () => {
        const v = inp.value.trim(); if (!v) { inp.focus(); return; }
        let ok;
        if (numeric) ok = v.replace(/\D/g, '') === answer.replace(/\D/g, '');
        else ok = M.norm(v) === M.norm(answer);
        const near = !ok && !numeric && M.lev(M.norm(v), M.norm(answer)) <= Math.max(1, Math.floor(answer.length / 8));
        inp.classList.add(ok ? 'right' : 'wrong'); inp.disabled = true; bar.remove();
        play(au);
        let tip = near ? 'Estuviste muy cerca: revisa la ortografía letra por letra.' : 'Escucha de nuevo con 🔊 y escribe palabra por palabra.';
        if (!ok && mode === 'sentence') tip = 'Revisa las palabras pequeñas (a, an, the, is, are) y los apóstrofes ( I\'m, it\'s ).';
        if (!ok && numeric) tip = 'Recuerda: <b>-teen</b> (13-19) se acentúa al final; <b>-ty</b> (30, 40...) al inicio.';
        if (ok && hints) { await sheet({ ok: true, title: good(), msg: 'Lo lograste con pista. ¡La próxima sin ayuda! 😉' }); res(true); return; }
        await feedback(ok, answer, tip); res(ok);
      };
      $('#chk', bar).onclick = check; inp.onkeydown = (e) => { if (e.key === 'Enter') check(); };
    });
  }
  async function typeWord(stage, p) {
    const items = sample(onePerKey(p.vocab), Math.min(5, p.vocab.length));
    const r = await qloop(stage, { lbl: 'Writing', title: 'Listen and type', ins: 'Escucha y escribe la palabra en inglés.' }, items, (body, it) => typeQ(body, { au: it.au, answer: it.en, img: it.img, hint: it.es }));
    return result(r.c, items.length, 'writing', r.missed);
  }
  async function typeLetter(stage, p) {
    const items = sample(p.vocab, 6);
    const r = await qloop(stage, { lbl: 'Listening', title: 'Listen and type the letter', ins: 'Escucha la letra y escríbela.' }, items, (body, it) => typeQ(body, { au: it.au, answer: it.en, showLen: false }));
    return result(r.c, items.length, 'listening', r.missed);
  }
  async function typeNumber(stage, p) {
    const extra = sample(p.vocab.filter(v => +v.en > 20), 2).map(v => ({ a: v.en, au: v.au }));
    const items = shuffle([...(p.typeNums || []), ...extra]).slice(0, 7).map(x => ({ en: x.a, au: x.au }));
    const r = await qloop(stage, { lbl: 'Listening', title: 'Listen and type the number', ins: 'Escucha y escribe el número con dígitos (ej: 15).' }, items, (body, it) => typeQ(body, { au: it.au, answer: it.en, numeric: true, showLen: false }));
    return result(r.c, items.length, 'listening', r.missed);
  }
  async function phone(stage, p) {
    const items = p.phone.map(x => ({ en: x.a, au: x.au }));
    const r = await qloop(stage, { lbl: 'Listening', title: 'What\'s the phone number?', ins: 'Escucha el número de teléfono y escríbelo (solo dígitos). Recuerda: <b>oh</b> = 0.' }, items, (body, it) => typeQ(body, { au: it.au, answer: it.en, numeric: true, showLen: false, hint: '📞 10 dígitos' }));
    return result(r.c, items.length, 'listening', r.missed);
  }
  async function spellName(stage, p) {
    const items = p.spellName.map(x => ({ en: x.w, au: x.au }));
    const r = await qloop(stage, { lbl: 'Listening', title: 'Listen and write the name', ins: 'Escucha cómo deletrean el nombre y escríbelo.' }, items, (body, it) => typeQ(body, { au: it.au, answer: it.en, hint: '✍️ Nombre deletreado' }));
    return result(r.c, items.length, 'listening', r.missed);
  }
  async function typeSentence(stage, p) {
    const items = sample(p.sentences, Math.min(4, p.sentences.length));
    const r = await qloop(stage, { lbl: 'Writing', title: 'Listen and type', ins: 'Escucha la oración completa y escríbela. (Mayúsculas y signos no cuentan).' }, items, (body, it) => typeQ(body, { au: it.au, answer: it.en, img: it.img, mode: 'sentence', hint: it.es }));
    return result(r.c, items.length, 'writing', r.missed);
  }

  /* ================= 5. FILL THE GAP ================= */
  async function fill(stage, p, items) {
    items = items || shuffle(p.fill);
    const r = await qloop(stage, { lbl: 'Practice', title: 'Complete the sentence', ins: 'Elige la palabra que completa la oración.' }, items, async (body, it) => {
      const sent = h(`<div class="sent">${esc(it.s).replace('___', '<span class="blank">&nbsp;</span>')}</div>`); body.appendChild(sent);
      if (it.h) body.appendChild(h(`<p class="center" style="margin-top:-8px"><span class="hint">💡 ${esc(it.h)}</span></p>`));
      const opts = shuffle([it.a, ...it.o]); const wrap = h(`<div class="opts" style="grid-template-columns:repeat(${opts.length},1fr)"></div>`); body.appendChild(wrap);
      const btns = opts.map(o => { const b = h(`<button class="opt">${esc(o)}</button>`); wrap.appendChild(b); return b; });
      const i = await choose(btns); const ok = opts[i] === it.a;
      btns[opts.indexOf(it.a)].classList.add('right'); if (!ok) btns[i].classList.add('wrong');
      $('.blank', sent).textContent = it.a; play(it.au);
      await feedback(ok, it.full, it.h); return ok;
    });
    return result(r.c, items.length, 'reading', r.missed);
  }

  /* ================= 6. UNSCRAMBLE ================= */
  async function unscramble(stage, p) {
    const items = sample(p.sentences.filter(s => s.en.split(' ').length <= 9), Math.min(4, p.sentences.length));
    const r = await qloop(stage, { lbl: 'Writing', title: 'Put the words in order', ins: 'Toca las palabras en el orden correcto para formar la oración.' }, items, (body, it) => new Promise(res => {
      const punct = (it.en.match(/[.?!]$/) || [''])[0];
      const toks = it.en.replace(/[.?!]$/, '').split(' ');
      body.appendChild(h(`<div class="mainph" style="max-width:260px">${photo(it.img)}</div>`));
      body.appendChild(h(`<p class="center" style="margin-top:-6px"><span class="hint">${esc(it.es)}</span></p>`));
      const line = h(`<div class="line"></div>`); const bank = h(`<div class="bank"></div>`); body.appendChild(line); body.appendChild(bank); if (punct) line.dataset.p = punct;
      let order = shuffle(toks.map((t, i) => ({ t, i }))); if (toks.length > 1 && order.every((o, k) => o.i === k)) order = order.reverse();
      const picked = [];
      order.forEach(o => {
        const chip = h(`<button class="chip">${esc(o.t)}</button>`); bank.appendChild(chip);
        chip.onclick = () => { sfx('tap'); chip.classList.add('used'); const c2 = h(`<button class="chip">${esc(o.t)}</button>`); line.appendChild(c2); picked.push(o);
          c2.onclick = () => { sfx('tap'); c2.remove(); chip.classList.remove('used'); picked.splice(picked.indexOf(o), 1); }; };
      });
      const hintP = h(`<p class="center hidden" style="margin:10px 0 0"><span class="hint"></span></p>`); body.appendChild(hintP);
      const bar = h(`<div class="actionbar"><button class="btn w" id="uh">💡 Pista</button><button class="btn k lg" id="uc">Comprobar ✓</button></div>`); body.appendChild(bar);
      $('#uh', bar).onclick = () => {
        const eqw = (x, y) => M.norm(x, false) === M.norm(y, false); let k = 0; while (k < picked.length && eqw(picked[k].t, toks[k])) k++;
        if (k < picked.length) { $('.hint', hintP).innerHTML = '💡 Hay una palabra en el lugar equivocado: tócala arriba para quitarla.'; hintP.classList.remove('hidden'); return; }
        const nxt = toks[k]; $('.hint', hintP).innerHTML = k === 0 ? `💡 La oración empieza con: <b>${esc(nxt)}</b>` : `💡 La siguiente palabra es: <b>${esc(nxt)}</b>`; hintP.classList.remove('hidden');
        const ch = [...bank.children].find(c => !c.classList.contains('used') && eqw(c.textContent, nxt)); if (ch) { ch.classList.remove('blink'); void ch.offsetWidth; ch.classList.add('blink'); } play(it.au);
      };
      $('#uc', bar).onclick = async () => {
        if (picked.length < toks.length) { M.toast('Usa todas las palabras 😉'); return; }
        const ans = picked.map(o => o.t).join(' '); const ok = M.norm(ans, false) === M.norm(toks.join(' '), false);
        line.classList.add(ok ? 'right' : 'wrong'); bar.remove(); play(it.au);
        await feedback(ok, it.en, 'En inglés el orden básico es: <b>Sujeto + Verbo + Complemento</b>.'); res(ok);
      };
      void punct;
    }));
    return result(r.c, items.length, 'writing', r.missed);
  }

  /* ================= 7. MEMORY ================= */
  async function memory(stage, p) {
    let pairs;
    if (p.pairs) pairs = sample(p.pairs, 6).map(x => ({ a: { txt: x.a, au: x.aau }, b: { txt: x.b, au: x.bau }, key: x.a }));
    else pairs = sample(onePerKey(p.vocab).filter(x => x.es), 6).map(x => ({ a: { img: hasPhoto(x) ? x.img : null, txt: x.en, au: x.au }, b: { txt: x.es, es: true, au: x.au }, key: x.en }));
    const body = head(stage, { lbl: 'Practice', title: 'Memory game', ins: p.pairs ? 'Encuentra las parejas: <b>singular ↔ plural</b>.' : 'Encuentra las parejas: <b>inglés ↔ español</b>. ¡Usa tu memoria!' });
    const cards = shuffle(pairs.flatMap(pr => [{ ...pr.a, key: pr.key }, { ...pr.b, key: pr.key }]));
    const grid = h(`<div class="mem"></div>`); body.appendChild(grid);
    const info = h(`<p class="center muted" style="margin-top:12px">Intentos: <b id="tries">0</b> · Parejas: <b id="pr">0</b>/${pairs.length}</p>`); body.appendChild(info);
    let open = [], lock = false, tries = 0, found = 0;
    await new Promise(res => {
      cards.forEach((cd) => {
        const back = cd.img ? `<div class="mimg"><img src="${M.imgURL(cd.img, 600, 440)}" alt=""><span>${esc(cd.txt)}</span></div>` : (cd.es ? `<span class="mes">${esc(cd.txt)}</span>` : esc(cd.txt));
        const el = h(`<button class="mc"><div class="in"><div class="f">?</div><div class="b">${back}</div></div></button>`); grid.appendChild(el);
        el.onclick = async () => {
          if (lock || el.classList.contains('flip')) return;
          sfx('flip'); el.classList.add('flip'); open.push({ el, cd });
          if (open.length === 2) {
            lock = true; tries++; $('#tries', info).textContent = tries;
            const [x, y] = open;
            if (x.cd.key === y.cd.key) { x.el.classList.add('match'); y.el.classList.add('match'); found++; $('#pr', info).textContent = found; sfx('ok'); play(y.cd.au || x.cd.au); open = []; lock = false; if (found === pairs.length) { await sleep(700); res(); } }
            else { await sleep(900); x.el.classList.remove('flip'); y.el.classList.remove('flip'); open = []; lock = false; }
          }
        };
      });
    });
    const extra = Math.max(0, tries - pairs.length);
    const c = Math.max(Math.round(pairs.length * .5), pairs.length - Math.floor(extra / 2));
    M.confetti(1200); sfx('win');
    await sheet({ ok: true, title: `¡Completado en ${tries} intentos!`, msg: tries <= pairs.length + 2 ? '¡Memoria de elefante! 🐘' : 'Buen trabajo. Intenta hacerlo con menos intentos la próxima vez.' });
    return result(c, pairs.length, 'reading');
  }

  /* ================= 8. SORT / CLASSIFY ================= */
  async function sort(stage, p) {
    const so = p.sort; const items = shuffle(so.items);
    const body = head(stage, { lbl: 'Practice', title: 'Classify the words', ins: 'Toca una palabra y luego la categoría correcta.' });
    const bank = h(`<div class="bank"></div>`); body.appendChild(bank);
    const cats = h(`<div class="cats" style="--n:${Math.min(so.cats.length, 4)}"></div>`); body.appendChild(cats);
    let sel = null, c = 0, placed = 0; const missed = [];
    const catEls = so.cats.map(ct => { const e = h(`<div class="cat"><h4>${esc(ct)}</h4><div class="in"></div></div>`); cats.appendChild(e); return e; });
    await new Promise(res => {
      items.forEach(it => {
        const chip = h(`<button class="chip">${esc(it.w)}</button>`); bank.appendChild(chip); it._tries = 0;
        chip.onclick = () => { sfx('tap'); $$('.chip', bank).forEach(x => x.classList.remove('sel')); chip.classList.add('sel'); sel = { it, chip }; catEls.forEach(e => e.classList.add('hot')); if (it.au) play(it.au); };
      });
      catEls.forEach((e, k) => e.onclick = async () => {
        if (!sel) { M.toast('Primero toca una palabra 👆'); return; }
        const { it, chip } = sel;
        if (so.cats[k] === it.c) {
          sfx('ok'); chip.remove(); $('.in', e).appendChild(h(`<span class="chip okc">${esc(it.w)}</span>`)); placed++;
          if (it._tries === 0) c++; else missed.push({ en: it.w, au: it.au });
          sel = null; catEls.forEach(x => x.classList.remove('hot'));
          if (placed === items.length) { await sleep(400); res(); }
        } else { sfx('bad'); it._tries++; e.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 300 }); M.toast('Mmm… intenta otra categoría'); }
      });
    });
    await sheet({ ok: c >= items.length * .7, title: c === items.length ? '¡Perfecto! Todo clasificado' : `¡Listo! ${c} de ${items.length} al primer intento`, msg: c === items.length ? '' : 'Repasa las palabras que te costaron.' });
    return result(c, items.length, 'reading', missed);
  }

  /* ================= 9. CROSSWORD ================= */
  function buildCrossword(words) {
    words = words.slice().sort((a, b) => b.w.length - a.w.length);
    let best = null;
    for (let attempt = 0; attempt < 30; attempt++) {
      const order = attempt === 0 ? words : [words[0], ...shuffle(words.slice(1))];
      const grid = new Map(); const placed = [];
      const key = (x, y) => x + ',' + y;
      const canPlace = (w, x, y, dir) => {
        let inter = 0;
        for (let i = 0; i < w.length; i++) {
          const cx = x + (dir ? 0 : i), cy = y + (dir ? i : 0); const g = grid.get(key(cx, cy));
          if (g) { if (g !== w[i]) return -1; inter++; }
          else {
            const n1 = dir ? key(cx - 1, cy) : key(cx, cy - 1), n2 = dir ? key(cx + 1, cy) : key(cx, cy + 1);
            if (grid.has(n1) || grid.has(n2)) return -1;
          }
        }
        const b = dir ? key(x, y - 1) : key(x - 1, y), a = dir ? key(x, y + w.length) : key(x + w.length, y);
        if (grid.has(b) || grid.has(a)) return -1;
        return inter;
      };
      const put = (o, x, y, dir) => { for (let i = 0; i < o.w.length; i++) grid.set(key(x + (dir ? 0 : i), y + (dir ? i : 0)), o.w[i]); placed.push({ ...o, x, y, dir }); };
      put(order[0], 0, 0, 0);
      for (const o of order.slice(1)) {
        let cand = [];
        for (const pl of placed) for (let i = 0; i < pl.w.length; i++) for (let j = 0; j < o.w.length; j++) {
          if (pl.w[i] !== o.w[j]) continue;
          const dir = pl.dir ? 0 : 1; const px = pl.x + (pl.dir ? 0 : i), py = pl.y + (pl.dir ? i : 0);
          const x = dir ? px : px - j, y = dir ? py - j : py;
          const sc = canPlace(o.w, x, y, dir); if (sc > 0) cand.push({ x, y, dir, sc });
        }
        if (cand.length) { cand.sort((a, b) => b.sc - a.sc || Math.random() - .5); const c = cand[0]; put(o, c.x, c.y, c.dir); }
      }
      const xs = [...grid.keys()].map(k => +k.split(',')[0]), ys = [...grid.keys()].map(k => +k.split(',')[1]);
      const W = Math.max(...xs) - Math.min(...xs) + 1, H = Math.max(...ys) - Math.min(...ys) + 1;
      const score = placed.length * 100 - (W * H) / 4 - Math.abs(W - H) * 2;
      if (W <= 13 && (!best || score > best.score)) best = { placed, minx: Math.min(...xs), miny: Math.min(...ys), W, H, score };
    }
    return best;
  }
  async function crossword(stage, p) {
    const src = onePerKey(p.vocab).filter(v => /^[A-Za-z]{3,10}$/.test(v.en)).map(v => ({ w: v.en.toUpperCase(), it: v }));
    const cw = buildCrossword(sample(src, Math.min(8, src.length)));
    const P = cw.placed.map(o => ({ ...o, x: o.x - cw.minx, y: o.y - cw.miny }));
    // numbering
    const starts = {}; let n = 0;
    P.slice().sort((a, b) => a.y - b.y || a.x - b.x).forEach(o => { const k = o.x + ',' + o.y; if (!starts[k]) starts[k] = ++n; o.num = starts[k]; });
    const body = head(stage, { lbl: 'Writing', title: 'Crossword', ins: 'Escucha 🔊 o mira la pista y escribe la palabra en el crucigrama. Toca una pista para seleccionar la palabra.' });
    const gridEl = h(`<div class="cw" style="grid-template-columns:repeat(${cw.W},auto)"></div>`); body.appendChild(gridEl);
    const cells = {};
    for (let y = 0; y < cw.H; y++) for (let x = 0; x < cw.W; x++) {
      const k = x + ',' + y; const used = P.some(o => o.dir ? (o.x === x && y >= o.y && y < o.y + o.w.length) : (o.y === y && x >= o.x && x < o.x + o.w.length));
      const cell = h(`<div class="cwc">${used ? `<input maxlength="1" autocomplete="off" autocapitalize="characters">${starts[k] ? `<span class="n">${starts[k]}</span>` : ''}` : ''}</div>`);
      gridEl.appendChild(cell); if (used) cells[k] = $('input', cell);
    }
    let active = P[0];
    const cellsOf = (o) => Array.from({ length: o.w.length }, (_, i) => cells[(o.x + (o.dir ? 0 : i)) + ',' + (o.y + (o.dir ? i : 0))]);
    const hl = (o) => { active = o; Object.values(cells).forEach(c => c.classList.remove('hl')); cellsOf(o).forEach(c => c.classList.add('hl')); $$('.clue', body).forEach(c => c.classList.toggle('on', c._o === o)); };
    Object.entries(cells).forEach(([k, inp]) => {
      inp.onfocus = () => { const mine = P.filter(o => cellsOf(o).includes(inp)); if (!mine.includes(active)) hl(mine[0]); };
      inp.oninput = () => { inp.value = inp.value.slice(-1).toUpperCase(); inp.classList.remove('wrong', 'right'); const cs = cellsOf(active); const i = cs.indexOf(inp); if (inp.value && i < cs.length - 1) cs[i + 1].focus(); };
      inp.onkeydown = (e) => { if (e.key === 'Backspace' && !inp.value) { const cs = cellsOf(active); const i = cs.indexOf(inp); if (i > 0) { cs[i - 1].focus(); cs[i - 1].value = ''; } } };
    });
    const clues = h(`<div class="clues"><div><h4>➡️ HORIZONTALES</h4><div id="ac"></div></div><div><h4>⬇️ VERTICALES</h4><div id="dn"></div></div></div>`); body.appendChild(clues);
    P.slice().sort((a, b) => a.num - b.num).forEach(o => {
      const c = h(`<div class="clue"><b>${o.num}.</b>${o.it.img && !o.it.img.startsWith('#') ? `<img src="${M.imgURL(o.it.img, 120, 90)}" alt="">` : ''}<span class="grow">${esc(o.it.es)} <small class="muted">(${o.w.length})</small></span></div>`);
      const b = playBtn(o.it.au, false); b.classList.add('sm'); c.appendChild(b); c._o = o;
      c.onclick = () => { hl(o); const cs = cellsOf(o); (cs.find(x => !x.value) || cs[0]).focus(); };
      $(o.dir ? '#dn' : '#ac', clues).appendChild(c);
    });
    hl(P[0]);
    const bar = h(`<div class="actionbar"><button class="btn k lg">Comprobar ✓</button></div>`); body.appendChild(bar);
    let checks = 0;
    return await new Promise(res => {
      $('button', bar).onclick = async () => {
        checks++; let good_ = 0; const missed = [];
        P.forEach(o => { const cs = cellsOf(o); const val = cs.map(c => c.value || ' ').join(''); const ok = val === o.w; if (ok) { good_++; cs.forEach(c => c.classList.add('right')); } else { cs.forEach(c => { if (!c.classList.contains('right')) c.classList.add('wrong'); }); missed.push(o.it); } $$('.clue', body).find(c => c._o === o).classList.toggle('done', ok); });
        if (good_ === P.length) { sfx('win'); M.confetti(1500); await sheet({ ok: true, title: '¡Crucigrama completo! 🧩', msg: checks === 1 ? '¡A la primera! Impresionante.' : '' }); res(result(checks === 1 ? P.length : Math.max(good_ - checks + 1, Math.ceil(P.length / 2)), P.length, 'writing', [])); return; }
        sfx('bad');
        if (checks >= 3) {
          bar.innerHTML = ''; const rv = h(`<button class="btn w">👀 Ver respuestas</button>`); const nx = h(`<button class="btn k lg">Continuar →</button>`); bar.append(rv, nx);
          rv.onclick = () => P.forEach(o => cellsOf(o).forEach((c, i) => { c.value = o.w[i]; }));
          nx.onclick = () => res(result(good_, P.length, 'writing', missed));
          M.toast(`${good_} de ${P.length} correctas`);
        } else M.toast(`${good_} de ${P.length} correctas — corrige las rojas (intento ${checks}/3)`);
      };
    });
  }

  /* ================= 10. SPEED CHALLENGE ================= */
  async function speed(stage, p) {
    const pool = onePerKey(p.vocab);
    const body = head(stage, { lbl: 'Challenge', title: '⚡ Speed challenge', ins: '¿La palabra en inglés significa lo mismo que la palabra en español? Responde lo más rápido que puedas. ¡Tienes 40 segundos!' });
    const start = h(`<div class="center" style="padding:30px 0">${M.mascot('mascot bounce', 'wow')}<br><button class="btn k lg">¡Empezar! ⏱️</button></div>`); body.appendChild(start);
    await new Promise(r => $('button', start).onclick = r); start.remove();
    const tm = h(`<div class="timer"><i style="width:100%"></i></div>`); body.appendChild(tm);
    const sc = h(`<p class="center" style="font-weight:800;margin:0 0 8px">✔ <span id="ok">0</span> &nbsp; ✘ <span id="ko">0</span></p>`); body.appendChild(sc);
    const area = h(`<div></div>`); body.appendChild(area);
    let ok = 0, ko = 0, alive = true; const T = 40; let left = T; const missed = [];
    const iv = setInterval(() => { left--; $('i', tm).style.width = (left / T * 100) + '%'; if (left <= 0) { alive = false; clearInterval(iv); } }, 1000);
    while (alive) {
      const it = pool[Math.floor(Math.random() * pool.length)]; const match = Math.random() < .5; const shown = match ? it : sample(pool.filter(x => x.en !== it.en), 1)[0];
      area.innerHTML = `<div class="mainph" style="max-width:260px;margin-bottom:6px">${photo(it.img)}</div><div class="center" style="font-size:18px;font-weight:700">${esc(it.es)}</div><div class="spword">${esc(shown.en)}</div>`;
      const tf = h(`<div class="tfb"><button class="opt">✅</button><button class="opt">❌</button></div>`); area.appendChild(tf);
      const btns = $$('button', tf);
      const ans = await Promise.race([choose(btns), new Promise(r => { const w = setInterval(() => { if (!alive) { clearInterval(w); r(-1); } }, 200); })]);
      if (ans === -1) break;
      const right = (ans === 0) === match;
      if (right) { ok++; sfx('ok'); btns[ans].classList.add('right'); } else { ko++; sfx('bad'); btns[ans].classList.add('wrong'); missed.push(it); }
      $('#ok', sc).textContent = ok; $('#ko', sc).textContent = ko; await sleep(260);
    }
    clearInterval(iv); const tot = ok + ko;
    if (!body.isConnected) return result(0, 0, 'reading');
    if (ok >= 10) { sfx('win'); M.confetti(1500); }
    await sheet({ ok: ok >= ko, title: `⏱️ ¡Tiempo! ${ok} correctas`, msg: ok >= 15 ? '¡Eres un rayo! ⚡' : ok >= 8 ? '¡Muy rápido! Intenta superar tu récord.' : 'La velocidad viene con la práctica. ¡Repite y mejora!' });
    return tot > 20 ? result(Math.round(ok / tot * 20), 20, 'reading', missed.slice(0, 6)) : result(ok, Math.max(tot, 1), 'reading', missed.slice(0, 6));
  }

  /* ================= 11. SPELL WITH TILES ================= */
  async function spell(stage, p) {
    const items = sample(p.spell, Math.min(5, p.spell.length)).map(x => ({ ...x, en: x.w }));
    const L = M.D.letters;
    const r = await qloop(stage, { lbl: 'Writing', title: 'Listen and spell', ins: 'Escucha la palabra y deletréala tocando las letras. ¡Cada letra suena!' }, items, (body, it) => new Promise(res => {
      body.appendChild(h(`<div class="mainph" style="max-width:260px">${photo(it.img)}</div>`)); const esW = it.es || (M.allParts().flatMap(q => q.vocab || []).find(v => M.norm(v.en) === M.norm(it.w)) || {}).es; if (esW) body.appendChild(h(`<p class="center" style="margin:-4px 0 6px"><span class="hint">Significa: <b>${esc(esW)}</b></span></p>`)); const pb = playBtn(it.au, false); const row = h(`<div class="center" style="margin-bottom:6px"></div>`); row.appendChild(pb); body.appendChild(row);
      const w = it.w.toUpperCase(); const slots = h(`<div class="slots">${w.split('').map(() => '<div class="slot"></div>').join('')}</div>`); body.appendChild(slots);
      const extras = sample('ABCDEFGHIJKLMNOPRSTUVWY'.split('').filter(c => !w.includes(c)), 2);
      const tiles = h(`<div class="tiles"></div>`); body.appendChild(tiles);
      const seq = []; const sl = $$('.slot', slots);
      shuffle([...w.split(''), ...extras]).forEach(ch => { const t = h(`<button class="tile">${ch}</button>`); tiles.appendChild(t);
        t.onclick = () => { if (seq.length >= w.length) return; play(L[ch]); t.classList.add('used'); seq.push({ ch, t }); sl[seq.length - 1].textContent = ch; sl[seq.length - 1].classList.add('f'); if (seq.length === w.length) check(); }; });
      const hintTxt = h(`<p class="center muted hidden" style="margin:6px 0 0;font-size:15px"></p>`); body.appendChild(hintTxt);
      const bar = h(`<div class="actionbar"><button class="btn w" id="hb">💡 Pista</button><button class="btn w" id="del">⌫ Borrar</button></div>`); body.appendChild(bar);
      $('#del', bar).onclick = () => { const l = seq.pop(); if (!l) return; l.t.classList.remove('used'); sl[seq.length].textContent = ''; sl[seq.length].classList.remove('f'); };
      // pista: marca la siguiente letra correcta (no la escribe) y repite el audio
      $('#hb', bar).onclick = () => {
        let k = 0; while (k < seq.length && seq[k].ch === w[k]) k++;
        if (k < seq.length) { hintTxt.textContent = '💡 Hay una letra equivocada: toca ⌫ Borrar y revisa.'; hintTxt.classList.remove('hidden'); return; }
        const need = w[seq.length]; const tile = [...tiles.children].find(t => !t.classList.contains('used') && t.textContent === need);
        hintTxt.innerHTML = `💡 La letra ${seq.length + 1} es la que parpadea. La palabra empieza por <b>${w[0]}</b> y tiene <b>${w.length}</b> letras.`; hintTxt.classList.remove('hidden');
        if (tile) { tile.classList.remove('blink'); void tile.offsetWidth; tile.classList.add('blink'); }
        play(it.au);
      };
      setTimeout(() => play(it.au), 300);
      async function check() { const ok = seq.map(s => s.ch).join('') === w; await sleep(300); bar.remove(); await play(it.au); await feedback(ok, w, 'Escucha cada letra al tocarla: así aprendes el abecedario.'); res(ok); }
    }));
    return result(r.c, items.length, 'writing', r.missed);
  }

  /* ================= 12. PLURALS ================= */
  async function plural(stage, p) {
    const items = sample(p.vocab, Math.min(6, p.vocab.length));
    const r = await qloop(stage, { lbl: 'Writing', title: 'Write the plural', ins: 'Mira la imagen y escribe el plural.' }, items, (body, it) => new Promise(res => {
      body.appendChild(h(`<div class="mainph" style="max-width:300px">${photo(it.img)}</div>`));
      body.appendChild(h(`<div class="sent">one <b>${esc(it.sg)}</b> → two <span class="blank">&nbsp;?&nbsp;</span></div>`));
      const inp = h(`<input class="inp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="plural…">`); body.appendChild(inp);
      const bar = h(`<div class="actionbar"><button class="btn k lg">Comprobar ✓</button></div>`); body.appendChild(bar); setTimeout(() => inp.focus({ preventScroll: true }), 200);
      const go = async () => { if (!inp.value.trim()) return; const ok = M.norm(inp.value) === M.norm(it.en); inp.classList.add(ok ? 'right' : 'wrong'); inp.disabled = true; bar.remove(); await play(it.sgau); await sleep(150); play(it.au);
        let tip = 'Revisa la regla del plural en la mini lección.'; if (/(s|x|ch|sh)$/.test(it.sg)) tip = 'Termina en s, x, ch o sh → agrega <b>-es</b>.'; else if (/[^aeiou]y$/.test(it.sg)) tip = 'Consonante + y → cambia la y por <b>-ies</b>.';
        await feedback(ok, `${it.sg} → ${it.en}`, tip); res(ok); };
      $('button', bar).onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    }));
    return result(r.c, items.length, 'writing', r.missed);
  }

  /* ================= 13. DIALOGUE (listen + questions) ================= */
  async function dialogue(stage, p) {
    const d = p.dialogue; const who = [...new Set(d.lines.map(l => l.who))];
    const body = head(stage, { lbl: 'Listening', title: `🎧 ${d.title}`, ins: `${esc(d.es)}. Primero <b>escucha</b> la conversación (el texto está oculto). Luego responde las preguntas.` });
    body.appendChild(h(`<div class="mainph" style="max-width:340px">${photo(d.img)}</div>`));
    const chat = h(`<div class="chat"></div>`); body.appendChild(chat);
    const ctr = h(`<div class="row" style="justify-content:center"><button class="btn k" id="pl">▶ Escuchar conversación</button><button class="btn w sm" id="rv">👀 Mostrar texto</button></div>`); body.appendChild(ctr);
    const msgs = d.lines.map(l => { const side = who.indexOf(l.who) % 2 ? 'r' : ''; const m = h(`<div class="msg ${side} blur"><div class="av">${esc(l.who[0])}</div><div class="tx"><span class="who">${esc(l.who)}</span><span>${esc(l.t)}</span></div></div>`); m.onclick = () => play(l.au); return m; });
    let shown = 0, plays = 0;
    let halted = false; window.addEventListener('m1-audio-stop', () => { halted = true; });
    let at = 0; /* ▶️ la conversación retoma desde la frase donde se detuvo */
    const runAll = async () => { plays++; halted = false; for (let i = at; i < msgs.length; i++) { at = i; if (!body.isConnected) return; if (halted) break; if (!msgs[i].isConnected) chat.appendChild(msgs[i]); msgs.forEach(x => x.classList.remove('speaking')); msgs[i].classList.add('speaking'); msgs[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await play(d.lines[i].au); await sleep(250); } msgs.forEach(x => x.classList.remove('speaking')); if (halted) return false; at = 0; shown = msgs.length; next.disabled = false; return true; };
    const plb = $('#pl', ctr); let running = false; plb.onclick = async () => { if (running) { stop(); return; } running = true; plb.textContent = '⏹ Detener'; const hideF = M.floatStop(plb); const fin = await runAll(); hideF(); running = false; msgs.forEach(x => x.classList.remove('speaking')); plb.textContent = fin ? '🔁 Escuchar otra vez' : '▶ Continuar conversación'; };
    $('#rv', ctr).onclick = () => { msgs.forEach(m => { if (!m.isConnected) chat.appendChild(m); m.classList.remove('blur'); }); };
    const bar = h(`<div class="actionbar"><button class="btn k lg" disabled>Responder preguntas →</button></div>`); body.appendChild(bar); const next = $('button', bar);
    await new Promise(r => next.onclick = r); stop(); void shown; void plays;
    const r = await qloop(stage, { lbl: 'Listening', title: `🎧 ${d.title}`, ins: 'Responde según la conversación. Puedes volver a escucharla.' }, d.q.map(q => ({ ...q, en: q.q })), async (b2, q) => {
      const re = h(`<div class="center" style="margin-bottom:10px"><button class="btn w sm">🔁 Escuchar conversación</button></div>`); b2.appendChild(re); $('button', re).onclick = () => M.playSeq(d.lines.map(l => l.au));
      b2.appendChild(h(`<div class="sent">${esc(q.q)}</div>`));
      const opts = shuffle([q.a, ...q.o]); const wrap = h(`<div class="opts" style="grid-template-columns:1fr"></div>`); b2.appendChild(wrap);
      const btns = opts.map(o => { const b = h(`<button class="opt">${esc(o)}</button>`); wrap.appendChild(b); return b; });
      const i = await choose(btns); stop(); const ok = opts[i] === q.a; btns[opts.indexOf(q.a)].classList.add('right'); if (!ok) btns[i].classList.add('wrong');
      await feedback(ok, q.a, 'Escucha la conversación otra vez prestando atención a los nombres y números.'); return ok;
    });
    return result(r.c, d.q.length, 'listening', []);
  }

  /* ================= 14. SPEAK (voice recognition + recording) ================= */
  // para mostrar: "nine a.m." → "9:00 a.m." (la voz sigue diciendo "nine")
  const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const dispTok = (text) => { const t = String(text || '').split(' '); return t.map((w, i) => { const n = NUMW.indexOf(w.toLowerCase()); return n > 0 && /^[ap]\.?m\.?[.,?!]*$/i.test(t[i + 1] || '') ? n + ':00' : w; }); };
  function speakCard(body, it, { allowSkip = true } = {}) {
    return new Promise(res => {
      if (it.img) body.appendChild(h(`<div class="mainph" style="max-width:300px">${photo(it.img)}</div>`));
      const tgt = h(`<div class="target">${M.words(it.en).length ? esc(dispTok(it.en).join(' ')) : ''}</div>`);
      const useVC = !!(window.MRVC && M.canSR);
      if (useVC) { tgt.classList.add('vc-tgt'); body.appendChild(MRVC.card({ label: 'ESCUCHA Y REPITE · TOCA EL MICRÓFONO', sayEl: tgt, es: it.es, au: it.au, cheer: 'Escucha el modelo y repítelo.', target: null })); }
      else { body.appendChild(tgt);
      if (it.es) body.appendChild(h(`<p class="center muted" style="margin:-4px 0 10px">${esc(it.es)}</p>`));
      const ctr = h(`<div class="row" style="justify-content:center;margin-bottom:6px"></div>`); ctr.appendChild(playBtn(it.au, false)); body.appendChild(ctr); }
      const mic = h(`<button class="mic" aria-label="Hablar">🎤</button>`); body.appendChild(mic);
      if (useVC) { const vcm = body.querySelector('.vc .vc-mic'); mic.classList.add('vc-orig'); vcm.onclick = (e) => { e.stopPropagation(); mic.click(); }; }
      const st = h(`<p class="center" style="font-weight:700;margin:4px 0">${useVC ? '' : M.canSR ? 'Toca el micrófono y di la frase' : 'Tu navegador no reconoce voz: graba tu voz y compárala 👇'}</p>`); body.appendChild(st);
      const out = h(`<div></div>`); body.appendChild(out);
      const recRow = h(`<div class="row" style="justify-content:center;margin-top:10px"><button class="btn w sm" id="rec">🎙️ Grabar mi voz y comprobar</button></div>`); if (!M.canSR) body.appendChild(recRow); // solo si el navegador no reconoce voz
      const bar = h(`<div class="actionbar">${allowSkip ? '<button class="btn w" id="skip">Saltar</button>' : ''}<button class="btn k lg hidden" id="nx">Continuar →</button></div>`); body.appendChild(bar);
      let tries = 0, best = 0;
      const finish = (ok) => { stop(); res({ ok, score: best }); };
      if (allowSkip) $('#skip', bar).onclick = () => finish(null);
      $('#nx', bar).onclick = () => finish(best >= 60);
      // grabar: ahora SIEMPRE evalúa y dice si estuvo bien o mal, con opción de intentar otra vez
      const doRec = async () => {
        const b = $('#rec', recRow); try { b.disabled = true; stop(); const secs = Math.min(9, 3 + it.en.split(' ').length * .7);
          const r = await M.recordScore(it.en, secs * 1000, (f) => b.textContent = `🔴 Te escucho… ${Math.max(0, Math.ceil(secs * (1 - f)))}s`);
          b.textContent = '🎙️ Grabar otra vez'; b.disabled = false; tries++;
          if (r.score != null) best = Math.max(best, r.score);
          $$('.cmpbox,.srbox', out).forEach(x => x.remove()); const vb = h('<div class="cmpbox"></div>'); out.appendChild(vb);
          M.voiceResult(vb, { score: r.score, heard: r.heard, url: r.url, model: () => play(it.au), onRetry: doRec, pass: 70 });
          vb.addEventListener('selfok', () => { best = Math.max(best, 75); $('#nx', bar).classList.remove('hidden'); }, { once: true });
          if (r.score != null && (r.score >= 60 || tries >= 2)) $('#nx', bar).classList.remove('hidden');
          if (r.score == null) $('#nx', bar).classList.remove('hidden');
        } catch (err) { b.disabled = false; b.textContent = '🎙️ Grabar mi voz y comprobar'; M.toast('Permite el acceso al micrófono 🎤'); }
      };
      $('#rec', recRow).onclick = doRec;
      mic.onclick = async () => {
        if (window.MRMEL && MRMEL.can() && it.au) { // v517 · motor de melodía (sin reconocimiento de voz)
          if (mic.classList.contains('rec')) { MRMEL.stop(); return; } stop(); mic.classList.add('rec'); st.textContent = 'Te escucho…';
          const mm = await MRMEL.judge(it.au, out); mic.classList.remove('rec');
          if (mm.err) { st.textContent = 'Permite el micrófono en tu navegador'; return; }
          if (mm.silent) { st.textContent = 'No te escuché. Toca el micrófono e intenta otra vez.'; return; }
          tries++; if (mm.ok) { best = Math.max(best, mm.r + mm.it >= 5 ? 90 : 75); sfx('ok'); praise(); st.textContent = ''; } else { sfx('bad'); st.textContent = 'Escucha el modelo y repite.'; }
          if (mm.ok || tries >= 2) $('#nx', bar).classList.remove('hidden'); return; }
        if (!M.canSR) { $('#rec', recRow).click(); return; }
        stop(); mic.classList.add('rec'); st.textContent = '🎧 Te escucho… habla ahora';
        const r = await M.listen(Math.max(5000, it.en.split(' ').length * 1200), { target: it.en }); mic.classList.remove('rec');
        if (r.error === 'not-allowed' || r.error === 'service-not-allowed') { st.textContent = 'Permite el micrófono en tu navegador 🎤'; return; }
        if (!r.alts.length) { st.textContent = 'No te escuché bien 🙉 Toca el micrófono e intenta otra vez.'; return; }
        tries++; const sc = M.speechScore(it.en, r.alts); best = Math.max(best, sc.score);
        const tw = it.en.replace(/[.?!,]/g, '').split(' '); const shown = dispTok(it.en); // se ve con su puntuación (¿?, a.m.)
        tgt.innerHTML = shown.map((w, i) => `<span class="w ${sc.hit[i] ? 'ok' : 'no'}">${esc(w)}</span>`).join(' ');
        const missedW = tw.filter((w, i) => !sc.hit[i]);
        let msg, ok = sc.score >= 85, mid = sc.score >= 60;
        if (ok) { msg = '🌟 ¡Excelente pronunciación! Suenas muy natural.'; sfx('ok'); praise(); }
        else if (mid) { setTimeout(M.encourage, 250); msg = `👍 ¡Muy bien! Practica: <b>${esc(missedW.join(', '))}</b>. Escucha el modelo y repite despacio.`; sfx('ok'); }
        else { setTimeout(M.encourage, 250); msg = `💪 Escucha el modelo 🔊, repite palabra por palabra y vuelve a intentar.${missedW.length ? ` Revisa: <b>${esc(missedW.slice(0, 4).join(', '))}</b>` : ''}`; sfx('bad'); }
        out.querySelectorAll('.srbox').forEach(x => x.remove());
        out.prepend(h(`<div class="heardbox srbox"><div class="meter"><div class="bar"><i style="width:${sc.score}%;background:${ok ? 'var(--ok)' : mid ? 'var(--k)' : 'var(--bad)'}"></i></div><b>${sc.score}%</b></div><p style="margin:8px 0 0"><b>${ok ? '✅ ¡Bien hecho!' : mid ? '🟡 ¡Casi!' : '❌ Todavía no.'}</b> ${msg}</p><div class="row" style="margin-top:8px"><button class="btn sm ${ok ? 'w' : 'k'} again">🔁 Intentar otra vez</button></div></div>`));
        const ag = out.querySelector('.srbox .again'); if (ag) ag.onclick = () => mic.click();
        st.textContent = tries >= 2 || ok ? '' : 'Puedes intentarlo de nuevo 🎤';
        if (ok || mid || tries >= 2) $('#nx', bar).classList.remove('hidden');
      };
    });
  }
  async function speak(stage, p, opts = {}) {
    const src = opts.items || (p.sentences && !opts.words ? p.sentences : p.vocab);
    const items = sample(onePerKey(src), Math.min(window.__V9 ? 3 : (opts.n || 4), src.length));
    let c = 0, t = 0; const missed = [];
    for (let i = 0; i < items.length; i++) {
      const body = head(stage, { lbl: 'Oral task', title: 'Listen, then repeat', ins: 'Escucha el modelo 🔊 y repite en voz alta 🎤. La plataforma evalúa tu pronunciación.', count: `${i + 1} / ${items.length}` });
      const r = await speakCard(body, items[i]);
      if (r.ok === null) continue; t++; if (r.ok) c++; else { missed.push(items[i]); M.addWeak(items[i].en, items[i].au); }
    }
    return result(c, Math.max(t, 0), 'speaking', missed);
  }
  const speakWords = (stage, p) => speak(stage, p, { words: true, n: 5 });

  /* v475 · Music · Completa lo que falta: el video se pausa solo y el estudiante elige la palabra que escuchó (3 opciones que suenan parecido) */
  let ytP9 = null;
  function yt9() { if (window.YT && YT.Player) return Promise.resolve(true); if (ytP9) return ytP9;
    ytP9 = new Promise(r => { const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev && prev(); r(true); };
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) { const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.onerror = () => r(false); document.head.appendChild(sc); }
      setTimeout(() => r(!!(window.YT && YT.Player)), 9000); });
    return ytP9; }
  async function song9(stage, sg, opt = {}) {
    const kids = M.ageGroup() === 'kids', n = Math.min(2, (sg.g || []).length); if (n < 2) return null; // v501: 2 pausas
    const noPause9 = !(Array.isArray(sg.gp) && Array.isArray(sg.gq)); /* v767: sin el segundo exacto ya NO sale el bingo: la canción suena completa y luego responde */ // v757: solo pausa si sabemos el segundo exacto en que se canta la palabra (si no, va la actividad de la canción sin pausas)
    const GP = Array.isArray(sg.gp) && sg.gp.length >= n && Array.isArray(sg.gq) ? sg.gp : null; // v757: pausa justo después de que el cantante dice la palabra
    const G = GP ? sg.gq.slice(0, n).map(k => sg.g[k]) : sg.g.slice(0, n), clip = GP ? [Math.floor(sg.gs != null ? +sg.gs : Math.max(0, GP[0] - 25)), Math.ceil(GP[n - 1] + 3)] : window.MRCLIP ? MRCLIP(sg) : [30, 105], ids = [sg.yt, ...(sg.alt || [])];
    const CP = GP ? GP.slice(0, n) : G.map((_, i) => i === n - 1 ? clip[1] - .6 : clip[0] + (clip[1] - clip[0]) * (i + 1) / n);
    const body = head(stage, { lbl: opt.lbl || 'Music', title: 'Completa lo que falta', ins: noPause9 ? 'Escucha la canción y luego elige las palabras que escuchaste.' : `Dale play. La canción se detiene sola ${n} veces: elige la palabra que escuchaste.` });
    const w = h(`<div class="sg9"><div class="sg9-st"><span class="sg9-n">0 / ${n}</span><span class="sg9-bar"><i></i></span></div>
      <div class="sg9-vid"><div class="sg9-p"></div><span class="sg9-tag" hidden>Pausado</span></div>
      <div class="sg9-q"><p class="sg9-h">Dale play. La canción se detiene sola ${n} veces: elige la palabra que escuchaste.</p><div class="sg9-line" hidden></div><div class="sg9-ops"></div><button type="button" class="sg9-rep" hidden>Escuchar otra vez</button></div></div>`);
    body.appendChild(w);
    let i = 0, asking = false, player = null, k = 0, poll = 0, c = 0; const res = [];
    const hint = (t) => { $('.sg9-h', w).textContent = t; $('.sg9-h', w).hidden = false; };
    const prog = () => { $('.sg9-n', w).textContent = `${Math.min(i, n)} / ${n}`; $('.sg9-bar i', w).style.width = (i / n * 100) + '%'; };
    let finish; const done = new Promise(r => finish = r);
    const ask = () => { if (asking || i >= n) return; asking = true; try { player && player.pauseVideo(); } catch (e) { }
      const it = G[i], blank = '<span class="sg9-gap">&nbsp;</span>';
      $('.sg9-tag', w).hidden = noPause9; hint(kids ? '¿Qué palabra escuchaste?' : '¿Qué palabra escuchaste?');
      const ln = $('.sg9-line', w); ln.innerHTML = it[0] ? esc(it[0]).replace('___', blank) : blank; ln.hidden = false;
      const ops = shuffle([it[1], it[2], it[3]]), box = $('.sg9-ops', w);
      const TR = window.SGTR || {}, tr9 = (o) => TR[o] || TR[String(o).toLowerCase()] || '', early9 = true; /* v817: traducción debajo de cada opción en los 4 módulos */ /* v765: M1-M2 traducción debajo de cada opción; M3-M4 al responder */
      box.innerHTML = ops.map((o, j) => `<button type="button" class="sg9-op" data-j="${j}" data-w="${esc(o)}">${esc(o)}<small class="sg9-tr"${early9 ? '' : ' hidden'}>${esc(tr9(o))}</small></button>`).join('');
      const rep = $('.sg9-rep', w); rep.hidden = !player; rep.disabled = false; rep.textContent = 'Escuchar otra vez';
      rep.onclick = () => { rep.disabled = true; rep.textContent = 'Escuchando…'; try { player.seekTo(Math.max(clip[0], CP[i] - 9), true); player.playVideo(); } catch (e) { } };
      $$('.sg9-op', box).forEach(b => b.onclick = () => { if (box.dataset.done) return; box.dataset.done = 1; rep.hidden = true; try { player && player.pauseVideo(); } catch (e) { }
        const pick = ops[+b.dataset.j], ok = pick === it[1]; if (ok) c++; res.push({ it, pick, ok }); $$('.sg9-tr', box).forEach(t => t.hidden = !early9 || !t.textContent); /* v775: M3-M4 sin traducción */
        $$('.sg9-op', box).forEach(x => { x.disabled = true; if (x.dataset.w === it[1]) x.classList.add('ok'); }); if (!ok) b.classList.add('bad');
        $('.sg9-gap', ln).textContent = it[1]; $('.sg9-gap', ln).classList.add(ok ? 'ok' : 'bad'); sfx(ok ? 'ok' : 'bad');
        i++; prog();
        setTimeout(() => { delete box.dataset.done; box.innerHTML = ''; ln.hidden = true; $('.sg9-tag', w).hidden = true; asking = false;
          if (i >= n || !player) { if (i >= n) finish(); else ask(); return; }
          let ended = false; try { ended = player.getPlayerState() === 0; } catch (e) { } if (ended) { ask(); return; }
          hint('Sigue escuchando…'); try { player.playVideo(); } catch (e) { } }, 1800); }); };
    const fallback = () => { clearInterval(poll); player = null;
      $('.sg9-vid', w).innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${esc(ids[0])}?rel=0&playsinline=1&start=${clip[0]}&end=${clip[1]}&cc_load_policy=0&iv_load_policy=3" allow="autoplay; encrypted-media" allowfullscreen></iframe><span class="sg9-tag" hidden>Pausado</span>`; /* v519: conserva la etiqueta (sin ella la actividad se rompía) */
      hint('Escucha la canción y luego responde.'); const go = h('<button type="button" class="sg9-rep">Ya la escuché</button>'); $('.sg9-q', w).appendChild(go); go.onclick = () => { go.hidden = true; ask(); }; }; /* v519: sin YouTube API el botón se reutiliza (antes se borraba y la actividad se rompía) */
    const ok = noPause9 ? false : await yt9(); if (!stage.isConnected) return null;
    if (!ok) fallback();
    else {
      player = new YT.Player($('.sg9-p', w), { videoId: ids[0], width: '100%', height: '100%', playerVars: { rel: 0, modestbranding: 1, playsinline: 1, hl: 'en', cc_load_policy: 0, iv_load_policy: 3, start: clip[0], end: clip[1] },
        events: { onReady: () => { try { player.setOption('captions', 'track', {}); player.setOption('cc', 'track', {}); player.unloadModule('captions'); player.unloadModule('cc'); } catch (e) { } }, onStateChange: (e) => { if (e.data === 1) { try { player.setOption('captions', 'track', {}); player.setOption('cc', 'track', {}); player.unloadModule('captions'); player.unloadModule('cc'); } catch (er) { } } if (e.data === 0 && i < n) { if (!asking) ask(); } },
          onError: () => { k++; if (k < ids.length) { try { player.loadVideoById({ videoId: ids[k], startSeconds: clip[0], endSeconds: clip[1] }); } catch (e) { fallback(); } } else fallback(); } } });
      poll = setInterval(() => { if (!w.isConnected) { clearInterval(poll); return; } try { if (!player.getPlayerState || player.getPlayerState() !== 1) return; const t = player.getCurrentTime();
        if (i < n && t >= CP[i]) { if (asking) { player.pauseVideo(); $('.sg9-rep', w).textContent = 'Escuchar otra vez'; } else ask(); } } catch (e) { } }, 200);
    }
    await done; clearInterval(poll); try { player && player.destroy(); } catch (e) { }
    const all = c === n, rb = head(stage, { lbl: opt.lbl || 'Music', title: all ? 'Well done!' : c >= n / 2 ? '¡Muy bien!' : 'Sigue practicando', ins: '' });
    rb.innerHTML = `<div class="sg9-res"><b>${c} / ${n}</b><small>palabras que atrapaste</small><div class="sg9-rows">${res.map(r => `<div class="sg9-row"><span>${esc(r.it[1])}</span>${r.ok ? '<em class="ok">Correcto</em>' : `<em class="bad">Elegiste “${esc(r.pick)}”</em>`}</div>`).join('')}</div><div class="sg9-song">${esc(sg.title)}${sg.artist || sg.ch ? ' · ' + esc(sg.artist || sg.ch) : ''}</div></div>`;
    if (all) { sfx('win'); try { M.confetti(1500); } catch (e) { } }
    await waitNext(stage, 'Continuar');
    return { c, t: n, missed: res.filter(r => !r.ok).map(r => ({ en: r.it[1] })) };
  }
  window.M1A = { song9, ml10, head, playBtn, slowBtn, waitNext, qloop, choose, feedback, typeQ, speakCard, learn, listenChoose, pickWord, typeWord, typeLetter, typeNumber, phone, spellName, typeSentence, fill, unscramble, memory, sort, crossword, speed, spell, plural, dialogue, speak, speakWords, result };
})();

/* v688 · Repite las frases: la frase cabe en una sola línea (la letra se ajusta sola) */
(()=>{const fit=e=>{e.classList.remove('lrc-wrap');e.style.fontSize='';let s=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth+1&&s>17){s-=1;e.style.fontSize=s+'px'}if(e.scrollWidth>e.clientWidth+1)e.classList.add('lrc-wrap')};
const RO=window.ResizeObserver?new ResizeObserver(es=>es.forEach(x=>{const e=x.target;if(e.__fw!==e.clientWidth){e.__fw=e.clientWidth;fit(e)}})):null;const all=()=>document.querySelectorAll('.lrc-en').forEach(e=>{fit(e);if(RO&&!e.__ro){e.__ro=1;RO.observe(e)}});try{document.fonts&&document.fonts.ready.then(()=>all())}catch(e){}/* v708: vuelve a ajustar cuando cargan las fuentes o cambia el ancho (la frase larga nunca se sale) */const go=()=>{all();let tq=0;new MutationObserver(()=>{if(tq)return;tq=requestAnimationFrame(()=>{tq=0;all()})}).observe(document.body,{subtree:true,childList:true,characterData:true});addEventListener('resize',all)};if(document.body)go();else addEventListener('DOMContentLoaded',go)})();

