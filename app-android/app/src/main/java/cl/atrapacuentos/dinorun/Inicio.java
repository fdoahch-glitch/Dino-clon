package cl.atrapacuentos.dinorun;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;
import androidx.browser.trusted.TrustedWebActivityDisplayMode;
import com.google.androidbrowserhelper.trusted.TwaLauncher;
import com.google.androidbrowserhelper.trusted.splashscreens.SplashScreenStrategy;
import java.net.Socket;

/** Abre la app: enciende el servidor interno con el juego y lo abre en Chrome (mismo rendimiento que el navegador). */
public class Inicio extends Activity {
    private TwaLauncher launcher;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Intent s = new Intent(this, ServicioJuego.class);
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(s); else startService(s);
        new Thread(() -> {
            for (int i = 0; i < 50; i++) {            // espera hasta 5 s a que el servidor responda
                try (Socket t = new Socket("127.0.0.1", ServidorJuego.PUERTO)) { break; } catch (Exception e) { try { Thread.sleep(100); } catch (InterruptedException ignored) { } }
            }
            runOnUiThread(this::abrir);
        }).start();
    }

    private void abrir() {
        Uri url = Uri.parse("http://localhost:" + ServidorJuego.PUERTO + "/");
        TrustedWebActivityIntentBuilder tb = new TrustedWebActivityIntentBuilder(url)
                .setDisplayMode(new TrustedWebActivityDisplayMode.ImmersiveMode(false, 0));
        launcher = new TwaLauncher(this);
        launcher.launch(tb, null, (SplashScreenStrategy) null, () -> finish(), TwaLauncher.WEBVIEW_FALLBACK_STRATEGY);
    }

    @Override protected void onDestroy() {
        if (launcher != null) launcher.destroy();
        super.onDestroy();
    }
}
