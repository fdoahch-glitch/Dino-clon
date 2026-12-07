# Dino Run · juego y app Android

La app Android abre el juego **dentro de Chrome a pantalla completa** (Trusted Web Activity),
así rinde igual que en el navegador (90/120 FPS) y con la misma calidad.

## Instalar

Descarga `DinoRun.apk` desde **[Releases](../../releases/latest)** en el celular e instálalo.
La primera vez necesita internet para bajar el juego (~45 MB); después funciona sin conexión.

## Estructura

- `www/` — el juego (generado con `fuente/split.py` desde `Dinorun_PC_y_celular.html`).
- `web-extra/` — lo que se agrega al publicar: manifest, service worker (modo sin internet),
  íconos y `assetlinks.json` (permite que la app se abra sin la barra de Chrome).
  `python3 web-extra/armar_sitio.py www CARPETA web-extra/assetlinks.json` arma el sitio.
- `app-android/` — la app Android (abre el juego publicado en Chrome).
- `fuente/` — scripts con los que se genera el HTML del juego.
- `.github/workflows/android-apk.yml` — compila el APK y lo publica en Releases.

## Actualizar el juego

Regenerar `www/`, armar el sitio y publicarlo. La app no necesita reinstalarse:
toma la versión nueva al abrirla con internet.
