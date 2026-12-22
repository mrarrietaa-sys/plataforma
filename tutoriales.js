/* v904 · 🎬 Videos tutoriales dentro de la plataforma (sin YouTube)
   MRTUT.open('profe') → 6 videos del portal del profesor · MRTUT.open('est') → 2 videos para estudiantes (las 3 edades).
   Una ventana que nunca toca los bordes: primero la lista; al tocar un video se reproduce con «Anterior / Siguiente». */
(function () {
  const V = {
    profe: [
      ['tut-p1.mp4', 'Entrar a tu portal', 'Con tu clave personal', '0:28', 'h'],
      ['tut-p2.mp4', 'Tu disponibilidad', 'Cargar y cambiar tus horarios', '0:33', 'h'],
      ['tut-p3.mp4', 'Cómo reserva el estudiante', 'Lo que él ve en su celular', '0:37', 'h'],
      ['tut-p4.mp4', 'Ver tus reservas', 'Tus clases y la ficha del estudiante', '0:27', 'h'],
      ['tut-p5.mp4', 'Dar la clase', 'Entrar a la clase y marcarla', '0:46', 'h'],
      ['tut-p6.mp4', 'Tu volante de pago', 'Verlo y descargarlo en PDF', '0:21', 'h']
    ],
    est: [
      ['tut-e1.mp4', 'Cómo reservar tu clase', 'Escoge profe, día y hora', '0:34', 'v'],
      ['tut-e2.mp4', 'Cómo entrar a tu clase en vivo', 'Cámara, micrófono y ¡a hablar!', '0:27', 'v']
    ]
  };
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  const css = `.tut-m{position:fixed;inset:0;z-index:9999;background:rgba(11,22,52,.62);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}
.tut-c{position:relative;background:#fff;border-radius:22px;width:100%;max-width:560px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:inherit}
.tut-c.wide{max-width:880px}
.tut-h{padding:18px 54px 6px;text-align:center}.tut-h h3{margin:0;color:#0D2461;font-size:20px;font-weight:800}.tut-h p{margin:4px 0 0;color:#5B6B86;font-size:13.5px}
.tut-x{position:absolute;top:12px;right:12px;width:36px;height:36px;border-radius:50%;border:1px solid #DCE4F0;background:#fff;color:#0D2461;font-size:16px;cursor:pointer;z-index:2}
.tut-l{padding:10px 18px 18px;display:grid;gap:8px;overflow:auto}
.tut-i{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:#F4F7FC;border:1px solid #DCE4F0;border-radius:14px;padding:10px 12px;cursor:pointer;font:inherit;color:#0D2461}
.tut-i:hover{border-color:#0D2461}
.tut-pl{flex:0 0 auto;width:42px;height:42px;border-radius:12px;background:#0D2461;color:#fff;display:flex;align-items:center;justify-content:center}.tut-pl svg{width:20px;height:20px}
.tut-i span{flex:1;min-width:0}.tut-i b{display:block;font-size:15px;line-height:1.25}.tut-i small{display:block;color:#5B6B86;font-size:12.5px;margin-top:2px}
.tut-d{flex:0 0 auto;font-size:12px;font-weight:700;color:#E84040;background:#FDECEC;border-radius:999px;padding:3px 9px}
.tut-v{padding:4px 16px 14px;display:flex;flex-direction:column;align-items:center;gap:10px;min-height:0}
.tut-v video{display:block;background:#0D2461;border-radius:14px;max-width:100%;max-height:calc(100vh - 210px);max-height:calc(100dvh - 210px)}
.tut-v video.h{width:100%;aspect-ratio:16/9}.tut-v video.v{height:calc(100vh - 210px);height:calc(100dvh - 210px);max-height:640px;aspect-ratio:9/16;width:auto}
.tut-t{color:#0D2461;font-weight:800;font-size:15px;text-align:center}
.tut-n{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.tut-n button{border:1px solid #DCE4F0;background:#fff;color:#0D2461;border-radius:999px;padding:9px 16px;font:inherit;font-weight:700;font-size:14px;cursor:pointer}
.tut-n button.k{background:#0D2461;border-color:#0D2461;color:#fff}.tut-n button:disabled{opacity:.4;cursor:default}`;
  function open(kind) {
    const L = V[kind] || V.est; if (!document.getElementById('tut-css')) { const s = document.createElement('style'); s.id = 'tut-css'; s.textContent = css; document.head.appendChild(s); }
    const old = document.querySelector('.tut-m'); if (old) old.remove();
    const m = document.createElement('div'); m.className = 'tut-m'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="tut-c"><button class="tut-x" aria-label="Cerrar">✕</button><div class="tut-b"></div></div>'; document.body.appendChild(m);
    const c = m.querySelector('.tut-c'), b = m.querySelector('.tut-b'); b.style.cssText = 'display:flex;flex-direction:column;min-height:0';
    const close = () => { const v = m.querySelector('video'); if (v) v.pause(); m.remove(); document.removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', esc);
    m.querySelector('.tut-x').onclick = close; m.addEventListener('click', (e) => { if (e.target === m) close(); });
    const list = () => { c.classList.remove('wide');
      b.innerHTML = `<div class="tut-h"><h3>Videos tutoriales</h3><p>${kind === 'profe' ? 'Aprende a usar tu portal de profesor' : 'Aprende a usar la plataforma'} · menos de 1 minuto cada uno</p></div><div class="tut-l">${L.map((x, i) => `<button class="tut-i" data-i="${i}"><i class="tut-pl">${PLAY}</i><span><b>${i + 1}. ${x[1]}</b><small>${x[2]}</small></span><em class="tut-d">${x[3]}</em></button>`).join('')}</div>`;
      b.querySelectorAll('[data-i]').forEach((x) => x.onclick = () => play(+x.dataset.i)); };
    const play = (i) => { const x = L[i]; c.classList.toggle('wide', x[4] === 'h');
      b.innerHTML = `<div class="tut-h"><h3>${i + 1}. ${x[1]}</h3><p>${x[2]}</p></div><div class="tut-v"><video class="${x[4]}" src="${x[0]}?v=904" controls autoplay playsinline preload="metadata"></video>
        <div class="tut-n"><button data-n="list">← Todos los videos</button>${L.length > 1 ? `<button data-n="prev"${i ? '' : ' disabled'}>Anterior</button><button class="k" data-n="next"${i < L.length - 1 ? '' : ' disabled'}>Siguiente →</button>` : ''}</div></div>`;
      const v = b.querySelector('video'); const p = v.play && v.play(); if (p && p.catch) p.catch(() => { });
      b.querySelector('[data-n=list]').onclick = () => { v.pause(); list(); };
      const pv = b.querySelector('[data-n=prev]'), nx = b.querySelector('[data-n=next]');
      if (pv) pv.onclick = () => { v.pause(); play(i - 1); }; if (nx) nx.onclick = () => { v.pause(); play(i + 1); }; };
    list();
  }
  window.MRTUT = { open };
})();
