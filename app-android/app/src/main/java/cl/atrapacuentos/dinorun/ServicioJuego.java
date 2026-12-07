package cl.atrapacuentos.dinorun;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

/** Mantiene vivo el servidor interno mientras Chrome carga el juego. Se apaga solo a los 20 minutos
 *  (para entonces el juego ya quedó guardado en Chrome y funciona sin el servidor). */
public class ServicioJuego extends Service {
    static ServidorJuego servidor;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Runnable apagar = this::stopSelf;

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        String canal = "juego";
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(new NotificationChannel(canal, "Dino Run", NotificationManager.IMPORTANCE_MIN));
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, canal) : new Notification.Builder(this);
        Notification n = b.setContentTitle("Dino Run").setContentText("Juego listo").setSmallIcon(R.mipmap.ic_launcher).build();
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        else startForeground(1, n);
        if (servidor == null) servidor = new ServidorJuego(getAssets());
        servidor.iniciar();
        h.removeCallbacks(apagar);
        h.postDelayed(apagar, 20 * 60 * 1000);
        return START_NOT_STICKY;
    }

    @Override public void onDestroy() {
        h.removeCallbacks(apagar);
        if (servidor != null) servidor.detener();
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent i) { return null; }
}
