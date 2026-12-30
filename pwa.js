/* 📲 v891 · ETAPA 1 + 2 · mrarrieta.com como app en el celular y el PC (estudiantes, profes y familias)
   - Ventanita «Instala mrarrieta.com»: solo al volver al perfil después de TERMINAR una lección, nunca en medio de otra ventana.
   - Si toca «Ahora no»: vuelve a salir al terminar otra lección, mínimo 2 días después. Máximo 3 veces. Si ya la instaló, nunca más.
   - En iPhone: muestra los 2 pasos (Compartir → Agregar a inicio).
   - En «Mi cuenta»: botón «Instalar la app» siempre disponible (mientras no esté instalada), también después de desinstalarla.
   - Si la instaló y la desinstaló: la ventanita sale UNA sola vez más, 30 días después de desinstalarla (al terminar una lección). Después, nunca más. */
(function () {
  const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } }, del: (k) => { try { localStorage.removeItem(k); } catch (e) { } } };
  const K = { n: 'mra_pwa_n', last: 'mra_pwa_last', les: 'mra_pwa_les', inst: 'mra_pwa_inst', un: 'mra_pwa_un', un1: 'mra_pwa_un1' };
  const DAY = 864e5, UNWAIT = 30 * DAY, MAXN = 3, GAP = 2 * DAY, FRESH = 45 * 60e3;
  const UA = navigator.userAgent || '';
  const IOS = /iphone|ipad|ipod/i.test(UA) || (/macintosh/i.test(UA) && navigator.maxTouchPoints > 1);
  const MOB = IOS || /android|mobile/i.test(UA);
  const standalone = () => { try { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true; } catch (e) { return false; } };
  let bip = null; // evento de instalación (Android / PC con Chrome o Edge)
  try { if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { })); } catch (e) { }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); bip = e;
    // Chrome solo ofrece instalar si la app NO está instalada → si estaba marcada como instalada, la desinstaló
    if (LS.get(K.inst) === '1' && !standalone()) { LS.del(K.inst); LS.set(K.un, String(Date.now())); LS.del(K.un1); }
    refreshAcct();
  });
  window.addEventListener('appinstalled', () => { LS.set(K.inst, '1'); bip = null; close(); refreshAcct(); });
  if (standalone()) LS.set(K.inst, '1');
  const installed = () => standalone() || LS.get(K.inst) === '1';
  const canOffer = () => !installed() && (!!bip || IOS);
  const rowOk = () => student(); // botón en Cuenta: SIEMPRE (si ya la tiene, al tocar le decimos que ya está instalada)
  async function isInst() { if (standalone()) return true; try { if (navigator.getInstalledRelatedApps) { const a = await navigator.getInstalledRelatedApps(); if (a && a.some(x => x.platform === 'webapp')) return true; } } catch (e) { } return false; }

  /* íconos premium (mismo estilo de la plataforma) */
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 22}" height="${w || 22}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    pc: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    dl: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    share: '<path d="M12 3v13"/><path d="m8 7 4-4 4 4"/><path d="M6 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1"/>',
    addsq: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>',
    dots: '<circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/>',
    inst: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 7.5v6M9.5 11l2.5 2.5 2.5-2.5M8 21h8"/>'
  };

  /* ¿terminó una lección hace poco? (la plataforma guarda la hora en que termina cada lección) */
  function lastLessonAt() { let mx = 0; ['mra_m1_progress_v1', 'mra_m2_progress_v1', 'mra_m3_progress_v1', 'mra_m4_progress_v1'].forEach(k => { try { const s = JSON.parse(LS.get(k) || 'null'); const P = s && s.parts; if (P) Object.keys(P).forEach(id => { const r = P[id]; if (r && r.done && +r.at > mx) mx = +r.at; }); } catch (e) { } }); return mx; }
  const student = () => { try { const p = window.MRAP && MRAP.get(); return !!(p && p.type !== 'staff'); } catch (e) { return false; } };
  const busy = () => [...document.querySelectorAll('.modal,.wel-modal,#tour,.ag-modal,[role="dialog"],.pwa-ov,.tp-modal,.tp-ct')].some(e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden');
  const onProfile = () => /(^|\/)(index\.html)?$/.test(location.pathname) && !!document.querySelector('.db');

  function eligible() {
    if (installed() || !student() || !onProfile()) return false;
    if (window.MRAV && (MRAV.wants() || MRAV.shownToday())) return false; // 🔔 v884: una sola ventanita por día (primero la de los avisos)
    const n = +LS.get(K.n) || 0, last = +LS.get(K.last) || 0, les = lastLessonAt(), seen = +LS.get(K.les) || 0, un = +LS.get(K.un) || 0;
    if (!les || les <= seen) return false;           // solo si terminó una lección nueva
    if (Date.now() - les > FRESH) return false;      // … y acaba de terminarla (vuelve de la lección)
    if (un) return !LS.get(K.un1) && Date.now() - un >= UNWAIT; // la desinstaló: una sola vez, 30 días después
    if (n >= MAXN) return false;                     // máximo 3 veces
    if (last && Date.now() - last < GAP) return false; // mínimo 2 días entre una vez y otra
    return true;
  }
  function tryAuto(tries) {
    tries = tries || 0;
    if (!eligible()) return;
    if (!canOffer()) { if (tries < 8) setTimeout(() => tryAuto(tries + 1), 1500); return; } // espera a que el navegador permita instalar
    if (busy() || document.hidden) { if (tries < 40) setTimeout(() => tryAuto(tries + 1), 1500); return; } // nunca encima de otra ventana
    if (LS.get(K.un)) LS.set(K.un1, '1'); else LS.set(K.n, String((+LS.get(K.n) || 0) + 1));
    LS.set(K.last, String(Date.now())); LS.set(K.les, String(lastLessonAt()));
    open(false);
  }

  let ov = null;
  function close() { if (ov) { ov.remove(); ov = null; } }
  function open(fromAcct) {
    if (!fromAcct && (standalone() || installed())) return;
    close();
    const ios = IOS && !bip && !standalone(), dev = MOB ? 'celular' : 'computador';
    ov = document.createElement('div'); ov.className = 'pwa-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div class="pwa-c">
      <button class="pwa-x" aria-label="Cerrar">${SV(IC.x, 18)}</button>
      <div class="pwa-ic"><img src="app-icon-192.png" alt="mrarrieta.com"></div>
      <h3>Instala mrarrieta.com en tu ${dev}</h3>
      <p class="pwa-p">Entra con un toque desde tu ${MOB ? 'pantalla de inicio' : 'escritorio'}, como cualquier app.</p>
      <div class="pwa-bn"><span>${SV(IC.zap, 18)}Entras con un solo toque, sin buscar la página</span><span>${SV(MOB ? IC.phone : IC.pc, 18)}Se abre como app, en pantalla completa</span><span>${SV(IC.bell, 18)}Muy pronto: el aviso de tu lección del día</span></div>
      ${ios ? `<div class="pwa-ios"><b>Así de fácil, en 2 pasos:</b><div class="pwa-st"><i>1</i><span>Toca <b>Compartir</b></span><em>${SV(IC.share, 20)}</em></div><div class="pwa-st"><i>2</i><span>Toca <b>Agregar a inicio</b></span><em>${SV(IC.addsq, 20)}</em></div></div>
        <button class="pwa-go">Entendido</button>` : `<button class="pwa-go">${SV(IC.dl, 18)}Instalar app · gratis</button>`}
      <button class="pwa-no">Ahora no</button></div>`;
    document.body.appendChild(ov);
    const go = ov.querySelector('.pwa-go');
    ov.querySelector('.pwa-x').onclick = close; ov.querySelector('.pwa-no').onclick = close;
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    go.onclick = async () => {
      if (ios) { close(); return; }
      if (await isInst()) return msg(true);
      if (!bip) { go.disabled = true; for (let i = 0; i < 12 && !bip; i++) await new Promise(r => setTimeout(r, 250)); go.disabled = false; } // a veces Chrome tarda un momento
      if (!bip) return msg(false);
      const ev = bip; bip = null;
      try { ev.prompt(); const r = await ev.userChoice; if (r && r.outcome === 'accepted') LS.set(K.inst, '1'); } catch (e) { }
      close(); refreshAcct();
    };
  }

  /* mensaje corto dentro de la misma ventanita: ya instalada / intenta en unos minutos */
  function msg(ok) {
    if (!ov) return; const c = ov.querySelector('.pwa-c'); const where = MOB ? 'pantalla de inicio' : 'escritorio';
    c.innerHTML = `<button class="pwa-x" aria-label="Cerrar">${SV(IC.x, 18)}</button><div class="pwa-ic"><img src="app-icon-192.png" alt="mrarrieta.com"></div>
      <h3>${ok ? 'Ya tienes la app instalada' : 'Tu app está casi lista'}</h3>
      <p class="pwa-p">${ok ? `Búscala en tu ${where} como <b>mrarrieta</b>.` : `Tu ${MOB ? 'celular' : 'computador'} está preparando la instalación. Vuelve a tocar <b>Instalar la app</b> en unos minutos.`}</p>
      <button class="pwa-go">${ok ? SV(IC.ok, 18) : ''}Listo</button>`;
    c.querySelector('.pwa-x').onclick = close; c.querySelector('.pwa-go').onclick = close;
  }

  /* «Mi cuenta» → fila «Instalar la app» (solo si se puede instalar y aún no está instalada) */
  function refreshAcct() {
    const sec = document.querySelector('.pg[data-pgk="me"]'); if (!sec) return;
    let row = sec.querySelector('.pwa-row'); const show = rowOk();
    if (!show) { if (row) row.remove(); return; }
    if (row) return;
    let box = sec.querySelector('.pg-rows'); if (!box) { box = document.createElement('div'); box.className = 'card pg-rows'; sec.appendChild(box); }
    row = document.createElement('button'); row.className = 'pg-row pwa-row'; row.type = 'button';
    row.innerHTML = `<i>${SV(MOB ? IC.phone : IC.pc, 20)}</i><span><b>Instalar la app</b><small>Ten mrarrieta.com en tu ${MOB ? 'pantalla de inicio' : 'escritorio'}</small></span>${window.MRI ? MRI('chev', 'pg-ar') : ''}`;
    row.onclick = (e) => { e.preventDefault(); e.stopPropagation(); open(true); };
    box.insertBefore(row, box.firstChild);
  }
  let mq = 0; try { new MutationObserver(() => { if (mq) return; mq = setTimeout(() => { mq = 0; if (!document.querySelector('.pg[data-pgk="me"] .pwa-row') && rowOk()) refreshAcct(); }, 400); }).observe(document.body || document.documentElement, { childList: true, subtree: true }); } catch (e) { }
  window.addEventListener('load', () => setTimeout(() => { refreshAcct(); tryAuto(0); }, 2500));

  /* =====================================================================
     🔔 v884 · ETAPA 2 · AVISOS AL CELULAR Y AL PC
     - Al volver al perfil después de TERMINAR una lección (la primera vez que el aparato lo permite):
       «¿A qué hora te aviso para practicar?» → el celular pide permiso → listo. Si dice «Ahora no», no se vuelve a preguntar.
     - Ese día NO sale la ventanita de instalar la app (una sola ventanita por día).
     - Cuenta → «Mis recordatorios»: activar/apagar y cambiar la hora.
     - ¿De quién es el celular?: si otra persona entra en este aparato, los avisos siguen siendo del dueño,
       salvo que la otra persona toque «Sí, es mi celular». Cerrar sesión NO apaga los avisos.
     - iPhone: solo funciona con la app instalada (abierta desde la pantalla de inicio).
     ===================================================================== */
  const AV = { tok: 'mra_av_tok', asked: 'mra_av_asked', day: 'mra_av_day', les: 'mra_av_les', vapid: 'mra_av_vapid', skip: 'mra_av_skip_' };
  const FB_CFG = { apiKey: 'AIzaSyDd8s84rxw7DCSI9O8V1Ck1lCOdtOHGUzM', authDomain: 'mrarrieta-d0895.firebaseapp.com', projectId: 'mrarrieta-d0895', storageBucket: 'mrarrieta-d0895.firebasestorage.app', messagingSenderId: '96691217983', appId: '1:96691217983:web:20d9be9ee81c15461cba8a' };
  const FB_V = '10.14.1';
  // v886: la hora lleva minutos → "HH:MM" (de 6:00 a. m. a 8:59 p. m.)
  const hNorm = (h) => { const m = String(h === undefined || h === null ? '' : h).match(/^(\d{1,2})(?::(\d{1,2}))?$/); if (!m) return '18:00'; let H = Math.min(20, Math.max(6, +m[1])), M = Math.min(59, +(m[2] || 0)); return String(H).padStart(2, '0') + ':' + String(M).padStart(2, '0'); };
  const hLabel = (h) => { const [H, M] = hNorm(h).split(':').map(Number); return (H === 12 && !M) ? '12:00 m.' : ((H > 12 ? H - 12 : H) + ':' + String(M).padStart(2, '0') + ' ' + (H < 12 ? 'a. m.' : 'p. m.')); };
  const hPart = (h) => { const H = +hNorm(h).split(':')[0]; return H < 12 ? 'Mañana' : H < 14 ? 'Mediodía' : H < 19 ? 'Tarde' : 'Noche'; };
  const dev = MOB ? 'celular' : 'computador';
  const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const avSupported = () => { try { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && window.isSecureContext !== false; } catch (e) { return false; } };
  const perm = () => { try { return Notification.permission; } catch (e) { return 'denied'; } };
  // v891 · también en el portal de profes y en el portal familiar
  const ROLE = /profesores\.html/.test(location.pathname) ? 'teacher' : /familia\.html/.test(location.pathname) ? 'family' : 'student';
  const tSess = () => { try { return JSON.parse(sessionStorage.getItem('mra_tp_session') || 'null'); } catch (e) { return null; } };
  const fCode = () => LS.get('mra_fam') || '';
  const stCode = () => { try { return window.MRAC && MRAC.code ? MRAC.code() : ''; } catch (e) { return ''; } };
  const myCode = () => ROLE === 'teacher' ? ((tSess() || {}).tcode ? 'T:' + tSess().tcode : '') : ROLE === 'family' ? (fCode() ? 'F:' + fCode() : '') : stCode();
  const auth = () => ROLE === 'teacher' ? { tcode: (tSess() || {}).tcode, pin: (tSess() || {}).pin } : ROLE === 'family' ? { fcode: fCode() } : { code: stCode() };
  const logged = () => ROLE === 'teacher' ? !!(tSess() && document.querySelector('.tp-dd')) : ROLE === 'family' ? !!(fCode() && document.querySelector('.fm-al')) : student();
  const DID = (() => { let d = LS.get('mra_av_did'); if (!d) { d = 'd' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); LS.set('mra_av_did', d); } return d; })(); // 1 aviso por aparato
  const api = (a, d) => window.MRAC && MRAC.call ? MRAC.call(a, Object.assign(auth(), { did: DID }, d || {})) : Promise.resolve({ ok: false, err: 'offline' });
  IC.up = '<path d="m6 15 6-6 6 6"/>'; IC.dn = '<path d="m6 9 6 6 6-6"/>';
  IC.clock = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
  IC.bell = '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>';
  IC.ok = IC.ok || '<path d="M20 6 9 17l-5-5"/>';
  (function css() {
    if (document.getElementById('av-css')) return; const st = document.createElement('style'); st.id = 'av-css';
    st.textContent = '.av-ib{width:60px;height:60px;border-radius:50%;background:#fdeced;color:#E3242B;display:flex;align-items:center;justify-content:center;margin:2px auto 12px}'
      + '.av-chs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 14px}.av-chs button{border:1px solid #dfe5ef;border-radius:14px;background:#fff;padding:9px 4px;font:inherit;font-size:15px;font-weight:800;color:#0B2A5B;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer}.av-chs button small{font-weight:700;color:#41506e;font-size:12px}.av-chs button.on{border-color:#0B2A5B;background:#eaf0fa}'
      + '.av-set{display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid #e6ebf2;border-radius:14px;padding:12px 14px;margin:0 0 10px;text-align:left;font-size:15px;font-weight:800}.av-set small{display:block;font-weight:700;color:#41506e;font-size:12.5px;margin-top:2px}'
      + '.av-tg{position:relative;width:48px;height:28px;flex:none;border:0;border-radius:14px;background:#cfd7e4;cursor:pointer;transition:background .2s}.av-tg:after{content:"";position:absolute;left:4px;top:4px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .2s}.av-tg.on{background:#16a34a}.av-tg.on:after{left:24px}'
      + '.av-hset{display:block}.av-tp{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:8px}.av-col{display:flex;flex-direction:column;align-items:center;gap:4px}.av-col b{width:60px;height:46px;border:1px solid #0B2A5B;border-radius:12px;background:#eaf0fa;display:flex;align-items:center;justify-content:center;font-size:23px;font-weight:800;color:#0B2A5B}'
      + '.av-ar{width:42px;height:28px;border:0;border-radius:9px;background:#f1f4f9;color:#0B2A5B;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.av-ar:active{background:#dfe6f1}.av-dots{font-size:23px;font-weight:800}'
      + '.av-ap{display:flex;flex-direction:column;gap:6px;margin-left:6px}.av-ap button{border:1px solid #dfe5ef;border-radius:10px;padding:7px 10px;font:inherit;font-size:14px;font-weight:800;background:#fff;color:#0B2A5B;cursor:pointer;white-space:nowrap}.av-ap button.on{background:#0B2A5B;color:#fff;border-color:#0B2A5B}'
      + '@media (max-height:720px){.av-rec .pwa-c{padding:14px 16px 10px}.av-rec .av-ib{width:42px;height:42px;margin-bottom:6px}.av-rec .av-ib svg{width:22px;height:22px}.av-rec h3{font-size:18px;margin-bottom:8px}.av-rec .av-set{padding:8px 12px;margin-bottom:8px}.av-rec .av-col b{width:52px;height:38px;font-size:20px}.av-rec .av-ar{height:22px}.av-rec .av-tp{margin-top:4px}.av-rec .av-st{margin-bottom:8px}.av-rec .pwa-go{padding:11px}.av-rec .pwa-no{margin-top:4px}}'
      + '.av-st{display:flex;align-items:center;justify-content:center;gap:6px;font-size:13.5px;font-weight:800;margin:2px 0 12px}.av-st.ok{color:#16a34a}.av-st.off{color:#6b778c}.av-st.bad{color:#E3242B}'
      + '.av-toast{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9100;max-width:calc(100vw - 32px);background:#0B2A5B;color:#fff;border-radius:14px;padding:12px 16px;font-weight:800;font-size:14px;text-align:center;box-shadow:0 10px 24px rgba(0,0,0,.25);animation:pwaUp .3s ease}';
    (document.head || document.documentElement).appendChild(st);
  })();
  function toast(t) { try { const x = document.createElement('div'); x.className = 'av-toast'; x.textContent = t; document.body.appendChild(x); setTimeout(() => x.remove(), 3800); } catch (e) { } }

  /* token del aparato (Firebase) */
  let fbm = null;
  async function vapid() { let v = LS.get(AV.vapid); if (v) return v; const r = await api('avCfg'); if (r && r.ok && r.vapid) { LS.set(AV.vapid, r.vapid); return r.vapid; } throw new Error('vapid'); }
  async function getTok() {
    const reg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready;
    if (!fbm) { const A = await import('https://www.gstatic.com/firebasejs/' + FB_V + '/firebase-app.js'); const M = await import('https://www.gstatic.com/firebasejs/' + FB_V + '/firebase-messaging.js'); fbm = { M, m: M.getMessaging(A.initializeApp(FB_CFG, 'mra')) }; }
    const vk = await vapid(); let t = '';
    try { t = await fbm.M.getToken(fbm.m, { vapidKey: vk, serviceWorkerRegistration: reg }); }
    catch (e1) { // v887: si el celular tenía una suscripción vieja o falló el servicio de avisos, se limpia y se intenta una vez más
      try { const sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (x) { }
      await new Promise(r => setTimeout(r, 1200));
      t = await fbm.M.getToken(fbm.m, { vapidKey: vk, serviceWorkerRegistration: reg });
    }
    if (t) LS.set(AV.tok, t); return t || '';
  }
  // pide permiso (dentro del toque del estudiante) y registra el aparato. Devuelve: {ok} | {other} | {denied} | {err}
  async function enable(hour, claim) {
    if (!avSupported()) return { err: 'nosup' };
    let p = perm(); if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) { p = 'denied'; } }
    if (p !== 'granted') return { denied: true };
    let t = ''; try { t = await getTok(); } catch (e) { return { err: 'token · ' + String(e && (e.name ? e.name + ': ' : '') + (e.message || e.code) || e).slice(0, 90) }; }
    if (!t) return { err: 'token' };
    const r = await api('avReg', { token: t, hour, claim: !!claim, dev: (IOS ? 'iPhone' : MOB ? 'Android' : 'PC') + (standalone() ? ' · app' : '') });
    if (!r || !r.ok) return { err: r && r.err || 'net' };
    return r.other ? { other: r.other } : { ok: true, hour: r.hour };
  }

  let avOv = null;
  function avClose() { if (avOv) { avOv.remove(); avOv = null; } }
  function sheet(html, cls) { avClose(); avOv = document.createElement('div'); avOv.className = 'pwa-ov ' + (cls || ''); avOv.setAttribute('role', 'dialog'); avOv.setAttribute('aria-modal', 'true'); avOv.innerHTML = '<div class="pwa-c">' + html + '</div>'; document.body.appendChild(avOv); avOv.addEventListener('click', (e) => { if (e.target === avOv) avClose(); }); const x = avOv.querySelector('.pwa-x'); if (x) x.onclick = avClose; return avOv.querySelector('.pwa-c'); }
  const bellTop = () => '<button class="pwa-x" aria-label="Cerrar">' + SV(IC.x, 18) + '</button><div class="av-ib">' + SV(IC.bell, 28) + '</div>';

  /* ¿De quién es el celular? */
  function ownerAsk(other, hour) {
    const c = sheet(bellTop() + '<h3>¿Quieres recibir tus avisos en este ' + dev + '?</h3><p class="pwa-p">Los avisos de <b>' + esc(other) + '</b> dejarán de llegar aquí.</p><button class="pwa-go av-yes">' + SV(MOB ? IC.phone : IC.pc, 18) + 'Sí, es mi ' + dev + '</button><button class="pwa-no av-no">No, solo estoy de paso</button>', 'av-own');
    c.querySelector('.av-no').onclick = () => { LS.set(AV.skip + myCode().toUpperCase(), '1'); avClose(); };
    c.querySelector('.av-yes').onclick = async (e) => { e.target.disabled = true; const r = await enable(hour || '18:00', true); avClose(); if (r.ok) { AVON = true; LS.set(AV.asked, '1'); dotPaint(); const pa = document.getElementById('pt-av'); if (pa && pa.offsetParent) avPage(pa); toast('Listo. Te avisaré a las ' + hLabel(r.hour || hour || '18:00')); } /* v894: la página Avisos y el puntito se actualizan al momento */ else toast('No se pudo activar. Inténtalo en el botón «Avisos».'); };
  }
  const esc = (s) => String(s || '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  /* 1) Al terminar la lección: «¿A qué hora te aviso para practicar?» */
  function avWants() {
    if (!avSupported() || perm() !== 'default' || LS.get(AV.asked) || !student() || !onProfile()) return false;
    const les = lastLessonAt(); return !!les && Date.now() - les <= FRESH && les > (+LS.get(AV.les) || 0);
  }
  function askCard() {
    LS.set(AV.asked, '1'); LS.set(AV.day, todayISO()); LS.set(AV.les, String(lastLessonAt()));
    let h = '18:00';
    const c = sheet(bellTop() + '<h3>¿A qué hora te aviso para practicar?</h3><p class="pwa-p">Te mando un aviso corto a tu ' + dev + ', solo los días que no hayas practicado.</p>'
      + '<div class="av-chs">' + ['07:00', '12:00', '18:00', '20:00'].map(x => '<button type="button" data-h="' + x + '"' + (x === h ? ' class="on"' : '') + '>' + hLabel(x) + '<small>' + hPart(x) + '</small></button>').join('') + '</div>'
      + '<button class="pwa-go av-yes">' + SV(IC.bell, 18) + 'Sí, avísame</button><button class="pwa-no av-no">Ahora no</button>', 'av-ask');
    c.querySelectorAll('.av-chs button').forEach(b => b.onclick = () => { h = b.dataset.h; c.querySelectorAll('.av-chs button').forEach(x => x.classList.toggle('on', x === b)); });
    c.querySelector('.av-no').onclick = avClose;
    c.querySelector('.av-yes').onclick = async (e) => {
      e.target.disabled = true; const r = await enable(h, false);
      if (r.other) return ownerAsk(r.other, h);
      avClose();
      if (r.ok) toast('Listo. Te avisaré a las ' + hLabel(r.hour || h) + ', solo los días que no practiques.');
      else if (r.denied) toast('Sin problema. Puedes activarlos cuando quieras en el botón «Avisos».');
      else toast('No se pudo activar ahora. Inténtalo en el botón «Avisos». (' + (r.err || '?') + ')');
    };
  }
  function avAuto(tries) {
    tries = tries || 0; if (!avWants()) return;
    if (busy() || document.hidden) { if (tries < 40) setTimeout(() => avAuto(tries + 1), 1500); return; }
    askCard();
  }

  /* 2) Al entrar: si este aparato tiene avisos de OTRA persona → «¿Quieres recibir tus avisos en este celular?» */
  async function ownerCheck(tries) {
    tries = tries || 0;
    if (!avSupported() || perm() !== 'granted' || !LS.get(AV.tok) || !logged() || !myCode()) return;
    if (LS.get(AV.skip + myCode().toUpperCase())) return;
    const old = LS.get(AV.tok); let t = old; try { t = await getTok() || old; } catch (e) { }
    if (t !== old) await api('avMove', { token: t, prev: old }); // el navegador renovó el token: el aparato sigue siendo del mismo dueño
    const r = await api('avGet', { token: t }); if (!r || !r.ok) return;
    if (r.has && !r.mine && r.on) {
      const go = (k) => { if (busy() || document.hidden) { if (k < 40) setTimeout(() => go(k + 1), 1500); return; } ownerAsk(r.other, '18:00'); };
      go(0);
    }
  }

  /* 3) el botón «Avisos» */
  async function recModal() {
    const head = bellTop() + '<h3>Aviso de tu lección</h3>';
    if (!avSupported()) {
      const c = sheet(head + '<p class="pwa-p">' + (IOS ? 'En iPhone los avisos funcionan con la app instalada. Ve a <b>Cuenta → Instalar la app</b> y ábrela desde tu pantalla de inicio.' : 'Este navegador no permite avisos. Ábrela en <b>Chrome</b> para recibirlos.') + '</p><button class="pwa-go">Entendido</button>', 'av-rec');
      c.querySelector('.pwa-go').onclick = avClose; return;
    }
    if (perm() === 'denied') {
      const c = sheet(head + '<p class="pwa-p">Los avisos están <b>bloqueados</b> en este ' + (MOB ? 'celular' : 'navegador') + '. Para activarlos toca el <b>candado</b> junto a la dirección de la página → <b>Permisos</b> → <b>Notificaciones</b> → <b>Permitir</b>, y vuelve aquí.</p><button class="pwa-go">Entendido</button>', 'av-rec');
      c.querySelector('.pwa-go').onclick = avClose; return;
    }
    const c = sheet(head + '<p class="pwa-p">Cargando…</p>', 'av-rec');
    let st = { has: false, mine: false, on: false, hour: '18:00', other: '' };
    if (perm() === 'granted' && LS.get(AV.tok)) { const r = await api('avGet', { token: LS.get(AV.tok) }); if (r && r.ok) st = Object.assign(st, r); }
    if (!avOv) return;
    if (st.has && !st.mine && st.on) {
      c.innerHTML = head + '<p class="pwa-p">Este ' + dev + ' recibe los avisos de <b>' + esc(st.other) + '</b>.</p><button class="pwa-go av-claim">' + SV(MOB ? IC.phone : IC.pc, 18) + 'Recibir mis avisos aquí</button><button class="pwa-no av-cl">Cerrar</button>';
      c.querySelector('.pwa-x').onclick = avClose; c.querySelector('.av-cl').onclick = avClose;
      c.querySelector('.av-claim').onclick = async (e) => { e.target.disabled = true; const r = await enable('18:00', true); avClose(); toast(r.ok ? 'Listo. Ahora los avisos de este ' + dev + ' son tuyos.' : 'No se pudo cambiar. Inténtalo de nuevo.'); };
      return;
    }
    let on = !!(st.mine && st.on); const hm = hNorm(st.hour || '18:00').split(':').map(Number); let H = hm[0], M = hm[1];
    // v888: selector propio (flechas) dentro de la ventana: hora 1–12, minutos de 5 en 5, a. m. / p. m.
    const col = (k, v) => '<div class="av-col"><button type="button" class="av-ar" data-k="' + k + '" data-d="1" aria-label="Subir">' + SV(IC.up, 18) + '</button><b class="av-' + k + '">' + v + '</b><button type="button" class="av-ar" data-k="' + k + '" data-d="-1" aria-label="Bajar">' + SV(IC.dn, 18) + '</button></div>';
    c.innerHTML = head
      + '<div class="av-set"><span>Aviso de mi lección<small>En este ' + dev + '</small></span><button type="button" class="av-tg' + (on ? ' on' : '') + '" aria-label="Activar avisos"></button></div>'
      + '<div class="av-set av-hset"><span>Hora del aviso<small>Lunes a sábado</small></span><div class="av-tp">' + col('h', H % 12 || 12) + '<span class="av-dots">:</span>' + col('m', String(M).padStart(2, '0'))
      + '<div class="av-ap"><button type="button" data-ap="am"' + (H < 12 ? ' class="on"' : '') + '>a. m.</button><button type="button" data-ap="pm"' + (H >= 12 ? ' class="on"' : '') + '>p. m.</button></div></div></div>'
      + '<div class="av-st ' + (on ? 'ok' : 'off') + '">' + (on ? SV(IC.ok, 16) + 'Activos en este ' + dev : 'Apagados en este ' + dev) + '</div>'
      + '<button class="pwa-go av-save">Guardar</button><button class="pwa-no av-cl">Cerrar</button>';
    c.querySelector('.pwa-x').onclick = avClose; c.querySelector('.av-cl').onclick = avClose;
    const tg = c.querySelector('.av-tg');
    tg.onclick = () => { on = !on; tg.classList.toggle('on', on); };
    const paint = () => { c.querySelector('.av-h').textContent = H % 12 || 12; c.querySelector('.av-m').textContent = String(M).padStart(2, '0'); c.querySelectorAll('.av-ap button').forEach(b => b.classList.toggle('on', (b.dataset.ap === 'pm') === (H >= 12))); };
    c.querySelectorAll('.av-ar').forEach(b => b.onclick = () => {
      const d = +b.dataset.d;
      if (b.dataset.k === 'h') { const pm = H >= 12; let h12 = (H % 12 || 12) + d; if (h12 > 12) h12 = 1; if (h12 < 1) h12 = 12; H = (h12 % 12) + (pm ? 12 : 0); }
      else { M = d > 0 ? (Math.floor(M / 5) * 5 + 5) % 60 : ((Math.ceil(M / 5) * 5 - 5) + 60) % 60; }
      paint();
    });
    c.querySelectorAll('.av-ap button').forEach(b => b.onclick = () => { const pm = b.dataset.ap === 'pm'; if (pm && H < 12) H += 12; if (!pm && H >= 12) H -= 12; paint(); });
    c.querySelector('.av-save').onclick = async (e) => {
      if (H < 6 || H > 20) { const w = c.querySelector('.av-st'); w.className = 'av-st bad'; w.textContent = 'Elige una hora entre 6:00 a. m. y 8:59 p. m.'; return; } // aviso dentro de la ventana (no tapa nada)
      const h = String(H).padStart(2, '0') + ':' + String(M).padStart(2, '0');
      e.target.disabled = true; LS.set(AV.asked, '1'); let r;
      if (on && !(st.has && st.mine)) { r = await enable(h, false); if (r.other) return ownerAsk(r.other, h); avClose(); toast(r.ok ? 'Listo. Te avisaré a las ' + hLabel(h) : r.denied ? 'Debes tocar «Permitir» para recibir los avisos.' : 'No se pudo activar. Inténtalo de nuevo. (' + (r.err || '?') + ')'); return; }
      if (st.has && st.mine) { r = await api('avSet', { token: LS.get(AV.tok), on, hour: h }); avClose(); toast(r && r.ok ? (on ? 'Guardado. Te avisaré a las ' + hLabel(h) : 'Listo. Apagaste los avisos en este ' + dev + '.') : 'No se pudo guardar. Inténtalo de nuevo.'); return; }
      avClose();
    };
  }
  function recRow() { return; /* v891: «Mis recordatorios» ya no va en Cuenta: todo está en el botón «Avisos» */
    const sec = document.querySelector('.pg[data-pgk="me"]'); if (!sec || !student() || sec.querySelector('.av-row')) return;
    const box = sec.querySelector('.pg-rows'); if (!box) return;
    const row = document.createElement('button'); row.className = 'pg-row av-row'; row.type = 'button';
    row.innerHTML = '<i>' + SV(IC.bell, 20) + '</i><span><b>Mis recordatorios</b><small>El aviso de tu lección del día</small></span>' + (window.MRI ? MRI('chev', 'pg-ar') : '');
    row.onclick = (e) => { e.preventDefault(); e.stopPropagation(); recModal(); };
    const pr = box.querySelector('.pwa-row'); box.insertBefore(row, pr ? pr.nextSibling : box.firstChild);
  }
  let aq = 0, chk = ''; const ownerSoon = () => { const c = myCode(); if (c && c !== chk && logged()) { chk = c; setTimeout(() => ownerCheck(0), 2500); } }; // también al iniciar sesión (sin recargar la página)
  try { new MutationObserver(() => { if (aq) return; aq = setTimeout(() => { aq = 0; recRow(); ownerSoon(); }, 450); }).observe(document.body || document.documentElement, { childList: true, subtree: true }); } catch (e) { }
  window.addEventListener('load', () => { setTimeout(() => { recRow(); avAuto(0); }, 2000); setTimeout(ownerSoon, 2500); });
  /* =====================================================================
     🔔 v891 · BOTÓN «AVISOS» (estudiantes: menú de abajo / menú del PC) · PROFES (obligatorio) · FAMILIAS
     - Un solo botón «Activar avisos». Puntito rojo mientras no estén activos en este aparato.
     - iPhone: muestra solo los 3 pasos de iPhone (Apple exige la app instalada).
     - PC: todo centrado, en 2 columnas.
     ===================================================================== */
  IC.cal = '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'; IC.vid = '<path d="m22 8-6 4 6 4V8z"/><rect width="14" height="12" x="2" y="6" rx="2"/>';
  IC.msg = '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'; IC.xc = '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>';
  IC.book = '<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>'; IC.card = '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>';
  IC.okc = '<circle cx="12" cy="12" r="10"/><path d="m8 12.5 3 3 5-6"/>'; IC.gift = '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>';
  IC.heart = '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>'; IC.tclock = '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>';
  IC.app = '<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M12 18h.01"/>'; IC.lock = '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>';
  (function css2() {
    if (document.getElementById('av-css2')) return; const st = document.createElement('style'); st.id = 'av-css2';
    st.textContent = '.wrap.db[data-pg="av"] .pg[data-pgk="av"]{display:block}.sd-tab button[data-st="av"],.db-pgnav button[data-pg="av"]{position:relative}.sd-tab .av-dot,.db-pgnav .av-dot{position:absolute;top:4px;left:calc(50% + 6px);width:10px;height:10px;border-radius:50%;background:#E11D2A;border:2px solid #fff}'
      + '.db-pgnav .av-dot{left:24px;top:4px}'
      + '.avp{max-width:620px;margin:0 auto;text-align:center}.avp h2{margin:0 0 12px;font-size:23px;color:#0B2A5B;text-align:center}.avp-c{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 16px;text-align:center;margin:0 0 12px}'
      + '.avp-c b.t{display:block;font-size:17px;color:#0B2A5B;margin-bottom:2px}.avp-c p{margin:0 0 10px;font-size:14px;color:#41506e}.avp-go{width:100%;border:0;border-radius:13px;padding:12px;background:#E11D2A;color:#fff;font:inherit;font-weight:800;font-size:15.5px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer}'
      + '.avp-on{display:flex;align-items:center;justify-content:center;gap:8px;padding:10px;border-radius:14px;background:#E7F6EC;border:1px solid #86D19E;color:#166534;font-weight:800;font-size:15px;margin:0 0 12px}'
      + '.avp-h{font-weight:800;font-size:13.5px;color:#64748b;margin:2px 0 8px}.avp-l{display:grid;gap:6px}.avp-i{display:flex;gap:11px;align-items:center;padding:8px 11px;border-radius:13px;background:#fff;border:1px solid #e2e8f0;text-align:left}'
      + '.avp-i>i{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center}.avp-i b{display:block;font-size:14.5px;color:#0B2A5B}.avp-i small{display:block;font-size:13px;color:#64748b;line-height:1.3}'
      + '.avp-off{display:block;margin:12px auto 0;border:0;background:none;color:#64748b;font:inherit;font-weight:700;font-size:14px;text-decoration:underline;cursor:pointer}'
      + '.avp-st{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:12px;background:#F8FAFD;border:1px solid #e2e8f0;text-align:left;margin:0 0 7px}.avp-st>i{flex:none;width:26px;height:26px;border-radius:50%;background:#0B2A5B;color:#fff;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:13px}.avp-st span{flex:1;font-size:14px;color:#0B2A5B}.avp-st em{color:#1D4ED8;display:flex}'
      + '@media(min-width:900px){.avp-l{grid-template-columns:1fr 1fr;gap:10px}.avp-i{flex-direction:column;justify-content:center;text-align:center;gap:6px;padding:12px}}'
      + '@media(min-width:900px){.avp{max-width:860px}.avp h2{margin-bottom:10px}.avp .avp-on{max-width:620px;margin-left:auto;margin-right:auto}.avp .avp-l{display:flex;flex-wrap:wrap;justify-content:center}.avp .avp-l>.avp-i{flex:0 0 calc((100% - 20px) / 3);box-sizing:border-box;padding:12px 10px}}' /* v893: PC en 3 columnas, todo a la vista */
      + '@media(max-width:899px){.avp .avp-l{grid-template-columns:1fr 1fr;gap:8px}.avp .avp-i{flex-direction:column;justify-content:center;text-align:center;gap:5px;padding:10px 6px}.avp .avp-i b{font-size:13.5px;line-height:1.25}.avp .avp-i small{font-size:12px}}'
      + '.avm .pwa-c{max-width:520px}.avm .avp-l{margin:0 0 12px}.avm .avp-i{padding:7px 10px}.avm .avp-i>i{width:30px;height:30px}.avm h3{margin-bottom:4px}'
      + '@media(max-height:700px){.avm .pwa-c{padding:12px 14px 10px}.avm .av-ib{width:40px;height:40px;margin-bottom:4px}.avm .avp-i small{display:none}}'
      + '.tp-mi.av-tmi small.on{color:#166534;font-weight:800}';
    (document.head || document.documentElement).appendChild(st);
  })();
  const cols = { b: '#1D4ED8', r: '#E11D2A', t: '#0F766E', v: '#7C3AED', g: '#16a34a', o: '#B45309' };
  const item = (ic, c, t, s) => '<div class="avp-i"><i style="background:' + cols[c] + '1a;color:' + cols[c] + '">' + SV(IC[ic], 18) + '</i><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span></div>';
  const iosSteps = (n3) => '<div class="avp-st"><i>1</i><span>Toca <b>Compartir</b> (abajo en Safari)</span><em>' + SV(IC.share, 20) + '</em></div><div class="avp-st"><i>2</i><span>Toca <b>Agregar a inicio</b></span><em>' + SV(IC.addsq, 20) + '</em></div>' + (n3 ? '<div class="avp-st"><i>3</i><span>Abre <b>mrarrieta</b> desde tu pantalla de inicio y toca <b>Activar avisos</b></span><em>' + SV(IC.app, 20) + '</em></div>' : '');
  const needInstall = () => IOS && !standalone();
  let AVON = null; // ¿avisos activos en este aparato? (null = aún no se sabe)
  async function avState() {
    if (!avSupported() || perm() !== 'granted' || !LS.get(AV.tok)) { AVON = false; return AVON; }
    const r = await api('avGet', { token: LS.get(AV.tok) }); AVON = !!(r && r.ok && r.has && r.mine && r.on); if (AVON && r.hour) LS.set('mra_av_hour', r.hour); return AVON;
  }
  function dotPaint() { document.querySelectorAll('.sd-tab button[data-st="av"], .db-pgnav button[data-pg="av"]').forEach(b => { let d = b.querySelector('.av-dot'); if (AVON === false) { if (!d) { d = document.createElement('i'); d.className = 'av-dot'; b.appendChild(d); } } else if (d) d.remove(); }); }
  async function turnOn(btn) {
    if (btn) btn.disabled = true; const r = await enable(LS.get('mra_av_hour') || '18:00', false); if (btn) btn.disabled = false;
    if (r.other) { ownerAsk(r.other, '18:00'); return false; }
    if (r.ok) { AVON = true; LS.set(AV.asked, '1'); dotPaint(); toast('Listo. Tus avisos quedaron activados en este ' + dev + '.'); return true; }
    toast(r.denied ? 'Debes tocar «Permitir» para recibir los avisos.' : 'No se pudo activar. Inténtalo de nuevo.'); return false;
  }
  /* lista de avisos según el plan (estudiantes) */
  function planList() {
    let eff = 'free', trial = false; try { const pl = MRAP.plan(); eff = pl.eff || 'free'; trial = !!(MRAP.isTrial && MRAP.isTrial()); } catch (e) { }
    const minor = document.body.classList.contains('ag-kids') || document.body.classList.contains('ag-teens');
    const L = [];
    if (trial || eff === 'free') { L.push(['okc', 'b', 'Confirma tu clase gratis', 'Un toque para confirmarla'], ['vid', 'b', 'Tu clase empieza en 30 minutos', 'Tu clase gratis con el profe'], ['xc', 'o', 'El profe canceló tu clase', 'Te mostramos otros horarios'], ['msg', 'v', 'El profe te escribió', 'Lo lees en la plataforma'], ['book', 'r', 'Tu lección de hoy te espera', 'Solo si no has practicado']); if (!minor) L.push(['gift', 't', 'Tu acceso gratis termina', 'Elige tu plan y sigue']); }
    else if (eff === 'premium') { L.push(['vid', 'b', 'Tu clase empieza en 30 minutos', '30 minutos antes de cada clase'], ['xc', 'o', 'El profe canceló tu clase', 'La clase vuelve a tu saldo'], ['msg', 'v', 'El profe te escribió', 'Lo lees en la plataforma'], ['book', 'r', 'Tu lección de hoy te espera', 'Solo si no has practicado']); if (!minor) L.push(['card', 't', 'Tu plan vence mañana', 'También el día que vence'], ['okc', 'g', 'Pago recibido', 'Tu plan está activo']); }
    else { L.push(['book', 'r', 'Tu lección de hoy te espera', 'Solo si no has practicado'], ['cal', 'b', 'Nuevo tema disponible', 'Cuando se abre tu siguiente tema']); if (!minor) L.push(['okc', 'g', 'Pago recibido', 'Tu plan está activo'], ['card', 't', 'Tu plan vence mañana', 'También el día que vence']); }
    return L.map(x => item.apply(null, x)).join('');
  }
  const ago = (d) => { const s = String(d || ''); const m = s.match(/^(\d{4})-(\d{2})-(\d{2})\D+(\d{2}):(\d{2})/); if (!m) return ''; const dt = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]); const td = new Date(); const y = new Date(td); y.setDate(td.getDate() - 1); const hr = dt.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }); return (dt.toDateString() === td.toDateString() ? 'Hoy' : dt.toDateString() === y.toDateString() ? 'Ayer' : dt.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })) + ' · ' + hr; };
  const icFor = (x) => { const t = String(x.type || ''), ti = String(x.title || ''); if (/empieza en/i.test(ti)) return ['vid', 'r']; if (/cancel/i.test(ti)) return ['xc', 'o']; if (t === 'chat' || t === 'msg' || /escribi/i.test(ti)) return ['msg', 'v']; if (t === 'plan' || t === 'compra') return ['card', 't']; if (t === 'tema' || t === 'tarea') return ['book', 'r']; return ['cal', 'b']; };
  async function avPage(el) {
    if (!el) return; const D = dev;
    el.innerHTML = '<div class="avp"><h2>Avisos</h2><p class="pwa-p">Cargando…</p></div>';
    if (AVON === null) await avState(); dotPaint();
    let h = '<div class="avp"><h2>Avisos</h2>';
    if (needInstall()) h += '<div class="avp-c"><div class="av-ib">' + SV(IC.bell, 26) + '</div><b class="t">Activa tus avisos</b><p>En iPhone, Apple pide instalar la app primero. Son 3 pasos:</p>' + iosSteps(true) + '</div><div class="avp-h">Estos son los avisos que te enviaremos</div><div class="avp-l">' + planList() + '</div>';
    else if (!avSupported()) h += '<div class="avp-c"><b class="t">Este navegador no permite avisos</b><p>Abre mrarrieta.com en <b>Chrome</b> para recibirlos.</p></div>';
    else if (perm() === 'denied') h += '<div class="avp-c"><b class="t">Los avisos están bloqueados</b><p>Toca el <b>candado</b> junto a la dirección de la página → <b>Notificaciones</b> → <b>Permitir</b>, y vuelve aquí.</p></div>';
    else if (!AVON) h += '<div class="avp-c"><b class="t">Activa tus avisos</b><p>Máximo 1 aviso al día. Nunca de noche ni domingos.</p><button class="avp-go" id="avp-on">' + SV(IC.bell, 18) + 'Activar avisos</button></div><div class="avp-h">Estos son los avisos que te enviaremos</div><div class="avp-l">' + planList() + '</div>';
    else {
      h += '<div class="avp-on">' + SV(IC.okc, 20) + 'Avisos activados en este ' + D + '</div>'
        + '<div class="avp-h">Estos son los avisos que te llegarán</div><div class="avp-l">' + planList() + '</div>'
        + '<div class="avp-c" style="margin-top:12px"><b class="t">Aviso de tu lección</b><p>Te aviso a las <b>' + hLabel(LS.get('mra_av_hour') || '18:00') + '</b>, solo los días que no hayas practicado.</p><button class="avp-off" id="avp-hr" style="margin:0 auto">Cambiar la hora</button></div>'
        + '<button class="avp-off" id="avp-off">Desactivar avisos</button>';
    }
    el.innerHTML = h + '</div>';
    const on = el.querySelector('#avp-on'); if (on) on.onclick = async () => { if (await turnOn(on)) avPage(el); };
    const hr = el.querySelector('#avp-hr'); if (hr) hr.onclick = () => { recModal(); const iv = setInterval(() => { if (!avOv) { clearInterval(iv); AVON = null; avPage(el); } }, 600); };
    const off = el.querySelector('#avp-off'); if (off) off.onclick = async () => { off.disabled = true; const r = await api('avSet', { token: LS.get(AV.tok), on: false }); if (r && r.ok) { AVON = false; dotPaint(); toast('Listo. Apagaste los avisos en este ' + D + '.'); avPage(el); } else { off.disabled = false; toast('No se pudo. Inténtalo de nuevo.'); } };
  }
  /* 👩‍🏫 PROFES: obligatorio (después de su ventana de disponibilidad) + «Mi cuenta» → Avisos e Instalar la app */
  const T_LIST = () => item('cal', 'b', 'Te reservaron una clase', 'Correo y aviso al instante') + item('vid', 'r', 'Tu clase empieza en 30 minutos', 'Igual que al estudiante') + item('msg', 'v', 'Un estudiante te escribió', 'Al instante') + item('tclock', 'o', 'Tu disponibilidad se pausa mañana', 'Si no entras al portal');
  let tBusy = 0;
  async function teacherGate(tries) {
    tries = tries || 0; if (ROLE !== 'teacher' || tBusy) return;
    if (!logged()) { if (tries < 60) setTimeout(() => teacherGate(tries + 1), 1500); return; }
    if (!needInstall() && !avSupported()) return; // navegador sin avisos: no se bloquea el portal
    if (AVON === null) await avState(); tMenu();
    if (AVON) return;
    if (busy() || document.hidden) { if (tries < 400) setTimeout(() => teacherGate(tries + 1), 1500); return; } // primero su disponibilidad (y cualquier otra ventana)
    tBusy = 1; const head = '<div class="av-ib">' + SV(IC.bell, 26) + '</div><h3>Activa tus avisos para continuar</h3>';
    let body;
    if (needInstall()) body = '<p class="pwa-p">En iPhone, Apple pide instalar la app primero. Son 3 pasos:</p>' + iosSteps(true);
    else if (perm() === 'denied') body = '<p class="pwa-p">Los avisos están bloqueados en este navegador. Toca el <b>candado</b> junto a la dirección → <b>Notificaciones</b> → <b>Permitir</b>.</p><button class="pwa-go av-re">Ya lo hice</button>';
    else body = '<p class="pwa-p">Es obligatorio para todos los profes. Te avisamos en este ' + dev + ':</p><div class="avp-l">' + T_LIST() + '</div><button class="pwa-go av-on">' + SV(IC.bell, 18) + 'Activar avisos</button>';
    avClose(); avOv = document.createElement('div'); avOv.className = 'pwa-ov avm'; avOv.setAttribute('role', 'dialog'); avOv.setAttribute('aria-modal', 'true');
    avOv.innerHTML = '<div class="pwa-c">' + head + body + '<p class="pwa-p" style="margin:10px 0 0;font-size:12.5px;display:flex;gap:5px;align-items:center;justify-content:center">' + SV(IC.lock, 13) + 'El portal se abre cuando los actives</p></div>';
    document.body.appendChild(avOv);
    const re = avOv.querySelector('.av-re'); if (re) re.onclick = () => location.reload();
    const go = avOv.querySelector('.av-on'); if (go) go.onclick = async () => { if (await turnOn(go)) { avClose(); tBusy = 0; tMenu(); } };
  }
  function tMenu() {
    if (ROLE !== 'teacher') return; const dd = document.querySelector('.tp-ddb[data-dd="me"]'); const m = dd && dd.parentElement.querySelector('.tp-ddm'); if (!m) return;
    let a = m.querySelector('.av-tmi');
    if (!a) {
      a = document.createElement('button'); a.className = 'tp-mi av-tmi'; a.type = 'button';
      const b = document.createElement('button'); b.className = 'tp-mi pwa-tmi'; b.type = 'button';
      b.innerHTML = '<i class="ib">' + SV(IC.dl, 20) + '</i><span><b>Instalar la app</b><small>Gratis · entra con un toque</small></span>';
      b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); open(true); };
      a.onclick = async (e) => { e.preventDefault(); e.stopPropagation(); if (!AVON) { tBusy = 0; return teacherGate(0); } sheet(bellTop() + '<h3>Avisos</h3><div class="avp-on">' + SV(IC.okc, 20) + 'Activados en este ' + dev + '</div><div class="avp-l">' + T_LIST() + '</div><button class="pwa-go av-cl">Cerrar</button>', 'avm').querySelector('.av-cl').onclick = avClose; };
      m.insertBefore(b, m.firstChild); m.insertBefore(a, m.firstChild);
    }
    a.innerHTML = '<i class="ib">' + SV(IC.bell, 20) + '</i><span><b>Avisos</b><small' + (AVON ? ' class="on"' : '') + '>' + (AVON ? 'Activados en este ' + dev : 'Toca para activarlos') + '</small></span>';
  }
  /* 👨‍👩‍👧 FAMILIAS: fila «Avisos en este celular» encima de «Alerta de 7 días» */
  async function famRow() {
    if (ROLE === 'family') return; /* v917: los papás ya no tienen avisos en el celular (les basta la alerta de 7 días y el reporte de los lunes) */ const al = document.querySelector('.fm-al'); if (!al || al.querySelector('.av-fam')) return;
    const r0 = al.querySelector('.fm-alr'); if (!r0) return;
    const row = document.createElement('div'); row.className = 'fm-alr av-fam';
    const paint = () => { row.innerHTML = '<span class="fm-ali">' + SV(IC.bell, 20) + '</span><span><b>Avisos en este ' + dev + '</b><br>' + (needInstall() ? 'En iPhone: instala la app (Compartir → Agregar a inicio) y actívalos desde ella.' : 'Clase de mañana, 3 días sin practicar y el plan por vencer.') + '</span><button class="fm-sw' + (AVON ? ' on' : '') + '" role="switch" aria-checked="' + !!AVON + '" aria-label="Avisos en este ' + dev + '"' + (needInstall() ? ' disabled' : '') + '></button>';
      const sw = row.querySelector('.fm-sw'); sw.onclick = async () => { sw.disabled = true; if (!AVON) await turnOn(null); else { const r = await api('avSet', { token: LS.get(AV.tok), on: false }); if (r && r.ok) AVON = false; } sw.disabled = false; paint(); }; };
    al.insertBefore(row, r0); await avState(); paint();
  }
  if (ROLE !== 'student') {
    let fq = 0; try { new MutationObserver(() => { if (fq) return; fq = setTimeout(() => { fq = 0; if (ROLE === 'family') famRow(); else { tMenu(); if (!tBusy && AVON !== true) teacherGate(0); } }, 500); }).observe(document.body || document.documentElement, { childList: true, subtree: true }); } catch (e) { }
    window.addEventListener('load', () => setTimeout(() => { if (ROLE === 'family') famRow(); else teacherGate(0); }, 1500));
  } else {
    window.addEventListener('load', () => setTimeout(async () => { if (student()) { await avState(); dotPaint(); const w = document.querySelector('.wrap.db[data-pg="av"]'); if (w) avPage(document.getElementById('pt-av')); } }, 3000));
    let dq = 0, dst = 0, avWho = ''; try { new MutationObserver(() => { if (dq) return; dq = setTimeout(async () => { dq = 0; if (stCode() !== avWho) { avWho = stCode(); AVON = null; } if (AVON === null && !dst && student() && document.querySelector('.sd-tab, .db-pgnav')) { dst = 1; await avState(); dst = 0; } if (AVON !== null) dotPaint(); }, 600); }).observe(document.body || document.documentElement, { childList: true, subtree: true }); } catch (e) { }
  }
  window.MRAV = Object.assign(window.MRAV || {}, { wants: avWants, shownToday: () => LS.get(AV.day) === todayISO(), open: recModal, enable, page: avPage, state: avState }); /* v893: se suma al MRAV del avatar (antes lo borraba) */
  window.MRPWA = { open: () => open(true), installed, eligible };
})();
