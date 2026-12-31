/* v630 · Mr. Arrieta según el resultado: feliz solo si le fue bien; si falló, preocupado y le pide intentarlo otra vez (todas las edades) */
window.MRMOOD = function (c, t) { const r = t ? c / t : 1, pk = (a) => a[Math.floor(Math.random() * a.length)]; if (r >= .8) return { k: 'hi', img: pk(['mra-celebrate.webp', 'mra-thumbs.webp', 'mra-wow.webp']), t: '¡Excelente!' }; if (r >= .6) return { k: 'mid', img: 'mra-smile.webp', t: '¡Vas bien!', s: 'Al final repasa lo que fallaste.' }; return { k: 'lo', img: pk(['mra-sad1.webp', 'mra-sad2.webp', 'mra-sad3.webp']), t: 'Try again!', s: 'Esta vez no te salió bien. Repasa y vuelve a intentarlo.' }; };
{ const _mm = window.MRMOOD; window.MRMOOD = function (c, t) { const r = _mm(c, t); try { window.__mood = { k: r.k, at: Date.now() }; } catch (e) { } return r; }; } /* v697: recuerda el último veredicto mostrado (la transición lo repite igual) */
/* =====================================================================
   CORE — utilidades, estado (progreso), audio, voz, UI común
   ===================================================================== */
(function () {
  const D = window.M1DATA, C = window.M1CONFIG;
  // información del módulo (cada módulo la define en mod-a1.js / mod-a2.js)
  const MOD = Object.assign({ id: 'A1', n: 1, es: 'Módulo 1', en: 'Module 1', level: 'Elementary A1', levelEs: 'Elemental (A1)', classes: 28, topics: 14,
    stateKey: 'mra_m1_progress_v1', examKey: 'mra_m1_exam_v1', audio: 't', games: 'g3', next: 'Module 2' }, C.MOD || {});
  C.MODULE_ID = MOD.id;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const today = () => new Date().toISOString().slice(0, 10);

  /* ---------- hash for access codes (same one admin.html uses) ---------- */
  function codeHash(code) {
    const s = 'mra-m1|' + String(code).trim().toUpperCase();
    let h1 = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h1 ^= s.charCodeAt(i); h1 = Math.imul(h1, 0x01000193) >>> 0; }
    let h2 = 5381;
    for (let i = 0; i < s.length; i++) { h2 = (Math.imul(h2, 33) + s.charCodeAt(i)) >>> 0; }
    return 'h' + h1.toString(36) + h2.toString(36).slice(0, 3);
  }

  /* ---------- state (local, cloud-ready: one JSON object) ---------- */
  const KEY = MOD.stateKey;
  const fresh = () => ({ v: 1, name: '', created: Date.now(), xp: 0, streak: { last: '', n: 0 }, parts: {}, skills: { listening: [0, 0], reading: [0, 0], speaking: [0, 0], writing: [0, 0] }, weak: {}, unlocked: [], all: false, final: null, hw: {}, last: null, sound: true });
  let S;
  const TEACH = !!(window.MRTEACH && MRTEACH.on());
  try { S = TEACH ? Object.assign(fresh(), { tourDone: true, review: true }) : Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = fresh(); }
  const save = () => { if (TEACH) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  function touchStreak() {
    const t = today(); if (S.streak.last === t) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    S.streak.n = (S.streak.last === y) ? S.streak.n + 1 : 1; S.streak.last = t; save();
  }
  function addSkill(skill, c, t) { if (!skill || !S.skills[skill]) return; S.skills[skill][0] += c; S.skills[skill][1] += t; }
  function addWeak(w, au) { if (!w) return; const k = w; S.weak[k] = S.weak[k] || { n: 0, au }; S.weak[k].n++; if (au) S.weak[k].au = au; }
  function okWeak(w) { if (S.weak[w]) { S.weak[w].n--; if (S.weak[w].n <= 0) delete S.weak[w]; } }
  function skillPct(k) { const [c, t] = S.skills[k]; return t ? Math.round(c / t * 100) : 0; }

  /* ---------- access ---------- */
  // ACCESO (código pagado) + PROGRESO (los temas se abren en orden)
  const PF = window.MRAP; const MID = C.MODULE_ID || 'A1';
  const hasProfile = () => !!(PF && PF.get());
  const review = () => !!(C.UNLOCK_ALL || S.review || (PF && (PF.isStaff() || !!(PF.get() || {}).demo)));
  const partDone = (id) => !!(S.parts[id] && S.parts[id].done);
  function hasAccess(n) { return review() || S.all || (C.FREE_TOPICS || []).includes(n) || S.unlocked.includes(n); }
  function progressOpen(n) { if (review() || n <= 1) return true; return D.topics.filter(t => t.n < n).every(t => t.parts.every(p => partDone(p.id))); }
  function lockReason(n) {
    if (review()) return null; try { const pp = PF && PF.get && PF.get(); if (pp && pp.allOpen) return null; } catch (e) { }
    if (hasProfile()) { const r = PF.role(MID); if (r === 'review') return null; if (r !== 'current') return 'module';
      if (PF.isTrial() && n > (PF.trialFreeIn ? PF.trialFreeIn(MID) : PF.TRIAL_TOPICS)) return 'trial'; if (!progressOpen(n)) return 'progress'; return paceReason(n); }
    if (!progressOpen(n)) return 'progress'; if (!hasAccess(n)) return 'access'; return null; }
  // 📅 ritmo del curso: el tema se abre en su fecha y si aprobó el anterior con 80% (lo que ya empezó nunca se bloquea)
  const topicStarted = (n) => { const t = D.topics.find(x => x.n === n); return !!(t && t.parts.some(p => S.parts[p.id] && (S.parts[p.id].done || S.parts[p.id].step))); };
  function paceDate(n) { return PF && PF.paceDate ? PF.paceDate(PF.mod(MID).n, n) : null; }
  function weakParts(n) { const t = D.topics.find(x => x.n === n - 1); if (!t) return []; return t.parts.filter(p => { const r = S.parts[p.id]; return r && r.done && r.best != null && r.best < PF.PACE_MIN; }); }
  function paceReason(n) {
    const paced = !!(PF.paceOn && PF.paceOn()), trial = PF.isTrial(); // gratuitos: sin fechas, pero también necesitan 80% para abrir el tema 2
    if (topicStarted(n)) return null; /* v919: sin fechas: cada tema se abre al sacar 80 % en el anterior (para todos los planes) */
    if (paced) { const d = paceDate(n); if (d && d > PF.todayISO()) return 'pace'; }
    if (n > 1 && weakParts(n).length) return 'mastery'; return null; }
  function isUnlocked(topicN) { return !lockReason(topicN); }
  const doneCount = () => D.topics.reduce((a, t) => a + t.parts.filter(p => partDone(p.id)).length, 0);
  const totalParts = () => D.topics.reduce((a, t) => a + t.parts.length, 0);
  // MODO REPASO: el estudiante ya superó este módulo (clasificación o avance) → todo abierto y las clases cuentan como superadas
  function reviewMode() { return !!(hasProfile() && !PF.isStaff() && PF.role(MID) === 'review'); }
  function revCount() { const R = S.rev || {}; return D.topics.reduce((a, t) => a + t.parts.filter(p => R[p.id]).length, 0); }
  function finalUnlocked() { if (review() || reviewMode()) return true; try { const pp = PF && PF.get && PF.get(); if (pp && pp.allOpen) return true; } catch (e) { } if (hasProfile() && (PF.isTrial() || !['current', 'review'].includes(PF.role(MID)))) return false; return doneCount() === totalParts(); }
  function redeem(code) {
    const hh = codeHash(code);
    if ((C.REVIEW_CODES || []).includes(hh)) { S.review = true; save(); return { topics: 'all', review: true }; }
    const hit = (C.ACCESS_CODES || []).find(c => c.hash === hh);
    if (!hit) return false;
    if (hit.topics === 'all') S.all = true;
    else S.unlocked = [...new Set([...S.unlocked, ...hit.topics])];
    save(); return hit;
  }

  /* ---------- helpers on content ---------- */
  const allParts = () => D.topics.flatMap(t => t.parts.map(p => Object.assign(p, { _t: t })));
  const partById = (id) => allParts().find(p => p.id === id);
  function prevPart(p) { const a = allParts(); const i = a.findIndex(x => x.id === p.id); return i > 0 ? a[i - 1] : null; }
  function nextPart(p) { const a = allParts(); const i = a.findIndex(x => x.id === p.id); return a[i + 1] || null; }
  function partStars(id) { return (S.parts[id] && S.parts[id].stars) || 0; }
  function overallPct() { const a = allParts(); return Math.round(a.filter(p => S.parts[p.id] && S.parts[p.id].done).length / a.length * 100); }

  /* ---------- images ---------- */
  function imgURL(src, w = 640, hgt = 480) {
    if (!src) return '';
    if (src.startsWith('u:')) return `https://images.unsplash.com/${src.slice(2)}?w=${w}&h=${hgt}&fit=crop&crop=faces,entropy&q=82&auto=format`; /* v696: si hay personas, el recorte se centra en la cara */
    if (src.startsWith('flag:')) return `https://flagcdn.com/w1280/${src.slice(5)}.png`;
    return '';
  }
  function photo(src, opts = {}) {
    const badge = opts.badge ? `<span class="badge">${esc(opts.badge)}</span>` : '';
    if (src && src.startsWith('#')) {
      const t = src.slice(1); const fs = t.length <= 2 ? 'clamp(54px,12vw,96px)' : t.length <= 3 ? 'clamp(40px,9vw,72px)' : 'clamp(22px,5vw,38px)';
      return `<div class="ph ${opts.cls || ''}"><div class="tc ${opts.dark ? 'dark' : ''}" style="font-size:${fs}">${esc(t)}</div>${badge}</div>`;
    }
    const isFlag = src && src.startsWith('flag:');
    // alta resolución en celulares (pantallas retina): el navegador elige 640, 960 o 1280 px
    const set = isFlag ? '' : ` srcset="${imgURL(src, 640, 480)} 640w, ${imgURL(src, 960, 720)} 960w, ${imgURL(src, 1280, 960)} 1280w" sizes="(max-width:600px) 92vw, 460px"`;
    return `<div class="ph ${isFlag ? 'flag' : ''} ${opts.cls || ''}"><img loading="lazy" decoding="async" alt="${esc(opts.alt || '')}" src="${imgURL(src, 960, 720)}"${set} onerror="this.style.opacity=0">${badge}</div>`;
  }

  /* ---------- audio (natural neural voices pre-generated as MP3) ---------- */
  let cur = null, curBtn = null, curEnd = null; const ext = new Set();
  // botón global "Detener audio" (aparece cuando suena cualquier audio)
  let pill = null;
  function audioUI() {
        const on = !!cur || [...ext].some(a => !a.paused && !a.ended) || !!(window.speechSynthesis && speechSynthesis.speaking);
    if (pill) pill.classList.toggle('on', on);
  }
  /* v685 · AUDIOS EN FILA: ningún audio se reproduce encima de otro ni lo corta. Cada audio espera a que termine el anterior.
     «Detener» sigue deteniendo todo; si justo después se pide otro audio, el que suena termina primero y luego suena el nuevo. */
  let haltTk = 0, qGen = 0;
  const qLive = (a) => a && a instanceof HTMLAudioElement && !a.srcObject && !a.paused && !a.ended && !a.error && !a.muted && a.volume > 0;
  function qBusy() { if (cur && qLive(cur)) return true; if ([...ext].some(qLive)) return true; let on = false; try { ALLA.forEach(a => { if (qLive(a)) on = true; }); } catch (e) { } return on; }
  function waitIdle(gen) { return new Promise(res => { const t0 = Date.now(); let quiet = 0; const tick = () => { if (gen !== undefined && gen !== qGen) return res(false); if (!qBusy()) { if (++quiet >= 2) return res(true); } else quiet = 0; if (Date.now() - t0 > 30000) return res(true); setTimeout(tick, 120); }; tick(); }); }
  function halt() { const tk = ++haltTk; setTimeout(() => { if (tk === haltTk) hardHalt(); }, 0); }
  function hardHalt() {
    qGen++;
    if (cur) { cur.pause(); cur = null; }
    if (curBtn) { curBtn.classList.remove('playing'); curBtn = null; }
    if (curEnd) { const e = curEnd; curEnd = null; e(); }
    ext.forEach(a => { a.pause(); a.dispatchEvent(new Event('ended')); }); ext.clear();
    if (window.speechSynthesis && !window.__mraGreet) speechSynthesis.cancel();
    audioUI();
  }
  // stop(): detiene TODO el audio y avisa a las secuencias ("Escuchar todo", diálogos, lecturas)
  function stop() { halt(); window.dispatchEvent(new Event('m1-audio-stop')); }
  // botón rojo flotante "Detener" que aparece solo mientras suena una secuencia larga y su botón original ya no se ve en pantalla
  function floatStop(btn) {
    let pill = document.getElementById('stop-float');
    if (!pill) { pill = document.createElement('button'); pill.id = 'stop-float'; pill.type = 'button'; pill.innerHTML = '⏹ Detener audio'; document.body.appendChild(pill); }
    pill.onclick = () => stop();
    let io = null; try { io = new IntersectionObserver(([en]) => pill.classList.toggle('on', !en.isIntersecting && btn.isConnected), { rootMargin: '-70px 0px 0px 0px' }); io.observe(btn); } catch (e) { }
    let off = false; const hide = () => { if (off) return; off = true; if (io) io.disconnect(); pill.classList.remove('on'); window.removeEventListener('m1-audio-stop', hide); };
    window.addEventListener('m1-audio-stop', hide);
    return hide;
  }
  // 🔇 v415: la plataforma NUNCA se escucha a sí misma: se registra todo audio que suene (Audio, <audio>, voz del navegador)
  const ALLA = new Set(); let audEnd = 0;
  try { const P0 = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { const a = this; if (!a.__mraT) { a.__mraT = 1; const off = () => { ALLA.delete(a); audEnd = Date.now(); }; a.addEventListener('pause', off); a.addEventListener('ended', off); a.addEventListener('error', off); a.addEventListener('playing', () => ALLA.add(a)); } if (a instanceof HTMLAudioElement && !a.srcObject && !a.__mraQ && !a.__mraNow) { try { haltTk++; } catch (e) { } let busy = false; try { busy = qBusy(); } catch (e) { } if (busy) { const args = arguments, g = qGen; return waitIdle(g).then(ok => { if (!ok) return; ALLA.add(a); return P0.apply(a, args); }); } } ALLA.add(a); return P0.apply(this, arguments); }; } catch (e) { }
  function audBusy() { let on = !!(window.speechSynthesis && speechSynthesis.speaking); const live = (a) => !a.paused && !a.ended && !a.muted && a.volume > 0 && a.readyState > 2 && !a.error; ALLA.forEach(a => { if (!live(a)) { if (a.paused || a.ended || a.error) ALLA.delete(a); } else on = true; }); if (cur && live(cur)) on = true; return on; } // v421: solo cuenta el audio que de verdad está sonando
  function audQuiet() { return !audBusy() && Date.now() - audEnd > 300; }
  function trackAudio(a) { ext.add(a); ['play', 'playing', 'pause'].forEach(ev => a.addEventListener(ev, audioUI)); a.addEventListener('ended', () => { ext.delete(a); audioUI(); }); audioUI(); return a; }
  function play(au, opts = {}) {
    haltTk++; // un «detener» seguido de otro audio no corta: el nuevo espera su turno
    const gen = qGen;
    return new Promise(res => {
      if (!au) return res();
      if (cur && cur.__au === au && qLive(cur)) { const c = cur; const f = () => res(); c.addEventListener('ended', f, { once: true }); c.addEventListener('pause', f, { once: true }); return; } // el mismo audio ya está sonando: no se repite encima
      waitIdle(gen).then(ok => { if (!ok) return res(); go(); });
      const go = () => {
      const a = audioEl(au); a.__au = au; a.__mraQ = 1;
      a.playbackRate = opts.rate || (window.__mraSlow ? 0.75 : 1); a.preservesPitch = true; a.webkitPreservesPitch = true; /* v602: «Más lento» = mismo audio al 75 %, misma voz */
      cur = a; if (opts.btn) { curBtn = opts.btn; opts.btn.classList.add('playing'); }
      let done = false;
      const end = () => { if (done) return; done = true; if (opts.btn) opts.btn.classList.remove('playing'); if (cur === a) cur = null; if (curEnd === end) curEnd = null; audioUI(); res(); };
      curEnd = end;
      a.onended = end; a.addEventListener('mrfail', end); /* v520: si un archivo no está, prueba el siguiente antes de rendirse */
      a.play().then(audioUI).catch(e => { if (!e || e.name === 'NotAllowedError' || a.__ex) end(); });
      };
    });
  }
  // audio is packed in a few files (js/audio/*.js) so the folder is easy to upload to GitHub
  function loadAudio(groups, onProg) {
    window.__audLoaded = window.__audLoaded || {};
    const todo = groups.filter(g => !window.__audLoaded[g]); let nDone = 0; onProg && onProg(0, todo.length);
    return Promise.all(todo.map(g => new Promise(res0 => { const res = () => { nDone++; onProg && onProg(nDone, todo.length); res0(); };
      // works both with folders (js/audio/t1.js) and with all files in one folder (t1.js)
      const base = (document.querySelector('script[src*="core.js"]').getAttribute('src') || '').replace(/core\.js(\?.*)?$/, '');
      const tryLoad = (paths) => { if (!paths.length) return res(); const sc = document.createElement('script'); sc.src = paths[0]; sc.onload = res; sc.onerror = () => { sc.remove(); tryLoad(paths.slice(1)); }; document.head.appendChild(sc); };
      const q = ((document.querySelector('script[src*="core.js"]').getAttribute('src') || '').match(/\?.*$/) || [''])[0]; // misma versión que core.js → los audios nuevos no quedan en caché
      tryLoad([base + 'audio/' + g + '.js' + q, base + g + '.js' + q]);
    })));
  }
  async function playSeq(list, gap = 250) { for (const au of list) { await play(au); await sleep(gap); } }
  // little UI sound effects (WebAudio, no files)
  let actx = null;
  function sfx(type) {
    try { fx9(type); } catch (e) { } /* v455: vibración y destello en cada acierto/error (más energía) */
    if (!S.sound) return;
    /* v465 · un solo sonido en toda la plataforma: el de Mr. Arrieta. Acierto = 2 notas · final = logo final · error, toques y tarjetas = sin sonido (vibra y habla la voz) */
    if (type === 'ok') { brand('ok'); return; } if (type === 'win') { brand('fin'); return; } return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { ok: [[660, 0], [880, .09]], bad: [[220, 0], [180, .12]], tap: [[520, 0]], win: [[523, 0], [659, .12], [784, .24], [1046, .36]], flip: [[400, 0]] }[type] || [[440, 0]];
      notes.forEach(([f, t]) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type === 'bad' ? 'square' : 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, actx.currentTime + t); g.gain.exponentialRampToValueAtTime(type === 'bad' ? .06 : .14, actx.currentTime + t + .02);
        g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + t + (type === 'win' ? .35 : .18));
        o.connect(g).connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + .4);
      });
    } catch (e) { }
  }
  // 🎵 v456 · sonido de marca de Mr. Arrieta: logo (entrar / empezar lección), fin (lección terminada), ok (acierto)
  const SBUF = {}; let sReady = null;
  function sDecode() { if (sReady) return sReady; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return Promise.resolve(); }
    sReady = Promise.all(Object.keys(window.MRSONIC || {}).map(k => { const bin = atob(window.MRSONIC[k]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Promise(r => { try { actx.decodeAudioData(u.buffer, b => { SBUF[k] = b; r(); }, () => r()); } catch (e) { r(); } }); })); return sReady; }
  function brand(k) { if (!S.sound || !window.MRSONIC) return false; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { return false; }
    const go = () => { const b = SBUF[k]; if (!b) return; const src = actx.createBufferSource(), g = actx.createGain(); g.gain.value = k === 'ok' ? .55 : .7; src.buffer = b; src.connect(g).connect(actx.destination); src.start(); };
    if (SBUF[k]) go(); else sDecode().then(go); return true; }
  // al entrar a la plataforma: suena una vez por sesión, con el primer toque (los navegadores no dejan sonar antes)
  document.addEventListener('pointerdown', function first() { document.removeEventListener('pointerdown', first, true); try { sDecode(); if (sessionStorage.getItem('mra_logo')) return; sessionStorage.setItem('mra_logo', '1'); if (!document.querySelector('.ld-load')) setTimeout(() => brand('logo'), 60); } catch (e) { } }, true);
  // 👧 Kids y Teens (9 a 17 años): la voz que felicita y anima es de mujer; adultos: voz de hombre
  function ageGroup() { try { const p = window.MRAP && MRAP.get && MRAP.get(); const b = p && p.birth; if (!/^\d{4}-\d{2}-\d{2}/.test(b || '')) return p && (p.ag === 'kids' || p.ag === 'teens') ? p.ag : 'adult'; const t = new Date(), y = +b.slice(0, 4), m = +b.slice(5, 7), d = +b.slice(8, 10); let a = t.getFullYear() - y; if (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d)) a--; return a < 12 ? 'kids' : a < 18 ? 'teens' : 'adult'; } catch (e) { return 'adult'; } }
  const femFB = () => ageGroup() !== 'adult';
  let fbfReq = null; const fbf = () => fbfReq || (fbfReq = loadAudio(['fbf']).catch(() => null));
  function fbPlay(id) { if (!femFB()) return play(id); const f = 'fb_' + id; if (window.AUD && window.AUD[f]) return play(f); return fbf().then(() => play(window.AUD && window.AUD[f] ? f : id)); }
  setTimeout(() => { if (femFB()) fbf(); }, 1500);
  const FBP = { 'Awesome!': '98561b5346', 'Great job!': 'a88a2d51d2', 'Perfect!': '9abc262823', 'Excellent!': '54f1859c38', 'Well done!': 'b93b9f5f0f', 'You got it!': '1a9de5fa28', 'Fantastic!': 'd5bfd68ea5', 'Nice work!': 'aa2b15da71' }, FBR = { 'Try again.': 'e4bbac6f81', 'Almost! Listen again.': '2ace7bd775', 'Not quite. You can do it!': '8b4c184411' };
  function praise() { const P = (D && D.praise) || FBP; const k = Object.keys(P); if (k.length) return fbPlay(P[k[Math.floor(Math.random() * k.length)]]); }
  // voz de ánimo cuando la respuesta no es correcta ("Try again.", "Almost! Listen again."…)
  function encourage() { const R = (D && D.retry) || FBR; const k = Object.keys(R); if (k.length) return fbPlay(R[k[Math.floor(Math.random() * k.length)]]); }

  /* ---------- speech recognition ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const canSR = !!SR;
  // 📱 v383: medimos en silencio si el reconocimiento de voz funciona en cada tipo de celular (para decidir con datos)
  const UA = navigator.userAgent || '';
  const IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  const MOBILE = IOS || /Android/i.test(UA);
  const DEVK = (IOS ? 'iOS' : /Android/i.test(UA) ? 'Android' : 'PC') + '·' + (/CriOS/.test(UA) ? 'Chrome' : /FxiOS|Firefox/.test(UA) ? 'Firefox' : /EdgiOS|Edg\//.test(UA) ? 'Edge' : /SamsungBrowser/.test(UA) ? 'Samsung' : /Chrome/.test(UA) ? 'Chrome' : /Safari/.test(UA) ? 'Safari' : 'Otro');
  function srStat(kind, err) { try { const K = 'mra_srstat_v1', o = JSON.parse(localStorage.getItem(K) || '{}') || {}; const d = o[DEVK] = o[DEVK] || { ok: 0, em: 0, er: 0, sf: 0 }; d[kind] = (d[kind] || 0) + 1; if (kind === 'er' && err) { d.e = d.e || {}; d.e[err] = (d.e[err] || 0) + 1; } localStorage.setItem(K, JSON.stringify(o)); } catch (e) { } }
  const NOHEAR = (e) => !e || e === 'no-speech' || e === 'timeout';
  // 🎙️ MOTOR DE VOZ (v179): junta TODO lo que el estudiante dice (no solo la primera parte), no se corta en las pausas,
  // corrige los resultados repetidos de Android y espera un silencio real antes de terminar. Se habla normal, sin gritar.
  const lc = (x) => String(x || '').toLowerCase().replace(/\s+/g, ' ').trim();
  function segMerge(segs, alts) { // segs = [[alt0, alt1…], …]
    const t = lc(alts[0]); if (!t) return; const last = segs.length ? lc(segs[segs.length - 1][0]) : '';
    if (last && t.indexOf(last) === 0) segs[segs.length - 1] = alts;          // Android: el nuevo resultado repite y amplía el anterior
    else if (last && last.indexOf(t) === 0) return;                            // repetido
    else segs.push(alts);
  }
  function segAlts(segs, interim) {
    if (!segs.length) return interim && interim.length ? interim.slice() : [];
    const out = []; for (let k = 0; k < 5; k++) { const txt = segs.map(a => a[k] || a[0]).join(' ').replace(/\s+/g, ' ').trim(); if (txt && out.indexOf(txt) < 0) out.push(txt); }
    if (interim && interim[0]) { const t = (out[0] + ' ' + interim[0]).trim(); if (lc(interim[0]) && lc(out[0]).indexOf(lc(interim[0])) < 0) out.unshift(t); }
    return out;
  }
  function listen(timeoutMs = 8000, opts = {}) { // opts.quick: termina apenas el estudiante deja de hablar
    return new Promise((res) => {
      if (!SR) { srStat('er', 'nosupport'); return res({ error: 'nosupport', alts: [] }); }
      if (audBusy()) { try { stop(); } catch (e) { } return setTimeout(() => listen(timeoutMs, opts).then(res), 500); } // primero se calla la plataforma
      const t0 = Date.now(); let done = false, r = null, segs = [], interim = [], lastErr = '', idle = null, heardAny = false;
      timeoutMs = Math.max(timeoutMs, 9000); // nunca menos de 9 s: da tiempo a pensar y hablar con calma
      const fin = (err) => { if (done) return; done = true; clearTimeout(idle); try { r && r.abort(); } catch (e) { } const alts = segAlts(segs, interim); const e2 = err || lastErr || 'no-speech'; srStat(alts.length ? 'ok' : NOHEAR(e2) ? 'em' : 'er', e2); res(alts.length ? { alts } : { alts: [], error: e2 }); };
      const arm = () => { clearTimeout(idle); idle = setTimeout(() => fin(), opts.quick ? (segs.length ? 1300 : (interim.length ? 1700 : 3200)) : (segs.length ? 1800 : 3200)); }; // v421: espera a que el estudiante termine de hablar antes de calificar
      const hit = () => { return; if (!opts.target) return; try { const sc = (opts.scorer || ((a) => speechScore(opts.target, a)))(segAlts(segs, interim)).score; if (sc >= 90) { clearTimeout(idle); idle = setTimeout(() => fin(), segs.length ? 250 : 600); } } catch (e) { } }; // dijo la frase completa → se cierra ya // espera 1,8 s de silencio real antes de terminar
      const start = () => {
        if (done) return;
        r = new SR(); r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = true;
        r.onresult = (e) => { if (!audQuiet()) { segs = []; interim = []; return; } heardAny = true; window.MRAWAVE && MRAWAVE.kick();
          for (let k = e.resultIndex; k < e.results.length; k++) { const rr = e.results[k], list = []; for (let i = 0; i < rr.length; i++) list.push(rr[i].transcript);
            if (rr.isFinal) { segMerge(segs, list); interim = []; } else interim = list; }
          arm(); hit(); };
        r.onspeechstart = () => { if (!audQuiet()) return; heardAny = true; window.MRAWAVE && MRAWAVE.kick(); arm(); };
        r.onerror = (e) => { lastErr = e.error; if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') fin(e.error); };
        r.onend = () => { if (done) return; if (Date.now() - t0 < timeoutMs - 500) { setTimeout(() => { try { start(); } catch (e) { fin('start'); } }, 60); } else fin(); }; // el navegador cortó en una pausa: sigue escuchando
        try { r.start(); } catch (e) { fin('start'); }
      };
      start();
      setTimeout(() => fin('timeout'), timeoutMs);
    });
  }
  /* 🎙️ v503 · VOZ CON AZURE: graba la voz (recortando silencios, máx. 8 s) y Azure la compara con la frase sonido por sonido.
     PC: el navegador revisa primero y Azure confirma solo si suena bien. Celular/iPhone: Azure directo (el micrófono no se puede compartir).
     Si Azure no está disponible (sin clave, cupo diario o tope del mes), se usa el navegador como antes. */
  const AZV = (() => {
    let offAll = false, offDay = '';
    try { offDay = localStorage.getItem('mra_azoff2') || ''; } catch (e) { }
    const today = () => new Date().toDateString();
    const can = () => !offAll && offDay !== today() && !!(window.MRAC && MRAC.on && ((MRAC.code && MRAC.code()) || window.__azDemo)) && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && !!(window.AudioContext || window.webkitAudioContext);
    function capture(o) {
      let stopFn = null, pending = false;
      const done = new Promise(async (res) => {
        let stream, ctx, proc, src, fin = false; const bufs = []; let rate = 48000, t0 = Date.now(), spoke = 0, last = 0, noise = 0, nN = 0;
        const end = () => { if (fin) return; fin = true; try { proc && proc.disconnect(); src && src.disconnect(); } catch (e) { } try { stream && stream.getTracks().forEach(t => t.stop()); } catch (e) { } try { ctx && ctx.close(); } catch (e) { } res({ bufs, rate, spoke }); };
        stopFn = end; if (pending) return end();
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { fin = true; return res({ err: 'mic' }); }
        if (fin) { try { stream.getTracks().forEach(t => t.stop()); } catch (e) { } return; }
        try { window.MRAWAVE && MRAWAVE.stream && MRAWAVE.stream(stream); } catch (e) { }
        const AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); try { ctx.resume && ctx.resume(); } catch (e) { } rate = ctx.sampleRate; src = ctx.createMediaStreamSource(stream); proc = ctx.createScriptProcessor(4096, 1, 1);
        proc.onaudioprocess = (e) => { if (fin) return; const d = e.inputBuffer.getChannelData(0); bufs.push(new Float32Array(d)); let q = 0; for (let i = 0; i < d.length; i++) q += d[i] * d[i]; const rms = Math.sqrt(q / d.length), now = Date.now();
          if (now - t0 < 350) { noise += rms; nN++; return; }
          const thr = Math.max(0.012, (nN ? noise / nN : 0.004) * 3);
          if (rms > thr) { if (!spoke) spoke = now; last = now; try { window.MRAWAVE && MRAWAVE.kick(); } catch (er) { } }
          if (o.auto && spoke && now - last > 950) end();
          else if (spoke && now - spoke > o.maxSpeechMs + 400) end();
          else if (o.auto && !spoke && now - t0 > (o.waitMs || 7000)) end();
          else if (now - t0 > o.maxMs) end(); };
        src.connect(proc); proc.connect(ctx.destination);
      });
      return { stop: () => { if (stopFn) stopFn(); else pending = true; }, done };
    }
    function toWav(c) {
      let n = 0; c.bufs.forEach(b => n += b.length); if (!n) return null; const all = new Float32Array(n); let o = 0; c.bufs.forEach(b => { all.set(b, o); o += b.length; });
      const R = 16000, ratio = c.rate / R, m = Math.floor(all.length / ratio), x = new Float32Array(m);
      for (let i = 0; i < m; i++) { const a = Math.floor(i * ratio), b = Math.min(all.length, Math.floor((i + 1) * ratio)); let q = 0; for (let j = a; j < b; j++) q += all[j]; x[i] = q / Math.max(1, b - a); }
      const W = 320, E = []; for (let i = 0; i + W <= m; i += W) { let q = 0; for (let j = i; j < i + W; j++) q += x[j] * x[j]; E.push(Math.sqrt(q / W)); }
      let mx = 0; E.forEach(v => { if (v > mx) mx = v; }); const thr = Math.max(0.008, mx * 0.08);
      let f = E.findIndex(v => v > thr); if (f < 0) return null; let l = E.length - 1; while (l > f && E[l] <= thr) l--;
      f = Math.max(0, f - 8); l = Math.min(E.length - 1, l + 10); // recorta silencios: deja 0,16 s antes y 0,2 s después
      let seg = x.subarray(f * W, (l + 1) * W); if (seg.length > R * 8) seg = seg.subarray(0, R * 8);
      { let pk = 0; for (let i = 0; i < seg.length; i++) { const a = Math.abs(seg[i]); if (a > pk) pk = a; } const g = pk > 0 ? Math.min(8, 0.9 / pk) : 1; if (g > 1.05) { const t = new Float32Array(seg.length); for (let i = 0; i < seg.length; i++) t[i] = seg[i] * g; seg = t; } } // v639: sube el volumen (iPhone graba bajo) antes de revisar
      const buf = new ArrayBuffer(44 + seg.length * 2), v = new DataView(buf), ws = (p, t) => { for (let i = 0; i < t.length; i++) v.setUint8(p + i, t.charCodeAt(i)); };
      ws(0, 'RIFF'); v.setUint32(4, 36 + seg.length * 2, true); ws(8, 'WAVE'); ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, R, true); v.setUint32(28, R * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); ws(36, 'data'); v.setUint32(40, seg.length * 2, true);
      for (let i = 0; i < seg.length; i++) { const q = Math.max(-1, Math.min(1, seg[i])); v.setInt16(44 + i * 2, q < 0 ? q * 0x8000 : q * 0x7FFF, true); }
      const u = new Uint8Array(buf); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
      return { b64: btoa(bin), sec: seg.length / R };
    }
    function waitOn(on) { try { let d = document.getElementById('azwait'); if (!on) { if (d) d.remove(); return; } if (!d) { d = document.createElement('div'); d.id = 'azwait'; d.setAttribute('role', 'status'); d.innerHTML = '<i></i>Revisando…'; const rc = document.querySelector('.player .stage .rec') || document.querySelector('.player .stage .m2v-mic, .player .stage .ms9-mic, .player .stage .lrc-mic, .player .stage .m2v-ptt'), hz = rc && rc.closest('.m2v-act,.ms9-act,.m2v-row'); /* v696: «Revisando…» dentro de la tarjeta, debajo del micrófono */ if (hz) { d.className = 'in'; hz.appendChild(d); } else document.body.appendChild(d); } } catch (e) { } }
    async function assess(wav, ref) {
      waitOn(true); try { const r = await ((!(MRAC.code && MRAC.code()) && window.__azDemo) ? MRAC.call('azDemo', { text: ref || '', audio: wav.b64 }, { timeout: 15000 }) : MRAC.call('azPron', { code: MRAC.code(), text: ref || '', audio: wav.b64 }, { timeout: 15000 })).finally(() => waitOn(false));
        try { localStorage.removeItem('mra_vozdebug'); if (/[?&]vozdebug=1/.test(location.search)) { const W = (r && r.words || []).map(w => w.w + ':' + w.a + (w.e !== 'None' ? '(' + w.e + ')' : '')).join(' '); setTimeout(() => { let d = document.getElementById('azdbg'); if (!d) { d = document.createElement('div'); d.id = 'azdbg'; d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:#111;color:#fff;font:13px/1.4 monospace;padding:10px;border-radius:10px;opacity:.92'; d.onclick = () => d.remove(); document.body.appendChild(d); } d.textContent = (r && r.ok ? `🔧 Azure · reconoció «${r.text || '—'}» · pron ${r.pron} · precisión ${r.acc} · completa ${r.comp} · ${W}` : `🔧 Azure no respondió: ${(r && r.err) || 'error'}`); }, 50); } } catch (er) { } // 🔧 solo para pruebas del administrador (?vozdebug=1)
        if (!r || !r.ok) { const e = r && r.err; if (e === 'quota') { offDay = today(); try { localStorage.setItem('mra_azoff2', offDay); } catch (er) { } } if (e === 'cap' || e === 'nokey' || e === 'unknown_action') offAll = true; return null; }
        return r; } catch (e) { waitOn(false); return null; }
    }
    // veredicto: frase completa, sin palabras de más o cambiadas y pronunciación clara
    function verdict(az) {
      if (!az || !az.ref) return null; const W = az.words || [];
      const om = W.filter(w => w.e === 'Omission').length, ins = W.filter(w => w.e === 'Insertion').length, bad = W.filter(w => w.e === 'Mispronunciation' || (w.e === 'None' && w.a < 40)).length;
      const ref = W.filter(w => w.e !== 'Insertion').length;
      const short = ref <= 2, minA = short ? 80 : 60, bad2 = short ? W.filter(w => w.e !== 'Insertion' && w.a < 80).length : bad; // palabras sueltas: más exigente
      const tail = az.end != null && az.sec ? (az.sec - az.end > 0.9 || az.off > 0.8) : false; // v511: habló más de lo que Azure reconoció
      const ok = !tail && az.comp >= 85 && az.acc >= minA && az.pron >= minA && om === 0 && ins === 0 && bad2 <= (ref >= 4 ? 1 : 0);
      return { ok, score: ok ? Math.max(az.pron, 75) : Math.min(az.pron, 69), why: tail || om || ins >= 2 || (ins && !ok) ? 'words' : 'pron', extra: ins >= 2 && !om };
    }
    return { can, capture, toWav, assess, verdict };
  })();
  const azRef = (t) => { const x = String(t == null ? '' : t).trim(); return !x || /_{2,}/.test(x) || /^[A-Za-z]$/.test(x) ? '' : x; };
  async function listenAz(timeoutMs = 8000, opts = {}) {
    const raw = opts.target != null ? String(opts.target) : '', ref = azRef(raw), letter = /^\s*[A-Za-z]\s*$/.test(raw) || !!opts.scorer;
    if ((letter && SR && !MOBILE) || opts.noAz || !AZV.can()) { /* v514: en celular las letras sueltas también van con Azure (el navegador no oye una letra sola) */ try { if (/vozdebug=1/.test(location.search)) { setTimeout(() => toast('🔧 Azure NO se usó: ' + (!(window.MRAC && MRAC.code && MRAC.code()) ? 'no hay sesión de estudiante con código' : 'no disponible (cupo/tope/clave)')), 60); } } catch (e) { } return listen(timeoutMs, opts); }
    const n = ref ? ref.split(/\s+/).length : 8, maxSpeechMs = Math.min(8000, Math.max(4000, n * 600 + 2500));
    if (audBusy()) { try { stop(); } catch (e) { } await sleep(500); } // primero se calla la plataforma
    if (!SR || MOBILE) { // 📱 celular / iPhone: solo Azure
      const c = await AZV.capture({ auto: true, maxMs: Math.max(timeoutMs, 9000), maxSpeechMs }).done;
      if (c.err) return { alts: [], error: 'not-allowed' }; if (!c.spoke) { srStat('em', 'no-speech'); return { alts: [], error: 'no-speech' }; }
      const wav = AZV.toWav(c); if (!wav) return { alts: [], error: 'no-speech' };
      const az = await AZV.assess(wav, ref);
      if (!az) return SR ? listen(timeoutMs, opts) : { alts: [], error: 'no-speech' };
      const alts = (az.alts && az.alts.length ? az.alts : az.text ? [az.text] : []).filter(x => /[a-z0-9]/i.test(x || '')); alts.az = az; // v506: si no se reconoció ninguna palabra → «No te escuché» srStat(alts.length ? 'ok' : 'em', 'az');
      return alts.length ? { alts, az } : { alts: [], error: 'no-speech', az };
    }
    if (!ref) return listen(timeoutMs, opts); // 💻 respuesta libre en PC: basta el navegador
    const cap = AZV.capture({ auto: false, maxMs: Math.max(timeoutMs, 9000) + 1000, maxSpeechMs: 8000 });
    const r = await listen(timeoutMs, opts); cap.stop(); const c = await cap.done;
    if (!r.alts || !r.alts.length || c.err) return r;
    if (speechScore(ref, r.alts).score < 45) return r; // claramente mal: no gasta Azure
    const wav = AZV.toWav(c); if (!wav) return r;
    const az = await AZV.assess(wav, ref); if (!az) return r;
    r.az = az; r.alts.az = az; return r;
  }
  // sesión larga "toca para grabar / toca para detener" (prueba de clasificación, exámenes): no pierde nada en las pausas
  function srSession(onText, onFatal) {
    const S = { onend: null }; if (!SR) return null; if (audBusy()) try { stop(); } catch (e) { }
    let active = true, segs = [], interim = [], r = null, ended = false;
    const text = () => segAlts(segs, interim)[0] || '';
    const start = () => { if (!active) return; r = new SR(); r.lang = 'en-US'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 3;
      r.onresult = (e) => { if (!audQuiet()) return; window.MRAWAVE && MRAWAVE.kick(); for (let k = e.resultIndex; k < e.results.length; k++) { const rr = e.results[k], list = []; for (let i = 0; i < rr.length; i++) list.push(rr[i].transcript); if (rr.isFinal) { segMerge(segs, list); interim = []; } else interim = list; } onText && onText(text()); };
      r.onerror = (e) => { if (/not-allowed|audio-capture|service-not-allowed|language-not-supported/.test(e.error)) { active = false; srStat('er', e.error); onFatal && onFatal(e.error); } };
      r.onend = () => { if (active) setTimeout(start, 60); else if (!ended) { ended = true; srStat(text() ? 'ok' : 'em'); onText && onText(text()); S.onend && S.onend(); } };
      try { r.start(); } catch (e) { active = false; onFatal && onFatal('start'); } };
    S.stop = () => { active = false; try { r && r.stop(); } catch (e) { if (!ended) { ended = true; S.onend && S.onend(); } } };
    S.abort = () => { active = false; ended = true; try { r && r.abort(); } catch (e) { } };
    S.text = text; start(); return S;
  }
  /* ---------- voice recording (MediaRecorder) ---------- */
  async function recordVoice(ms = 4000, onTick) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); window.MRAWAVE && MRAWAVE.stream(stream);
    const rec = new MediaRecorder(stream); const chunks = [];
    rec.ondataavailable = e => chunks.push(e.data);
    const p = new Promise(r => rec.onstop = r);
    rec.start(); const t0 = Date.now();
    const iv = setInterval(() => onTick && onTick((Date.now() - t0) / ms), 100);
    await sleep(ms); rec.stop(); await p; clearInterval(iv);
    stream.getTracks().forEach(t => t.stop());
    return URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
  }

  /* ---------- text comparison ---------- */
  const CONTR = { "i'm": 'i am', "you're": 'you are', "he's": 'he is', "she's": 'she is', "it's": 'it is', "we're": 'we are', "they're": 'they are', "what's": 'what is', "that's": 'that is', "there's": 'there is', "isn't": 'is not', "aren't": 'are not', "don't": 'do not', "doesn't": 'does not', "i'll": 'i will', "can't": 'can not', "where's": 'where is', "how's": 'how is', "let's": 'let us', "i've": 'i have', "you've": 'you have', "we've": 'we have', "they've": 'they have', "i'd": 'i would', "you'd": 'you would', "he'll": 'he will', "she'll": 'she will', "we'll": 'we will', "they'll": 'they will', "it'll": 'it will', "you'll": 'you will', "won't": 'will not', "didn't": 'did not', "wasn't": 'was not', "weren't": 'were not', "haven't": 'have not', "hasn't": 'has not', "couldn't": 'could not', "shouldn't": 'should not', "wouldn't": 'would not', cannot: 'can not', mister: 'mr', "who's": 'who is', "here's": 'here is', "he'd": 'he would', "she'd": 'she would', "we'd": 'we would', okay: 'ok', dont: 'do not', doesnt: 'does not', cant: 'can not', isnt: 'is not', arent: 'are not', didnt: 'did not', wont: 'will not', im: 'i am', youre: 'you are', theyre: 'they are', whats: 'what is', thats: 'that is', lets: 'let us' };
  const NUMW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 };
  function norm(s, expand = true) {
    s = String(s).toLowerCase().replace(/\b([ap])\.\s?m\b\.?/g, '$1m').replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/[’`´]/g, "'").replace(/[^a-z0-9'\s-]/g, ' ').replace(/\b([a-z]{1,3})-([a-z]{1,6})\b/g, (m, a, b) => (NUMW[a] != null || NUMW[b] != null) ? a + ' ' + b : a + b).replace(/-/g, ' ');
    if (expand) s = s.split(/\s+/).map(w => CONTR[w] || w).join(' ');
    return s.replace(/\s+/g, ' ').trim();
  }
  function words(s) { const a = norm(s).split(' ').filter(Boolean).map(w => (w in NUMW ? String(NUMW[w]) : w)); const out = [];
    for (let i = 0; i < a.length; i++) { const t = +a[i], u = +a[i + 1]; if (/^\d+$/.test(a[i]) && t >= 20 && t <= 90 && t % 10 === 0 && /^\d$/.test(a[i + 1] || '') && u > 0) { out.push(String(t + u)); i++; } else out.push(a[i]); } return out; }
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) { const curr = [i]; for (let j = 1; j <= n; j++) curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = curr; }
    return prev[n];
  }
  // speaking score: % of target words found (order-tolerant), best over alternatives
  // 📱 iPhone (v383): Safari reconoce peor las palabras cortas → se califica con más tolerancia (palabras pequeñas omitidas valen la mitad)
  const FW = new Set(['a', 'an', 'the', 'is', 'are', 'am', 'to', 'of', 'do', 'does', 'it', 'in', 'on', 'at', 'and', 'i', 'my', 'your', 'he', 'she', 'we', 'you']);
  // v441: misma palabra = igual, o mismo comienzo con una terminación corta (book/books, watch/watches, work/worked, favorite/favourite); el 0 también es "oh"
  const same9 = (x, w) => { if (x === w) return true; if (w === '0' && (x === 'oh' || x === 'o' || x === 'zero')) return true; if (x.length < 3 || w.length < 3) return false;
    const [a, b] = x.length <= w.length ? [x, w] : [w, x]; if (b.startsWith(a) && ((a.length >= 4 && b.length - a.length <= 2) || b === a + 's' || b === a + 'es')) return true;
    if (a.length >= 6 && b.length - a.length <= 1 && lev(a, b) <= 1 && a[0] === b[0] && a.slice(-2) === b.slice(-2) && a.slice(0, 3) === b.slice(0, 3)) return true; // favorite/favourite, color/colour
    return false; };
  const POSS = ['my', 'your', 'his', 'her', 'our', 'their', 'its'];
  const LEADC = /^(i'm|you're|he's|she's|it's|we're|they're|let's|what's|where's|there's|that's|who's|here's|how's|i'll|i've|i'd|he'll|she'll|we'll|they'll|you'll|it'll|we've|you've|they've|he'd|she'd|we'd|you'd|it is|he is|she is|there is|there are|i am|we are|they are|you are|that is)\b/i;
  function speechScore(target, alts, _j) {
    if (alts && alts.az && alts.az.ref && !_j) { const top = [String(alts.az.text || alts[0] || '')]; const base = speechScore(target, top, 2), j = readJudge('', target, alts); return Object.assign({}, base, { score: j.ok ? Math.max(75, j.score || base.score) : Math.min(44, base.score), heard: top[0] }); } // v509: con Azure decide Azure + lo que realmente reconoció
    if (_j === 2) _j = 0;
    if (!_j && /[a-z]-[a-z]/i.test(String(target))) { const A = speechScore0(target, alts), B = speechScore(String(target).replace(/([a-z])-([a-z])/gi, '$1$2'), alts, 1); return B.score > A.score ? B : A; }
    return speechScore0(target, alts);
  }
  function speechScore0(target, alts) {
    const tw = words(target); let best = { score: 0, heard: '', hit: [] };
    const L1 = IOS ? 2 : 3, L2 = IOS ? 5 : 6;
    for (const alt of alts) {
      const aw = words(alt); const pool = aw.slice(); const joined = aw.join(''); const hit = tw.map(w => { const i = pool.findIndex(x => same9(x, w)); if (i >= 0) { pool.splice(i, 1); return true; } return w.length > L1 && joined.indexOf(w) >= 0 && !aw.some(x => x !== w && x.length >= 3 && x.length >= w.length && lev(x, w) <= 1 && !same9(x, w)); });
      const got = hit.reduce((t, x, i) => t + (x ? 1 : IOS && FW.has(tw[i]) && hit.some(Boolean) ? 0.5 : 0), 0);
      const sc = Math.min(100, Math.round(got / tw.length * 100));
      let sc2 = sc;
      // v420: respuestas cortas: si dijo las palabras importantes (y las letras como letras), es correcto aunque falte "it's / a / the"
      if (tw.length <= 5) { const CW = tw.map((w, i) => [w, i]).filter(([w]) => !FW.has(w) && w !== 'is' && w !== 'it'); const ltr = (w) => /^[a-z]$/.test(w);
        if (CW.length) { const got2 = CW.filter(([w, i]) => hit[i] || (ltr(w) && aw.some(x => asLetter(x) === w))).length; if (got2 === CW.length) sc2 = Math.max(sc2, 90); else sc2 = Math.min(sc2, 50); } // falta la palabra clave (ej. dijo hat en vez de cat): no pasa
        else if (tw.some(ltr) && aw.some(x => tw.includes(asLetter(x)))) sc2 = Math.max(sc2, 90); }
      { // v441: si falta una palabra importante, no pasa (aunque haya dicho casi toda la frase)
        const CWi = tw.map((w, i) => i).filter(i => !FW.has(tw[i]) && tw[i].length > 2 && !['is', 'it', 'not', 'are', 'was', 'have', 'has', 'will', 'can', 'would', 'please', 'very', 'really', 'so', 'just', 'also', 'too', 'yes', 'no', 'oh', 'ok', 'his', 'her', 'our', 'their', 'its', 'him', 'them', 'they', 'with', 'for', 'from', 'this', 'that', 'there'].includes(tw[i]));
        const miss = CWi.filter(i => !hit[i]).length; if (CWi.length && (CWi.length <= 5 ? miss >= 1 : miss >= 2)) sc2 = Math.min(sc2, 50);
        if (LEADC.test(String(target).trim()) && tw.length >= 2 && !(hit[0] || hit[1])) sc2 = Math.min(sc2, 50);
        if (tw.includes('not') !== aw.includes('not') && !(tw.includes('not') && aw.some(w => ['no', 'never', 'nt'].includes(w)))) sc2 = Math.min(sc2, 50); // "I don't agree" ≠ "I agree"
        if (tw.length <= 4 && tw.filter((w, i) => !hit[i]).length >= 2) sc2 = Math.min(sc2, 50);
        if (tw.length <= 3 && tw.some((w, i) => !hit[i] && !['a', 'an', 'the'].includes(w) && !/^[a-z]$/.test(w))) sc2 = Math.min(sc2, 50); // frases de 2-3 palabras: todas cuentan // "Neither do I" ≠ "me neither"
        if (tw.length <= 4 && aw.length >= tw.length * 2 + 3) sc2 = Math.min(sc2, 50); // dijo otra frase larga que contiene la palabra // dijo "very happy" en vez de "She's very happy"
        const tp = tw.filter(w => POSS.includes(w)); if (tp.length && tp.some(w => !aw.includes(w)) && aw.some(w => POSS.includes(w) && !tw.includes(w))) sc2 = Math.min(sc2, 50); // "my turn" ≠ "your turn"
      }
      if (sc2 > best.score || !best.heard) best = { score: sc2, heard: alt, hit };
    }
    return best;
  }

  /* ---------- grabar + evaluar al mismo tiempo (para TODAS las grabaciones) ---------- */
  // devuelve { url, alts, score }  (score = null si el navegador no puede evaluar)
  async function recordScore(target, ms, onTick, scorer) {
    if (!scorer && /^\s*[A-Za-z]\s*$/.test(String(target || ''))) scorer = letterScorer(String(target).trim()); // letras sueltas (A, B, C…)
    if (!scorer && AZV.can()) { const t0 = Date.now(), iv = setInterval(() => onTick && onTick(Math.min(1, (Date.now() - t0) / ms)), 100); let r; try { r = await listenAz(ms, { quick: true, target: String(target || '') }); } finally { clearInterval(iv); onTick && onTick(1); } // 🎙️ v503: Azure
      const v = AZV.verdict(r.az); let score = null, heard = ''; if (v) { const j = readJudge('', String(target || ''), r.alts); score = j.ok ? Math.max(75, j.score) : Math.min(44, j.score); heard = r.alts[0] || ''; } /* v509: si Azure dice que no, la nota queda por debajo de TODOS los umbrales */ else if (r.alts.length) { const sc = speechScore(target, r.alts); score = sc.score; heard = sc.heard; } else if (r.error !== 'audio-capture' && r.error !== 'service-not-allowed' && r.error !== 'start' && r.error !== 'not-allowed') score = 0;
      return { url: null, alts: r.alts, score, heard, error: r.error, az: r.az }; }
    if (audBusy()) { try { stop(); } catch (e) { } await sleep(500); } // 🔇 nunca graba mientras suena la plataforma
    let rec = null, stream = null; const chunks = [];
    try { if ((typeof SR !== 'undefined' && SR) && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) throw 0; // en celular el micrófono no se puede compartir: se prioriza el reconocimiento de voz
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); window.MRAWAVE && MRAWAVE.stream(stream); rec = new MediaRecorder(stream); rec.ondataavailable = e => chunks.push(e.data); rec.start(); }
    catch (e) { if (!SR) throw e; }
    const t0 = Date.now(); const iv = setInterval(() => onTick && onTick(Math.min(1, (Date.now() - t0) / ms)), 100);
    let r = { alts: [] };
    if (scorer && AZV.can() && (MOBILE || !SR)) { r = await listenAz(Math.max(ms, 6000), { quick: true, target: String(target || '').trim(), scorer }); }
    else if (SR) { r = await listen(ms, { quick: true, target: String(target || '').trim() || null, scorer }); if (Date.now() - t0 < 1200 && !r.alts.length) await sleep(Math.min(3000, Math.max(0, ms - (Date.now() - t0)))); }
    else await sleep(ms);
    clearInterval(iv); onTick && onTick(1);
    let url = null;
    if (rec) { const p = new Promise(x => rec.onstop = x); try { rec.stop(); } catch (e) { } await p; stream.getTracks().forEach(t => t.stop()); url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' })); }
    let score = null, heard = '';
    if (r.alts.length) { if (scorer) { const s = scorer(r.alts); score = s.score; heard = s.heard; } else { const s = speechScore(target, r.alts); score = s.score; heard = s.heard; } }
    else if (SR && r.error !== 'audio-capture' && r.error !== 'service-not-allowed' && r.error !== 'start') { score = 0; }
    return { url, alts: r.alts, score, heard, error: r.error };
  }
  // deletreo: convierte lo que dijo el estudiante (ej. "jay oh h n") en letras y lo compara
  const LETTER_WORDS = { a: 'a', ay: 'a', hey: 'a', eh: 'a', b: 'b', be: 'b', bee: 'b', c: 'c', see: 'c', sea: 'c', si: 'c', d: 'd', dee: 'd', de: 'd', e: 'e', ee: 'e', f: 'f', ef: 'f', eff: 'f', g: 'g', gee: 'g', ji: 'g', h: 'h', age: 'h', aitch: 'h', etch: 'h', i: 'i', eye: 'i', aye: 'i', j: 'j', jay: 'j', k: 'k', kay: 'k', okay: 'k', ok: 'k', l: 'l', el: 'l', elle: 'l', ell: 'l', m: 'm', em: 'm', n: 'n', en: 'n', and: 'n', o: 'o', oh: 'o', owe: 'o', p: 'p', pee: 'p', pea: 'p', q: 'q', cue: 'q', queue: 'q', r: 'r', are: 'r', our: 'r', ar: 'r', s: 's', es: 's', ess: 's', yes: 's', ass: 's', as: 's', t: 't', tea: 't', tee: 't', ti: 't', tv: 't', u: 'u', you: 'u', ew: 'u', yu: 'u', v: 'v', vee: 'v', w: 'w', x: 'x', ex: 'x', y: 'y', why: 'y', z: 'z', zee: 'z', zed: 'z', eight: 'a', hay: 'a', bea: 'b', bi: 'b', cee: 'c', she: 'c', dean: 'd', thee: 'd', e: 'e', eve: 'e', if: 'f', jee: 'g', gi: 'g', ach: 'h', eh: 'a', jae: 'j', jey: 'j', ajay: 'j', gay: 'j', jade: 'j', cay: 'k', key: 'k', que: 'k', cake: 'k', al: 'l', hell: 'l', elf: 'l', l: 'l', am: 'm', emm: 'm', in: 'n', end: 'n', o: 'o', pe: 'p', pay: 'p', kew: 'q', cute: 'q', art: 'r', or: 'r', est: 's', tee: 't', tea: 't', yo: 'u', ve: 'v', we: 'v', double: 'w', axe: 'x', ax: 'x', wye: 'y', wai: 'y', zi: 'z', see: 'c', sea: 'c', the: 'd', dee: 'd', di: 'd', bee: 'b', be: 'b', b: 'b', beat: 'b', each: 'h', itch: 'h', ache: 'h', hi: 'i', high: 'i', jean: 'g', gee: 'g', jeep: 'g', g: 'g', all: 'l', ill: 'l', ale: 'l', yell: 'l', cell: 'l', jay: 'j', day: 'd', bay: 'b', pea: 'p', peak: 'p', tease: 't', team: 't', you: 'u', ewe: 'u', vee: 'v', via: 'v', ex: 'x', why: 'y', zee: 'z', zed: 'z', an: 'n', and: 'n', em: 'm', im: 'm', oh: 'o', owe: 'o', are: 'r', our: 'r', ok: 'k', okay: 'k', kay: 'k', cue: 'q', q: 'q', yes: 's', ass: 's', is: 's' }; // v421: más formas en que el celular escribe cada letra // v420: más formas en que el reconocedor escribe las letras
  // v420: convierte lo que escuchó el reconocedor en una letra (ej. "ajay" → j, "the letter K" → k, "okay" → k)
  function asLetter(tok) { tok = String(tok || '').toLowerCase(); if (tok === '8') return 'a'; tok = tok.replace(/[^a-z]/g, ''); if (!tok) return ''; if (tok.length === 1) return tok; if (LETTER_WORDS[tok]) return LETTER_WORDS[tok]; const t2 = tok.replace(/^(a|e|the|uh)/, ''); if (t2 && (t2.length === 1 || LETTER_WORDS[t2])) return t2.length === 1 ? t2 : LETTER_WORDS[t2]; return ''; }
  function letterScorer(word) {
    const W = word.toLowerCase().replace(/[^a-z]/g, '');
    return (alts) => { let best = { score: 0, heard: alts[0] || '' };
      for (const alt of alts) {
        const t = alt.toLowerCase().replace(/\b8\b/g, ' a ').replace(/double\s*(u|you)/g, ' w ').replace(/\b(the\s+)?letter\b/g, ' ').replace(/\b(it'?s|it\s+is|is)\b/g, ' ').replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
        if (W.length === 1 && t.some(x => asLetter(x) === W)) { best = { score: 100, heard: alt }; break; } // una sola letra: basta con que la diga
        const asLetters = t.map(x => asLetter(x) || x).join('');
        const cand = [asLetters, t.join('')];
        for (const c of cand) { const d = lev(c, W); const sc = Math.max(0, Math.round((1 - d / Math.max(W.length, 1)) * 100)); if (sc > best.score) best = { score: sc, heard: alt }; }
      }
      return best; };
  }
  // 🗣️ v420: respuestas LIBRES (preguntas personales / sí-no): se acepta lo que el estudiante quiera decir;
  // la plataforma solo corrige la gramática básica y la pronunciación (nunca le dice qué responder)
  const FULLC = { "he's": 'he is', "she's": 'she is', "it's": 'it is', "they're": 'they are', "we're": 'we are', "you're": 'you are', "i'm": 'I am', "that's": 'that is' };
  // v511 · ortografía en escritura: palabras inexistentes, meses/días sin mayúscula, palabras pequeñas con mayúscula en medio
  let dictP = null;
  function loadDict() { if (window.MRDICT || dictP) return dictP; const el = document.querySelector('script[src*="core.js"]'), src = el ? el.getAttribute('src') || '' : '', base = src.replace(/core\.js(\?.*)?$/, ''), q = (src.match(/\?.*$/) || [''])[0];
    dictP = new Promise(res => { const sc = document.createElement('script'); sc.src = base + 'dictwords.js' + q; /* v556: la lista de palabras va aparte; dict.js es el diccionario */ sc.onload = res; sc.onerror = res; document.head.appendChild(sc); }); return dictP; }
  const CAPW = new Set('monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december english spanish american colombian'.split(' '));
  const LOWW = new Set('in on at the an is are am was were and or but to of for with from by my your his her our their its it this that these those be have has had do does did not'.split(' '));
  function spellFix(txt) {
    const D = window.MRDICT; if (!D) return null; const probs = []; let first = true;
    const out = String(txt).replace(/[A-Za-zÀ-ſ]+(?:['’][A-Za-z]+)?|[.!?:"“”]+/g, (w) => {
      if (/^[.!?:"“”]+$/.test(w)) { first = true; return w; }
      const atStart = first; first = false; const lo = w.toLowerCase().replace(/’/g, "'").normalize('NFD').replace(/[̀-ͯ]/g, ''), base = lo.replace(/'s$/, '');
      if (/[^a-z']/.test(lo)) return w;
      if (lo === 'i') return 'I';
      if (!D.has(lo) && !D.has(base)) { if (/^[A-ZÀ-Þ]/.test(w) && !ES2EN[base]) return w; /* nombres propios */ const sg = suggest(base, D); probs.push({ k: 'sp', w, sg }); return sg ? keepCase(w, sg) : w; }
      if ((CAPW.has(base) || CAPW.has(base.replace(/s$/, ''))) && !/^[A-Z]/.test(w) && !(base === 'may' && !atStart)) { probs.push({ k: 'cap', w }); return w[0].toUpperCase() + w.slice(1); }
      if (!atStart && LOWW.has(lo) && /^[A-Z][a-z]/.test(w)) { probs.push({ k: 'low', w }); return lo; }
      return w; });
    if (!probs.length) return null;
    const sp = probs.filter(p => p.k === 'sp'), msg = sp.length ? 'Revisa cómo se escribe: ' + sp.map(p => '«' + p.w + '»').join(', ') + '.' : probs.some(p => p.k === 'cap') ? 'Los meses, los días y los idiomas van con mayúscula.' : 'Esa palabra va en minúscula: ' + probs.filter(p => p.k === 'low').map(p => '«' + p.w + '»').join(', ') + '.';
    return { fix: out, msg };
  }
  function keepCase(w, sg) { const c = CAPW.has(sg) ? sg[0].toUpperCase() + sg.slice(1) : sg; return /^[A-Z]/.test(w) ? c[0].toUpperCase() + c.slice(1) : c; }
  const ES2EN = { enero: 'january', febrero: 'february', marzo: 'march', abril: 'april', mayo: 'may', junio: 'june', julio: 'july', agosto: 'august', septiembre: 'september', setiembre: 'september', octubre: 'october', noviembre: 'november', diciembre: 'december', lunes: 'monday', martes: 'tuesday', miercoles: 'wednesday', jueves: 'thursday', viernes: 'friday', sabado: 'saturday', domingo: 'sunday' };
  function suggest(w, D) { if (ES2EN[w]) return ES2EN[w]; if (w.length < 3) return ''; let best = '', bd = 3; const pri = [...CAPW];
    for (const x of pri) { const d = lev(w, x); if (d < bd) { bd = d; best = x; } }
    if (bd <= 2 && best) return best;
    for (const x of D) { if (Math.abs(x.length - w.length) > 2 || x[0] !== w[0]) continue; const d = lev(w, x); if (d < bd) { bd = d; best = x; if (d === 1) break; } }
    return bd <= 2 ? best : ''; }
  function grammarFix(txt) {
    let t = String(txt || '').trim().replace(/\s+/g, ' '); if (!t) return null; const orig = t;
    t = t.replace(/\b(he|she|it|they|we|you|i|that)['’](s|re|m)\s*$/i, (m) => { const k = m.toLowerCase().replace('’', "'").replace(/^(he|she|it|that)s$/, "$1's").replace(/^(they|we|you)re$/, "$1're").replace(/^im$/, "i'm"); return FULLC[k] || m; }); // "yes he's" → "yes he is"
    const AG = [[/\b(he|she|it)\s+(are|am)\b/gi, '$1 is'], [/\b(they|we|you)\s+(is|am)\b/gi, '$1 are'], [/(\b(?:and|or)\s+)?\bi\s+(is|are)\b/gi, (m, pre) => pre ? m : 'I am'], [/\b(he|she|it)\s+have\b/gi, '$1 has'], [/\bi\s+has\b/gi, 'I have'], [/\b(they|we|you)\s+has\b/gi, '$1 have'], [/\b(he|she|it)\s+don'?t\b/gi, "$1 doesn't"], [/(^|[^\w-])a\s+([aeiou]\w+)/gi, (m, p, w) => /^(uni|use|usu|uti|eu|one|once|ur|ut)/i.test(w) || /^[A-Z]{2,}$/.test(w) || /^(is|isn't|was|are|and|or|as|in|at|of|on|ok|okay)$/i.test(w) ? m : p + 'an ' + w], [/(^|[^\w-])an\s+([bcdfgjklmnpqrstvwxyz]\w+)/gi, (m, p, w) => /^(hour|honest|hono|heir|herb)/i.test(w) || /^[A-Z]{2,}$/.test(w) ? m : p + 'a ' + w], [/\bi\s+(\w)/g, 'I $1'], [/\b(i|you|we|they|he|she)\s+(have|has)\s+(\w+)\s+years(\s+old)?\b/gi, (m, a, b, n) => (a.toLowerCase() === 'i' ? 'I am' : /^(he|she)$/i.test(a) ? a + ' is' : a + ' are') + ' ' + n + ' years old']];
    AG.forEach(([re, to]) => { t = t.replace(re, to); });
    t = t.replace(/^\w/, c => c.toUpperCase()).replace(/^(yes|no)\s+/i, (m, w) => w[0].toUpperCase() + w.slice(1).toLowerCase() + ', ').replace(/\bi\b/g, 'I');
    if (!/[.!?]$/.test(t)) t += '.';
    const n = (x) => x.toLowerCase().replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim();
    return n(t) !== n(orig) ? t : null;
  }
  // v432: la respuesta es libre, PERO tiene que corresponder a la pregunta (de quién se habla y de qué se habla).
  // Nunca se califica "el contenido" (lo que el estudiante quiera decir); solo que responda la pregunta + gramática y pronunciación.
  const SUBJ = { you: ['i', 'my', 'me', 'we', 'our'], your: ['i', 'my', 'me', 'we', 'our'], he: ['he', 'his', 'him'], his: ['he', 'his', 'him'], she: ['she', 'her'], her: ['she', 'her'], they: ['they', 'their', 'them'], their: ['they', 'their', 'them'], it: ['it', 'its'], we: ['we', 'our', 'us'] };
  const qSubj = (q) => { const w = words(q); for (const x of w) if (SUBJ[x]) return x; return null; };
  // v437: tipo de pregunta → qué clase de respuesta la responde (la respuesta sigue siendo libre)
  const STATE = ['fine', 'good', 'great', 'well', 'okay', 'ok', 'bad', 'tired', 'happy', 'sad', 'sick', 'excellent', 'wonderful', 'amazing', 'awesome', 'terrible', 'alright', 'busy', 'hungry', 'sleepy', 'stressed', 'relaxed', 'nervous', 'excited', 'perfect', 'super', 'cool', 'fantastic', 'so-so', 'better', 'worse', 'bored', 'angry', 'cold', 'hot', 'thirsty', 'ill', 'exhausted', 'fabulous', 'awful', 'pretty', 'doing'];
  const NUMW9 = /\b(\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/;
  const isState = ws => ws.some(w => STATE.includes(w)) || /\bnot (bad|so good|great)\b/.test(ws.join(' '));
  const capTok = (heard) => String(heard).split(/\s+/).filter(t => /^[A-Z][a-z]/.test(t) && !/^(I|I'm|Yes|No|My|He|She|It|We|They|You|The|A|An|Hi|Hello|Good|Thank|Thanks|Okay|Ok|Very|Not|In|From|And)$/.test(t.replace(/[^A-Za-z']/g, '')));
  const INTENTS = [
    { k: 'how', q: /\bhow\s+(are|r)\s+(you|u)\b|how'?s it going|how is it going|how do you feel|how are things|how'?s everything|how have you been/i, a: (ws) => isState(ws) && !ws.includes('from') && !ws.includes('name') },
    { k: 'name', q: /\b(what'?s|what is|what are) (your|his|her|their) names?\b|\bwho are you\b|\byour name\b/i, a: (ws, h) => ws.includes('name') || ws.includes('call') || (capTok(h).length > 0 && !ws.includes('from')) || (/^(i'?m|i am|it'?s|he'?s|she'?s)$/.test(ws[0] || '') && ws.length >= 2 && !isState(ws) && !ws.includes('from')) },
    { k: 'phone', q: /\b(phone|telephone|cell|mobile) number\b|\bnumber\b.*\bphone\b/i, a: (ws) => ws.filter(w => /^\d+$/.test(w) || w === 'oh' || w === 'o').length >= 3 },
    { k: 'doing', q: /\bwhat (are|were|was|is|am) (you|he|she|they|we|i|your \w+) doing\b/i, a: (ws) => ws.some(w => /\w{2,}ing$/.test(w) && !['thing', 'nothing', 'something', 'king', 'ring', 'spring', 'sing', 'evening', 'morning'].includes(w)) || ws.includes('nothing') },
    { k: 'age', q: /\bhow old\b/i, a: (ws) => NUMW9.test(ws.join(' ')) || ws.includes('years') },
    { k: 'time', q: /\bwhat time\b|\bwhen (is|does|do)\b.*\b(start|begin|open|close|finish|leave)\b/i, a: (ws) => NUMW9.test(ws.join(' ')) || ws.some(w => ['oclock', "o'clock", 'half', 'quarter', 'noon', 'midnight', 'am', 'pm', 'morning', 'afternoon', 'evening', 'night'].includes(w)) },
    { k: 'from', q: /\bwhere\b.*\bfrom\b|\bnationalit|\bwhat country\b/i, a: (ws, h) => ws.includes('from') || capTok(h).length > 0 || ws.some(w => /(ian|ese|ish|can|ch|ean|ic|i)$/.test(w) && w.length > 4 && !STATE.includes(w)) },
    { k: 'live', q: /\bwhere\b.*\blive\b/i, a: (ws, h) => ws.includes('live') || ws.includes('in') || capTok(h).length > 0 },
    { k: 'job', q: /\bwhat (do|does) (you|he|she|they|your \w+) do\s*(\?|$|for a living|for work)|\bwhat'?s (your|his|her) (job|occupation|profession)\b|\bwhat is (your|his|her) (job|occupation|profession)\b|\bwhere do you work\b/i, a: (ws) => ws.some(w => ['work', 'works', 'study', 'studies', 'student', 'job', 'retired', 'unemployed', 'teach', 'sell'].includes(w)) || /\b(a|an)\s+\w{3,}/.test(ws.join(' ')) },
    { k: 'pref', q: /\bfavorite\b|\bwhat (do|does) (you|he|she|they) (like|love|prefer|want|need|eat|drink|play|watch)\b/i, a: (ws) => ws.filter(w => w.length > 2 && !FW.has(w) && !STATE.includes(w) && !['thank', 'thanks', 'name', 'from', 'yes', 'not'].includes(w)).length > 0 },
  ];
  const intentOf = (q) => INTENTS.find(x => x.q.test(String(q || '')));
  // v444: "What's your favorite animal/color/food…?" → la respuesta tiene que nombrar algo de esa categoría
  const FRU9 = 'apple banana orange strawberry strawberries grape grapes pineapple mango watermelon pear peach cherry cherries lemon kiwi papaya melon coconut lime blueberry plum avocado guava passionfruit fruit';
  const VEG9 = 'carrot tomato potato corn lettuce broccoli onion cucumber pepper spinach cabbage beans peas garlic celery pumpkin vegetables vegetable';
  const CAT9 = {
    animal: 'dog cat bird fish horse cow pig chicken lion elephant monkey rabbit tiger bear giraffe zebra snake duck sheep goat mouse mice dolphin whale shark penguin panda wolf fox frog turtle butterfly bee owl eagle parrot hamster camel kangaroo koala deer squirrel cheetah leopard crocodile alligator hippo hippopotamus rhino octopus spider ant puppy kitten pony donkey bat seal jaguar llama sloth cats dogs',
    pet: 'dog cat bird fish rabbit hamster turtle parrot puppy kitten mouse snake pony',
    color: 'red blue yellow green orange purple pink brown black white gray grey gold silver violet beige turquoise navy', colour: 'red blue yellow green orange purple pink brown black white gray grey gold silver violet beige turquoise navy',
    food: 'pizza pasta rice chicken meat fish beef pork salad soup bread cheese egg eggs burger burgers hamburger hamburgers hotdog sandwich sandwiches taco tacos sushi steak fries potatoes arepa arepas empanada empanadas beans lasagna spaghetti noodles ice cream cake chocolate seafood shrimp cereal pancakes bandeja ajiaco sancocho tamales ' + FRU9 + ' ' + VEG9,
    dish: 'pizza pasta rice chicken meat fish salad soup burger hamburger sandwich tacos sushi steak arepa arepas empanadas lasagna spaghetti noodles seafood bandeja ajiaco sancocho tamales',
    meal: 'breakfast lunch dinner brunch snack', fruit: FRU9, vegetable: VEG9,
    drink: 'water coffee tea juice milk soda lemonade beer wine coke chocolate smoothie milkshake',
    day: 'monday tuesday wednesday thursday friday saturday sunday weekend', month: 'january february march april may june july august september october november december',
    season: 'spring summer fall autumn winter', room: 'kitchen bedroom bathroom living dining garage garden office room balcony patio',
    sport: 'soccer football basketball baseball tennis volleyball swimming running cycling golf boxing hockey skating surfing yoga',
    subject: 'math maths english science history art music geography spanish biology chemistry physics pe computer'
  };
  function favCheck(q, ws) { const Q = String(q || ''); let m = Q.match(/\bfavou?rite\s+([a-z]+)/i);
    if (!m) { const k = /\bwhat colou?r\b/i.test(Q) ? 'color' : /\bwhat (animal|pet)s?\b/i.test(Q) ? 'animal' : /\b(have|eat|want) for (breakfast|lunch|dinner)\b|\bwhat do you (usually )?eat\b/i.test(Q) ? 'food' : /\bwhat day\b/i.test(Q) && !/\btoday\b/i.test(Q) ? null : /\bwhat month\b/i.test(Q) ? 'month' : /\bwhat sport\b/i.test(Q) ? 'sport' : /\bwhat (do|would) you (like to )?drink\b/i.test(Q) ? 'drink' : null; if (k) m = [k, k]; }
    if (!m) return null; const L = CAT9[m[1].toLowerCase()]; if (!L) return null; const set = new Set(L.split(' '));
    return ws.some(w => set.has(w) || set.has(w.replace(/(es|s)$/, '')) || (m[1].toLowerCase() === 'number' && /^\d+$/.test(w))); }

  // v444: respuesta corta a una pregunta de sí/no → el auxiliar y el sujeto tienen que corresponder ("Is she…?" → "No, she isn't", nunca "No, she doesn't")
  const BE9 = ['am', 'is', 'are', 'was', 'were'], DO9 = ['do', 'does', 'did'], MD9 = ['can', 'could', 'will', 'would', 'should', 'have', 'has', 'had', 'must', 'may', 'might', 'shall'];
  const PRO9 = ['i', 'you', 'he', 'she', 'it', 'we', 'they', 'there'];
  const fam9 = a => BE9.includes(a) ? 'be' : DO9.includes(a) ? 'do' : MD9.includes(a) ? a : null;
  const NEG9 = { am: "'m not", is: "isn't", are: "aren't", was: "wasn't", were: "weren't", do: "don't", does: "doesn't", did: "didn't", can: "can't", could: "couldn't", will: "won't", would: "wouldn't", should: "shouldn't", have: "haven't", has: "hasn't", had: "hadn't", must: "mustn't", may: 'may not', might: "mightn't", shall: "shan't" };
  const FEM9 = /^(sister|mother|mom|wife|daughter|girlfriend|aunt|grandmother|grandma|niece|she|her|woman|girl|lady|teacher)$/, MAS9 = /^(brother|father|dad|husband|son|boyfriend|uncle|grandfather|grandpa|nephew|man|boy|boss)$/;
  function ynCheck(qLast, ws) {
    const qw = words(qLast); const qa = qw[0]; if (!fam9(qa)) return null;
    let qs = qw[1], allow, def;
    if (/\byou and\b|\band you\b|^both\b/.test(qw.slice(1, 7).join(' '))) { allow = ['we']; def = 'we'; } else if (qs === 'you') { allow = ['i', 'we']; def = 'I'; } else if (qs === 'i') { allow = ['you']; def = 'you'; } else if (qs === 'we') { allow = ['we', 'you']; def = 'we'; }
    else if (['he', 'she', 'it', 'they', 'there'].includes(qs)) { allow = [qs]; def = qs; } else if (qs === 'this' || qs === 'that') { allow = ['it', 'he', 'she', 'this', 'that']; def = 'it'; } else if (qs === 'these' || qs === 'those') { allow = ['they']; def = 'they'; }
    else { const n = qs === 'your' || qs === 'the' || qs === 'his' || qs === 'her' || qs === 'my' || qs === 'a' ? qw[2] || '' : qs || ''; const pl = ['are', 'were'].includes(qa) || (DO9.includes(qa) && qa === 'do'); allow = pl ? ['they'] : ['is', 'was', 'does', 'has'].includes(qa) ? (/^(class|team|family|group|band|school|club|crew|staff)$/.test(n) ? ['it', 'they'] : ['he', 'she', 'it']) : ['he', 'she', 'it', 'they']; def = pl ? 'they' : FEM9.test(n) ? 'she' : MAS9.test(n) ? 'he' : 'it'; }
    const yes = /^(yes|yeah|yep|sure)$/.test(ws[0]), no = /^(no|nope)$/.test(ws[0]); if (!yes && !no) return null;
    const as = ws[1], aa = ws[2]; if (!as || !PRO9.includes(as) || !aa) return null;
    const short = ws.length === 3 || (ws.length === 4 && ws[3] === 'not'); if (!fam9(aa) || !short) return null;
    const subj = allow.includes(as) ? as : def.toLowerCase(), sg = ['he', 'she', 'it', 'this', 'that'].includes(subj) || (subj === 'there' && ['is', 'was'].includes(qa));
    let good = qa; const fq = fam9(qa);
    if (fq === 'be') good = ['was', 'were'].includes(qa) ? (subj === 'i' || sg ? 'was' : 'were') : subj === 'i' ? 'am' : sg ? 'is' : 'are';
    else if (fq === 'do') good = qa === 'did' ? 'did' : sg ? 'does' : 'do';
    else if (qa === 'have' || qa === 'has') good = sg ? 'has' : 'have';
    const S = subj === 'i' ? 'I' : subj; const fx = yes ? `Yes, ${S} ${good}.` : (good === 'am' ? "No, I'm not." : `No, ${S} ${NEG9[good]}.`);
    const neg = ws.slice(2).includes('not'), okAux = aa === good || (fq !== 'be' && fq !== 'do' && fam9(aa) === fam9(good) && ((aa === 'can' && good === 'could') || (aa === 'could' && good === 'can') || (aa === 'will' && good === 'would') || (aa === 'would' && good === 'will')));
    const bad = !allow.includes(as) || !okAux || (yes && neg) || (no && !neg && ws.length <= 3);
    return { bad, fix: fx };
  }
  // v502 · respuesta libre: además debe tener verbo ("I from Colombia" ✗) y el mismo tiempo de la pregunta ("Is he shy?" → "he was" ✗)
  const VB9 = /^(am|is|are|was|were|be|been|have|has|had|do|does|did|can|could|will|would|should|must|may|might|not|like|love|want|go|goes|went|play|live|work|eat|need|think|know|see|get|make|take|watch|study|speak|read|write|listen|drink|sleep|wear|use|look|feel|prefer|enjoy|visit|walk|run|swim|cook|buy|say|call|help|come|stay|travel|dance|sing|start|finish|try|learn|teach|meet|drive|ride|give|find|hope|plan|hate|made|ate|saw|got|took|gave|came|met|found|bought|thought|told|said|felt|wrote|ran|drank|spoke|lost|won|knew|heard|paid|spent|taught|let)$/;
  function freeJudge(q, tgt, alts) { const r = freeJudge0(q, tgt, alts); if (!r || !r.ok || r.spell) return r;
    const heard = r.heard || (alts && alts[0]) || '', ws = words(heard);
    const social = /^(hi|hello|hey|good|thanks|thank|yes|no|yeah|nope|sure|ok|okay|bye|goodbye|see|nice|welcome|sorry|excuse|please|wow|me|not|of|because|at|in|on|with|by|from|to|for|about|maybe|probably|always|never|sometimes|usually|every|the|a|an|my|your)$/.test(ws[0] || '');
    const hasV = ws.some(w => VB9.test(w) || (/(ed|ing)$/.test(w) && w.length > 4) || (/s$/.test(w) && VB9.test(w.slice(0, -1))) || (/es$/.test(w) && VB9.test(w.slice(0, -2))) || /ies$/.test(w));
    if (ws.length >= 2 && !hasV && !social && /^(i|you|we|they|he|she|it|my|his|her|our|their|this|that)$/.test(ws[0])) { const be = ws[0] === 'i' ? 'am' : /^(you|we|they)$/.test(ws[0]) ? 'are' : 'is'; return { ok: false, heard, fix: (ws[0] === 'i' ? 'I' : ws[0][0].toUpperCase() + ws[0].slice(1)) + ' ' + be + ' ' + String(heard).trim().split(/\s+/).slice(1).join(' ').replace(/[.!?]+$/, '') + '.', rep: false, off: false, gram: true }; }
    const qL = String(q || '').trim().split(/(?<=[.!?])\s+/).filter(x => /\?\s*$/.test(x)).pop() || String(q || ''), qa = (qL.toLowerCase().match(/\b(is|are|am|was|were|do|does|did)\b/) || [])[1];
    const tgtW = words(tgt || ''), wrongT = qa && (/^(is|are|am)$/.test(qa) ? ws.find(w => /^(was|were)$/.test(w) && !tgtW.includes(w)) : /^(was|were)$/.test(qa) ? ws.find(w => /^(is|are|am)$/.test(w) && !tgtW.includes(w)) : /^(do|does)$/.test(qa) ? ws.find(w => w === 'did' && !tgtW.includes(w)) : qa === 'did' ? ws.find(w => /^(do|does)$/.test(w) && !tgtW.includes(w)) : null);
    if (wrongT) return { ok: false, heard, fix: tgt && !/_{2,}/.test(tgt) ? tgt : null, rep: false, off: false, gram: true };
    return r; }
  function freeJudge0(q, tgt, alts) {
    { // v439: deletreo de una palabra concreta ("How do you spell "Wilson"?") → las letras tienen que ser exactas, en orden
      const m = /^(yes|no|yeah|nope|sure)\b/i.test(String((alts || [])[0] || '').trim()) && /^\s*(can|could|will|would|do|does)\b/i.test(String(q || '')) ? null : String(q || '').match(/\bspell\s+["“'‘]?([A-Za-z]{2,})["”'’]?/i);
      if (m && /^(your|my|his|her|their)$/i.test(m[1])) { const t = String((alts || [])[0] || '').toLowerCase().replace(/double\s*(u|you)/g, ' w ').replace(/[-,.]/g, ' ').split(/\s+/).filter(Boolean); const L = t.filter(x => x.length === 1 || ['jay', 'kay', 'bee', 'cee', 'dee', 'gee', 'pee', 'tee', 'vee', 'zee', 'zed', 'oh', 'ex', 'el', 'em', 'en', 'es', 'ar', 'wye', 'aitch', 'cue'].includes(x)).length; if (L >= 2 && L >= t.length / 2) return { ok: true, heard: (alts || [])[0] || '', fix: null, rep: false, off: false }; } // su propio nombre: basta con que deletree
      if (m && !/^(your|my|his|her|their|it|that|this|the)$/i.test(m[1])) { const W = m[1].toLowerCase(); let best = '', heard0 = (alts && alts[0]) || '';
        for (const alt of (alts || [])) { const t = String(alt).toLowerCase().replace(/double\s*(u|you)/g, ' w ').replace(/[-,.]/g, ' ').split(/\s+/).filter(Boolean); const L = t.map(x => asLetter(x) || (x.length > 1 && x === W ? x : '')).join(''), L2 = t.map(x => x.length === 1 ? x : '').join(''); if (L === W || L2 === W) return { ok: true, heard: alt, fix: null, rep: false, off: false }; if (L.length > best.length) { best = L; heard0 = alt; } }
        return { ok: false, heard: heard0, fix: W.toUpperCase().split('').join('-'), rep: false, off: false, spell: true }; }
    }
    const heard = (alts && alts[0]) || ''; const ws = words(heard); let fix = grammarFix(heard);
    const qLast = String(q || '').trim().split(/(?<=[.!?])\s+(?=[A-Z¿"“'])/).filter(x => /\?\s*$/.test(x)).pop() || String(q || ''); const yn = /^\s*(are|is|am|do|does|did|can|could|was|were|have|has|will|would|should)\b/i.test(qLast);
    const cw = (x) => words(x).filter(w => w.length > 2 && !FW.has(w) && !['yes', 'yeah', 'not', 'fine', 'thank', 'thanks', 'okay'].includes(w));
    const sj = qSubj(q || ''), yourN = sj === 'your' && /\byour\s+(mother|father|mom|dad|sister|brother|wife|husband|son|daughter|friend|boss|team|client|teacher|car|house|family|parents|cat|dog|pet|city|country|company)\b/i.test(q || ''), want = sj ? (yourN ? SUBJ.your.concat(['he', 'his', 'him', 'she', 'her', 'it', 'its', 'they', 'their']) : SUBJ[sj]) : null, hasS = want ? ws.some(w => want.includes(w)) : true;
    const NEU = (sj === 'you' || sj === 'your' || !sj) ? ['it', 'its', 'they', 'their', 'them'] : []; const otherS = ws.some(w => Object.values(SUBJ).flat().includes(w) && !(want || []).includes(w) && !NEU.includes(w));
    let ok = false, off = false;
    if (tgt && !/_{2,}/.test(tgt) && ws.length >= 2 && speechScore(tgt, alts).score >= 75) { const gf = grammarFix(heard); if (yn) { const yc = ynCheck(qLast, ws); if (yc && yc.bad) return { ok: false, heard, fix: yc.fix, rep: false, off: false, gram: true }; } return gf ? { ok: false, heard, fix: gf, rep: false, off: false, gram: true } : { ok: true, heard, fix: null, rep: false, off: false }; } // v440: dijo la respuesta modelo
    { /* v458: fórmulas sociales (presentarse, saludar, despedirse, agradecer): respuestas naturales como "Nice to meet you too", "Hi Tom!", "You're welcome" */
      const Q = String(q || ''), H = ws.join(' '), gOK = () => { const gf = grammarFix(heard); return gf ? { ok: false, heard, fix: gf, rep: false, off: false, gram: true } : { ok: true, heard, fix: null, rep: false, off: false }; };
      const hiA = /^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(H), meetA = /\b(nice|pleased|glad|good|great) to (meet|see) you\b|\bnice meeting you\b|\byou too\b|\blikewise\b/.test(H);
      if (ws.length && /\b(nice|pleased|glad|great) to meet you\b|\bnice meeting you\b/i.test(Q) && (meetA || (hiA && ws.length >= 2))) return gOK();
      if (ws.length && /^\s*(hi|hello|hey|good (morning|afternoon|evening))\b[^?]*$/i.test(Q) && (hiA || meetA)) return gOK();
      if (ws.length && /^\s*(bye|goodbye|see you|good night|have a (nice|good|great) (day|night|weekend))\b[^?]*$/i.test(Q) && /\b(bye|goodbye|see you|good night|you too|have a (nice|good|great)|take care)\b/.test(H)) return gOK();
      if (ws.length && /^\s*(thank you|thanks)\b[^?]*$/i.test(Q) && /\b(you'?re welcome|you are welcome|no problem|my pleasure|anytime|not at all|no worries)\b/.test(H)) return gOK();
    }
    const it0 = intentOf(q), stateOnly = isState(ws) && ws.filter(w => w.length > 2 && !FW.has(w) && !STATE.includes(w) && !['thank', 'thanks', 'very', 'much', 'and', 'you', 'not', 'im', 'today', 'really', 'so'].includes(w)).length === 0;
    const nameSig = /\b(my|his|her) name is\b|\bmy name\b/.test(ws.join(' ')) && !/\bname\b/i.test(q || '');
    if (ws.length && ((stateOnly && (!it0 || it0.k !== 'how') && !(/\bhow (are|r|is it|do you feel|have you)\b|\b(feel|okay|ok|tired)\b/i.test(q || '') || (yn && /\b(want|need|help|would you like|okay|ok|alright)\b/i.test(qLast)))) || (nameSig && !/\bwho are you\b|\bwho is it\b|\bmeet|\bintroduce|introduce yourself|about yourself|what do you say|^\s*(hi|hello|hey)[,!.]?\s+i'?m\b/i.test(q || '')))) return { ok: false, heard, fix: null, rep: false, off: true }; // v439: respuesta de OTRA pregunta ("I'm fine", "My name is…")
    { const om = String(q || '').match(/\b([\w'-]+)\s+or\s+([\w'-]+)/i); if (yn && om) { const A = [om[1], om[2]].map(x => x.toLowerCase()); if (ws.some(w => A.includes(w))) { const gf = grammarFix(heard); return gf ? { ok: false, heard, fix: gf, rep: false, off: false, gram: true } : { ok: true, heard, fix: null, rep: false, off: false }; } } } // "Is it G or J?" → "It's G"
    if (!yn) { const cm = qLast.match(/,?\s*((?:[\w'-]+\s+){0,4}[\w'-]+)\s+or\s+((?:[\w'-]+\s+){0,4}[\w'-]+)\s*\?\s*$/i); if (cm) { const opt = new Set(cw(cm[1] + ' ' + cm[2]).concat(words(cm[1] + ' ' + cm[2]).filter(w => w.length === 1))); const said = words(heard).some(w => opt.has(w) || [...opt].some(o => o.length > 4 && (w.startsWith(o.slice(0, 5)) || o.startsWith(w.slice(0, 5)))) ); if (opt.size && !said && !/\b(both|neither|none|either|depends|not sure|don'?t know)\b/i.test(heard)) return { ok: false, heard, fix: null, rep: false, off: true }; } } // v455: "Which do you prefer, X or Y?" → tiene que elegir una opción
    if (yn) {
      const startYN = /^(yes|no|yeah|yep|nope|sure|of)$/.test(ws[0] || '');
      if (startYN) { const yc = ynCheck(qLast, ws); if (yc && yc.bad) return { ok: false, heard, fix: yc.fix, rep: false, off: false, gram: true }; if (yc) return { ok: true, heard, fix: null, rep: false, off: false }; }
      ok = startYN && (ws.length === 1 || hasS || !otherS); // "Yes" / "Yes, she is" / "No, she isn't"
      if (startYN && !ok) { ok = true; const su = ({ you: 'I', your: 'I', his: 'he', her: 'she', their: 'they' }[sj] || sj), v0 = (String(q).match(/^\s*(\w+)/) || ['', 'is'])[1].toLowerCase(), sg = ['he', 'she', 'it'].includes(su);
        const be = ['are', 'is', 'am'].includes(v0) ? (su === 'I' ? 'am' : sg ? 'is' : 'are') : ['do', 'does'].includes(v0) ? (sg ? 'does' : 'do') : ['was', 'were'].includes(v0) ? (su === 'I' || sg ? 'was' : 'were') : v0;
        fix = ws[0] === 'no' ? (be === 'am' ? "No, I'm not." : 'No, ' + su + ' ' + be + "n't.") : 'Yes, ' + su + ' ' + be + '.'; } // respondió sí/no pero con otra persona: solo se corrige
      if (!startYN) { const pool = new Set(cw((q || '') + ' ' + (tgt || ''))); ok = hasS && cw(heard).some(w => pool.has(w));
        if (!ok && /^(not|never|maybe|probably|perhaps|sometimes|somewhat|neither|either|absolutely|definitely|certainly|actually|well|unless|if|sorry|it|apps|only|really|kind|sort|of)$/.test(ws[0] || '') && ws.length >= 2 && !otherS) ok = true; // "Not yet…", "If I were you…", "It can."
        if (!ok && ws.length >= 4 && !otherS) ok = true; // respuesta completa y libre
        off = !ok; }
    } else if (favCheck(q, ws) !== null && ws.length) { ok = favCheck(q, ws) && !otherS; off = !ok;
    } else if (intentOf(q) && ws.length) {
      const it = intentOf(q); ok = it.a(ws, heard) && (hasS || !otherS || it.k === 'how' && !otherS);
      if (!ok && tgt && !/_{2,}/.test(tgt) && !otherS) { const pool = new Set(cw((q || '') + ' ' + (tgt || ''))); const shareN = cw(heard).filter(w => pool.has(w)).length; if (shareN >= 2 || speechScore(tgt, alts).score >= 60) ok = true; }
      off = !ok;
    } else {
      const sc = tgt ? speechScore(tgt, alts).score : 0; const pool = new Set(cw((q || '') + ' ' + (tgt || '')));
      const share = cw(heard).some(w => pool.has(w));
      ok = sc >= 55 || (share && (hasS || ws.length <= 3)) || (share && !otherS && ws.length >= 2); /* v460: no exige "I/my" si la respuesta usa las palabras de la pregunta ("There are no windows") */
      // misma estructura que el modelo con su propia información (ej. "I'm Colombian" → "I am Peruvian"; "She's from Italy" → "She is from Brazil")
      if (!ok && tgt && hasS && !otherS) { const tw = words(String(tgt).replace(/_+/g, ' ')), qw = new Set(words(q || '')); const frame = tw.filter(w => FW.has(w) || qw.has(w) || ['from', 'years', 'old', 'is', 'am', 'are', 'name', 'like', 'have', 'live', 'work'].includes(w)); const FILL = ['fine', 'good', 'okay', 'ok', 'great', 'thanks', 'thank', 'well', 'bad', 'so', 'very', 'hello', 'hi', 'yes', 'no']; const extra = ws.filter(w => !frame.includes(w) && w.length > 1 && !FILL.includes(w));
        if (frame.length && frame.every(w => ws.includes(w)) && extra.length) ok = true; }
      if (!ok && ws.length && ws.length <= 2) { const toks = String(heard).trim().split(/\s+/); if (toks.every(t => /^[A-Z]/.test(t)) && !toks.some(t => Object.values(SUBJ).flat().includes(t.toLowerCase()))) ok = true; } // respuesta corta con un nombre propio (ej. "Brazil", "John")
      if (!ok && ws.length) off = true; // no corresponde a la pregunta (ej. "Where is she from?" → "I'm fine, thank you")
    }
    // si solo repitió la pregunta, no cuenta: tiene que responderla
    let rep = false; if (ok && q && words(q).length >= 3 && speechScore(q, alts).score >= 80 && (!tgt || speechScore(tgt, alts).score < 60)) { ok = false; rep = true; off = false; }
    if (ok && fix) return { ok: false, heard, fix, rep: false, off: false, gram: true }; // v444: gramática mala → no pasa, se muestra cómo se dice
    return { ok, heard, fix: ok ? fix : null, rep, off };
  }
  /* v460 · LEER LA RESPUESTA: el estudiante lee en voz alta la respuesta modelo y se revisa la pronunciación.
     Si dice su propia respuesta y es correcta, también vale (nunca se castiga una respuesta buena). */
  /* v494 · leer en voz alta es más exigente: 75 % de la frase, las palabras de más restan y se marca palabra por palabra */
  const GRAM9 = new Set('am is are was were be been being do does did have has had will would can could should must not never i you he she it we they me him her us them my your his our their this that these those there'.split(' '));
  const FILL9 = new Set(['um', 'uh', 'ah', 'oh', 'ok', 'okay', 'yeah', 'so', 'well', 'hmm', 'mm', 'eh']);
  function hlWords(tgt, heardWords) { return String(tgt || '').split(/\s+/).filter(Boolean).map(tok => { const ws = words(tok); const okw = ws.length && ws.every(w => heardWords.some(x => same9(x, w))); return `<span class="${okw ? 'hw-ok' : 'hw-no'}">${esc(tok)}</span>`; }).join(' '); }
  // 🎙️ v504: con Azure se exigen las dos cosas: que lo que se reconoció sean las palabras correctas Y que Azure apruebe la pronunciación
  // v511 · palabras de más: "I'm working now" para "I'm working." ✗ (Azure a veces las ignora)
  const N20 = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), N10 = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  function n2w(n) { n = +n; if (n < 20) return N20[n]; if (n < 100) return N10[Math.floor(n / 10)] + (n % 10 ? ' ' + N20[n % 10] : ''); if (n < 1000) return N20[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + n2w(n % 100) : ''); return String(n); }
  function numWords(t, tgt) { if (/\d/.test(tgt || '')) return t; return String(t || '').replace(/(\d+)\s*%/g, (m, d) => d + ' percent').replace(/\b(\d{1,2}):(\d\d)\b/g, (m, h, mi) => h + (mi === '00' ? '' : ' ' + (+mi < 10 ? 'oh ' + (+mi) : +mi))).replace(/\b\d{1,3}\b/g, d => n2w(d)); }
  function toks9(t) { return String(t || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/\bi'm\b/g, 'i am').replace(/\b(he|she|it|that|what|there|who|where|here|how|when|why|this|everything|nobody|everyone|someone|something)'s\b/g, '$1 is').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/\bcan't\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not').replace(/'d\b/g, ' would').replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(w => w && !/^(uh|um|uhm|hmm|mm|ah|oh|er|eh)$/.test(w)); }
  function extraWords(tgt, heard) { const T = {}; toks9(tgt).forEach(w => { const k = w.replace(/'s$/, ''); T[k] = (T[k] || 0) + 1; }); const X = []; toks9(heard).forEach(w => { if (/\d/.test(w)) return; const k = w.replace(/'s$/, ''); if (T[k]) T[k]--; else X.push(w); }); return X; }
  function readJudge(q, tgt, alts) { const r9 = readJudge1(q, tgt, alts); if (!r9.ok || /_{2,}/.test(tgt || '')) return r9; const h = alts && alts.az ? String(alts.az.text || alts[0] || '') : String((alts && alts[0]) || ''); const X = extraWords(tgt, numWords(h, tgt)); if (!X.length) return r9; return Object.assign({}, r9, { ok: false, score: Math.min(r9.score || 0, 44), extra: true, gramMiss: true, why: 'words' }); }
  function readJudge1(q, tgt, alts) { const v = alts && AZV.verdict(alts.az); if (!v) return readJudge0(q, tgt, alts); const top = [numWords(String(alts.az.text || alts[0] || ''), tgt)]; const base = readJudge0(q, tgt, top); // v505: con Azure solo cuenta lo que realmente reconoció (su primera opción), no las alternativas
    const ok = v.ok && base.ok; return Object.assign({}, base, { ok, score: ok ? v.score : Math.min(v.score, base.score || 0, 69), extra: !ok && (v.extra || base.extra), gramMiss: !ok && (v.why === 'words' || !!base.gramMiss || !base.ok), az: true, hl: '' }); }
  function readJudge0(q, tgt, alts) {
    const heard = (alts && alts[0]) || ''; if (!heard) return { ok: false, heard, score: 0, hl: '' };
    const blank = /_{2,}/.test(tgt || ''), clean = String(tgt || '').replace(/_{2,}/g, ' ').replace(/\s+/g, ' ').trim();
    if (blank) { const sc = clean ? speechScore(clean, alts).score : 0; if (sc >= 45) return { ok: true, heard, score: sc, read: true };
      let fj = null; try { fj = freeJudge(q, tgt, alts); } catch (e) { } if (fj && fj.ok) return { ok: true, heard, score: sc, own: true, fix: fj.fix || null }; return { ok: false, heard, score: sc }; }
    const tw = words(clean); let best = null;
    for (const alt of (alts || []).slice(0, 5)) { const s0 = speechScore(clean, [alt]).score, aw = words(alt), used = tw.map(() => false); let extra = 0;
      for (const w of aw) { const i = tw.findIndex((t, k) => !used[k] && same9(w, t)); if (i >= 0) used[i] = true; else if (!FILL9.has(w)) extra++; }
      const sc = Math.max(0, s0 - (extra > 1 ? (extra - 1) * 10 : 0)); const cand = { s0, sc, extra, alt, aw }; if (!best || cand.sc > best.sc) best = cand; }
    // v501: las palabras de gramática tienen que estar exactas (is ≠ was, does ≠ did, he ≠ she…)
    const gOK = (aw) => { const ta = tw.filter(w => GRAM9.has(w)), ha = aw.filter(w => GRAM9.has(w)); const cnt = a => a.reduce((m, w) => (m[w] = (m[w] || 0) + 1, m), {}); const A = cnt(ta), B = cnt(ha);
      return Object.keys(A).every(w => (B[w] || 0) >= A[w]) && Object.keys(B).every(w => (A[w] || 0) >= B[w]); };
    if (!gOK(best.aw)) { for (const alt of (alts || []).slice(0, 5)) { const aw = words(alt); if (!gOK(aw)) continue; const s0 = speechScore(clean, [alt]).score; if (s0 >= 75) { best = { s0, sc: s0, extra: 0, alt, aw }; break; } } }
    const s3 = (aw) => tw.every((w, i) => !(i > 0 && /^(he|she|it)$/.test(tw[i - 1]) && /[^s]s$/.test(w) && !GRAM9.has(w)) || aw.includes(w)); // v502: "he work" ≠ "he works"
    const gram = !gOK(best.aw) || !s3(best.aw);
    const ok = !gram && best.sc >= 75 && best.extra <= 1, extraOnly = !ok && !gram && best.s0 >= 75 && best.extra >= 2;
    return { ok, heard: best.alt, score: gram ? Math.min(best.sc, 60) : best.sc, read: true, extra: extraOnly, gramMiss: gram, hl: hlWords(clean, best.aw) };
  }
  // tarjeta de resultado de voz: SIEMPRE dice si estuvo bien o mal y deja intentar otra vez
  function voiceResult(box, { score, heard, url, model, onRetry, pass = 70 }) {
    box.innerHTML = '';
    const me = url ? new Audio(url) : null;
    const ok = score != null && score >= pass, mid = score != null && score >= 45 && !ok;
    const card = h(`<div class="vres ${score == null ? 'self' : ok ? 'ok' : mid ? 'mid' : 'bad'}">
      ${score == null ? `<b>🎧 Escucha tu voz y el modelo. ¿Sonó parecido?</b>` :
        `<div class="vres-t">${ok ? '✅ ¡Muy bien! Lo dijiste correctamente.' : mid ? '🟡 ¡Casi! Escucha el modelo y repite despacio.' : '❌ No sonó bien todavía. Escucha el modelo y vuelve a intentarlo.'}</div>
         <div class="meter"><div class="bar"><i style="width:${score}%;background:${ok ? 'var(--ok)' : mid ? '#E3242B' : 'var(--bad)'}"></i></div><b>${score}%</b></div>
         `}
      <div class="row vres-b">${me ? '<button class="btn w sm" data-a="me">▶ Mi voz</button>' : ''}${model ? '<button class="btn sm" data-a="mo">▶ Modelo</button>' : ''}
        ${score == null ? '<button class="btn k sm" data-a="y">👍 Sí, sonó igual</button><button class="btn w sm" data-a="r">🔁 No, intentar otra vez</button>' : `<button class="btn ${ok ? 'w' : 'k'} sm" data-a="r">🔁 Intentar otra vez</button>`}</div></div>`);
    box.appendChild(card);
    const q = (a) => card.querySelector(`[data-a="${a}"]`);
    if (q('me')) q('me').onclick = () => { stop(); me.currentTime = 0; me.play(); };
    if (q('mo')) q('mo').onclick = () => model();
    q('r').onclick = () => onRetry && onRetry();
    if (q('y')) q('y').onclick = () => { card.className = 'vres ok'; card.querySelector('b').textContent = '✅ ¡Muy bien! Sigue practicando así.'; q('y').remove(); sfx('ok'); box.dispatchEvent(new CustomEvent('selfok')); };
    sfx(score == null ? 'tap' : ok || mid ? 'ok' : 'bad'); if (ok) praise(); else if (score != null) setTimeout(encourage, 250);
    return ok;
  }

  /* ---------- burbujas flotantes (diccionario, chat): arrastrables; se quitan soltándolas en la ✕ del centro ---------- */
  let dropX = null;
  function dropZone(show) {
    if (!dropX) { dropX = h('<div id="drop-x"><span>✕</span><small>Suelta aquí para quitar</small></div>'); document.body.appendChild(dropX); }
    dropX.classList.toggle('on', show);
  }
  function overDrop(x, y) { if (!dropX) return false; const r = dropX.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2; return Math.hypot(x - cx, y - cy) < 70; }
  function floatBubble({ id, img, label, posKey, hiddenKey, onOpen, onHide, cls = '' }) {
    if (document.getElementById(id)) return document.getElementById(id);
    const b = h(`<button id="${id}" class="fbub ${cls}" title="${esc(label)} (puedes arrastrarlo)"><img src="${img}" alt=""><span>${esc(label)}</span><i class="fbadge hidden"></i></button>`);
    document.body.appendChild(b);
    const place = () => { const p = S[posKey]; if (!p) { b.style.left = ''; b.style.top = ''; b.style.bottom = ''; return; }
      const x = Math.min(Math.max(4, p.x * innerWidth), innerWidth - b.offsetWidth - 4), y = Math.min(Math.max(4, p.y * innerHeight), innerHeight - b.offsetHeight - 4);
      b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.bottom = 'auto'; };
    place(); addEventListener('resize', place);
    let sx, sy, ox, oy, moved = false, down = false;
    b.addEventListener('pointerdown', e => { down = true; moved = false; sx = e.clientX; sy = e.clientY; const r = b.getBoundingClientRect(); ox = r.left; oy = r.top; try { b.setPointerCapture(e.pointerId); } catch (x) { } });
    b.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!moved && Math.hypot(dx, dy) < 8) return;
      if (!moved) dropZone(true); moved = true; b.classList.add('drag');
      const x = Math.min(Math.max(4, ox + dx), innerWidth - b.offsetWidth - 4), y = Math.min(Math.max(4, oy + dy), innerHeight - b.offsetHeight - 4);
      b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.bottom = 'auto'; dropX.classList.toggle('hot', overDrop(e.clientX, e.clientY)); });
    const up = (e) => { if (!down) return; down = false; b.classList.remove('drag');
      if (moved) { const hide = e && overDrop(e.clientX, e.clientY); dropZone(false); dropX.classList.remove('hot');
        if (hide) { S[posKey] = null; place(); setBubbleHidden(hiddenKey, true); onHide && onHide(true); return; }
        const r = b.getBoundingClientRect(); S[posKey] = { x: r.left / innerWidth, y: r.top / innerHeight }; save(); } };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => up(null));
    b.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; return; } onOpen(); });
    b.classList.toggle('hidden', !!S[hiddenKey]);
    return b;
  }
  function setBubbleHidden(key, v) {
    S[key] = !!v; save();
    const map = { dictHidden: '#dict-fab', chatHidden: '#chat-fab' }; const el = $(map[key]); if (el) el.classList.toggle('hidden', !!v);
    window.dispatchEvent(new Event('m1-dict-toggle'));
    toast(v ? `Listo. Lo abres con el botón ${key === 'dictHidden' ? '🔎' : '💬'} de arriba` : 'Botón visible de nuevo 👍');
  }

  /* ---------- UI: feedback sheet, toast, modal, confetti, xp ---------- */
  function sheet({ ok, title, msg, tip, btn = 'Continuar', neutral }) {
    return new Promise(res => {
      let el = $('#sheet'); if (el) el.remove();
      const cls = neutral ? 'neu' : ok ? 'ok' : 'no';
      const ic = mascot('sheet-mra', neutral ? 'point' : ok ? ['wink', 'thumbs', 'celebrate', 'smile'][Math.floor(Math.random() * 4)] : (Math.random() < .5 ? 'think' : 'shrug'));
      el = h(`<div id="sheet" class="sheet ${cls}"><div class="in"><div class="ic">${ic}</div><div class="tx"><h3>${title}</h3>${msg ? `<p>${msg}</p>` : ''}${tip ? `<div class="tipline">💡 ${tip}</div>` : ''}</div><button class="btn ${ok || neutral ? 'k' : 'w'} lg">${btn} →</button></div></div>`);
      document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('show'));
      const go = () => { document.removeEventListener('keydown', kd); el.classList.remove('show'); setTimeout(() => el.remove(), 250); res(); };
      const kd = (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
      setTimeout(() => document.addEventListener('keydown', kd), 300);
      $('button', el).onclick = go; $('button', el).focus({ preventScroll: true });
    });
  }
  const GOOD = ['¡Excelente!', '¡Muy bien!', '¡Perfecto!', '¡Genial!', '¡Así se hace!', '¡Bacano!', '¡Lo lograste!', '¡Súper!'];
  const BAD = ['¡Casi!', 'No te preocupes', 'Sigue intentando', '¡Uy, por poquito!'];
  const good = () => GOOD[Math.floor(Math.random() * GOOD.length)];
  const bad = () => BAD[Math.floor(Math.random() * BAD.length)];
  function toast(msg) { let t = $('#toast'); if (!t) { t = h('<div id="toast" class="toast"></div>'); document.body.appendChild(t); } t.textContent = msg; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2200); }
  function modal(html, opts = {}) {
    const m = h(`<div class="modal"><div class="card">${opts.x ? '<button class="mx" aria-label="Cerrar" title="Cerrar">✕</button>' : ''}${html}</div></div>`); document.body.appendChild(m);
    if (opts.x) m.querySelector('.mx').onclick = () => m.remove();
    m.addEventListener('click', e => { if (e.target === m) m.remove(); }); return m;
  }
  function xpFly(n, x, y) {
    const e = h(`<div class="xpfly">+${n} puntos ⚡</div>`); e.style.left = (x || innerWidth / 2 - 40) + 'px'; e.style.top = (y || innerHeight / 2) + 'px';
    document.body.appendChild(e); setTimeout(() => e.remove(), 1200);
    if (!S.ptsTip) { S.ptsTip = 1; save(); setTimeout(() => toast('⚡ ' + PTS_TIP), 1300); }
  }
  const PTS_TIP = 'Los puntos ⚡ se ganan al completar actividades y retos.';
  const VIB = { ok: [35], bad: [70, 50, 70], win: [40, 60, 40, 60, 160], tap: [12], flip: [18] };
  let fxT = 0;
  function fx9(type) {
    if (S.vib !== false && navigator.vibrate && VIB[type]) { try { navigator.vibrate(VIB[type]); } catch (e) { } }
    if (type !== 'ok' && type !== 'bad' && type !== 'win') return; const now = Date.now(); if (now - fxT < 250) return; fxT = now;
    const st = document.querySelector('.stage'); if (!st) return; const c = type === 'bad' ? 'fx9-bad' : type === 'win' ? 'fx9-win' : 'fx9-ok';
    st.classList.remove('fx9-ok', 'fx9-bad', 'fx9-win'); void st.offsetWidth; st.classList.add(c); setTimeout(() => st.classList.remove(c), 700);
  }
  function confetti(ms = 2500, o = {}) {
    const cv = h('<canvas id="confetti"></canvas>'); document.body.appendChild(cv); const ctx = cv.getContext('2d');
    cv.width = innerWidth; cv.height = innerHeight;
    const cols = o.cols || ['#E3242B', '#0B2A5B', '#ffffff', '#1D5FD1', '#E3242B']; if (o.z) cv.style.zIndex = o.z;
    const P = Array.from({ length: 160 }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * .5, r: 4 + Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)], vx: -2 + Math.random() * 4, vy: 2 + Math.random() * 4, a: Math.random() * 6, va: -.2 + Math.random() * .4 }));
    const t0 = performance.now();
    (function fr(t) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      P.forEach(p => { p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.strokeStyle = '#111'; ctx.lineWidth = 1; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); if (!o.flat) ctx.strokeRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); });
      if (t - t0 < ms) requestAnimationFrame(fr); else cv.remove();
    })(t0);
  }

  /* ---------- Mr. Arrieta: personaje guía con varias expresiones ---------- */
  const MOODS = { happy: 'welcome', welcome: 'welcome', smile: 'smile', thumbs: 'thumbs', wink: 'wink', wow: 'wow', think: 'think', book: 'idea', point: 'point', present: 'present', pointside: 'pointside', celebrate: 'celebrate', shrug: 'shrug', idea: 'idea', watch: 'watch' };
  function mascot(cls = 'mascot bounce', mood = 'thumbs') {
    const m = MOODS[mood] || 'thumbs';
    return `<img class="${cls} mra mra-${m}" src="mra-${m}.webp" alt="Mr. Arrieta" draggable="false">`;
  }
  /* v520 · audios corregidos: se buscan en la raíz y en audio/ y, si no están, suena el audio original del paquete (nunca queda en silencio) */
  function audioSrcs(au) { const L = [], q = '?v=' + (window.MRFIXV || ''), dat = window.AUD && window.AUD[au] ? 'data:audio/mpeg;base64,' + window.AUD[au] : null;
    if (window.MRFIX && window.MRFIX.has(au)) { const r = au + '.mp3' + q, f = 'audio/' + au + '.mp3' + q; if (window.MRFIXB === 'audio/') L.push(f, r); else L.push(r, f); }
    if (dat) L.push(dat); else if (!L.length) L.push('audio/' + au + '.mp3'); return L; }
  function audioSrc(au) { return audioSrcs(au)[0]; }
  function audioEl(au) { const L = audioSrcs(au); let k = 0; const a = new Audio(L[0]); if (window.__mraSlow) { a.playbackRate = 0.75; a.preservesPitch = true; a.webkitPreservesPitch = true; a.defaultPlaybackRate = 0.75; } a.addEventListener('error', () => { if (++k < L.length) { const pr = a.playbackRate, wasPlay = a.__want; a.src = L[k]; a.playbackRate = pr; if (wasPlay) a.play().catch(() => { }); } else { a.__ex = 1; a.dispatchEvent(new Event('mrfail')); } }); const P = a.play.bind(a); a.play = () => { a.__want = 1; return P(); }; return a; }
  // detecta una sola vez dónde quedaron subidos los audios corregidos (raíz o carpeta audio/)
  setTimeout(() => { try { if (!window.MRFIX || window.MRFIXB != null) return; const id = window.MRFIX.values().next().value; window.MRFIXB = ''; fetch(id + '.mp3?v=' + (window.MRFIXV || ''), { method: 'HEAD' }).then(r => { if (!r.ok) return fetch('audio/' + id + '.mp3', { method: 'HEAD' }).then(r2 => { window.MRFIXB = r2.ok ? 'audio/' : ''; }); }).catch(() => { }); } catch (e) { } }, 300);

  // caras reales (fotos) para personajes de juegos — en vez de emojis
  const FACES = { f: ['photo-1615041120825-06917cb5addd', 'photo-1570341395883-6a8e5a601d93', 'photo-1617812191081-2a24e3f30e45', 'photo-1713370572362-35983645f6a7', 'photo-1573497019940-1c28c88b4f3e', 'photo-1541715301255-12a4839b424a', 'photo-1719037108848-685e9e599827', 'photo-1713358586580-d1e172838961'],
    m: ['photo-1536548665027-b96d34a005ae', 'photo-1621624666561-84d0107001dc', 'photo-1623366302587-b38b1ddaefd9', 'photo-1576558656222-ba66febe3dec', 'photo-1640531005390-38bd92755d6a', 'photo-1528892952291-009c663ce843', 'photo-1702034651937-3c3443e6a851', 'photo-1758612897972-dba54225048a'] };
  function face(i, g) { const L = FACES[g === 'm' ? 'm' : g === 'f' ? 'f' : (i % 2 ? 'm' : 'f')]; const id = L[Math.abs(i | 0) % L.length]; return `<img class="rface" src="https://images.unsplash.com/${id}?w=160&h=160&fit=crop&crop=faces&q=80&auto=format" alt="" loading="lazy">`; }
  /* ---------- palabras que no caben en su recuadro (celular): se achica la letra en vez de partir la palabra ---------- */
  (function () {
    const SEL = '.stage button, .stage .opt, .imglbl, .chip, .sb-c, .bb, .ml-b, .wg-c';
    function fitEl(el) {
      if (el.dataset.fit || !el.isConnected || !el.clientWidth) return; el.dataset.fit = '1';
      el.style.overflowWrap = 'normal'; el.style.wordBreak = 'normal'; el.style.hyphens = 'manual';
      let fs = parseFloat(getComputedStyle(el).fontSize) || 16, n = 0;
      while (el.scrollWidth > el.clientWidth + 1 && fs > 11 && n < 14) { fs -= 1; el.style.fontSize = fs + 'px'; n++; }
      if (el.scrollWidth > el.clientWidth + 1) el.style.overflowWrap = 'anywhere';
    }
    let q = false;
    const run = () => { q = false; try { document.querySelectorAll(SEL).forEach(fitEl); } catch (e) { } };
    const sched = () => { if (!q) { q = true; requestAnimationFrame(() => setTimeout(run, 30)); } };
    const start = () => { try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch (e) { } sched(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();
  const WV = (f) => async function () { const W = window.MRAWAVE; W && W.on(); try { return await f.apply(this, arguments); } finally { W && W.off(); } };
  // v516 · SIN RECONOCIMIENTO DE VOZ en lecciones y juegos: solo se detecta que el estudiante habló (nunca «No te escuché» si habló).
  //        Los exámenes y la prueba de clasificación siguen con Azure (listenAsr / recordScoreAsr).
  const tgtClean = (t) => String(t == null ? '' : t).replace(/_{2,}/g, ' ').replace(/[≠→]/g, ' ').replace(/\s+/g, ' ').trim();
  async function voiceOnly(ms, target) {
    if (audBusy()) { try { stop(); } catch (e) { } await sleep(400); }
    const n = target ? target.split(/\s+/).length : 6, maxSpeechMs = Math.min(9000, Math.max(3500, n * 650 + 2500));
    let c; try { c = await AZV.capture({ auto: true, maxMs: Math.max(ms || 0, 7000), maxSpeechMs, waitMs: 7000 }).done; } catch (e) { return { err: 'mic' }; }
    if (c.err) return { err: 'mic' }; if (!c.spoke) return { none: true };
    const w = AZV.toWav(c); if (!w || w.sec < 0.25) return { none: true }; return { ok: true, sec: w.sec };
  }
  async function listenNoAsr(timeoutMs = 8000, opts = {}) { const t = tgtClean(opts.target); const v = await voiceOnly(timeoutMs, t);
    if (v.err) return { alts: [], error: 'not-allowed' }; if (v.none) { srStat('em', 'no-speech'); return { alts: [], error: 'no-speech' }; }
    srStat('ok', 'voz'); return { alts: [t || 'ok'], noAsr: true }; }
  async function recordScoreNoAsr(target, ms, onTick, scorer) { const t = tgtClean(target), t0 = Date.now(), iv = setInterval(() => onTick && onTick(Math.min(1, (Date.now() - t0) / (ms || 5000))), 100);
    let v; try { v = await voiceOnly(ms, t); } finally { clearInterval(iv); onTick && onTick(1); }
    if (v.err) return { url: null, alts: [], score: null, heard: '', error: 'not-allowed' };
    if (v.none) return { url: null, alts: [], score: 0, heard: '', error: 'no-speech' };
    return { url: null, alts: [t || 'ok'], score: 90, heard: t, noAsr: true }; }
  const listenW0 = WV(listenNoAsr), recordScoreW0 = WV(recordScoreNoAsr), recordVoiceW = WV(recordVoice), listenAsrW = WV(listenAz), recordScoreAsrW = WV(recordScore);
  // 🎧 v383: si no se escuchó nada, nunca queda bloqueado: "Intentar otra vez" o "Grábate y escúchate" (se autoevalúa)
  const noHearUI = (target, au) => window.MRVC && MRVC.noHear ? MRVC.noHear({ target, au }) : Promise.resolve('close');
  async function listenW() { const args = arguments; const r = await listenW0.apply(this, args);
    if (r && !r.alts.length && NOHEAR(r.error) && window.MRVC && MRVC.lastCard) { const c = MRVC.lastCard(), t = c && c.querySelector('.vc-say'); const target = t && t.textContent.trim();
      if (target) { const ch = await noHearUI(target, c.dataset.au || ''); if (ch === 'self') { srStat('sf'); return { alts: [target], self: true }; } if (ch === 'retry') return listenW.apply(this, args); } }
    return r; }
  let noHearRun = 0;
  async function recordScoreW(target) { const args = arguments; const r = await recordScoreW0.apply(this, args);
    try { if (r && !r.alts.length && r.score === 0 && NOHEAR(r.error)) { if (++noHearRun >= 2) { noHearRun = 0; window.dispatchEvent(new Event('mra-nohear2')); } } else if (r && r.alts && r.alts.length) noHearRun = 0; } catch (e) { } // v443: 2 veces sin oírlo → aviso de micrófono
    if (r && !r.alts.length && r.score === 0 && NOHEAR(r.error) && target) { const c = window.MRVC && MRVC.lastCard && MRVC.lastCard(); const ch = await noHearUI(String(target), (c && c.dataset.au) || '');
      if (ch === 'self') { srStat('sf'); return Object.assign({}, r, { score: 80, heard: '', self: true }); } if (ch === 'retry') return recordScoreW.apply(this, args); }
    return r; }
  const srSessionW = function (onText, onFatal) { const W = window.MRAWAVE; let off = !W; const o = () => { if (!off) { off = true; W.off(); } }; if (W) W.on(); const S = srSession(onText, function () { o(); return onFatal && onFatal.apply(this, arguments); }); if (!W) return S; if (!S) { o(); return S; }
    const st = S.stop, ab = S.abort; S.stop = function () { o(); return st.apply(S, arguments); }; S.abort = function () { o(); return ab.apply(S, arguments); }; return S; };
  window.M1 = { AZV, face, D, C, MOD, S, $, $$, h, esc, shuffle, sample, sleep, save, touchStreak, addSkill, addWeak, okWeak, skillPct, isUnlocked, finalUnlocked, paceDate, weakParts, reviewMode, revCount, PTS_TIP, hasAccess, progressOpen, lockReason, review, hasProfile, doneCount, totalParts, redeem, codeHash,
    allParts, partById, trackAudio, audioUI, floatStop, recordScore: recordScoreW, recordScoreAsr: recordScoreAsrW, listenAsr: listenAsrW, letterScorer, voiceResult, floatBubble, setBubbleHidden, prevPart, nextPart, partStars, overallPct, imgURL, photo, play, playSeq, loadAudio, stop, sfx, praise, encourage, ageGroup, brand, fbf, get canSR() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext)); }, /* v516: basta con micrófono */ azOn: () => AZV.can(), IOS, MOBILE, listen: listenW, srSession: srSessionW, recordVoice: recordVoiceW,
    norm, words, lev, speechScore, audBusy, freeJudge, readJudge, grammarFix, spellFix, loadDict, sheet, good, bad, toast, modal, xpFly, confetti, mascot, audioSrc, audioSrcs, audioEl };
})();
/* v567 · sombras reales: la sombra se queda en el piso y se achica cuando Mr. Arrieta sube (no se va con él) */
(function () {
  const SEL = 'img.mra,img.ar-hero-mra,img.ar-res-mra,img.ld-load-mra,img.bd-mra,img.db-hero-mra,img.tn-mra';
  function place(img) {
    const sh = img._gsh; if (!sh || !img.isConnected) { if (sh) sh.remove(); return; }
    if (img.offsetParent === null) { sh.style.display = 'none'; return; }
    const cs = getComputedStyle(img); if (!cs.animationName || cs.animationName === 'none') { sh.style.display = 'none'; return; }
    sh.style.display = ''; const pad = parseFloat(cs.paddingBottom) || 0, w = img.offsetWidth * .58;
    sh.style.width = w + 'px'; sh.style.left = (img.offsetLeft + (img.offsetWidth - w) / 2) + 'px'; sh.style.top = (img.offsetTop + img.offsetHeight - 16) + 'px';
    sh.style.animationDuration = cs.animationDuration; sh.classList.toggle('gone', img.classList.contains('fly'));
  }
  function attach(img) {
    if (img._gsh || img.closest('.itl')) return; const cs = getComputedStyle(img); if (!cs.animationName || cs.animationName === 'none') return;
    const p = img.parentElement; if (!p) return; if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
    const sh = document.createElement('span'); sh.className = 'gsh'; img.after(sh); img._gsh = sh; img.classList.add('gsh-on');
    img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; // reinicia juntos: personaje y sombra van al mismo ritmo
    place(img); img.addEventListener('load', () => place(img));
  }
  let L = [];
  function scan() { document.querySelectorAll(SEL).forEach(i => { if (!i._gsh) { attach(i); if (i._gsh) L.push(i); } }); L = L.filter(i => { place(i); return i.isConnected; }); }
  function start() { scan(); new MutationObserver(() => { clearTimeout(start.t); start.t = setTimeout(scan, 60); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); addEventListener('resize', () => L.forEach(place)); setInterval(() => L.forEach(place), 700); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
/* v753 · al escribir en inglés, cualquier apóstrofo del teclado del celular (’ ‘ ʼ ´ ′ ＇…) se convierte en ' para que «didn't» nunca cuente como error */
document.addEventListener('input', (e) => { try { const t = e.target; if (!t || !('value' in t) || t.type === 'password' || t.type === 'email') return; const v = t.value; const n = v.replace(/[’‘`´ʼʹʻʽ′＇ʼ]/g, "'").replace(/​/g, '').replace(/ /g, ' '); if (n !== v) { const p = t.selectionStart; t.value = n; try { t.setSelectionRange(p, p); } catch (x) { } } } catch (x) { } }, true);
