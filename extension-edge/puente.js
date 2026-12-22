/* Adapta la bitácora (index.html) para vivir dentro de la extensión, sin tocar su código:
   1. Guarda en chrome.storage lo que ella guarda en localStorage. Dentro de otra página, el navegador
      separa o bloquea el localStorage; así los ajustes son los mismos en todas las pestañas.
   2. "Restablecer" pide un segundo clic, porque el navegador bloquea confirm() en este contexto.
   3. Comparte entre pestañas lo que se está escribiendo: el texto, el formulario abierto y sus campos.
      Va en storage.session: queda en memoria y se borra al cerrar el navegador.
   4. Avisa al panel cuando pierde el foco o se pulsa Esc. */
(async () => {
  const PRE = 'bitacora:', datos = {};
  const todo = await chrome.storage.local.get(null);
  for (const k in todo) if (k.startsWith(PRE)) datos[k.slice(PRE.length)] = todo[k];

  Object.defineProperty(window, 'localStorage', { value: {
    getItem: k => datos[k] ?? null,
    setItem: (k, v) => { datos[k] = String(v); chrome.storage.local.set({ [PRE + k]: datos[k] }); },
    removeItem: k => { delete datos[k]; chrome.storage.local.remove(PRE + k); }
  } });

  /* Cambios hechos en otra pestaña */
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'local') return;
    for (const clave in c) {
      if (!clave.startsWith(PRE)) continue;
      const k = clave.slice(PRE.length), v = c[clave].newValue;
      const propio = datos[k] === v;
      if (v === undefined) delete datos[k]; else datos[k] = v;
      if (propio) continue;
      if (k === LS) {
        const est = v ? JSON.parse(v) : {};
        document.querySelectorAll('#secciones details').forEach(d => { if (d.dataset.id in est) d.open = est[d.dataset.id]; });
      }
      if (k !== LS_CFG) continue;
      const nuevo = v ? JSON.parse(v) : {};
      CAMPOS.forEach(x => CFG[x.k] = nuevo[x.k] || '');
      calcDerivados();
      hayAjustes = !!v;
      if (v && $('a_ini')) cerrarForm();   // formulario de Ajustes con datos ya viejos
    }
  });

  let armado = null;
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-act=reset]');
    if (b && b !== armado) {
      e.stopImmediatePropagation();
      armado = b; b.textContent = 'Confirmar borrado';
    } else if (!b && armado) {
      armado.textContent = 'Restablecer'; armado = null;
    }
  }, true);
  window.confirm = () => true;   // solo se llega aquí con el segundo clic

  const avisar = m => { if (window.parent !== window) window.parent.postMessage(m, '*'); };
  window.addEventListener('blur', () => avisar('bitacora:sin-foco'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') avisar('bitacora:cerrar'); });

  /* ===== Borrador compartido ===== */
  const YO = crypto.randomUUID();
  let ultimaFoto = '', espera;
  const camposDe = A => Object.fromEntries([...A.querySelectorAll('input[id]:not([type=checkbox],[type=file])')].map(i => [i.id, i.value]));
  function foto() {
    const A = $('formArea');
    let form = null;
    if (!A.hidden) {
      if (formActual) form = { tipo: 'boton', l: formActual.l };
      else form = { tipo: $('rr1') ? 'reporte' : 'ajustes' };   // los archivos elegidos no se pueden pasar a otra pestaña
      form.campos = camposDe(A);
      if ($('filas')) form.filas = [...$('filas').querySelectorAll('.fila')].map(r => ({ num: r.querySelector('.fn').value, desc: r.querySelector('.fd').value }));
    }
    return JSON.stringify({ texto: editor.value, form, multi, porEsp, ultimo });
  }
  function publicar() {
    clearTimeout(espera);
    const f = foto();
    if (f === ultimaFoto) return;
    ultimaFoto = f;
    chrome.storage.session.set({ borrador: { de: YO, foto: f } });
  }
  function recibir(f) {
    clearTimeout(espera);
    if (f === foto()) { ultimaFoto = f; return; }
    const o = JSON.parse(f), A = $('formArea'), enfocar = HTMLElement.prototype.focus;
    HTMLElement.prototype.focus = () => {};   // no quitarle el foco a la página
    try {
      if (editor.value !== o.texto) editor.value = o.texto;
      Object.assign(ultimo, o.ultimo);
      multi = o.multi;
      const actual = A.hidden ? null : formActual ? formActual.l : $('rr1') ? 'reporte' : 'ajustes';
      const F = o.form, nuevo = F && (F.tipo === 'boton' ? F.l : F.tipo);
      if (!F) { if (actual) cerrarForm(); }
      else {
        if (nuevo !== actual) {
          if (F.tipo === 'reporte') abrirReporte();
          else if (F.tipo === 'ajustes') abrirAjustes();
          else abrirForm(GRUPOS.flatMap(g => g.items).find(i => i.l === F.l));
        }
        for (const id in F.campos) if ($(id)) $(id).value = F.campos[id];
        if (F.filas) {
          porEsp = o.porEsp;
          $('chkMulti').checked = multi;
          $('filas').innerHTML = F.filas.map(t => fila(formActual.pn, formActual.ph, t)).join('');
          pintarMulti();
        }
      }
    } finally { HTMLElement.prototype.focus = enfocar; }
    ultimaFoto = foto();
  }
  const { borrador } = await chrome.storage.session.get('borrador');
  function iniciar() {
    if (borrador) recibir(borrador.foto);
    for (const t of ['input', 'change', 'click', 'keyup'])
      document.addEventListener(t, () => { clearTimeout(espera); espera = setTimeout(publicar, 80); });
    window.addEventListener('blur', publicar);
    chrome.storage.onChanged.addListener((c, area) => {
      const b = area === 'session' && c.borrador?.newValue;
      if (b && b.de !== YO) recibir(b.foto);
    });
  }

  const s = document.createElement('script');
  s.src = 'bitacora.js';
  s.onload = iniciar;
  document.body.appendChild(s);
})();
