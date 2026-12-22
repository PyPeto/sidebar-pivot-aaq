const PREDET = { activa: true, cerrarFuera: true };
chrome.storage.local.get(PREDET).then(o => {
  for (const k in PREDET) {
    const c = document.getElementById(k);
    c.checked = o[k];
    c.addEventListener('change', () => chrome.storage.local.set({ [k]: c.checked }));
  }
});
