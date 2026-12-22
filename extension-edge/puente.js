/* Adapta la bitácora (index.html) para vivir dentro de la extensión, sin tocar su código:
   1. Guarda en chrome.storage lo que ella guarda en localStorage. Dentro de otra página, el navegador
      separa o bloquea el localStorage; así los ajustes son los mismos en todas las pestañas.
   2. "Restablecer" pide un segundo clic, porque el navegador bloquea confirm() en este contexto.
   3. Avisa al panel cuando pierde el foco o se pulsa Esc. */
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
      if (propio || k !== LS_CFG) continue;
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

  const s = document.createElement('script');
  s.src = 'bitacora.js';
  document.body.appendChild(s);
})();
