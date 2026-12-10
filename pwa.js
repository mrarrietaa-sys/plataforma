/* 📲 v882 · ETAPA 1 · mrarrieta.com como app en el celular y el PC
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
  const busy = () => [...document.querySelectorAll('.modal,.wel-modal,#tour,.ag-modal,[role="dialog"],.pwa-ov')].some(e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden');
  const onProfile = () => /(^|\/)(index\.html)?$/.test(location.pathname) && !!document.querySelector('.db');

  function eligible() {
    if (installed() || !student() || !onProfile()) return false;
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
  window.MRPWA = { open: () => open(true), installed, eligible };
})();
