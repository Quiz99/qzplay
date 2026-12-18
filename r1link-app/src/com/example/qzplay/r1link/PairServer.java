package com.example.qzplay.r1link;

import org.json.JSONObject;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.Charset;

/**
 * Mã ghép trong mạng nhà: GET http://&lt;loa&gt;:8095/pair -> {"id","name","code","exp"}
 * (8095: cổng 8091 trùng WebUI của R1BOX).
 * Chỉ trả lời máy trong mạng riêng (192.168/10/172.16-31). Ai vào được mạng nhà thì ghép được —
 * giống AI BOX vốn không có mật khẩu trong mạng nhà; từ Internet không lấy được mã.
 */
final class PairServer {
    interface Code { JSONObject current(); }

    static final int PORT = 8095;
    private static final Charset UTF8 = Charset.forName("UTF-8");
    private final Code code;
    private volatile ServerSocket server;

    PairServer(Code code) { this.code = code; }

    void start() {
        Thread t = new Thread(() -> {
            while (true) {
                try (ServerSocket s = new ServerSocket(PORT, 4)) {
                    server = s;
                    while (true) {
                        Socket c = s.accept();
                        try { handle(c); } catch (Exception ignored) { } finally { try { c.close(); } catch (Exception ignored) { } }
                    }
                } catch (Exception e) {
                    try { Thread.sleep(30000); } catch (InterruptedException ignored) { }
                }
            }
        }, "r1link-pair");
        t.setDaemon(true);
        t.start();
    }

    private void handle(Socket c) throws Exception {
        c.setSoTimeout(5000);
        InputStream in = c.getInputStream();
        StringBuilder line = new StringBuilder();
        int ch;
        while ((ch = in.read()) >= 0 && ch != '\n' && line.length() < 512) line.append((char) ch);
        String req = line.toString();
        // read the rest of the headers: closing with unread data makes TCP reset the connection
        int run = 0, total = 0;
        while (run < 2 && total < 8192 && (ch = in.read()) >= 0) {
            total++;
            if (ch == '\n') run++;
            else if (ch != '\r') run = 0;
        }
        InetAddress from = c.getInetAddress();
        String body;
        int st;
        if (!(from.isSiteLocalAddress() || from.isLoopbackAddress())) { st = 403; body = "{\"error\":\"lan only\"}"; }
        else if (req.startsWith("GET /pair ") || req.startsWith("GET /pair?")) { st = 200; body = code.current().toString(); }
        else { st = 404; body = "{}"; }
        byte[] b = body.getBytes(UTF8);
        OutputStream out = c.getOutputStream();
        out.write(("HTTP/1.0 " + st + (st == 200 ? " OK" : " Error") + "\r\nContent-Type: application/json\r\nCache-Control: no-store\r\nContent-Length: "
                + b.length + "\r\nConnection: close\r\n\r\n").getBytes(UTF8));
        out.write(b);
        out.flush();
        c.shutdownOutput();
    }
}
