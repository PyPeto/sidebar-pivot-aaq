/* Bitácora Pivot: pestañita y panel lateral sobre ServiceNow.
   Todo vive en un shadow DOM y la bitácora en un iframe propio, para no mezclar estilos con la página. */
(() => {
  const ID = 'bitacora-pivot';
  const ORIGEN = new URL(chrome.runtime.getURL('')).origin;
  const opciones = { activa: true, cerrarFuera: true };
  let host = null, caja, panel, lengueta, marco, abierto = false;

  const CSS = `
:host{all:initial!important;position:fixed!important;top:0!important;right:0!important;width:0!important;height:0!important;z-index:2147483647!important}
*{box-sizing:border-box}
.caja{--ancho:min(450px,calc(100vw - 30px));position:fixed;top:0;right:0;width:var(--ancho);height:100vh;transform:translateX(100%);transition:transform .24s ease;font:600 13px 'Segoe UI',Arial,sans-serif;color:#dde6ee;pointer-events:none}
.caja.abierta{transform:none}
.panel{display:flex;flex-direction:column;height:100%;background:#17202a;border-left:1px solid #344454;visibility:hidden;transition:visibility 0s .24s;pointer-events:auto}
.abierta .panel{visibility:visible;transition-delay:0s;box-shadow:-6px 0 24px rgba(0,0,0,.35)}
.cab{flex:none;display:flex;align-items:center;justify-content:space-between;height:36px;padding:0 6px 0 12px;background:#1c2732;border-bottom:1px solid #344454}
iframe{flex:1;width:100%;min-height:0;border:0;background:#17202a}
button{margin:0;border:0;color:inherit;font:inherit;cursor:pointer}
button:focus-visible{outline:2px solid #7ab8e6;outline-offset:-2px}
svg{display:block;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.x{display:grid;place-items:center;width:28px;height:28px;padding:0;border-radius:8px;background:transparent}
.x:hover{background:#384a5c}
.lengueta{position:absolute;top:50%;left:-26px;width:26px;height:112px;margin-top:-56px;padding:8px 0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;background:#202c38;border:1px solid #52667a;border-right:0;border-radius:10px 0 0 10px;font-size:12px;pointer-events:auto;transition:background .12s}
.lengueta:hover{background:#384a5c}
.lengueta span{writing-mode:vertical-rl;transform:rotate(180deg)}
.lengueta svg{color:#7ab8e6;transition:transform .24s ease}
.abierta .lengueta svg{transform:rotate(180deg)}
@media (prefers-reduced-motion:reduce){.caja,.panel,.lengueta,.lengueta svg{transition:none}}
[hidden]{display:none!important}
@media print{.caja{display:none}}`;

  function montar() {
    document.getElementById(ID)?.remove();   // resto de una versión anterior tras recargar la extensión
    host = document.createElement('div');
    host.id = ID;
    const raiz = host.attachShadow({ mode: 'closed' });
    const hoja = new CSSStyleSheet();
    hoja.replaceSync(CSS);
    raiz.adoptedStyleSheets = [hoja];
    raiz.innerHTML = `<div class="caja">
      <button class="lengueta" type="button" aria-expanded="false" aria-label="Abrir o cerrar la bitácora">
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Bitácora</span>
      </button>
      <div class="panel" role="complementary" aria-label="Bitácora Pivot">
        <div class="cab"><span>Bitácora Pivot</span>
          <button class="x" type="button" title="Cerrar" aria-label="Cerrar"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        </div>
      </div></div>`;
    caja = raiz.querySelector('.caja');
    panel = raiz.querySelector('.panel');
    lengueta = raiz.querySelector('.lengueta');
    lengueta.addEventListener('click', () => abierto ? cerrar() : abrir());
    raiz.querySelector('.x').addEventListener('click', cerrar);
    document.documentElement.appendChild(host);
  }


  function abrir() {
    if (!marco) {   // la bitácora se carga recién la primera vez que se abre
      let url;
      try { url = chrome.runtime.getURL('bitacora.html'); } catch (e) { return host.remove(); }   // extensión recargada: hace falta F5
      marco = document.createElement('iframe');
      marco.title = 'Bitácora Pivot';
      marco.allow = 'clipboard-write';
      marco.src = url;
      panel.appendChild(marco);
    }
    abierto = true;
    caja.classList.add('abierta');
    lengueta.setAttribute('aria-expanded', 'true');
    marco.focus();
  }

  function cerrar() {
    if (!abierto) return;
    const teniaFoco = document.activeElement === host;
    abierto = false;
    caja.classList.remove('abierta');
    lengueta.setAttribute('aria-expanded', 'false');
    if (teniaFoco) lengueta.focus({ preventScroll: true });
  }

  /* Clic fuera, en la propia página */
  document.addEventListener('pointerdown', e => {
    if (abierto && opciones.cerrarFuera && e.target !== host) cerrar();
  }, true);

  /* ServiceNow pone los formularios en otro iframe y esos clics no llegan aquí: la bitácora avisa cuando pierde el foco.
     No se cierra si el foco se fue a otra ventana (Outlook, selector de archivos) ni si el mouse sigue sobre el panel. */
  window.addEventListener('message', e => {
    if (!marco || e.source !== marco.contentWindow || e.origin !== ORIGEN) return;
    if (e.data === 'bitacora:cerrar') return cerrar();
    if (e.data !== 'bitacora:sin-foco') return;
    setTimeout(() => {
      if (abierto && opciones.cerrarFuera && document.hasFocus() && document.activeElement !== host && !panel.matches(':hover')) cerrar();
    }, 60);
  });

  function aplicar() {
    if (opciones.activa && !host) montar();
    if (!host) return;
    if (!opciones.activa) cerrar();
    caja.hidden = !opciones.activa;   // se oculta sin destruirla: al reactivarla sigue el texto a medio escribir
  }
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'local') return;
    for (const k in opciones) if (c[k]) opciones[k] = c[k].newValue ?? true;
    aplicar();
  });
  chrome.storage.local.get(opciones).then(o => { Object.assign(opciones, o); aplicar(); });
})();
