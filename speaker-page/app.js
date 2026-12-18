/* Runs the Play Media card on the speaker without Home Assistant. The card talks to AI BOX itself
   (class R1Aibox in card.js): WebSockets :8082 (music, Xiaozhi chat) and :8080 (volume);
   YouTube plays through the TriTue player (yt.sh).
   AI BOX has no password: anyone on the same Wi-Fi can control the speaker, so this page has no sign-in either. */
(() => {
  // served by the speaker itself; ?loa=IP lets the same page be tried from another computer
  const PARAMS = new URLSearchParams(location.search);
  const HOST = PARAMS.get("loa") || location.hostname;
  // the phone app (?app=1) serves this page under its own name and passes /yt.sh on to the speaker
  const CGI = PARAMS.get("app") || !PARAMS.get("loa") ? "/yt.sh" : `http://${HOST}:8090/yt.sh`;
  const card = document.createElement("r1-youtube-card");
  // YouTube goes through the TriTue player in Home Assistant (yt.sh on this speaker passes the request on);
  // AI BOX's own YouTube reader no longer gets the audio. Zing and the Xiaozhi chat stay on AI BOX.
  card.setConfig({ guest: true, voice: true, aibox: HOST, aibox_direct: true, tritue_cgi: CGI,
    phone_mode: true, phone_default: Boolean(window.R1App) }); // the phone app starts on the phone // "Phát trên điện thoại": YouTube with picture on this phone or computer
  card.style.setProperty("--header-height", "0px");
  document.body.append(card);
  card.hass = {}; // starts the AI BOX connection; it then hands the card its state

  // speaker panel menu (top right): short YouTube-style rows, no notes
  const App = window.R1App;
  const go = (url) => (App ? (location.href = url) : window.open(url, "_blank", "noopener"));
  let rows = [];
  // speakers R1 Hub knows at home (the app asks it; a browser reads it directly)
  const HUB_LIST = "http://YOUR_SERVER_IP:8100/r1/speakers.json";
  const speakers = async () => {
    try {
      const text = App && App.speakers ? App.speakers() : await (await fetch(HUB_LIST, { cache: "no-store" })).text();
      return (JSON.parse(text || "{}").speakers || []).filter((s) => s.ip);
    } catch (e) { return []; }
  };
  const fill = async () => {
    if (!card.shadowRoot || !card.menuItem) return setTimeout(fill, 200);
    const list = await speakers();
    rows.forEach((b) => b && b.remove());
    rows = [];
    const add = (...a) => rows.push(card.menuItem(...a));
    const here = list.find((s) => s.ip === HOST);
    // đã ghép điều khiển từ xa: danh sách đầy đủ (Local + Tunnel) nằm ở "Chọn loa"
    const joined = Boolean(App && App.pair && App.paired && App.paired() && App.remote);
    card.setSpeakers(joined ? list.filter((s) => s === here) : list, here ? here.id : "", (s) => {
      if (App && App.useSpeaker) App.useSpeaker(s.ip, s.id);
      else location.href = `http://${s.ip}:8090/${App ? "?app=1" : ""}`;
    });
    if (App) {
      // each phone adds its own speakers; that page (R1 Hub) also installs a new one and works from any network
      if (App.remoteToken) add("mdi:plus", "Thêm loa", () => { location.href = "https://YOUR_DOMAIN/app/?app=1&add=1"; }, "", 15, "speaker");
      if (joined) add("mdi:speaker-multiple", "Chọn loa", () => { location.href = "https://YOUR_DOMAIN/app/?app=1&chon=1"; }, "", 10, "speaker");
      else {
        if (list.length < 2) add("mdi:swap-horizontal", "Đổi loa", () => App.askSpeaker(), "", 10, "speaker");
        if (App.pair) add("mdi:link-variant", "Ghép điều khiển từ xa", () => App.pair(), "", 20, "speaker");
      }
      add("mdi:update", "Cập nhật app", () => App.checkUpdate && App.checkUpdate(), App.version ? App.version() : "", 95);
    } else if (/Android/i.test(navigator.userAgent)) {
      // on an Android phone's browser: offer the app (YouTube refuses embeds on an IP address)
      add("mdi:download", "Tải app điện thoại", () => { location.href = "/PlayMusicR1.apk"; }, "", 95);
    }
    add("mdi:cog-outline", "Cài đặt loa", () => go(`http://${HOST}:8081/`), "", 60, "speaker");
  };
  fill();

  // the phone app's notification buttons (pause / resume / next / stop) for music playing on the phone
  window.R1AppControl = (what) => {
    const bridge = card._aibox;
    if (!bridge || bridge.mode !== "dlna") return;
    const run = what === "next" ? bridge._dlnaNext(1) : bridge._dlnaCmd(what);
    run.catch((error) => card._message(error.message || String(error), true));
  };

  // the phone app's small floating window (picture in picture): only the video fills it
  const pipStyle = document.createElement("style");
  pipStyle.textContent = ".player { position:static !important; isolation:auto !important; overflow:visible !important; } #video { position:fixed !important; inset:0 !important; z-index:2147483647 !important; display:block !important; background:#000; }"
    + " #video > * { position:absolute !important; inset:0 !important; width:100% !important; height:100% !important; transform:none !important; }";
  window.R1AppPip = (on) => {
    if (!card.shadowRoot) return;
    if (on) card.shadowRoot.append(pipStyle);
    else pipStyle.remove();
  };

  // the app tells the result of pairing
  window.R1AppPaired = (ok, text) => {
    card._message(ok ? "Đã ghép điều khiển từ xa" : text, !ok);
    if (ok) fill();
  };

})();
