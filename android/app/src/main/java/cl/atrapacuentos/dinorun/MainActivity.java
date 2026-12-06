package cl.atrapacuentos.dinorun;

import android.os.Build;
import android.os.Bundle;
import android.view.Display;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

/**
 * Ajustes de rendimiento para el juego:
 * - Pide la tasa de refresco más alta de la pantalla (90/120 Hz). Sin esto Android deja
 *   las apps con WebView en 60 Hz o menos (pantallas adaptables), mientras Chrome sí la pide.
 * - Pantalla completa inmersiva, pantalla siempre encendida y WebView con prioridad alta.
 */
public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                | WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED);
        pedirRefrescoMaximo();
        configurarWebView();
        pantallaCompleta();
    }

    @Override
    public void onResume() {
        super.onResume();
        pedirRefrescoMaximo();
        pantallaCompleta();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            pedirRefrescoMaximo();
            pantallaCompleta();
        }
    }

    private void pedirRefrescoMaximo() {
        try {
            Window w = getWindow();
            Display d = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R ? getDisplay() : w.getWindowManager().getDefaultDisplay();
            if (d == null) return;
            Display.Mode actual = d.getMode();
            Display.Mode mejor = actual;
            for (Display.Mode m : d.getSupportedModes()) {
                if (m.getPhysicalWidth() == actual.getPhysicalWidth()
                        && m.getPhysicalHeight() == actual.getPhysicalHeight()
                        && m.getRefreshRate() > mejor.getRefreshRate()) {
                    mejor = m;
                }
            }
            WindowManager.LayoutParams lp = w.getAttributes();
            lp.preferredDisplayModeId = mejor.getModeId();
            lp.preferredRefreshRate = mejor.getRefreshRate();
            w.setAttributes(lp);

            WebView wv = bridge != null ? bridge.getWebView() : null;
            if (wv != null && Build.VERSION.SDK_INT >= 35) {
                wv.setRequestedFrameRate(View.REQUESTED_FRAME_RATE_CATEGORY_HIGH);
            }
        } catch (Throwable ignored) {
        }
    }

    private void configurarWebView() {
        try {
            WebView wv = bridge.getWebView();
            if (wv == null) return;
            WebSettings s = wv.getSettings();
            s.setMediaPlaybackRequiresUserGesture(false);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) s.setOffscreenPreRaster(true);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                wv.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
            }
            wv.setOverScrollMode(View.OVER_SCROLL_NEVER);
            wv.setVerticalScrollBarEnabled(false);
            wv.setHorizontalScrollBarEnabled(false);
        } catch (Throwable ignored) {
        }
    }

    private void pantallaCompleta() {
        try {
            Window w = getWindow();
            WindowCompat.setDecorFitsSystemWindows(w, false);
            WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
            c.hide(WindowInsetsCompat.Type.systemBars());
            c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        } catch (Throwable ignored) {
        }
    }
}
