/* =====================================================================
   CONFIGURACIÓN — Módulo 1 (A1) · mrarrieta.com
   Este es el ÚNICO archivo que necesitas editar para manejar accesos.
   ===================================================================== */
window.M1CONFIG = {

  // ☁️ NUBE: pega aquí la URL /exec de tu Apps Script (ver LEEME-NUBE.md).
  // Vacío = la plataforma funciona solo en este dispositivo (como antes).
  CLOUD_URL: "https://script.google.com/macros/s/AKfycbzGXtwZH_eBIPz01faL6e8cMydhW-0u2H4UtzdHQYCr8CqMG62Tdp1dNDZ4MY4khE0N/exec",

  // PLANES (se muestran a los estudiantes)
  PLANS: {
    membership: { name: "🖥️ PLATAFORMA", price: "$64.900", per: "COP/mes" },
    premium: { name: "👑 PREMIUM", price: "$149.900", per: "COP/mes" },
    premium8: { name: "👑 PREMIUM", price: "$249.900", per: "COP/mes" },
    premium12: { name: "👑 PREMIUM", price: "$349.900", per: "COP/mes" }
  },

  // MODO REVISIÓN GLOBAL: true = TODAS las clases y el examen abiertos para TODOS (no usar con estudiantes).
  // Los temas se abren en orden: el Topic 2 se abre al terminar Part 1 y Part 2 del Topic 1, etc.
  // El examen final solo se abre cuando el estudiante termina las 28 clases.
  UNLOCK_ALL: false,

  // CÓDIGO DE REVISIÓN DEL PROFE: escríbelo en "🔑 Código de acceso" para abrir todo SOLO en tu dispositivo.
  // Código incluido: PROFE-REVISION  (crea otro en admin.html si quieres cambiarlo)
  REVIEW_CODES: ["h12g15om1sv"],

  // Temas GRATIS (todos los estudiantes pueden entrar sin código).
  // Ejemplo: [1, 2] = The Greetings y The Alphabet son gratis.
  FREE_TOPICS: [1, 2],

  // CÓDIGOS DE ACCESO.
  // Cada código se guarda "cifrado" (hash). Para crear uno nuevo abre admin.html,
  // escribe el código que quieras y copia la línea que te genera aquí abajo.
  //   topics: "all"      → desbloquea TODO el módulo (incluye el examen final)
  //   topics: [3, 4, 5]  → desbloquea solo esos temas
  // Código de ejemplo incluido: MRARRIETA-A1  (cámbialo antes de publicar)
  ACCESS_CODES: [
    { hash: "hawb2iq1c9", topics: "all", note: "Código general de ejemplo (MRARRIETA-A1)" }
  ],

  // ===== PERFIL DEL ESTUDIANTE (index.html) =====
  // Códigos de ESTUDIANTE: entran a su perfil, toman la clasificación y estudian su módulo completo.
  //   module: 1-4 (opcional) = asignarle el módulo directamente sin prueba de clasificación.
  // Código de ejemplo incluido: ESTUDIANTE-DEMO  (crea los tuyos en admin.html)
  STUDENT_CODES: [
    { hash: "h7kthe217u", note: "Estudiante de ejemplo (ESTUDIANTE-DEMO)" },
    { hash: "h1ckadok1j3", module: 4, all: true, note: "Estudiante de REVISIÓN con todo habilitado (REVISION-TOTAL)" }
  ],
  // Códigos de ACCESO GRATUITO ("Empieza gratis"): clasificación + solo los 3 primeros temas.
  // Código de ejemplo incluido: GRATIS-DEMO
  TRIAL_CODES: [
    { hash: "h1hi92961dc", note: "Acceso gratuito de ejemplo (GRATIS-DEMO)" },
    { hash: "hy1dmj81xe", note: "Código de ejemplo anterior" }
  ],
  MODULE_ID: "A1",

  // WhatsApp de la escuela (con indicativo de país, sin + ni espacios)
  WHATSAPP: "573017810841",

  // Mensaje que se envía cuando el estudiante quiere comprar acceso
  BUY_MESSAGE: "¡Hola! Quiero desbloquear el Módulo 1 completo de mrarrieta.com 🚀",

  // Enlaces de MÚSICA ("Play & Learn") por tema. Déjalo vacío "" para ocultar la sección.
  // Por defecto todos los temas abren tu app "Music & English A1" (Play & Learn).
  MUSIC: {
    1: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/", 2: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/",
    3: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/", 4: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/",
    5: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/", 6: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/",
    7: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/", 8: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/",
    9: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/", 10: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/",
    11: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/", 12: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/",
    13: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/", 14: "https://mrarrietaa-sys.github.io/mrarrieta-learningre/"
  },

  // Hora sugerida para el recordatorio diario de tareas (formato 24 h)
  REMINDER_TIME: "19:00",

  // Porcentaje mínimo para aprobar el examen final
  PASS_SCORE: 50,

  // EXAMEN FINAL: códigos para dar un intento adicional (después de los 2 intentos).
  // Crea uno nuevo en admin.html → "Código de intento extra del examen". Cada código sirve una vez por dispositivo.
  // Código de ejemplo: EXAMEN-EXTRA
  EXAM_RETRY_CODES: [
    { hash: "hd0dg6i7qw", note: "EXAMEN-EXTRA (ejemplo)" },
  ],

  // DOCENTES para el chat (vista previa).
  // code = código que le das al estudiante para conectarse con su profe.
  // pin  = clave del docente para entrar a docente.html.
  // ⚠️ En la vista previa esto es visible en el código; cuando conectemos el servidor se volverá privado.
  TEACHERS: [
    { code: "PROFE-DEMO", name: "Mr. Arrieta", pin: "1234" },
  ]
};

// sin emojis en los mensajes de WhatsApp (algunos WhatsApp los muestran como �)
window.MRNE = (t) => String(t == null ? '' : t).replace(/[\u{1F000}-\u{1FAFF}\u{2300}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu, '').replace(/ {2,}/g, ' ').replace(/ ([.,!?)])/g, '$1').trim();
// ✉️ correos de exámenes con el MISMO diseño de los correos de la plataforma (plantilla general de EmailJS)
window.MRMAIL_TEMPLATE = 'template_rid8emw';
window.MRMAILX = function (p) {
  const base = new URL('.', location.href).href, e = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pt = /placement/i.test(p.module || ''), row = (a, b) => `<tr><td style="padding:11px 14px;border-bottom:1px solid #E2E8F0;font-weight:700;color:#0B2A5B;width:55%">${a}</td><td style="padding:11px 14px;border-bottom:1px solid #E2E8F0;font-weight:700;color:#0B2A5B;text-align:right">${b}</td></tr>`;
  const title = pt ? 'Resultado de tu prueba de clasificación' : 'Resultado de tu examen final';
  /* v834 · mismo diseño de los correos de la plataforma (plantilla v789: Poppins/Inter, navy, rojo, fondo claro, pie navy) */
  const FH = "'Poppins','Segoe UI',Helvetica,Arial,sans-serif", FB = "'Inter','Segoe UI',Helvetica,Arial,sans-serif";
  const body = `<p style="margin:0 0 6px">Hola <b>${e(p.student_name)}</b>, ya tenemos tu resultado en <b>mrarrieta.com</b>. Aquí está tu resumen completo.</p>
    <div style="background:#F4F7FC;border-radius:14px;padding:16px 18px;margin:16px 0;text-align:center"><div style="font-size:12px;letter-spacing:2px;color:#64748B;font-weight:700;text-transform:uppercase">${e(p.result_label)}</div><div style="font-family:${FH};font-size:26px;font-weight:800;color:${p.result_color || '#0B2A5B'};margin:4px 0">${e(p.result_headline)}</div><div style="color:#0B2A5B">${e(p.result_detail)}</div></div>
    <table style="width:100%;border-collapse:separate;border-spacing:0;margin:14px auto;font-size:15px;text-align:left;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden">${row('Listening', p.listening_score + ' / 10.0')}${row('Reading', p.reading_score + ' / 10.0')}${row('Writing', p.writing_score + ' / 10.0')}${row('Speaking', p.speaking_score + ' / 10.0')}<tr><td style="padding:12px 14px;background:#0B2A5B;color:#ffffff;font-family:${FH};font-weight:700">Puntaje general</td><td style="padding:12px 14px;background:#0B2A5B;font-family:${FH};font-weight:800;font-size:18px;color:#ffffff;text-align:right">${e(p.final_score)} / 10.0</td></tr></table>
    ${p.feedback ? `<p style="text-align:left;padding:12px 14px;background:#F4F7FC;border-left:4px solid #1D4A9A;border-radius:10px"><b style="color:#0B2A5B">Comentario:</b> ${e(p.feedback)}</p>` : ''}
    ${p.next_steps_display !== 'none' && p.next_steps_text ? `<p style="text-align:left;padding:12px 14px;background:#F4F7FC;border-left:4px solid #E3242B;border-radius:10px"><b style="color:#0B2A5B">Próximos pasos:</b><br>${e(p.next_steps_text).replace(/\n/g, '<br>')}</p>` : ''}
    <p style="font-size:13px;color:#64748B">${e(p.date)} · ${e(p.time)} · ${e(p.attempt_label)} · ${e(p.status)}</p>
    <p style="text-align:center;margin-top:18px"><a href="${base}" style="display:inline-block;background:#0B2A5B;background-image:linear-gradient(135deg,#0B2A5B,#1D4A9A);color:#ffffff;text-decoration:none;font-family:${FH};font-weight:700;font-size:15px;padding:14px 26px;border-radius:14px">Entrar a mi plataforma →</a></p>`;
  const html = `<div style="background:#F4F7FC;padding:24px 12px;font-family:${FB};font-size:15px"><div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #E2E8F0;border-radius:20px;overflow:hidden">
    <div style="padding:22px 20px 16px;text-align:center"><img src="${base}mra-brand.png" alt="mrarrieta.com" style="height:64px"></div><div style="height:5px;background:#E3242B"></div>
    <div style="padding:26px 24px 14px;color:#334155;line-height:1.6;text-align:center"><h1 style="font-family:${FH};font-size:24px;font-weight:800;line-height:1.25;color:#0B2A5B;margin:0 0 14px">${title}</h1>${body}</div>
    <div style="background:#0B2A5B;padding:18px 22px;text-align:center;font-size:13px;color:#C7D3EA"><div style="font-family:${FH};font-weight:700;color:#ffffff;font-size:14px;margin-bottom:4px">¡Aprende inglés <span style="background:#E3242B;color:#ffffff;padding:1px 7px;border-radius:6px">HABLANDO</span>!</div><a href="https://www.mrarrieta.com" style="color:#ffffff;font-weight:700;text-decoration:none">mrarrieta.com</a><span style="color:#ffffff"> · WhatsApp </span><a href="https://wa.me/573017810841" style="color:#ffffff;font-weight:700;text-decoration:none">301 781 0841</a></div></div></div>`;
  return { subject: p.subject, message_html: html, bcc: '' };
};
