# Dino Run · juego y app Android

**APK completo:** el juego entero viene dentro de la app. Al abrirla, la app enciende un pequeño
servidor dentro del celular (http://localhost:47821) y abre el juego en **Chrome a pantalla completa**,
así rinde igual que en el navegador (90/120 FPS), con la misma calidad y sin internet.

## Instalar

Descarga `DinoRun.apk` desde **[Releases](../../releases/latest)** en el celular e instálalo.
No necesita internet. Para una versión nueva del juego se instala el APK nuevo encima (se conserva el progreso).

## Estructura

- `www/` — el juego (generado con `fuente/split.py` desde `Dinorun_PC_y_celular.html`).
- `web-extra/` — lo que se agrega al publicar: manifest, service worker (modo sin internet),
  íconos con el logo de Dino Run.
  `python3 web-extra/armar_sitio.py www CARPETA web-extra/assetlinks.json` arma el sitio.
- `app-android/` — la app Android: `Inicio` (abre Chrome), `ServicioJuego` + `ServidorJuego` (servidor interno).
  El workflow copia el sitio armado a `app-android/app/src/main/assets/site/` antes de compilar.
- `fuente/` — scripts con los que se genera el HTML del juego.
- `.github/workflows/android-apk.yml` — compila el APK y lo publica en Releases.

## Actualizar el juego

Regenerar `www/` con `fuente/split.py` y subirlo a `main`: GitHub compila un APK nuevo y lo deja en Releases.
