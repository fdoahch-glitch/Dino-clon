# KTX2 (texturas comprimidas en la GPU)

`node build.mjs ../../www` (después de `npm i`) hace, sobre la carpeta `www/` ya generada por `split.py`:

1. Convierte a KTX2 UASTC (con mipmaps y Zstd) las texturas de todos los GLB embebidos: `js/drChi_*.js` y los `data:model/gltf-binary` de `js/bloque2.js`.
2. Convierte a `ktx2:<base64>` las texturas sueltas de GKD, CHD (color y normales) y REXD (T-Rex), y cambia sus cargadores para usar `drGetKTX2().parse`.
3. Copia `KTX2Loader` de three 0.186 y el transcodificador Basis a `www/three/ktx2/` y agrega `<script type="module" src="three/ktx2/drKtx2.js">` antes de `bloque2.js`.

Es idempotente: lo que ya es KTX2 no se vuelve a convertir. Pendiente (no convertido): las texturas `PHD` (árboles, rocas, suelo), que se pintan en canvas.
