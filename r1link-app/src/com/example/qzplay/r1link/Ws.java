package com.example.qzplay.r1link;

import android.util.Base64;

import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.URI;
import java.nio.charset.Charset;
import java.security.SecureRandom;

import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;

/**
 * WebSocket client tối giản (RFC 6455): ws:// và wss:// (kiểm tra tên máy chủ trong chứng chỉ).
 * Đọc chặn (một luồng đọc riêng); gửi có khoá.
 */
final class Ws {
    static final int TEXT = 1, BINARY = 2;
    private static final Charset UTF8 = Charset.forName("UTF-8");
    private static final SecureRandom RNG = new SecureRandom();

    final Socket sock;
    private final DataInputStream in;
    private final OutputStream out;
    private final int maxMessage;
    int lastOpcode;

    Ws(String url, String protocol, int connectTimeoutMs, int maxMessage) throws IOException {
        this.maxMessage = maxMessage;
        URI u = URI.create(url);
        boolean tls = "wss".equals(u.getScheme());
        String host = u.getHost();
        int port = u.getPort() > 0 ? u.getPort() : (tls ? 443 : 80);
        Socket raw = new Socket();
        raw.connect(new InetSocketAddress(host, port), connectTimeoutMs);
        raw.setTcpNoDelay(true);
        raw.setSoTimeout(connectTimeoutMs);
        if (tls) {
            SSLSocket s = (SSLSocket) ((SSLSocketFactory) SSLSocketFactory.getDefault()).createSocket(raw, host, port, true);
            // Android 5 does not send the server name (SNI) on a layered socket by itself; Cloudflare needs it
            try { s.getClass().getMethod("setHostname", String.class).invoke(s, host); } catch (Exception ignored) { }
            try { s.getClass().getMethod("setUseSessionTickets", boolean.class).invoke(s, true); } catch (Exception ignored) { }
            java.util.List<String> want = new java.util.ArrayList<>();
            for (String proto : s.getSupportedProtocols()) if (proto.equals("TLSv1.2") || proto.equals("TLSv1.3")) want.add(proto);
            if (!want.isEmpty()) s.setEnabledProtocols(want.toArray(new String[0]));
            s.startHandshake();
            if (!HttpsURLConnection.getDefaultHostnameVerifier().verify(host, s.getSession())) {
                s.close();
                throw new IOException("certificate does not match " + host);
            }
            sock = s;
        } else {
            sock = raw;
        }
        in = new DataInputStream(sock.getInputStream());
        out = sock.getOutputStream();
        byte[] k = new byte[16];
        RNG.nextBytes(k);
        String path = (u.getRawPath() == null || u.getRawPath().isEmpty() ? "/" : u.getRawPath())
                + (u.getRawQuery() != null ? "?" + u.getRawQuery() : "");
        String req = "GET " + path + " HTTP/1.1\r\nHost: " + host + (u.getPort() > 0 ? ":" + port : "")
                + "\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: "
                + Base64.encodeToString(k, Base64.NO_WRAP) + "\r\n"
                + (protocol != null ? "Sec-WebSocket-Protocol: " + protocol + "\r\n" : "")
                + "User-Agent: R1Link\r\n\r\n";
        out.write(req.getBytes(UTF8));
        out.flush();
        StringBuilder head = new StringBuilder();
        while (!head.toString().endsWith("\r\n\r\n")) {
            int c = in.read();
            if (c < 0) throw new IOException("closed during handshake");
            head.append((char) c);
            if (head.length() > 8192) throw new IOException("handshake too long");
        }
        String first = head.substring(0, Math.max(0, head.indexOf("\r\n")));
        if (!first.contains(" 101")) throw new IOException("handshake: " + first);
        sock.setSoTimeout(0);
    }

    void sendText(String s) throws IOException { send(TEXT, s.getBytes(UTF8)); }

    synchronized void send(int opcode, byte[] data) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream(data.length + 14);
        b.write(0x80 | opcode);
        int n = data.length;
        if (n < 126) b.write(0x80 | n);
        else if (n < 65536) { b.write(0x80 | 126); b.write(n >> 8); b.write(n & 0xff); }
        else { b.write(0x80 | 127); for (int i = 7; i >= 0; i--) b.write(i >= 4 ? 0 : (n >>> (8 * i)) & 0xff); }
        byte[] mask = new byte[4];
        RNG.nextBytes(mask);
        b.write(mask, 0, 4);
        byte[] m = new byte[n];
        for (int i = 0; i < n; i++) m[i] = (byte) (data[i] ^ mask[i & 3]);
        b.write(m, 0, n);
        out.write(b.toByteArray());
        out.flush();
    }

    /** Một thông điệp đầy đủ (ghép các khung tiếp nối); trả lời ping; ném IOException khi đóng. */
    byte[] read() throws IOException {
        ByteArrayOutputStream msg = new ByteArrayOutputStream();
        int opcode = -1;
        while (true) {
            int b0 = in.readUnsignedByte(), b1 = in.readUnsignedByte();
            int op = b0 & 0x0f;
            long len = b1 & 0x7f;
            if (len == 126) len = in.readUnsignedShort();
            else if (len == 127) len = in.readLong();
            byte[] mask = null;
            if ((b1 & 0x80) != 0) { mask = new byte[4]; in.readFully(mask); }
            if (len > maxMessage) throw new IOException("message too big");
            byte[] p = new byte[(int) len];
            in.readFully(p);
            if (mask != null) for (int i = 0; i < p.length; i++) p[i] ^= mask[i & 3];
            if (op == 8) throw new IOException("closed by peer");
            if (op == 9) { send(10, p); continue; }
            if (op == 10) continue;
            if (op != 0) opcode = op;
            msg.write(p, 0, p.length);
            if (msg.size() > maxMessage) throw new IOException("message too big");
            if ((b0 & 0x80) != 0) { lastOpcode = opcode; return msg.toByteArray(); }
        }
    }

    String readText() throws IOException { return new String(read(), UTF8); }

    void close() {
        try { send(8, new byte[0]); } catch (IOException ignored) { }
        try { sock.close(); } catch (IOException ignored) { }
    }

    /** Luồng byte liên tục trên các khung nhị phân (MQTT qua WebSocket). */
    InputStream binaryInput() {
        return new InputStream() {
            byte[] buf = new byte[0];
            int pos;

            @Override
            public int read() throws IOException {
                while (pos >= buf.length) { buf = Ws.this.read(); pos = 0; }
                return buf[pos++] & 0xff;
            }

            @Override
            public int read(byte[] b, int off, int len) throws IOException {
                while (pos >= buf.length) { buf = Ws.this.read(); pos = 0; }
                int n = Math.min(len, buf.length - pos);
                System.arraycopy(buf, pos, b, off, n);
                pos += n;
                return n;
            }
        };
    }

    OutputStream binaryOutput() {
        return new OutputStream() {
            @Override
            public void write(int b) throws IOException { send(BINARY, new byte[]{(byte) b}); }

            @Override
            public void write(byte[] b, int off, int len) throws IOException {
                byte[] x = new byte[len];
                System.arraycopy(b, off, x, 0, len);
                send(BINARY, x);
            }
        };
    }
}
