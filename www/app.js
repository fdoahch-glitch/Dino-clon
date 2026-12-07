/* Ajustes SOLO para la app Android (Capacitor). En el navegador no hace nada.
   1) Quita el "ritmo a la mitad" del juego (window.drPace): en la app, con cualquier tirón,
      bajaba de 60/90 a 30 FPS y cada 8 s probaba volver, lo que se sentía como pegones.
      Sin eso, el juego usa su resolución dinámica: baja un poco la nitidez y mantiene los FPS.
   2) Limita la densidad de píxeles que ve el juego a 1.25 (dibuja menos píxeles). */
(function () {
  var esApp = !!(window.Capacitor || window.androidBridge) || /; wv\)/.test(navigator.userAgent);
  if (!esApp) return;
  window.DR_APP = true;
  try {
    var cero = function () { return 0; }, no = function () { return false; };
    Object.defineProperty(window, "drPace", { configurable: true, get: function () { return cero; }, set: function () {} });
    Object.defineProperty(window, "drPaceOwn", { configurable: true, get: function () { return no; }, set: function () {} });
  } catch (e) {}
  try {
    var real = window.devicePixelRatio || 1, tope = Math.min(real, 1.25);
    Object.defineProperty(window, "devicePixelRatio", { configurable: true, get: function () { return tope; } });
  } catch (e) {}
})();
