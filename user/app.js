/* Play Media, user edition: YouTube on this phone only. No connection to the speaker at all (AI BOX has no password,
   so an app that can reach it can control it). Search goes to the server's search-only address /search. */
(() => {
  const card = document.createElement("r1-youtube-card");
  card.setConfig({ guest: true, aibox: "none", aibox_direct: true, user_only: true, search_url: "/search",
    phone_mode: true, phone_default: true });
  card.style.setProperty("--header-height", "0px");
  document.body.append(card);
  card.hass = {}; // starts the card; it plays YouTube itself

  const panel = () => card.shadowRoot && card.shadowRoot.querySelector('[data-panel="speaker"]');
  const link = (text, onClick) => {
    const a = document.createElement("a");
    a.textContent = text;
    a.style.cssText = "display:inline-flex; align-items:center; min-height:36px; padding:0 14px; margin-top:10px; border:1px solid var(--line); border-radius:999px; color:inherit; text-decoration:none; cursor:pointer";
    a.addEventListener("click", onClick);
    return a;
  };

  // the phone app: notification buttons, small floating window, update
  window.R1AppControl = (what) => {
    const bridge = card._aibox;
    if (!bridge || bridge.mode !== "dlna") return;
    const run = what === "next" ? bridge._dlnaNext(1) : bridge._dlnaCmd(what);
    run.catch((error) => card._message(error.message || String(error), true));
  };
  const pipStyle = document.createElement("style");
  pipStyle.textContent = ".player { position:static !important; isolation:auto !important; overflow:visible !important; } #video { position:fixed !important; inset:0 !important; z-index:2147483647 !important; display:block !important; background:#000; }"
    + " #video > * { position:absolute !important; inset:0 !important; width:100% !important; height:100% !important; transform:none !important; }";
  window.R1AppPip = (on) => {
    if (!card.shadowRoot) return;
    if (on) card.shadowRoot.append(pipStyle);
    else pipStyle.remove();
  };
  if (window.R1App && window.R1App.checkUpdate) {
    const version = window.R1App.version ? ` (đang dùng ${window.R1App.version()})` : "";
    const update = link(`Cập nhật app${version}`, () => window.R1App.checkUpdate());
    const place = () => (panel() ? panel().append(update) : setTimeout(place, 200));
    place();
  }

})();
