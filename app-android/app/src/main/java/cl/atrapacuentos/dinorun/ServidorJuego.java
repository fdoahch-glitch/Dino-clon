package cl.atrapacuentos.dinorun;

import android.content.res.AssetManager;
import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Servidor web mínimo dentro de la app: entrega el juego (assets/site) en http://localhost:PUERTO
 *  para que Chrome lo abra desde el propio celular, sin internet. */
public class ServidorJuego {
    public static final int PUERTO = 47821;
    private final AssetManager assets;
    private ServerSocket server;
    private final ExecutorService pool = Executors.newFixedThreadPool(8);

    public ServidorJuego(AssetManager assets) { this.assets = assets; }

    public synchronized boolean iniciar() {
        if (server != null) return true;
        try {
            server = new ServerSocket(PUERTO, 50, InetAddress.getByName("127.0.0.1"));
            server.setReuseAddress(true);
        } catch (IOException e) {
            return false; // ya hay uno corriendo (de esta misma app)
        }
        Thread t = new Thread(() -> {
            while (server != null && !server.isClosed()) {
                try { Socket s = server.accept(); pool.execute(() -> atender(s)); } catch (IOException ignored) { }
            }
        }, "ServidorJuego");
        t.setDaemon(true);
        t.start();
        return true;
    }

    public synchronized void detener() {
        try { if (server != null) server.close(); } catch (IOException ignored) { }
        server = null;
    }

    private static String tipo(String p) {
        p = p.toLowerCase();
        if (p.endsWith(".html")) return "text/html; charset=utf-8";
        if (p.endsWith(".js") || p.endsWith(".mjs")) return "text/javascript; charset=utf-8";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".webmanifest")) return "application/manifest+json";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".glb")) return "model/gltf-binary";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        return "application/octet-stream";
    }

    private void atender(Socket s) {
        try (Socket sock = s) {
            sock.setSoTimeout(15000);
            InputStream in = new BufferedInputStream(sock.getInputStream());
            String linea = leerLinea(in);
            if (linea == null) return;
            while (true) { String h = leerLinea(in); if (h == null || h.isEmpty()) break; }
            String[] partes = linea.split(" ");
            if (partes.length < 2) return;
            String metodo = partes[0];
            String ruta = partes[1];
            int q = ruta.indexOf('?'); if (q >= 0) ruta = ruta.substring(0, q);
            ruta = URLDecoder.decode(ruta, "UTF-8");
            if (ruta.endsWith("/")) ruta += "index.html";
            if (ruta.contains("..")) ruta = "/index.html";
            OutputStream out = sock.getOutputStream();
            InputStream a;
            try { a = assets.open("site" + ruta, AssetManager.ACCESS_STREAMING); }
            catch (IOException e) {
                byte[] b = "No encontrado".getBytes(StandardCharsets.UTF_8);
                out.write(("HTTP/1.1 404 Not Found\r\nContent-Type: text/plain\r\nContent-Length: " + b.length + "\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
                out.write(b); out.flush(); return;
            }
            try (InputStream src = a) {
                long largo = -1;
                try { largo = assets.openFd("site" + ruta).getLength(); } catch (IOException ignored) { } // archivos comprimidos no tienen fd
                String cab = "HTTP/1.1 200 OK\r\nContent-Type: " + tipo(ruta) + "\r\n"
                        + (largo >= 0 ? "Content-Length: " + largo + "\r\n" : "")
                        + "Cache-Control: no-cache\r\nService-Worker-Allowed: /\r\nConnection: close\r\n\r\n";
                out.write(cab.getBytes(StandardCharsets.US_ASCII));
                if (!"HEAD".equals(metodo)) {
                    byte[] buf = new byte[256 * 1024]; int n;
                    while ((n = src.read(buf)) > 0) out.write(buf, 0, n);
                }
                out.flush();
            }
        } catch (IOException ignored) { }
    }

    private static String leerLinea(InputStream in) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream(); int c;
        while ((c = in.read()) != -1) { if (c == '\n') break; if (c != '\r') b.write(c); if (b.size() > 8192) break; }
        if (c == -1 && b.size() == 0) return null;
        return b.toString("UTF-8");
    }
}
