# Bitácora Pivot: extensión de Edge

Muestra la bitácora como panel lateral derecho (450 px como máximo) en todas las pestañas de `service-now.com`.

## Instalar

1. Descomprime el .zip en una carpeta fija, por ejemplo `Documentos\Bitacora-Pivot`. No la borres: Edge la lee desde ahí.
2. Abre `edge://extensions` y activa **Modo de desarrollador**.
3. Pulsa **Cargar descomprimida** y elige la carpeta que contiene `manifest.json`.
4. Recarga (F5) las pestañas de ServiceNow que ya tenías abiertas.

## Usar

- La pestañita **Bitácora** del borde derecho abre y cierra el panel. También se cierra con la X, con Esc o con un clic fuera.
- Es la misma bitácora en todas las pestañas: el texto, los formularios a medio llenar, las secciones y el panel abierto o cerrado te siguen al cambiar de pestaña. Lo escrito se borra al cerrar Edge. Los archivos elegidos en el reporte no pasan de una pestaña a otra.
- El icono de la extensión tiene dos interruptores: mostrar u ocultar la bitácora, y cerrar o no al hacer clic fuera.
- Para traer tus datos: en tu bitácora actual, **Ajustes > Exportar**; en el panel, **Ajustes > Importar** y **Guardar**.

## Actualizar

Reemplaza los archivos de la carpeta, pulsa **Recargar** en `edge://extensions` y luego F5 en ServiceNow. Los ajustes se conservan, salvo que quites la extensión: expórtalos antes.

## Privacidad

Solo se ejecuta en `https://*.service-now.com`, solo pide el permiso `storage`, no lee los tickets y no envía nada a internet. Tus ajustes quedan en tu navegador, no en el código.

## Para quien edite el código

`bitacora.html` y `bitacora.js` se generan desde el `index.html` del repositorio; no se editan a mano. Después de cambiar `index.html`:

    python herramientas/construir_extension.py
