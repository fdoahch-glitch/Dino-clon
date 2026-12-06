# Dino Run (versión móvil) · app Android

Juego Dino Run empaquetado como app Android con [Capacitor](https://capacitorjs.com/).

## Descargar el APK

Cada vez que se sube un cambio a `main`, GitHub Actions compila el APK y lo publica en
**[Releases](../../releases/latest)** como `DinoRun.apk`. Ábrelo desde el celular,
descárgalo e instálalo (Android pedirá permitir "instalar apps de origen desconocido").

También se puede lanzar a mano: pestaña **Actions → Compilar APK Android → Run workflow**.

## Estructura

- `www/`: el juego (generado desde `Dinorun_PC_y_celular.html` con `fuente/split.py`, en archivos de menos de 20 MB).
- `android/`: proyecto Android de Capacitor.
- `fuente/`: scripts de parche usados para generar el HTML del juego.
- `.github/workflows/android-apk.yml`: compilación automática del APK.

## Actualizar el juego

```bash
python3 fuente/split.py Dinorun_PC_y_celular.html www
git add www && git commit -m "Actualizar juego" && git push
```

## Compilar en tu computador

Requiere Node 24+, JDK 21 y Android SDK.

```bash
npm ci
npx cap sync android
cd android && ./gradlew assembleDebug
```
