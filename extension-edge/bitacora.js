/* Generado desde index.html con herramientas/construir_extension.py; no editar. */
/* ===== AJUSTES (se guardan solo en tu navegador; el código no lleva datos personales) ===== */
const CAMPOS = [
  { k: 'analista', l: 'Nombre completo (ANALISTA SD)', p: 'Nombre Apellido Apellido' },
  { k: 'corto', l: 'Nombre corto (firma)', p: 'Nombre Apellido' },
  { k: 'ini', l: 'Iniciales para notas', p: '[XX]' },
  { k: 'cargo', l: 'Cargo', p: 'Service Desk Analyst' },
  { k: 'empresa', l: 'Empresa', p: 'Empresa' },
  { k: 'mail', l: 'Correo del Service Desk', p: 'correo@empresa.com' },
  { k: 'tel', l: 'Teléfono', p: '+51 000 000 000' },
  { k: 'solPM', l: 'Solicitante habitual de PMs', p: 'Nombre del solicitante' },
  { k: 'waSol', l: 'Solicitante WhatsApp', p: 'Ej. Redes Mina' },
  { k: 'linkAccesos', l: 'Enlace formulario de accesos', p: 'https://forms.office.com/...' },
  { k: 'hcl', l: 'Correo de derivación HCL', p: 'correo@empresa.com' }
];
const CFG = {}; CAMPOS.forEach(c => CFG[c.k] = '');
const LS_CFG = 'pivotV5_ajustes';
let FIRMA = '', LINK_ACCESOS = '', hayAjustes = false;
function calcDerivados() {
  FIRMA = [CFG.corto, CFG.cargo, CFG.empresa, CFG.mail, CFG.tel].filter(Boolean).join(' | ');
  LINK_ACCESOS = CFG.linkAccesos;
}
try { const g = localStorage.getItem(LS_CFG); if (g) { Object.assign(CFG, JSON.parse(g)); hayAjustes = true; } } catch (e) {}
calcDerivados();

/* ===== Utilidades de fecha (zona Lima) ===== */
function fechaHoraLima() {
  return new Date().toLocaleString('es-PE', {
    timeZone: 'America/Lima', day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  }).replace(',', '');
}
function limaParts() {
  const o = {};
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false })
    .formatToParts(new Date()).forEach(x => o[x.type] = x.value);
  return { y: +o.year, m: +o.month, d: +o.day, h: (+o.hour) % 24 };
}
function semanaISO() {
  const { y, m, d } = limaParts();
  const t = new Date(Date.UTC(y, m - 1, d));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const ini = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - ini) / 864e5 + 1) / 7);
}
function saludo() {
  const h = limaParts().h;
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
}

/* ===== PLANTILLAS (cada botón es una línea de datos) =====
   txt: texto | html: versión enriquecida para copiar | form: campos | gen: arma el texto | ins: se inserta en el cursor */
const n = t => `${CFG.ini} ${t}`;
const vinetas = L => L.map(t => `• ${t.num}${t.desc ? ' - ' + t.desc : ''}`).join('\n');
const cabecera = (origen, extra = '') => `ANALISTA SD: ${CFG.analista}\n${extra}ORIGEN DE SOLICITUD: ${origen}`;

const GRUPOS = [
  { id: 'doc', titulo: 'Documentar ticket', color: 'var(--s-azul)', items: [
    { l: 'Correo', tip: 'Nota: ticket por correo', txt: () => n('Se crea ticket por solicitud de correo.') },
    { l: 'PMs', tip: 'Detalle de PMs con semana automática', form: [
        { k: 'sol', l: 'Solicitante', v: () => CFG.solPM },
        { k: 'sem', l: 'Semana', v: () => semanaISO() } ],
      btn: 'Generar PMs',
      gen: v => `${cabecera('Correo', `NOMBRE DE SOLICITANTE: ${v.sol}\n`)}\nAREA / EMPRESA: NTX\nDETALLE: Estimados, su apoyo con la creación de tickets correspondientes a la programación de la semana ${v.sem}.\nFECHA DE SOLICITUD: ${fechaHoraLima()}` },
    { l: 'Detalle', tip: 'Plantilla de detalle por correo', txt: () =>
      `ANALISTA SD: ${CFG.analista}\nNOMBRE DE SOLICITANTE:\nORIGEN DE SOLICITUD: Correo\nAREA / EMPRESA: \nDETALLE:\nFECHA DE SOLICITUD: ${fechaHoraLima()}` },
    { l: 'Diario', tip: 'Nota: ticket diario', txt: () => n('Se crea ticket diario.') },
    { l: 'Solarwinds', tip: 'Detalle desde Solarwinds', txt: () => `ANALISTA SD: ${CFG.analista}\nORIGEN DE SOLICITUD: Solarwinds\nDETALLE:` },
    { l: 'Whatsapp', tip: 'Detalle desde WhatsApp', txt: () =>
      `ANALISTA SD: ${CFG.analista}\nNOMBRE DE SOLICITANTE: ${CFG.waSol}\nNUMERO:\nORIGEN DE SOLICITUD: Whatsapp\nAREA / EMPRESA: \nDETALLE:` },
    { l: 'Activar ticket', tip: 'Nota: se activa ticket', txt: () => n('Se activa ticket.') },
    { l: '3ras partes', tip: 'Seguimiento a terceros', txt: () => n('Se realiza seguimiento del ticket, se encuentra pendiente de atención: ') },
    { l: 'Falta turno', tip: 'Pending por falta de personal', txt: () => n('Se pone en pending por falta de personal de turno.') }
  ]},
  { id: 'tk', titulo: 'Generar tickets', color: 'var(--s-naranja)', items: [
    { l: 'REQ', tip: 'Notificar tickets de requerimiento', multi: true, esp: true, pn: 'REQ123456', ph: 'Describe brevemente la solicitud', btn: 'Generar REQ',
      gen: (L, porEsp) => {
        const pedido = 'Estimado @ su apoyo por favor.';
        const cuerpo = porEsp && L.length > 1
          ? L.map(t => `${vinetas([t])}\n${pedido}`).join('\n\n')
          : `${vinetas(L)}\n\n${pedido}`;
        return `${saludo()}, se ${L.length > 1 ? 'generaron los siguientes tickets' : 'generó el siguiente ticket'}:\n\n${cuerpo}\n\nSaludos cordiales.\n${FIRMA}`;
      } },
    { l: 'INC', tip: 'Notificar y asignar incidentes', multi: true, pn: 'INC123456', ph: 'Describe brevemente el incidente', btn: 'Generar INC',
      gen: L => `Estimado @, un agrado saludarlo.\n\nSe formaliza notificación y asignación de ${L.length > 1 ? 'tickets' : 'ticket'} a su persona, favor su apoyo con la atención correspondiente:\n\n${vinetas(L)}\n\nQuedamos a disposición ante cualquier comentario.\nSaludos cordiales.\n${FIRMA}` }
  ]},
  { id: 'mail', titulo: 'Correos', color: 'var(--s-verde)', cerrado: true, items: [
    { l: 'Accesos IM', req: ['linkAccesos'], tip: 'Enlace del formulario de accesos',
      txt: () => `Estimado Usuario,\n\nSe envía el link de formulario de solicitud de accesos:\n\nFormulario de Solicitud de Accesos – Fill out form\n${LINK_ACCESOS}\n\nPor favor, solicitamos su apoyo con el correcto llenado del formulario. Una vez que este sea aprobado, procederemos con la gestión de la solicitud sin más demoras.\n\nQuedamos a disposición ante cualquier comentario.\nSaludos Cordiales,\n${FIRMA}`,
      html: () => `Estimado Usuario,<br><br>Se envía el link de formulario de solicitud de accesos:<br><br><a href="${LINK_ACCESOS}" target="_blank">Formulario de Solicitud de Accesos – Fill out form</a><br><br>Por favor, solicitamos su apoyo con el correcto llenado del formulario. Una vez que este sea aprobado, procederemos con la gestión de la solicitud sin más demoras.<br><br>Quedamos a disposición ante cualquier comentario.<br>Saludos Cordiales,<br>${FIRMA}` },
    { l: 'Derivar HCL', req: ['hcl'], tip: 'Solicitud fuera de alcance (IT)', txt: () =>
      `Estimado Usuario,\n\nSe le informa que la solicitud requerida está fuera de nuestro alcance, por lo que deberá canalizarla por el canal correcto: ${CFG.hcl}\n\nAgradecemos que para futuros casos puedan canalizar por el medio indicado.\nGracias` },
    { l: 'Infra', tip: 'Pedir el reporte de hoy de redes y servidores', txt: () =>
      `Buenos días estimados, su apoyo con el reporte de hoy.\n\nRedes Mina\n\nRedes Planta\n\nServidores Mina\n\nServidores Planta` }
  ]},
  { id: 'rep', titulo: 'Reportes', color: 'var(--s-rosa)', cerrado: true, items: [
    { l: 'Reporte resumido', tip: 'Exports INC + REQ de ServiceNow → Excel resumido', reporte: true }
  ]},
  { id: 'notas', titulo: 'Notas adicionales', color: 'var(--s-morado)', cerrado: true, items: [
    { l: 'Motorola', tip: 'Entrega de radios en el taller de Motorola', txt: () =>
      `Pueden acercarse a la oficina de Motorola para dejar sus radios y los estarán llamando para su recojo.\n\nComparto ubicación del Taller IM - Plataforma T4 (Área 2000), el horario de atención es de 7am - 6pm todos los días.` }
  ]}
];

/* ===== Portapapeles con aviso ===== */
const $ = id => document.getElementById(id);
const editor = $('editor');
let tAviso;
function aviso(msg, ok = true) {
  const a = $('aviso');
  a.textContent = msg;
  a.style.color = ok ? 'var(--ok)' : 'var(--mal)';
  clearTimeout(tAviso);
  tAviso = setTimeout(() => a.textContent = '', 1800);
}
function copiaFallback(texto) {
  const t = document.createElement('textarea');
  t.value = texto; t.style.cssText = 'position:fixed;left:-9999px';
  document.body.appendChild(t); t.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(t);
  return ok;
}
async function copiar(texto, html) {
  let ok = false;
  try {
    if (html && navigator.clipboard && window.ClipboardItem) {
      await navigator.clipboard.write([new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([texto], { type: 'text/plain' }) })]);
      ok = true;
    } else if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto); ok = true;
    }
  } catch (e) {}
  if (!ok) ok = copiaFallback(texto);
  ok ? aviso('Copiado ✓') : aviso('No se pudo copiar', false);
}

/* ===== Editor ===== */
function aplicar(texto, html) {
  editor.value = texto;
  copiar(texto, html);
  editor.focus();
  editor.setSelectionRange(texto.length, texto.length);
}
function insertar(texto) {
  editor.setRangeText(texto, editor.selectionStart, editor.selectionEnd, 'end');
  editor.focus();
}
$('bCopiar').onclick = () => copiar(editor.value);
$('bLimpiar').onclick = () => { editor.value = ''; editor.focus(); };
$('bAjustes').onclick = () => abrirAjustes();

/* ===== Formularios (REQ/INC con varios tickets, PMs y Ajustes) ===== */
let formActual = null, multi = false, porEsp = false, scrollPrev = null;
const ultimo = {};   // último ingreso por formulario, solo en memoria
try { multi = localStorage.getItem('pivotV5_multi') === '1'; } catch (e) {}
const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const fila = (pn, ph, t = {}) => `<div class="fila"><input class="fn" placeholder="${pn}" value="${esc(t.num || '')}"><input class="fd" placeholder="${ph}" value="${esc(t.desc || '')}"><button class="b sec" data-act="del" title="Quitar">✕</button></div>`;
function guardarScroll() { if (scrollPrev === null) scrollPrev = $('panel').scrollTop; }
function pintarMulti() {
  const f = $('filas'), it = formActual, filas = [...f.querySelectorAll('.fila')];
  f.classList.toggle('solo', !multi);
  $('btnAdd').hidden = !multi;
  f.querySelectorAll('[data-act=del]').forEach(b => b.hidden = !multi);
  if (!multi) { filas.slice(1).forEach(r => r.remove()); porEsp = false; }
  else if (filas.length < 2) f.insertAdjacentHTML('beforeend', fila(it.pn, it.ph));
  const sw = $('swEsp');
  if (sw) { sw.hidden = !multi; $('chkEsp').checked = porEsp; }
}
function abrirForm(it) {
  guardarScroll();
  formActual = it; porEsp = false;
  const A = $('formArea'); A.hidden = false;
  const rec = it.multi && ultimo[it.l] ? `<button class="b sec rec" data-act="rec">↺ Recuperar último</button>` : '';
  A.innerHTML = `<strong style="font-size:13px">${it.l}</strong>` + (it.multi
    ? `<label class="sw"><input type="checkbox" role="switch" id="chkMulti" ${multi ? 'checked' : ''}><span>Varios tickets</span></label>` +
      (it.esp ? `<label class="sw" id="swEsp"><input type="checkbox" role="switch" id="chkEsp"><span>Distintos especialistas</span></label>` : '') +
      `<div id="filas">${fila(it.pn, it.ph)}</div><button class="b sec" id="btnAdd" data-act="add" style="width:100%">+ Agregar ticket</button>`
    : it.form.map(f => `<label for="f_${f.k}">${f.l}</label><input id="f_${f.k}" placeholder="${f.p || ''}" value="${f.v ? esc(f.v()) : ''}">`).join('')) +
    `<div class="acc"><button class="b prim" data-act="gen">${it.btn}</button><button class="b sec" data-act="x">Cerrar</button></div>` + rec;
  if (it.multi) pintarMulti();
  $('panel').scrollTo({ top: 0 });
  A.querySelector('input:not([type=checkbox])').focus();
}
function cerrarForm() {
  formActual = null;
  $('formArea').hidden = true; $('formArea').innerHTML = '';
  if (scrollPrev !== null) { $('panel').scrollTop = scrollPrev; scrollPrev = null; }
}
function recuperar() {
  const it = formActual, u = ultimo[it.l];
  if (!u) return;
  multi = u.L.length > 1;
  $('chkMulti').checked = multi;
  $('filas').innerHTML = u.L.map(t => fila(it.pn, it.ph, t)).join('');
  porEsp = u.porEsp;
  pintarMulti();
  aviso('Último ingreso recuperado');
}
function generarForm() {
  const it = formActual;
  if (!it || !validar(it)) return;
  let texto;
  if (it.multi) {
    const L = [...$('filas').querySelectorAll('.fila')].map(r => ({ num: r.querySelector('.fn').value.trim(), desc: r.querySelector('.fd').value.trim() })).filter(t => t.num || t.desc);
    if (!L.length) return aviso('Completa al menos un ticket', false);
    texto = it.gen(L, porEsp);
    ultimo[it.l] = { L, porEsp };
  } else {
    const v = {};
    it.form.forEach(f => v[f.k] = ($('f_' + f.k).value || '').trim());
    texto = it.gen(v);
  }
  aplicar(texto);   // copia dentro del mismo clic
  cerrarForm();     // luego limpia, cierra y vuelve a la altura previa
}

/* ===== Ajustes ===== */
const BASE = ['ini', 'analista', 'corto'];
function validar(it) {
  const m = [...new Set([...BASE, ...(it.req || [])])].filter(k => !CFG[k]).map(k => CAMPOS.find(c => c.k === k).l);
  if (!m.length) return true;
  abrirAjustes('Completa en Ajustes: ' + m.join(', '));
  return false;
}
function abrirAjustes(msg) {
  guardarScroll();
  formActual = null;
  const A = $('formArea'); A.hidden = false;
  A.innerHTML = `<strong style="font-size:13px">Ajustes</strong><p style="margin:6px 0 0;color:var(--ojo);font-size:12px">${msg || 'Se guardan solo en este navegador.'}</p>` +
    CAMPOS.map(c => `<label for="a_${c.k}">${c.l}</label><input id="a_${c.k}" placeholder="${c.p}" value="${(CFG[c.k] || '').replace(/"/g, '&quot;')}">`).join('') +
    `<div class="acc"><button class="b prim" data-act="save">Guardar</button></div><div class="acc"><button class="b sec" data-act="exp">Exportar</button><button class="b sec" data-act="imp">Importar</button></div><div class="acc"><button class="b sec" data-act="reset">Restablecer</button><button class="b sec" data-act="x">Cerrar</button></div>`;
  $('panel').scrollTo({ top: 0 });
  $('a_' + (CAMPOS.find(c => !CFG[c.k]) || CAMPOS[0]).k).focus();
}
function guardarAjustes() {
  CAMPOS.forEach(c => CFG[c.k] = ($('a_' + c.k).value || '').trim());
  try { localStorage.setItem(LS_CFG, JSON.stringify(CFG)); } catch (e) { return aviso('No se pudo guardar', false); }
  calcDerivados(); hayAjustes = true; cerrarForm(); aviso('Ajustes guardados ✓');
}
function restablecer() {
  if (!confirm('¿Borrar tus ajustes guardados?')) return;
  try { localStorage.removeItem(LS_CFG); } catch (e) {}
  CAMPOS.forEach(c => CFG[c.k] = ''); calcDerivados(); abrirAjustes();
}
function exportar() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(CFG, null, 2)], { type: 'application/json' }));
  a.download = 'ajustes-pivot.json'; a.click(); URL.revokeObjectURL(a.href);
}
$('fImp').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => {
    const o = JSON.parse(t);
    CAMPOS.forEach(c => { if (typeof o[c.k] === 'string') CFG[c.k] = o[c.k]; });
    abrirAjustes('Importado: revisa y pulsa Guardar.');
  }).catch(() => aviso('Archivo no válido', false));
  e.target.value = '';
});

$('formArea').addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (!a) return;
  const act = a.dataset.act, F = $('filas');
  if (act === 'gen') generarForm();
  else if (act === 'add') { F.insertAdjacentHTML('beforeend', fila(formActual.pn, formActual.ph)); const r = F.querySelectorAll('.fn'); r[r.length - 1].focus(); F.scrollTop = 1e5; }
  else if (act === 'rec') recuperar();
  else if (act === 'del') { if (F.children.length > 1) a.closest('.fila').remove(); }
  else if (act === 'save') guardarAjustes();
  else if (act === 'exp') exportar();
  else if (act === 'imp') $('fImp').click();
  else if (act === 'reset') restablecer();
  else if (act === 'rrgen') generarReporte();
  else cerrarForm();
});
$('formArea').addEventListener('change', e => {
  if (e.target.id === 'chkEsp') { porEsp = e.target.checked; return; }
  if (e.target.id !== 'chkMulti') return;
  multi = e.target.checked;
  try { localStorage.setItem('pivotV5_multi', multi ? '1' : '0'); } catch (x) {}
  pintarMulti();
});
$('formArea').addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.matches('.fn,.fd,[id^=f_]')) return;
  if (formActual && formActual.multi && multi && !e.ctrlKey) {
    if (e.target === [...$('filas').querySelectorAll('.fd')].pop()) $('formArea').querySelector('[data-act=add]').click();
    return;
  }
  generarForm();
});

/* ===== Reporte resumido: exports INC + REQ de ServiceNow → Excel (sin librerías ni internet) =====
   Ticket = Number/Request · Summary · 4 verificaciones = "SI" · Status = "Cerrado" ·
   Supervisor a cargo = Assigned to (solo PLANTA Y CCTV; en RIM y FLOTA se llena a mano) · Observaciones.
   Orden: por grupo (en el orden de la lista) y dentro de cada grupo del más reciente al más antiguo (Opened). */
const RR_SECCIONES = [
  { t: 'RIM', sup: false, g: ['AA-COPP IIT Facilities RIM'] },
  { t: 'FLOTA', sup: false, g: ['AA-COPP IIT CAS', 'AA-COPP IIT Facilities Fleet'] },
  { t: 'PLANTA Y CCTV', sup: true, g: ['AA-COPP IIT VHF Las Tortolas', 'AA-COPP IIT VHF Los Bronces',
      'AA-COPP CL LB - OT AS - Onsite Support', 'AA-COPP IIT CCTV'] }
];
const RR_ENCABEZADOS = ['Ticket', 'Summary', 'Fotos antes de realizar la actividad', 'Fotos después de realizar la actividad',
  'Documentación de seguridad', 'Detalles de cierre', 'Status\u00a0', 'Supervisor a cargo', 'Observaciones'];   // "Status" lleva espacio no separable, como la plantilla
const rrNorm = t => String(t ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

/* --- Lectura de .xlsx (zip + XML) --- */
async function rrUnzip(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder();
  let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('no es un archivo .xlsx válido');
  const n = v.getUint16(e + 10, true), out = {};
  let p = v.getUint32(e + 16, true);
  for (let i = 0; i < n; i++) {
    const met = v.getUint16(p + 10, true), csz = v.getUint32(p + 20, true);
    const ln = v.getUint16(p + 28, true), lx = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true);
    const off = v.getUint32(p + 42, true), nom = dec.decode(u8.subarray(p + 46, p + 46 + ln));
    const ini = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true);
    out[nom] = { met, datos: u8.subarray(ini, ini + csz) };
    p += 46 + ln + lx + lc;
  }
  return async nom => {
    const f = out[nom];
    if (!f) return null;
    if (f.met === 0) return dec.decode(f.datos);
    if (typeof DecompressionStream === 'undefined') throw new Error('el navegador no puede descomprimir (actualiza Edge)');
    const s = new Blob([f.datos]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Response(s).text();
  };
}
const rrXml = t => new DOMParser().parseFromString(t, 'application/xml');
const rrTags = (n, tag) => [...n.getElementsByTagNameNS('*', tag)];
const rrCol = ref => { let c = 0; for (const ch of ref.replace(/\d+/g, '')) c = c * 26 + ch.charCodeAt(0) - 64; return c - 1; };

async function rrLeerHoja(buf) {
  const leer = await rrUnzip(buf);
  const wb = rrXml(await leer('xl/workbook.xml'));
  const rid = rrTags(wb, 'sheet')[0].getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
  const rel = rrTags(rrXml(await leer('xl/_rels/workbook.xml.rels')), 'Relationship').find(r => r.getAttribute('Id') === rid);
  const tgt = rel.getAttribute('Target');
  const hoja = rrXml(await leer(tgt.startsWith('/') ? tgt.slice(1) : 'xl/' + tgt));
  const sst = await leer('xl/sharedStrings.xml');
  const ss = sst ? rrTags(rrXml(sst), 'si').map(si => rrTags(si, 't').map(t => t.textContent).join('')) : [];
  return rrTags(hoja, 'row').map(r => {
    const fila = [];
    rrTags(r, 'c').forEach((c, i) => {
      const ref = c.getAttribute('r'), t = c.getAttribute('t'), vn = rrTags(c, 'v')[0];
      let val = vn ? vn.textContent : '';
      if (t === 's') val = ss[+val] ?? '';
      else if (t === 'inlineStr') val = rrTags(c, 't').map(x => x.textContent).join('');
      else if ((!t || t === 'n') && val !== '') val = +val;
      fila[ref ? rrCol(ref) : i] = val;
    });
    return fila;
  });
}
function rrFecha(v) {   // devuelve ms para ordenar (serie de Excel o texto)
  if (typeof v === 'number') return (v - 25569) * 864e5;
  const m = String(v || '').trim().match(/^(\d{1,4})[-/](\d{1,2})[-/](\d{1,4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (!m) return -Infinity;
  const [y, mo, d] = m[1].length === 4 ? [m[1], m[2], m[3]] : [m[3], m[2], m[1]];
  return Date.UTC(+y, mo - 1, +d, +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
}
async function rrLeerExport(file) {
  const filas = await rrLeerHoja(await file.arrayBuffer());
  const cab = (filas[0] || []).map(h => String(h ?? '').trim());
  const tipo = cab.includes('Request') ? 'REQ' : cab.includes('Number') ? 'INC' : null;
  if (!tipo) throw new Error(`${file.name}: no tiene columna Number ni Request`);
  const ix = k => cab.indexOf(k);
  const falta = ['Summary', 'Assignment group', 'Assigned to'].filter(k => ix(k) < 0);
  if (falta.length) throw new Error(`${file.name}: faltan columnas ${falta.join(', ')}`);
  const cT = ix(tipo === 'REQ' ? 'Request' : 'Number'), cO = ix('Opened');
  return { tipo, L: filas.slice(1).filter(f => f && String(f[cT] ?? '').trim()).map(f => ({
    tipo, ticket: String(f[cT]).trim(), summary: f[ix('Summary')] ?? '', grupo: f[ix('Assignment group')] ?? '',
    asignado: f[ix('Assigned to')] ?? '', fecha: cO < 0 ? -Infinity : rrFecha(f[cO]) })) };
}
function rrClasificar(tickets) {
  const mapa = {};
  RR_SECCIONES.forEach((s, i) => s.g.forEach((g, j) => mapa[rrNorm(g)] = [i, j]));
  const sec = RR_SECCIONES.map(() => []), fuera = [], dup = [], vistos = new Set();
  tickets.forEach(t => {
    if (vistos.has(t.ticket)) return dup.push(t);
    vistos.add(t.ticket);
    const p = mapa[rrNorm(t.grupo)];
    p ? sec[p[0]].push({ o: p[1], t }) : fuera.push(t);
  });
  return { sec: sec.map(l => l.sort((a, b) => a.o - b.o || b.t.fecha - a.t.fecha).map(x => x.t)), fuera, dup };
}

/* --- Escritura de .xlsx (zip sin compresión) --- */
const RR_CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const rrCrc = d => { let c = -1; for (let i = 0; i < d.length; i++) c = RR_CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function rrZip(archivos) {
  const enc = new TextEncoder(), partes = [], central = [];
  let off = 0;
  for (const [nom, txt] of archivos) {
    const nb = enc.encode(nom), d = enc.encode(txt), crc = rrCrc(d);
    const h = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [14, crc, 4], [18, d.length, 4], [22, d.length, 4], [26, nb.length, 2]]
      .forEach(([p, v, s]) => s === 4 ? h.setUint32(p, v, true) : h.setUint16(p, v, true));
    const c = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [16, crc, 4], [20, d.length, 4], [24, d.length, 4], [28, nb.length, 2], [42, off, 4]]
      .forEach(([p, v, s]) => s === 4 ? c.setUint32(p, v, true) : c.setUint16(p, v, true));
    partes.push(h, nb, d); central.push(c, nb);
    off += 30 + nb.length + d.length;
  }
  const tam = central.reduce((a, x) => a + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  [[0, 0x06054b50, 4], [8, archivos.length, 2], [10, archivos.length, 2], [12, tam, 4], [16, off, 4]]
    .forEach(([p, v, s]) => s === 4 ? e.setUint32(p, v, true) : e.setUint16(p, v, true));
  return new Blob([...partes, ...central, e], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const rrEsc = t => String(t ?? '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function rrXlsx(sec) {
  const L = 'ABCDEFGHI', filas = [], merges = [];
  let r = 0;
  const celda = (c, v, s) => v === null || v === undefined || v === ''
    ? `<c r="${L[c]}${r}" s="${s}"/>`
    : `<c r="${L[c]}${r}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${rrEsc(v)}</t></is></c>`;
  // estilos: 1 título · 2 encabezado · 3 Ticket/Summary · 4 SI (verde) · 5 Status · 6 Supervisor · 7 Observaciones
  const estiloDato = c => c < 2 ? 3 : c < 6 ? 4 : c === 6 ? 5 : c === 7 ? 6 : 7;
  RR_SECCIONES.forEach((s, i) => {
    r++; merges.push(`A${r}:I${r}`);
    filas.push(`<row r="${r}">${[...L].map((_, c) => celda(c, c ? '' : s.t, 1)).join('')}</row>`);
    r++;
    filas.push(`<row r="${r}" ht="55.2" customHeight="1">${RR_ENCABEZADOS.map((h, c) => celda(c, h, 2)).join('')}</row>`);
    sec[i].forEach(t => {
      r++;
      filas.push(`<row r="${r}">${[t.ticket, t.summary, 'SI', 'SI', 'SI', 'SI', 'Cerrado', s.sup ? t.asignado : '', 'Sin observaciones']
        .map((v, c) => celda(c, v, estiloDato(c))).join('')}</row>`);
    });
  });
  const anchos = [12.89, 103.22, 13.66, 14.89, 19.33, 11.44, 13.89, 32.22, 18.11];
  const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
  const x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const hoja = `${x}<worksheet ${ns}><dimension ref="A1:I${r}"/><cols>${anchos.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${filas.join('')}</sheetData><mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells></worksheet>`;
  const bd = '<border><left style="thin"><color indexed="64"/></left><right style="thin"><color indexed="64"/></right><top style="thin"><color indexed="64"/></top><bottom style="thin"><color indexed="64"/></bottom><diagonal/></border>';
  const fuente = (nom, neg, col) => `<font>${neg ? '<b/>' : ''}<sz val="11"/><color rgb="${col}"/><name val="${nom}"/><family val="2"/></font>`;
  const relleno = rgb => `<fill><patternFill patternType="solid"><fgColor rgb="${rgb}"/><bgColor indexed="64"/></patternFill></fill>`;
  const xf = (f, fi, al, nf = 0) => `<xf numFmtId="${nf}" fontId="${f}" fillId="${fi}" borderId="1" xfId="0" applyFont="1"${fi ? ' applyFill="1"' : ''}${nf ? ' applyNumberFormat="1"' : ''} applyBorder="1" applyAlignment="1"><alignment ${al}/></xf>`;
  const C = 'horizontal="center" vertical="center"';
  // fuentes: 0 Aptos · 1 Arial negrita blanca · 2 Arial negrita · 3 Arial · 4 Aptos negro
  // rellenos: 2 azul 305496 · 3 blanco · 4 verde C6EFCE
  const estilos = `${x}<styleSheet ${ns}><fonts count="5"><font><sz val="11"/><name val="Aptos Narrow"/><family val="2"/></font>` +
    fuente('Arial', 1, 'FFFFFFFF') + fuente('Arial', 1, 'FF000000') + fuente('Arial', 0, 'FF000000') + fuente('Aptos Narrow', 0, 'FF000000') + '</fonts>' +
    `<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${relleno('FF305496')}${relleno('FFFFFFFF')}${relleno('FFC6EFCE')}</fills>` +
    `<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${bd}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8">` +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    xf(1, 2, C) + xf(2, 3, C + ' wrapText="1"') + xf(4, 0, 'vertical="center"', 49) +
    xf(2, 4, C) + xf(2, 3, C) + xf(2, 0, C) + xf(3, 0, C) +
    '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  const rels = 'xmlns="http://schemas.openxmlformats.org/package/2006/relationships"', od = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  return rrZip([
    ['[Content_Types].xml', `${x}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ['_rels/.rels', `${x}<Relationships ${rels}><Relationship Id="rId1" Type="${od}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${x}<workbook ${ns} xmlns:r="${od}"><sheets><sheet name="Hoja1" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${x}<Relationships ${rels}><Relationship Id="rId1" Type="${od}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${od}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml', hoja],
    ['xl/styles.xml', estilos]
  ]);
}

/* --- Formulario --- */
function abrirReporte() {
  guardarScroll();
  formActual = null;
  const A = $('formArea'); A.hidden = false;
  A.innerHTML = `<strong style="font-size:13px">Reporte resumido</strong><p class="nota">Carga los dos exports de ServiceNow (inc y req), en cualquier orden. Se descarga un Excel con RIM, FLOTA y PLANTA Y CCTV.</p>` +
    `<label for="rr1">Archivo 1</label><input type="file" id="rr1" accept=".xlsx"><label for="rr2">Archivo 2</label><input type="file" id="rr2" accept=".xlsx">` +
    `<div class="acc"><button class="b prim" data-act="rrgen">Generar y descargar</button><button class="b sec" data-act="x">Cerrar</button></div><div id="rrRes" aria-live="polite"></div>`;
  $('panel').scrollTo({ top: 0 });
}
async function generarReporte() {
  const files = [$('rr1').files[0], $('rr2').files[0]].filter(Boolean), res = $('rrRes');
  if (files.length < 2) return aviso('Carga los dos archivos', false);
  try {
    const [a, b] = await Promise.all(files.map(rrLeerExport));
    const tickets = [...a.L, ...b.L], { sec, fuera, dup } = rrClasificar(tickets);
    const { y, m, d } = limaParts(), nombre = `Reporte_resumido_${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}.xlsx`;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(rrXlsx(sec)); link.download = nombre; link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    const cuenta = l => `${l.length} <span style="color:var(--muted)">(${l.filter(t => t.tipo === 'INC').length} INC · ${l.filter(t => t.tipo === 'REQ').length} REQ)</span>`;
    const total = sec.reduce((s, l) => s + l.length, 0) + fuera.length + dup.length;
    res.innerHTML = (a.tipo === b.tipo ? `<p class="mal">Ojo: los dos archivos son ${a.tipo}.</p>` : '') +
      `<table>${RR_SECCIONES.map((s, i) => `<tr><td>${s.t}</td><td>${cuenta(sec[i])}</td></tr>`).join('')}<tr><td>Fuera de las secciones</td><td>${fuera.length}</td></tr>${dup.length ? `<tr><td>Duplicados omitidos</td><td>${dup.length}</td></tr>` : ''}</table>` +
      (fuera.length ? `<ul>${fuera.map(t => `<li>${esc(t.ticket)}: ${esc(t.grupo || '(sin grupo)')}</li>`).join('')}</ul>` : '') +
      `<p class="${total === tickets.length ? 'ok' : 'mal'}">Control: ${total} de ${tickets.length} tickets ${total === tickets.length ? '✓' : '✗'} · ${esc(nombre)}</p>`;
    aviso('Reporte descargado ✓');
  } catch (e) {
    res.innerHTML = `<p class="mal">No se pudo generar: ${esc(e.message)}</p>`;
    aviso('Error al generar', false);
  }
}

/* ===== Render de secciones (recuerda cuáles están abiertas) ===== */
const LS = 'pivotV55_secciones';   // clave nueva: aplica el nuevo orden (solo las 2 primeras abiertas)
const leer = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } };
const guardar = est => { try { localStorage.setItem(LS, JSON.stringify(est)); } catch (e) {} };

function render() {
  const est = leer();
  $('secciones').innerHTML = GRUPOS.map(g =>
    `<details data-id="${g.id}" style="--c:${g.color}" ${(est[g.id] ?? !g.cerrado) ? 'open' : ''}>
      <summary>${g.titulo}</summary>
      <div class="grid">${g.items.map((it, k) =>
        `<button class="b" data-g="${g.id}" data-k="${k}" title="${it.tip || ''}">${it.l}</button>`).join('')}</div>
    </details>`).join('');
  document.querySelectorAll('details').forEach(d =>
    d.addEventListener('toggle', () => { const e = leer(); e[d.dataset.id] = d.open; guardar(e); }));
}
$('secciones').addEventListener('mousedown', e => { if (e.target.closest('.b')) e.preventDefault(); });
$('secciones').addEventListener('click', e => {
  const b = e.target.closest('.b[data-g]');
  if (!b) return;
  const it = GRUPOS.find(g => g.id === b.dataset.g).items[+b.dataset.k];
  if (it.ins) return insertar(it.ins());
  if (it.reporte) return abrirReporte();
  if (!validar(it)) return;
  if (it.form || it.multi) return abrirForm(it);
  cerrarForm();
  aplicar(it.txt(), it.html && it.html());
});
render();
if (!hayAjustes) abrirAjustes('Bienvenido: completa tus datos para usar las plantillas.');
