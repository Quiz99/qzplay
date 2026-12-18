package com.example.qzplay.r1link;

import java.io.ByteArrayOutputStream;
import java.io.Closeable;
import java.io.DataInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.Charset;

/**
 * Client MQTT 3.1.1 tối giản trên một cặp luồng (TCP, hoặc WebSocket cho mạng ngoài):
 * CONNECT (kèm will), PUBLISH QoS0, SUBSCRIBE QoS0, PING. Một luồng đọc riêng gọi Listener.
 */
final class Mqtt {
    interface Listener { void onMessage(String topic, String payload); }

    private static final Charset UTF8 = Charset.forName("UTF-8");
    private static final int MAX_IN = 512 * 1024;
    private final DataInputStream in;
    private final OutputStream out;
    private final Closeable conn;
    private final int keepAlive;
    private volatile long lastSend, lastRecv;
    private volatile boolean closed;

    Mqtt(InputStream in, OutputStream out, Closeable conn, int keepAliveSec) {
        this.in = new DataInputStream(in);
        this.out = out;
        this.conn = conn;
        this.keepAlive = keepAliveSec;
    }

    /** Gửi CONNECT và chờ CONNACK (luồng gốc phải đang có thời hạn đọc). */
    void connect(String clientId, String user, String pass, String willTopic, String willMsg) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        str(b, "MQTT");
        b.write(4);
        b.write(0x80 | 0x40 | 0x20 | 0x04 | 0x02); // user, pass, will retain, will, clean
        b.write(keepAlive >> 8); b.write(keepAlive & 0xff);
        str(b, clientId); str(b, willTopic); str(b, willMsg); str(b, user); str(b, pass);
        send(0x10, b.toByteArray());
        int h = in.readUnsignedByte();
        byte[] body = new byte[readLen()];
        in.readFully(body);
        if (h != 0x20 || body.length < 2 || body[1] != 0) throw new IOException("connack rc=" + (body.length >= 2 ? body[1] : -1));
        lastRecv = System.currentTimeMillis();
    }

    /** Luồng đọc: chạy tới khi mất kết nối. */
    void startReader(final Listener l, final Runnable onClosed) {
        Thread t = new Thread(() -> {
            try {
                while (!closed) {
                    int h = in.readUnsignedByte();
                    byte[] body = new byte[readLen()];
                    in.readFully(body);
                    lastRecv = System.currentTimeMillis();
                    if ((h & 0xF0) == 0x30 && body.length >= 2) {
                        int tl = ((body[0] & 0xff) << 8) | (body[1] & 0xff);
                        int off = 2 + tl + (((h >> 1) & 3) > 0 ? 2 : 0);
                        if (off <= body.length) {
                            try { l.onMessage(new String(body, 2, tl, UTF8), new String(body, off, body.length - off, UTF8)); }
                            catch (RuntimeException e) { /* một tin lỗi không làm rớt kết nối */ }
                        }
                    }
                }
            } catch (IOException e) {
                // mất kết nối
            } finally {
                close();
                onClosed.run();
            }
        }, "r1link-mqtt-read");
        t.setDaemon(true);
        t.start();
    }

    /** Gọi định kỳ từ luồng chính: gửi PING khi im lâu; báo false khi máy chủ im quá lâu. */
    boolean tick() {
        if (closed) return false;
        long now = System.currentTimeMillis();
        if (now - lastRecv > keepAlive * 2000L) { close(); return false; }
        if (now - lastSend > keepAlive * 500L) {
            try { send(0xC0, new byte[0]); } catch (IOException e) { close(); return false; }
        }
        return true;
    }

    boolean isOpen() { return !closed; }

    void publish(String topic, String payload, boolean retain) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        str(b, topic);
        byte[] p = payload.getBytes(UTF8);
        b.write(p, 0, p.length);
        send(0x30 | (retain ? 1 : 0), b.toByteArray());
    }

    void subscribe(String topic) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        b.write(0); b.write(1);
        str(b, topic);
        b.write(0);
        send(0x82, b.toByteArray());
    }

    void close() {
        if (closed) return;
        closed = true;
        try { send(0xE0, new byte[0]); } catch (IOException ignored) { }
        try { conn.close(); } catch (IOException ignored) { }
    }

    private synchronized void send(int header, byte[] body) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream(body.length + 5);
        b.write(header);
        int n = body.length;
        do { int d = n % 128; n /= 128; if (n > 0) d |= 0x80; b.write(d); } while (n > 0);
        b.write(body, 0, body.length);
        out.write(b.toByteArray()); // một lần ghi = một khung khi đi qua WebSocket
        out.flush();
        lastSend = System.currentTimeMillis();
    }

    private int readLen() throws IOException {
        int mul = 1, val = 0, d;
        do { d = in.readUnsignedByte(); val += (d & 127) * mul; mul *= 128; if (mul > 128 * 128 * 128 * 128) throw new IOException("len"); }
        while ((d & 128) != 0);
        if (val > MAX_IN) throw new IOException("packet too big");
        return val;
    }

    private static void str(ByteArrayOutputStream b, String s) {
        byte[] x = s.getBytes(UTF8);
        b.write(x.length >> 8); b.write(x.length & 0xff);
        b.write(x, 0, x.length);
    }
}
