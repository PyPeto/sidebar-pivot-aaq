"""Genera la bitácora de la extensión a partir de index.html y arma el .zip.

Uso: python herramientas/construir_extension.py [carpeta_del_zip] [--prueba]
--prueba arma un .zip que se muestra en cualquier página web, para probar sin acceso a ServiceNow.
La carpeta extension-edge no cambia: sigue limitada a ServiceNow.
Las extensiones no permiten scripts dentro del HTML, así que el <script> pasa a bitacora.js.
"""
import json
import re
import sys
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
EXT = RAIZ / "extension-edge"

html = (RAIZ / "index.html").read_text(encoding="utf-8")
partes = re.findall(r"<script>\n?(.*?)</script>", html, flags=re.S)
version = re.search(r"<title>.*?V(\d+(?:\.\d+)*)</title>", html)
if len(partes) != 1 or not version:
    sys.exit("index.html debe tener un solo <script> y la versión en <title>.")

aviso = "Generado desde index.html con herramientas/construir_extension.py; no editar."
pagina = re.sub(r"<script>.*?</script>", lambda _: '<script src="puente.js"></script>', html, flags=re.S)
pagina = pagina.replace("<head>", f"<head>\n<!-- {aviso} -->", 1)
(EXT / "bitacora.html").write_text(pagina, encoding="utf-8", newline="\n")
(EXT / "bitacora.js").write_text(f"/* {aviso} */\n{partes[0]}", encoding="utf-8", newline="\n")

ruta = EXT / "manifest.json"
manifiesto = json.loads(ruta.read_text(encoding="utf-8"))
# La versión sigue a la bitácora; un cuarto número (5.7.0.1) queda libre para cambios solo de la extensión.
base = (version[1].split(".") + ["0", "0"])[:3]
if manifiesto["version"].split(".")[:3] != base:
    manifiesto["version"] = ".".join(base)
    ruta.write_text(json.dumps(manifiesto, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")

args = [a for a in sys.argv[1:] if a != "--prueba"]
prueba = "--prueba" in sys.argv
carpeta = "Bitacora-Pivot-Prueba" if prueba else "Bitacora-Pivot"
if prueba:
    manifiesto["name"] += " (prueba)"
    for regla in manifiesto["content_scripts"] + manifiesto["web_accessible_resources"]:
        regla["matches"] = ["https://*/*", "http://*/*"]
destino = Path(args[0]) if args else RAIZ
zip_ruta = destino / f"{carpeta}-Edge-{manifiesto['version']}.zip"
with zipfile.ZipFile(zip_ruta, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(EXT.rglob("*")):
        if f == ruta:
            z.writestr(f"{carpeta}/manifest.json", json.dumps(manifiesto, ensure_ascii=False, indent=2) + "\n")
        elif f.is_file():
            z.write(f, Path(carpeta) / f.relative_to(EXT))
print(zip_ruta)
