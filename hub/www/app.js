/* Play Media — điều khiển loa từ mọi nơi (https://YOUR_DOMAIN/app/).
   Mỗi máy (app QZPLAY hoặc trình duyệt) có mã máy riêng và token riêng; mỗi người có danh sách loa riêng.
   Thêm loa: mã loa (6 ký tự cuối MAC) -> "Lấy mã" -> loa đọc to 6 số -> nhập -> xong. */
(() => {
  const PARAMS = new URLSearchParams(location.search);
  const App = window.R1App;
  const KEY_TOKEN = "r1-remote-token", KEY_DEVICE = "r1-device-id";
  const store = {
    token: () => (App && App.remoteToken ? App.remoteToken() : "") || localStorage.getItem(KEY_TOKEN) || "",
    save: (t) => { if (App && App.saveToken) App.saveToken(t); else localStorage.setItem(KEY_TOKEN, t); },
    device: () => {
      if (App && App.deviceId) return App.deviceId();
      let d = localStorage.getItem(KEY_DEVICE);
      if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)); localStorage.setItem(KEY_DEVICE, d); }
      return d;
    },
    name: () => (App && App.deviceName ? App.deviceName() : /QZPLAYWindows/.test(navigator.userAgent) ? "Máy tính Windows" : /iPhone|iPad/.test(navigator.userAgent) ? "iPhone" : "Trình duyệt"),
  };

  const box = document.createElement("div");
  box.style.cssText = "color:#eee; font:15px/1.5 Roboto, Arial, sans-serif; padding:28px 20px; max-width:440px; margin:auto";
  const show = (...nodes) => { box.replaceChildren(...nodes); if (!box.isConnected) document.body.append(box); };
  const el = (tag, css, text) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined) e.textContent = text; return e; };
  const INPUT = "display:block; width:100%; box-sizing:border-box; margin:8px 0; padding:14px; border-radius:12px; border:1px solid #444; background:#1f1f1f; color:#eee; font-size:18px; letter-spacing:2px";
  const BTN = "display:block; width:100%; margin:8px 0; padding:14px; border-radius:999px; border:0; background:#cc0000; color:#fff; font-size:16px";
  const BTN2 = BTN + "; background:#2a2a2a";
  const api = async (path, body, token) => {
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
    const text = await r.text();
    if (!r.ok) throw Object.assign(new Error(text.length < 200 ? text : `Lỗi ${r.status}`), { status: r.status });
    return text ? JSON.parse(text) : {};
  };

  // ---- thêm loa
  const addSpeaker = (back, known) => {
    const note = el("div", "min-height:24px; color:#bbb; font-size:14px");
    const mac = el("input", INPUT); mac.placeholder = "Mã loa (6 ký tự, ví dụ A1B2C3)"; mac.maxLength = 17; mac.autocapitalize = "characters"; if (known) mac.value = known;
    const getCode = el("button", BTN, "Lấy mã");
    const code = el("input", INPUT); code.placeholder = "Mã loa vừa đọc (6 số)"; code.inputMode = "numeric"; code.maxLength = 6; code.hidden = true;
    const done = el("button", BTN, "Thêm loa"); done.hidden = true;
    const items = [el("h2", "font-weight:500; margin:0 0 8px", "Thêm loa"), mac, getCode, code, done, note];
    if (App && App.installSpeaker) { const b = el("button", BTN2, "Cài loa mới"); b.onclick = () => installSpeaker(() => addSpeaker(back)); items.push(b); }
    if (back) { const b = el("button", BTN2, "Quay lại"); b.onclick = back; items.push(b); }
    show(...items);
    getCode.onclick = async () => {
      getCode.disabled = true;
      try {
        const r = await api("/api/claim", { mac: mac.value });
        note.textContent = `${r.name} đang đọc mã 6 số, nghe rồi nhập vào đây. Mã dùng trong 5 phút, đọc lại vẫn là mã này.`;
        code.hidden = false; done.hidden = false; getCode.textContent = "Đọc lại mã"; code.focus();
      } catch (e) { note.textContent = e.message; }
      getCode.disabled = false;
    };
    done.onclick = async () => {
      done.disabled = true;
      try {
        const r = await api("/api/pair", { mac: mac.value, code: code.value, name: store.name(), device: store.device() }, store.token());
        if (r.token) store.save(r.token);
        location.search = "";
      } catch (e) { note.textContent = e.message; done.disabled = false; }
    };
  };

  // ---- cài loa mới (loa chỉ có AI BOX, cùng Wi-Fi với điện thoại): app tìm loa, chép gói cài, rồi tự ghép
  const installSpeaker = (back) => {
    const note = el("div", "min-height:24px; color:#bbb; font-size:14px; margin:8px 0", "Đang tìm loa trong Wi-Fi này…");
    const list = el("div");
    const key = el("input", INPUT); key.placeholder = "Mã cài (8 số)"; key.inputMode = "numeric"; key.maxLength = 9; key.hidden = true;
    const go = el("button", BTN, "Cài"); go.hidden = true;
    const again = el("button", BTN2, "Tìm lại");
    const quit = el("button", BTN2, "Quay lại"); quit.onclick = back;
    let ip = "";
    const busy = (on) => { for (const b of [go, again, quit, key]) b.disabled = on; };
    const search = () => { ip = ""; key.hidden = go.hidden = true; list.replaceChildren(); busy(false); again.disabled = true; note.textContent = "Đang tìm loa trong Wi-Fi này…"; App.findAibox(); };
    window.R1AppFound = (found) => {
      again.disabled = false;
      note.textContent = found.length ? "Chọn loa cần cài." : "Không thấy loa. Điện thoại và loa phải cùng Wi-Fi.";
      list.replaceChildren(...found.map((s) => {
        const b = el("button", BTN2 + "; text-align:left; border-radius:12px", `Phicomm R1 ${s.mac.replace(/:/g, "").slice(-6)} · ${s.ip}${s.installed ? " · đã cài, bấm để thêm" : ""}`);
        // đã cài rồi thì không cần mã cài: sang thẳng bước thêm loa, điền sẵn mã loa
        b.onclick = () => { if (s.installed) { addSpeaker(back, s.mac.replace(/:/g, "").slice(-6)); return; } ip = s.ip; for (const o of list.children) o.style.outline = ""; b.style.outline = "2px solid #cc0000"; key.hidden = go.hidden = false; key.focus(); };
        return b;
      }));
    };
    window.R1AppInstall = (state, text) => {
      if (state === "done") { location.search = `?app=1&dev=${encodeURIComponent(text)}`; return; }
      note.textContent = text;
      if (state === "error") busy(false);
    };
    go.onclick = () => {
      const k = key.value.replace(/\D/g, "");
      if (k.length !== 8) { note.textContent = "Mã cài gồm 8 số."; return; }
      store.device(); busy(true); App.installSpeaker(ip, k);
    };
    again.onclick = search;
    show(el("h2", "font-weight:500; margin:0 0 8px", "Cài loa mới"), note, list, key, go, again, quit);
    search();
  };

  // ---- điều khiển một loa
  const start = (speaker, all) => {
    box.remove();
    const card = document.createElement("r1-youtube-card");
    card.setConfig({ guest: true, voice: true, aibox: speaker.id, relay: true, tritue_cgi: `/yt/${speaker.id}`,
      phone_mode: true, phone_default: Boolean(App) });
    card.style.setProperty("--header-height", "0px");
    document.body.append(card);
    card.hass = {};
    const fill = () => {
      if (!card.shadowRoot || !card.menuItem) return setTimeout(fill, 200);
      card.setSpeakers([speaker], speaker.id, () => {});
      const news = all.filter((s) => s.upd);
      card.menuItem("mdi:speaker-multiple", "Chọn loa", () => { card.remove(); choose(all); }, news.length ? "● Có bản mới" : "", 10, "speaker");
      if (news.length && card._message) card._message(`${news.map((s) => s.name).join(", ")} có bản cập nhật mới. Vào menu loa → Chọn loa để cập nhật.`);
      card.menuItem("mdi:plus", "Thêm loa", () => { card.remove(); addSpeaker(() => location.reload()); }, "", 30, "speaker");
      if (IOS && !STANDALONE && !App) card.menuItem("mdi:cellphone-arrow-down", "Cài thành app trên iPhone", async () => iosGuide(await carry()), "", 94);
      card.menuItem("mdi:link-variant-off", "Gỡ loa này", async () => {
        if (!window.confirm(`Gỡ ${speaker.name} khỏi máy này?`)) return;
        try { await fetch("/api/unpair", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: speaker.id }) }); } catch (e) { /* offline */ }
        location.search = "";
      }, "", 85, "speaker");
    };
    fill();
    // Safari trên iPhone, chưa cài ra màn hình chính: hiện hướng dẫn một lần (bấm "Để sau" thì nhắc lại sau 7 ngày)
    const seen = +localStorage.getItem("qzplay-ios-guide") || 0;
    if (IOS && !STANDALONE && !App && !IN_APP && Date.now() - seen > 7 * 864e5) setTimeout(async () => iosGuide(await carry()), 2500);
    window.R1AppControl = (what) => {
      const bridge = card._aibox;
      if (!bridge || bridge.mode !== "dlna") return;
      const run = what === "next" ? bridge._dlnaNext(1) : bridge._dlnaCmd(what);
      run.catch((error) => card._message(error.message || String(error), true));
    };
    const pipStyle = document.createElement("style");
    pipStyle.textContent = ".player { position:static !important; isolation:auto !important; overflow:visible !important; } #video { position:fixed !important; inset:0 !important; z-index:2147483647 !important; display:block !important; background:#000; }"
      + " #video > * { position:absolute !important; inset:0 !important; width:100% !important; height:100% !important; transform:none !important; }";
    window.R1AppPip = (on) => { if (!card.shadowRoot) return; if (on) card.shadowRoot.append(pipStyle); else pipStyle.remove(); };
  };

  // một danh sách loa: Local = cùng mạng (app tìm thấy, mở thẳng), Tunnel = đã ghép qua máy chủ (dùng từ mọi nơi)
  const localSpeakers = () => {
    try { return App && App.speakers ? (JSON.parse(App.speakers() || "{}").speakers || []).filter((s) => s.ip && s.online !== false) : []; }
    catch (e) { return []; }
  };
  const TAG = "display:inline-block; margin-left:6px; padding:1px 8px; border-radius:999px; font-size:12px; font-weight:600; vertical-align:middle";
  // nút cập nhật trong danh sách loa: gửi lệnh qua máy chủ, rồi hỏi lại tới khi loa báo gói mới
  const UPD = "flex:none; margin-left:6px; padding:5px 10px; border:0; border-radius:999px; font-size:12px; font-weight:600; white-space:nowrap; color:#fff; cursor:pointer";
  const updateButton = (s) => {
    const u = el("span", UPD + "; background:#e67e22; box-shadow:0 0 8px rgba(230,126,34,.7)", "Cập nhật");
    u.setAttribute("role", "button");
    let busy = false;
    const paint = (text, bg, glow) => { u.textContent = text; u.style.background = bg; u.style.boxShadow = glow ? "0 0 8px rgba(230,126,34,.7)" : "none"; };
    const waiting = () => { busy = true; paint("Đang cập nhật…", "#555"); };
    const retry = () => { busy = false; paint("Thử lại", "#e67e22", true); };
    const watch = () => {
      const t0 = Date.now();
      const tick = async () => {
        try {
          const r = await fetch("/api/speakers", { cache: "no-store" });
          const now = ((await r.json()).speakers || []).find((x) => x.id === s.id) || {};
          if (now.online && !now.upd && !now.dang) { paint("Đã cập nhật ✓", "#1f7a45"); return; }
        } catch (e) { /* loa đang khởi động lại */ }
        if (Date.now() - t0 < 300000) setTimeout(tick, 8000); else retry();
      };
      setTimeout(tick, 8000);
    };
    if (s.dang) { waiting(); watch(); }
    u.onclick = async (e) => {
      e.stopPropagation();
      if (busy) return;
      if (!window.confirm(`Cập nhật ${s.name}? Vòng đèn sẽ chạy trong lúc cập nhật, nháy xanh lá khi xong, rồi loa tự khởi động lại (khoảng 1–2 phút).`)) return;
      waiting();
      try { await api("/api/update", { id: s.id }); watch(); }
      catch (err) { retry(); window.alert(err.message); }
    };
    return u;
  };

  const choose = (list) => {
    const rows = new Map();
    for (const s of list) rows.set(s.id, { id: s.id, name: s.name, online: Boolean(s.online), tunnel: true, upd: s.upd, dang: s.dang });
    for (const s of localSpeakers()) {
      const r = rows.get(s.id) || { id: s.id, name: s.name, online: true };
      rows.set(s.id, { ...r, online: true, ip: s.ip });
    }
    const items = [el("h2", "font-weight:500; margin:0 0 8px", "Chọn loa")];
    for (const s of rows.values()) {
      const b = el("button", BTN2 + "; text-align:left; border-radius:12px; display:flex; align-items:center; gap:10px");
      const dot = el("span", `flex:none; width:10px; height:10px; border-radius:50%; background:${s.online ? "#2ecc71; box-shadow:0 0 6px rgba(46,204,113,.8)" : "#ff5252; box-shadow:0 0 6px rgba(255,82,82,.8)"}`);
      dot.title = s.online ? "Đang kết nối" : "Mất kết nối";
      const name = el("span", "flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap", s.name);
      const tags = el("span", "flex:none");
      if (s.ip) tags.append(el("span", TAG + "; background:#1f3d2a; color:#7ee2a0", "Local"));
      if (s.tunnel) tags.append(el("span", TAG + "; background:#1d2f45; color:#8cc4ff", "Tunnel"));
      b.append(dot, name, tags);
      if (s.upd || s.dang) b.append(updateButton(s));
      b.onclick = () => { if (s.ip && App && App.useSpeaker) App.useSpeaker(s.ip, s.id); else location.search = `?dev=${encodeURIComponent(s.id)}`; };
      items.push(b);
    }
    const add = el("button", BTN, "Thêm loa"); add.onclick = () => addSpeaker(() => location.reload()); items.push(add);
    if (App && App.lan && !localSpeakers().length) { const b = el("button", BTN2, "Tìm loa trong mạng nhà"); b.onclick = () => App.lan(); items.push(b); }
    show(...items);
  };

  // ---- iPhone: đưa trang ra màn hình chính như app. Biểu tượng lưu riêng với Safari nên mang theo mã chuyển (dùng một lần).
  const UA = navigator.userAgent;
  const IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  const STANDALONE = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  const IN_APP = /FBAN|FBAV|FB_IAB|Messenger|Zalo|Instagram|Line\//i.test(UA);
  const iosApp = async (back) => {
    const h2 = el("h2", "font-weight:500; margin:0 0 8px", "Đưa QZPLAY ra màn hình chính");
    const step = (n, text) => { const p = el("div", "display:flex; gap:12px; margin:14px 0"); p.append(el("b", "flex:none; width:26px; height:26px; line-height:26px; text-align:center; border-radius:50%; background:#cc0000", String(n)), el("div", "", text)); return p; };
    const quit = el("button", BTN2, "Quay lại"); quit.onclick = back;
    if (IN_APP) {
      const copy = el("button", BTN, "Chép địa chỉ");
      const f = el("input", INPUT); f.value = "https://YOUR_DOMAIN/app/"; f.readOnly = true; f.style.fontSize = "15px"; f.style.letterSpacing = "0";
      copy.onclick = () => { f.select(); copy.textContent = document.execCommand("copy") ? "Đã chép" : "Giữ vào ô trên để chép"; };
      show(h2, el("p", "color:#bbb", "Trang đang mở trong Messenger hoặc Zalo, chỗ này không thêm được. Chép địa chỉ rồi mở bằng Safari."), f, copy, quit);
      return;
    }
    show(h2, el("p", "color:#bbb", "Đang chuẩn bị…"));
    const ready = await carry();
    show(h2, step(1, "Bấm nút Chia sẻ (hình vuông có mũi tên lên). Không thấy thì bấm dấu ba chấm trước."), step(2, "Chọn Thêm vào MH chính."), step(3, "Bấm Thêm. Từ giờ mở bằng biểu tượng QZPLAY."),
      el("p", "color:#bbb; font-size:14px", ready ? "Các loa đã thêm sẽ có sẵn trong đó." : "Lần đầu mở cần thêm loa lại."), quit);
    iosGuide(ready);
  };

  // mã chuyển (dùng một lần): biểu tượng trên màn hình chính lưu riêng với Safari, mang theo để khỏi thêm loa lại
  let carried_ = null;
  const carry = async () => {
    if (carried_ !== null) return carried_;
    try {
      const { k } = await api("/api/carry", null, store.token());
      const link = document.querySelector('link[rel="manifest"]');
      if (link) link.remove();
      const m = document.createElement("link"); m.rel = "manifest"; m.href = `/app/app.webmanifest?k=${k}`; document.head.append(m);
      history.replaceState(null, "", `/app/?k=${k}` + (PARAMS.get("dev") ? `&dev=${encodeURIComponent(PARAMS.get("dev"))}` : ""));
      carried_ = true;
    } catch (e) { carried_ = false; /* vẫn thêm được, chỉ phải thêm loa lại */ }
    return carried_;
  };

  // ---- lớp hướng dẫn có mũi tên chỉ đúng nút của trình duyệt đang dùng
  const SAFARI_VER = +((/Version\/(\d+)/.exec(UA) || [])[1] || 0);
  const CHROME_IOS = /CriOS|EdgiOS|FxiOS/.test(UA);
  const IPAD = /iPad/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  const ICON = {
    share: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2"/></svg>',
    more: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    done: '<span style="font:600 15px -apple-system,Arial;color:#3fa9ff">Thêm</span>',
    add: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>',
  };
  const iosGuide = (ready, onClose) => {
    if (document.getElementById("qzplay-ios-guide")) return;
    // trình duyệt nào, nút ở đâu
    const where = CHROME_IOS || IPAD ? "top" : SAFARI_VER >= 26 ? "corner" : "bottom";
    const steps = where === "corner"
      ? [["more", "Bấm nút <b>•••</b> ở góc dưới bên phải (mũi tên chỉ)"], ["share", "Bấm <b>Chia sẻ</b>"], ["add", "Kéo xuống, bấm <b>Thêm vào MH chính</b> (không thấy thì bấm <b>Xem thêm</b>)"], ["done", "Bấm <b>Thêm</b> ở góc trên bên phải"]]
      : [["share", where === "top" ? "Bấm nút <b>Chia sẻ</b> ở góc trên bên phải (mũi tên chỉ)" : "Bấm nút <b>Chia sẻ</b> ở giữa thanh dưới (mũi tên chỉ)"],
         ["add", "Kéo xuống, bấm <b>Thêm vào MH chính</b>"], ["done", "Bấm <b>Thêm</b> ở góc trên bên phải"]];
    const o = document.createElement("div");
    o.id = "qzplay-ios-guide";
    o.innerHTML = `<style>
#qzplay-ios-guide{position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.78);color:#fff;font:16px/1.45 -apple-system,Roboto,Arial,sans-serif;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
#qzplay-ios-guide .card{position:absolute;left:16px;right:16px;${where === "top" ? "top:120px" : "top:max(40px,env(safe-area-inset-top))"};max-width:440px;margin:auto;background:#1c1c1e;border-radius:22px;padding:20px 18px 14px;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#qzplay-ios-guide h3{margin:0 0 4px;font-size:20px;display:flex;align-items:center;gap:10px}
#qzplay-ios-guide h3 img{width:36px;height:36px;border-radius:9px}
#qzplay-ios-guide .sub{color:#aaa;font-size:14px;margin:0 0 10px}
#qzplay-ios-guide ol{list-style:none;margin:0;padding:0}
#qzplay-ios-guide li{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #2c2c2e}
#qzplay-ios-guide .n{flex:none;width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#ff3fa4,#3fc8ff);text-align:center;line-height:26px;font-weight:700;font-size:14px}
#qzplay-ios-guide .ic{flex:none;width:40px;height:40px;border-radius:10px;background:#2c2c2e;display:flex;align-items:center;justify-content:center;color:#3fa9ff}
#qzplay-ios-guide .ic.empty{background:none}
#qzplay-ios-guide .ok{display:block;width:100%;margin:12px 0 0;padding:13px;border:0;border-radius:999px;background:#2c2c2e;color:#fff;font-size:15px}
#qzplay-ios-guide .arrow{position:absolute;width:64px;height:64px;color:#ff4fb0;filter:drop-shadow(0 0 10px rgba(255,60,170,.9));animation:qz-bob 1s ease-in-out infinite}
#qzplay-ios-guide .arrow.bottom{left:50%;margin-left:-32px;bottom:calc(8px + env(safe-area-inset-bottom))}
#qzplay-ios-guide .arrow.corner{right:6px;bottom:calc(8px + env(safe-area-inset-bottom))}
#qzplay-ios-guide .arrow.top{right:14px;top:6px;transform:rotate(180deg);animation-name:qz-bob-up}
@keyframes qz-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(12px)}}
@keyframes qz-bob-up{0%,100%{transform:rotate(180deg) translateY(0)}50%{transform:rotate(180deg) translateY(12px)}}
</style>
<div class="card" role="dialog" aria-label="Đưa QZPLAY ra màn hình chính">
  <h3><img src="/app/app-180.png" alt="">Đưa QZPLAY ra màn hình chính</h3>
  <p class="sub">${ready ? "Mở bằng biểu tượng QZPLAY như một app, các loa đã thêm có sẵn." : "Mở bằng biểu tượng QZPLAY như một app."}</p>
  <ol>${steps.map(([icon, text], i) => `<li><span class="n">${i + 1}</span><span class="ic${icon ? "" : " empty"}">${icon ? ICON[icon] : ""}</span><span>${text}</span></li>`).join("")}</ol>
  <button class="ok" type="button">Để sau</button>
</div>
<svg class="arrow ${where}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22 3.5 12.5h5.5V2h6v10.5h5.5z"/></svg>`;
    const close = () => { o.remove(); localStorage.setItem("qzplay-ios-guide", String(Date.now())); if (onClose) onClose(); };
    o.querySelector(".ok").onclick = close;
    document.body.append(o);
  };

  // từ trang cài (/cai/): #<id loa>.<mã ghép> đọc ngay trên loa; hỏi một lần rồi thêm
  const addFromSetup = (id, code) => {
    const note = el("div", "min-height:24px; color:#bbb; font-size:14px");
    const ok = el("button", BTN, "Thêm loa"), no = el("button", BTN2, "Bỏ qua");
    no.onclick = () => { location.search = ""; };
    ok.onclick = async () => {
      ok.disabled = true;
      try {
        const r = await api("/api/pair", { id, code, name: store.name(), device: store.device() }, store.token());
        if (r.token) store.save(r.token);
        location.search = "";
      } catch (e) { note.textContent = `${e.message} Quay lại trang cài và bấm thêm lần nữa.`; ok.disabled = false; }
    };
    show(el("h2", "font-weight:500; margin:0 0 8px", `Thêm loa Phicomm R1 ${id.slice(-4).toUpperCase()} vào máy này?`), ok, no, note);
  };

  (async () => {
    const given = /^#(r1_[0-9a-f]{12})\.([0-9]{4,12})$/.exec(location.hash);
    if (PARAMS.get("them") && given) { history.replaceState(null, "", location.pathname + location.search); addFromSetup(given[1], given[2]); return; }
    const carried = PARAMS.get("k");
    if (carried && STANDALONE && !store.token()) {
      try { store.save((await api("/api/carried", { k: carried, device: store.device() })).token); } catch (e) { /* đã dùng: thêm loa như thường */ }
    }
    const token = store.token();
    if (!token) { addSpeaker(App && App.lan ? () => App.lan() : null); return; }
    let data;
    try {
      data = await api("/api/login", null, token);
    } catch (error) {
      if (error.status === 401) { addSpeaker(App && App.lan ? () => App.lan() : null); return; }
      show(el("p", "", `Không vào được máy chủ: ${error.message}`));
      return;
    }
    const list = data.speakers || [];
    if (PARAMS.get("add")) { addSpeaker(App && App.lan ? () => App.lan() : () => { location.search = ""; }); return; }
    if (!list.length) { addSpeaker(App && App.lan ? () => App.lan() : null); return; }
    if (PARAMS.get("chon")) { choose(list); return; }
    const pick = list.find((s) => s.id === PARAMS.get("dev")) || (list.length === 1 ? list[0] : null);
    if (pick) start(pick, list);
    else choose(list);
  })();
})();
