const R1_LOGO = "data:image/png;base64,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";
/* R1 media card v3: YouTube-style layout for the Phicomm R1 (VBot Client) in Home Assistant. */
const R1_PRE = "vbot_client_r1_vbot_assistant_";
const R1_SUF = "_vbot_client_r1";
const r1id = (domain, key) => `${domain}.${R1_PRE}${key}${R1_SUF}`;
const R1_PLAYER = r1id("media_player", "media_player");
const R1_FAV_KEY = "r1_youtube_favorites";
const R1_THEME_KEY = "r1_youtube_theme";
const R1_LAST_KEY = "r1-youtube-last-v2";

// Chips are plain keyword searches, not a recommendation feed.
const R1_CHIPS = [
  ["Remix TikTok", "nhạc remix tiktok"], ["Nhạc trẻ", "nhạc trẻ mới nhất"], ["Bolero", "bolero trữ tình"],
  ["Nhạc chill", "nhạc chill nhẹ nhàng"], ["Không lời", "nhạc không lời thư giãn"],
  ["Nhạc Hoa lời Việt", "nhạc hoa lời việt"], ["Thiếu nhi", "nhạc thiếu nhi vui nhộn"],
];
// The speaker returns at most about 12 results and has no paging. "Tải thêm" searches again with
// these words added and keeps the songs not listed yet.
const R1_MORE = ["mới nhất", "remix", "hay nhất", "tuyển tập", "live"];
const R1_PLAY_LIMIT = 30;
const R1_AUTOPLAY_KEY = "r1-youtube-autoplay";
const R1_HOLD_MS = 12000; // how long a gap between songs may last
const R1_OPEN_MS = 25000; // how long the speaker may take to start a chosen song
// One wave per sound mode of the speaker. The first rule that matches the equalizer preset (id or name) wins.
// speed: tempo, kick / snare: how hard the beat hits, up / down: how fast a level rises and falls.
const R1_AGENT_KEY = "r1-youtube-agent";
const R1_HUB = "https://YOUR_DOMAIN"; // R1 Hub: device list, "Hỏi AI" (thẻ cài qua HACS: đặt "hub:" trong cấu hình thẻ)
const R1_HUB_LAN = "http://YOUR_SERVER_IP:8102"; // hub trong mạng nhà (thẻ: "hub_lan:"), loa tải gói cập nhật từ đây
const r1Set = (v) => Boolean(v) && !/YOUR_/.test(v);
const r1Trim = (v) => String(v || "").replace(/\/+$/, "");
const R1_REPEAT = "phat_lap_lai_danh_sach_nhac";
const R1_AVATARS = ["#1e88e5", "#c2410c", "#2e7d32", "#7b1fa2", "#00838f", "#ad1457"];

const R1_STYLE = `
:host { display:block; --bg:#0f0f0f; --text:#f1f1f1; --dim:#aaaaaa; --chip:#272727; --chip-hover:#3f3f3f; --line:#303030; --field:#121212; --invert:#f1f1f1; --invert-text:#0f0f0f; }
:host([data-theme="light"]) { --bg:#ffffff; --text:#0f0f0f; --dim:#606060; --chip:#f2f2f2; --chip-hover:#e5e5e5; --line:#d3d3d3; --field:#ffffff; --invert:#0f0f0f; --invert-text:#ffffff; }
ha-card { display:flex; flex-direction:column; height:calc(100vh - var(--header-height, 56px) - var(--safe-area-inset-top, 0px) - var(--safe-area-inset-bottom, 0px)); height:calc(100dvh - var(--header-height, 56px) - var(--safe-area-inset-top, 0px) - var(--safe-area-inset-bottom, 0px)); min-height:420px; overflow:hidden; position:relative; background:var(--bg); color:var(--text); container-type:inline-size; border:0; border-radius:0; font-family:Roboto, Arial, sans-serif; }
[hidden] { display:none !important; }
button, input, select { font:inherit; color:var(--text); }
button { background:transparent; border:0; border-radius:999px; cursor:pointer; min-height:40px; min-width:40px; padding:0; display:inline-flex; align-items:center; justify-content:center; gap:8px; }
button:hover { background:var(--chip-hover); }
button:disabled { opacity:.5; cursor:default; }
button:focus-visible, input:focus-visible, select:focus-visible { outline:2px solid #3ea6ff; outline-offset:2px; }
select { background:var(--chip); border:1px solid var(--line); border-radius:10px; min-height:40px; padding:0 10px; min-width:0; }
select option { background:var(--chip); }
input[type=range] { width:100%; min-width:0; accent-color:#ff0033; }
.row { display:flex; gap:8px; align-items:center; }
.grow { flex:1; min-width:0; }
.dim { color:var(--dim); font-size:.85em; }

.top { flex:none; display:grid; grid-template-columns:auto minmax(0,1fr) auto; gap:8px 16px; align-items:center; padding:8px 16px; position:relative; }
button.brand:hover { background:transparent; }
.brand { font-weight:700; font-size:1.15em; letter-spacing:-.02em; white-space:nowrap; }
.brand ha-icon { color:#ff0033; --mdc-icon-size:32px; }
.brandlogo { width:30px; height:30px; flex:none; filter:drop-shadow(0 0 4px rgba(255,60,170,.45)); }
.searchbar { display:flex; align-items:center; gap:10px; justify-content:center; min-width:0; }
.searchbar form { display:flex; flex:1; max-width:600px; min-width:0; border:1px solid var(--line); border-radius:999px; overflow:hidden; background:var(--field); }
.searchbar input { flex:1; min-width:0; border:0; background:transparent; padding:0 16px; height:40px; }
.searchbar form button { border-radius:0; width:62px; background:var(--chip); border-left:1px solid var(--line); }
.round { background:var(--chip); flex:none; width:40px; height:40px; }
.actions { display:flex; gap:4px; justify-content:flex-end; }
.actions button.open { background:var(--chip-hover); }
.actions button.warn { color:#ff6b6b; }
.dot { display:inline-block; width:9px; height:9px; border-radius:50%; background:#2ecc71; box-shadow:0 0 6px rgba(46,204,113,.8); flex:none; vertical-align:middle; }
.dot.off { background:#ff5252; box-shadow:0 0 6px rgba(255,82,82,.8); }
.dot.live { animation:r1dot 1.6s ease-in-out infinite; }
@keyframes r1dot { 50% { opacity:.45; } }
#speakerButton { position:relative; }
#speakerButton .dot { position:absolute; right:6px; top:6px; width:8px; height:8px; }
.pop[data-panel="speaker"] > strong { display:flex; align-items:center; gap:8px; }
#playState { display:flex; align-items:center; gap:6px; }
#videoNote { display:none !important; }
.pmenu { margin-top:10px; padding-top:6px; border-top:1px solid var(--line, #333); display:flex; flex-direction:column; }
.pmenu button { display:flex; align-items:center; gap:16px; width:100%; min-height:46px; padding:0 6px; border:0; border-radius:8px; background:transparent; color:inherit; font:inherit; font-size:14px; text-align:left; cursor:pointer; }
.pmenu button:hover, .pmenu button:active { background:rgba(255,255,255,.08); }
.pop [hidden] { display:none !important; }
.pmenu .val { margin-left:auto; opacity:.6; font-size:13px; }
.pop { position:absolute; right:12px; top:100%; z-index:5; width:min(320px, calc(100% - 24px)); box-sizing:border-box; background:var(--chip); border-radius:12px; padding:14px 16px; box-shadow:0 8px 24px rgba(0,0,0,.5); }

.body { flex:1 1 0; min-height:0; display:grid; grid-template-columns:220px minmax(0,1fr); grid-template-rows:minmax(0,1fr); }
.phone { display:none !important; }
.dock { flex:none; background:var(--bg); }
.side { overflow-y:auto; padding:4px 12px; display:flex; flex-direction:column; gap:2px; }
.side button { justify-content:flex-start; border-radius:10px; padding:0 12px; gap:22px; min-height:42px; width:100%; }
.side button.on { background:var(--chip); font-weight:700; }
.side hr { border:0; border-top:1px solid var(--line); width:100%; margin:8px 0; }
.main { padding:0 16px 16px; min-width:0; min-height:0; overflow-y:auto; overscroll-behavior:contain; }
.chips { display:flex; gap:10px; overflow-x:auto; padding:4px 0 12px; scrollbar-width:none; }
.chips::-webkit-scrollbar { display:none; }
.chips button { flex:none; background:var(--chip); border-radius:8px; min-height:32px; padding:0 12px; font-size:.88em; font-weight:500; white-space:nowrap; }
.chips button.on { background:var(--invert); color:var(--invert-text); }
.msg { color:var(--dim); font-size:.9em; min-height:1.2em; margin-bottom:8px; }
.more { display:flex; justify-content:center; padding:20px 0 4px; }
.more button { background:var(--chip); padding:0 24px; font-weight:600; font-size:.9em; }
.msg.err { color:#ff8a80; font-weight:600; }

.grid { display:grid; gap:28px 16px; grid-template-columns:repeat(auto-fill, minmax(min(100%, 290px), 1fr)); }
.card { position:relative; min-width:0; }
.card .open { display:flex; flex-direction:column; align-items:stretch; justify-content:flex-start; gap:10px; width:100%; border-radius:12px; text-align:left; }
.card .open:hover { background:transparent; }
.pic { position:relative; display:block; aspect-ratio:16/9; border-radius:12px; overflow:hidden; background:var(--chip); }
.pic img { width:100%; height:100%; object-fit:cover; display:block; }
.badge { position:absolute; right:8px; bottom:8px; background:rgba(0,0,0,.8); color:#fff; font-size:.75em; font-weight:600; padding:2px 6px; border-radius:5px; }
.playing { position:absolute; left:8px; bottom:8px; background:#ff0033; color:#fff; font-size:.72em; font-weight:700; padding:2px 8px; border-radius:5px; display:none; }
.card.now .playing { display:block; }
.card.now .pic { outline:3px solid #ff0033; outline-offset:-3px; }
.meta { display:grid; grid-template-columns:36px minmax(0,1fr); gap:12px; padding-right:36px; }
.avatar { width:36px; height:36px; border-radius:50%; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:600; }
.name { font-weight:600; font-size:.95em; line-height:1.4; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow-wrap:anywhere; }
.who { display:block; color:var(--dim); font-size:.84em; margin-top:2px; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
button.heart { position:absolute; right:-6px; bottom:4px; font-size:1.25em; }
button.heart.fav { color:#ff4d73; }

.chat { display:flex; flex-direction:column; gap:10px; max-width:760px; margin:0 auto; height:calc(100% - 4px); min-height:320px; }
.chathead { display:flex; gap:10px; align-items:center; }
.chathead button { border:1px solid var(--line); padding:0 12px; flex:none; }
.log { flex:1; min-height:120px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; padding:12px; border-radius:14px; background:linear-gradient(160deg, rgba(99,102,241,.16), rgba(25,230,255,.06)); border:1px solid var(--line); }
.bubble { max-width:82%; padding:9px 14px; border-radius:16px; line-height:1.45; white-space:pre-wrap; overflow-wrap:anywhere; }
.bubble.me { align-self:flex-end; background:#2563eb; color:#fff; border-bottom-right-radius:4px; }
.bubble.bot { align-self:flex-start; background:var(--chip); border-bottom-left-radius:4px; }
.bubble.err { align-self:flex-start; background:#5f1d1d; color:#fff; }
.suggest { display:flex; gap:8px; overflow-x:auto; scrollbar-width:none; }
.suggest button { flex:none; background:var(--chip); min-height:32px; padding:0 12px; font-size:.85em; }
.say { display:flex; gap:8px; align-items:center; }
.say input { flex:1; min-width:0; height:42px; border-radius:999px; border:1px solid var(--line); background:var(--field); padding:0 16px; }
.say button.send { background:#2563eb; color:#fff; }
.pane { display:grid; gap:12px; grid-template-columns:repeat(auto-fill, minmax(min(100%, 300px), 1fr)); align-items:start; }
.panel { background:var(--chip); border-radius:12px; padding:14px; display:flex; flex-direction:column; gap:10px; }
.panel h3 { margin:0; font-size:1em; }
.panel button { border:1px solid var(--line); padding:0 12px; }
.panel button.on { background:var(--invert); color:var(--invert-text); border-color:transparent; }
.two { display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:8px; }
.slider { display:grid; grid-template-columns:88px minmax(0,1fr) 52px; gap:8px; align-items:center; }
.slider span:last-child { text-align:right; }
.kv { display:flex; justify-content:space-between; gap:12px; border-bottom:1px solid var(--line); padding-bottom:6px; }
.kv span:last-child { text-align:right; overflow-wrap:anywhere; min-width:0; }

.content { display:flex; flex-direction:column; gap:12px; min-height:100%; }
.listing { min-width:0; }
.content.chatting, .content.chatting .listing { height:100%; }
.content.chatting .listing { display:flex; flex-direction:column; }
.content.chatting .listing .chat { flex:1; width:100%; }
.screen { display:flex; flex-direction:column; gap:8px; width:100%; min-width:0; }
.player { position:relative; isolation:isolate; overflow:hidden; width:100%; aspect-ratio:16/9; min-height:180px; max-height:calc(100vh - var(--header-height, 56px) - 270px); max-height:calc(100dvh - var(--header-height, 56px) - 270px); border-radius:12px; background:#000; flex:none; }
.player .bg { position:absolute; inset:-30px; z-index:-1; background:#181818 center/cover no-repeat; filter:blur(22px) brightness(.45); }
.stage { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; }
.disc.blank::after { content:"♪"; color:#777; font-size:4.5em; }
.disc { display:flex; align-items:center; justify-content:center; height:min(68%, 280px); aspect-ratio:1; box-sizing:border-box; border-radius:50%; border:5px solid rgba(255,255,255,.22); background:#333 center/cover no-repeat; animation:r1spin 16s linear infinite; animation-play-state:paused; }
.screen.playing-now .disc { animation-play-state:running; }
@keyframes r1spin { to { transform:rotate(360deg); } }
@media (prefers-reduced-motion:reduce) { .disc { animation:none; } }
.video { position:absolute; inset:0; background:#000; }
.video iframe { width:100%; height:100%; border:0; display:block; }
.seek { display:block; margin:0; height:18px; box-sizing:border-box; }
.bar { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
/* on the phone the YouTube player has its own timeline and clock: no second one under it */
ha-card.onphone .screen :is(.seek, .time, #full) { display:none; }
/* a vertical video held upright: as tall as the YouTube app shows it */
@media (orientation:portrait) { ha-card.onphone:not(.immersive) .player.tall { aspect-ratio:auto; height:min(177.78vw, 74vh); height:min(177.78vw, 74dvh); max-height:none; } }
.bar button { background:var(--chip); width:42px; height:42px; }
.bar button.play { background:var(--invert); color:var(--invert-text); }
.time { background:var(--chip); border-radius:999px; padding:0 14px; line-height:42px; font-size:.86em; font-variant-numeric:tabular-nums; white-space:nowrap; }
.bar button.videotoggle { width:auto; padding:0 16px; margin-left:auto; font-size:.86em; font-weight:500; }
.bar button.videotoggle[aria-pressed="true"] { background:var(--invert); color:var(--invert-text); }
.screen .note { font-size:.76em; color:var(--dim); }
.screen .headline { font-weight:700; font-size:1.22em; line-height:1.35; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow-wrap:anywhere; }
.channel { display:flex; align-items:center; gap:12px; }
.channel .artist { font-weight:600; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
.under { display:flex; flex-wrap:wrap; align-items:center; gap:10px 16px; }
.under .channel { flex:1 1 220px; min-width:0; }
.acts { display:flex; gap:8px; max-width:100%; overflow-x:auto; scrollbar-width:none; }
.acts::-webkit-scrollbar { display:none; }
.acts button { flex:none; display:inline-flex; align-items:center; gap:7px; min-height:38px; padding:0 15px; border:1.5px solid transparent; border-radius:999px; background:var(--chip); font-weight:500; font-size:.88em; white-space:nowrap; --mdc-icon-size:19px; }
.acts [hidden] { display:none; }
.acts button.like.fav ha-icon { color:#ff4d73; }
.acts button.askai, .acts button.askai:hover { background:linear-gradient(var(--bg), var(--bg)) padding-box, linear-gradient(100deg, #3ea6ff, #8b5cf6 55%, #ff5c9d) border-box; }
.askai ha-icon, .ask .head ha-icon.spark { color:#8b7bff; }
ha-card.immersive .acts { display:none; }
/* "Hỏi về video này": under the picture on a phone, in the right column on a wide screen */
.ask { position:absolute; right:0; left:0; bottom:0; top:var(--ask-top, 0px); z-index:32; display:flex; flex-direction:column; gap:10px; box-sizing:border-box; padding:6px 14px calc(10px + env(safe-area-inset-bottom)); background:var(--bg); border-radius:14px 14px 0 0; }
.ask[hidden] { display:none; }
.renbox { position:fixed; inset:0; z-index:60; display:flex; align-items:flex-start; justify-content:center; padding:18vh 20px 0; background:rgba(0,0,0,.6); }
.renbox form { width:min(360px, 100%); box-sizing:border-box; display:flex; flex-direction:column; gap:12px; padding:18px; border-radius:16px; background:var(--chip); }
.renbox form { background-color:#262626; color:#f1f1f1; }
.renbox strong { font-size:1.1em; }
.renbox input { height:48px; box-sizing:border-box; border-radius:12px; border:1px solid #555; background:#181818; color:inherit; padding:0 14px; font-size:17px; }
.renbox .btns { display:flex; justify-content:flex-end; gap:8px; }
.renbox .btns button { min-height:42px; padding:0 20px; }
.renbox .btns .ok { background:#cc0000; color:#fff; }
.ask .head { display:flex; align-items:center; gap:8px; flex:none; }
.ask .head strong { font-size:1.08em; }
.ask .head button { margin-left:auto; min-width:40px; padding:0; justify-content:center; }
.ask .asklog { flex:1 1 0; min-height:0; overflow-y:auto; overscroll-behavior:contain; display:flex; flex-direction:column; align-items:flex-start; gap:10px; }
.ask .asklog > button { flex:none; justify-content:flex-start; text-align:left; background:var(--chip); border-radius:18px; min-height:40px; padding:9px 15px; font-size:.92em; line-height:1.35; white-space:normal; gap:8px; }
.ask .me { align-self:flex-end; flex:none; max-width:84%; background:var(--chip); border-radius:18px; padding:9px 15px; line-height:1.45; overflow-wrap:anywhere; }
.ask .ai { flex:none; max-width:100%; line-height:1.55; white-space:pre-wrap; overflow-wrap:anywhere; }
.ask .ai.err { color:var(--dim); }
.ask .ai.wait::after { content:"Đang xem video…"; background:linear-gradient(90deg, #3ea6ff, #8b5cf6, #ff5c9d, #3ea6ff) 0 0 / 300% 100%; -webkit-background-clip:text; background-clip:text; color:transparent; animation:r1wait 2.4s linear infinite; }
.ask .ai.wait.plain::after { content:"Đang nghĩ…"; }
@keyframes r1wait { to { background-position:-300% 0; } }
.ask form { flex:none; display:flex; gap:8px; align-items:center; }
.ask input { flex:1; min-width:0; height:44px; box-sizing:border-box; border-radius:999px; border:1px solid var(--line); background:var(--field); color:inherit; padding:0 16px; font-size:16px; }
.ask form button { width:44px; height:44px; min-width:44px; padding:0; justify-content:center; border-radius:50%; background:var(--invert); color:var(--invert-text); }
.ask .tiny { flex:none; text-align:center; font-size:.74em; color:var(--dim); margin-top:-4px; }
ha-card.asking.watching .main { overflow:hidden; }
ha-card.asking.watching .player.tall { height:38vh !important; height:38dvh !important; }
@container (max-width:700px) { ha-card.asking .dock .bottom { display:none !important; } }
@container (min-width:1000px) { ha-card.watching .ask { left:auto; width:418px; top:0; border-radius:14px; border:1px solid var(--line); right:8px; } ha-card.asking.watching .main { overflow-y:auto; } }
@container (min-width:701px) { ha-card:not(.watching) .ask { left:auto; right:16px; bottom:14px; top:auto; width:400px; height:min(600px, calc(100% - 28px)); border:1px solid var(--line); border-radius:18px; box-shadow:0 14px 40px rgba(0,0,0,.65); } }
button.menu { display:none; margin-right:4px; }
.bar button.on { background:var(--invert); color:var(--invert-text); }
/* Decorative: the speaker sends no audio data. The canvas moves while the speaker reports playing. */
.player .stage { z-index:1; }
.mini .art { position:relative; }
button#expand { display:none; }

/* Full screen: only the player and its controls, the artwork fills the background. */
ha-card.immersive { position:fixed; inset:0; z-index:9999; width:100vw; height:100vh; height:100dvh; min-height:0; background:#000; --text:#f1f1f1; --dim:#bbbbbb; --chip:rgba(255,255,255,.12); --chip-hover:rgba(255,255,255,.24); --invert:#f1f1f1; --invert-text:#0f0f0f; color:var(--text); }
ha-card.immersive :is(.top, .tabs, .side, .listing, .dock) { display:none !important; }
ha-card.immersive .body { grid-template-columns:minmax(0,1fr) !important; }
ha-card.immersive .main { padding:0; overflow:hidden; }
ha-card.immersive .content { display:flex !important; flex-direction:column; height:100%; }
ha-card.immersive .screen { position:static; height:100%; gap:10px; padding-bottom:calc(14px + env(safe-area-inset-bottom)); box-sizing:border-box; overflow-y:auto; }
ha-card.immersive .player { flex:1 0 220px; aspect-ratio:auto; max-height:none; border-radius:0; }
ha-card.immersive .disc { height:min(52%, 46vw, 420px); box-shadow:0 0 60px rgba(25,230,255,.35); }
ha-card.immersive :is(.seek, .bar, .headline, .under, .note) { margin-left:max(16px, 4vw); margin-right:max(16px, 4vw); }
ha-card.immersive .screen .seek { width:auto; }
ha-card.immersive .headline { font-size:1.45em; flex:none; }
ha-card.immersive .bar { justify-content:center; }
ha-card.immersive .bar button.videotoggle { margin-left:0; }
/* everything fits one screen: the artwork fills it, title and controls lie on its lower part */
ha-card.immersive :is(.under, .note, #minimize) { display:none !important; }
ha-card.immersive .screen { position:relative; justify-content:flex-end; overflow:hidden; }
ha-card.immersive .screen > * { position:relative; z-index:1; flex:none; }
ha-card.immersive .player { flex:1 1 0; min-height:0; }
ha-card.immersive .player:not(.has-video) { position:absolute; inset:0; z-index:0; height:auto; }
ha-card.immersive .player:not(.has-video)::after { content:""; position:absolute; inset:40% 0 0; background:linear-gradient(transparent, rgba(0,0,0,.82)); }
ha-card.immersive .player:not(.has-video) .stage { bottom:190px; }
ha-card.immersive .headline { order:1; } ha-card.immersive .seek { order:2; } ha-card.immersive .bar { order:3; }
@media (max-height:520px) {
  ha-card.immersive .screen { gap:6px; padding-bottom:calc(10px + env(safe-area-inset-bottom)); }
  ha-card.immersive .headline { -webkit-line-clamp:1; font-size:1.12em; }
  ha-card.immersive .player:not(.has-video) .stage { bottom:116px; }
  ha-card.immersive .disc { height:80%; }
}
ha-card.watching button.menu { display:inline-flex; }
ha-card.watching:not(.menu-open) .side { display:none; }
ha-card.watching:not(.menu-open) .body { grid-template-columns:minmax(0,1fr); }

@container (min-width:701px) {
  /* mini size: a floating box in the corner, like the YouTube miniplayer */
  ha-card.float .mini { position:absolute; right:16px; bottom:16px; z-index:6; width:340px; grid-template-columns:minmax(0,1fr) auto; gap:8px 6px; padding:0 0 8px; border:1px solid var(--line); border-radius:12px; overflow:hidden; background:var(--chip); box-shadow:0 10px 30px rgba(0,0,0,.55); }
  ha-card.float .mini .art { grid-column:1 / -1; }
  ha-card.float .mini .cover { width:100%; border-radius:0; background-color:#000; }
  ha-card.float .mini .minitext { grid-column:1; padding-left:12px; }
  ha-card.float button#expand { display:inline-flex; grid-column:2; margin-right:6px; }
  ha-card.float .mini .controls { grid-column:1 / -1; justify-content:center; }
  ha-card.float .main { padding-bottom:300px; }
  .content.watching .grid { grid-template-columns:minmax(0,1fr); gap:10px; }
  .content.watching .card .open { display:grid; grid-template-columns:168px minmax(0,1fr); align-items:start; gap:10px; border-radius:8px; }
  .content.watching .pic { border-radius:8px; }
  .content.watching .meta { grid-template-columns:minmax(0,1fr); padding-right:30px; }
  .content.watching .grid .avatar { display:none; }
  .content.watching .name { font-size:.9em; line-height:1.35; }
  .content.watching button.heart { top:42px; bottom:auto; right:-6px; }
}
@container (min-width:1000px) {
  .content.watching { display:grid; grid-template-columns:minmax(0,1fr) 402px; align-items:start; gap:24px; }
  .content.watching .screen { position:sticky; top:0; }
}

.mini { display:grid; grid-template-columns:auto minmax(0,1fr) auto; gap:12px; align-items:center; padding:8px 16px; background:var(--bg); border-top:1px solid var(--line); }
.cover { width:80px; aspect-ratio:16/9; border-radius:8px; background:var(--chip) center/cover no-repeat; }
.mini .cover, .mini .minitext { cursor:pointer; }
.mini .minitext { min-width:0; }
.mini .title { font-weight:600; font-size:.92em; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
.controls { display:flex; gap:2px; }
button.play { background:var(--invert); color:var(--invert-text); }
button.play:hover { background:var(--invert); }

@container (max-width:1000px) {
  .body { grid-template-columns:72px minmax(0,1fr); }
  .side { padding:4px; }
  .side button { flex-direction:column; justify-content:center; gap:3px; padding:6px 0; font-size:.68em; min-height:56px; }
}
@container (max-width:700px) {
  button.phone { display:inline-flex !important; }
  .top { grid-template-columns:minmax(0,1fr) auto; padding:8px 8px 4px 12px; }
  .searchbar { grid-column:1 / -1; grid-row:2; display:none; }
  .top.searching .searchbar { display:flex; }
  .tabs { flex:none; display:flex !important; gap:22px; overflow-x:auto; padding:0 12px; border-bottom:1px solid var(--line); scrollbar-width:none; }
  .tabs button { flex:none; border-radius:0; min-height:44px; font-size:1.02em; font-weight:500; border-bottom:3px solid transparent; }
  .tabs button:hover { background:transparent; }
  .tabs button.on { border-bottom-color:#ff0033; }
  .body { grid-template-columns:minmax(0,1fr); }
  .side { display:none; }
  .main { padding:0; }
  .chips { padding:10px 12px; gap:8px; }
  .msg { padding:0 12px; }
  .grid { grid-template-columns:minmax(0,1fr); gap:18px; }
  .card .open, .pic { border-radius:0; }
  .meta { padding:0 48px 0 12px; }
  .name { font-size:1.02em; }
  button.heart { right:4px; }
  .pane { padding:12px; }
  .chat { padding:10px 12px; height:100%; box-sizing:border-box; }
  .mini { grid-template-columns:96px minmax(0,1fr) auto; padding:0 4px 0 0; gap:8px; }
  .cover { width:96px; border-radius:0; }
  .mini .title { font-size:.86em; }
  .mini .dim { font-size:.74em; }
  .mini [data-act="prev"], .mini [data-press] { display:none; }
  ha-card.watching button.menu { display:none; }
  ha-card.watching .tabs { display:none !important; }
  .player { border-radius:0; max-height:none; }
  .screen .seek { width:calc(100% - 24px); }
  .screen .seek, .screen .bar, .screen .headline, .screen .under, .screen .note { margin-left:12px; margin-right:12px; }
  .bottom { display:grid !important; grid-template-columns:repeat(6, minmax(0,1fr)); border-top:1px solid var(--line); padding:4px 0 calc(4px + env(safe-area-inset-bottom)); }
  .bottom button { flex-direction:column; gap:2px; font-size:.68em; border-radius:10px; min-width:0; min-height:48px; }
  .bottom button.on { font-weight:700; }
  .plus { width:42px; height:42px; border-radius:50%; background:var(--chip); display:flex; align-items:center; justify-content:center; }
}
@container (max-width:400px) {
  .controls button { min-width:36px; }
  .mini { grid-template-columns:72px minmax(0,1fr) auto; }
  .cover { width:72px; }
  .tabs { gap:16px; }
  .bar { gap:4px; }
  .bar button { width:38px; height:38px; min-width:38px; }
  .time { padding:0 10px; line-height:38px; font-size:.78em; }
}

:host([data-guest]:not([data-voice])) :is([data-view="chat"], [data-page="chat"], [data-press="wakeup"]) { display:none !important; }
:host([data-guest]) :is([data-view="control"], [data-view="system"], [data-view="playlist"], .side hr) { display:none !important; }
@container (max-width:700px) {
  :host([data-guest]) .bottom { grid-template-columns:repeat(2, minmax(0,1fr)); }
  :host([data-guest][data-voice]) .bottom { grid-template-columns:repeat(3, minmax(0,1fr)); }
}
.talk { display:grid; grid-template-columns:2fr 1fr; gap:8px; }
.talk button { display:flex; align-items:center; justify-content:center; gap:6px; min-height:44px; border:1px solid var(--line); }
.talk[hidden] { display:none; }
:host([data-voice]) .chat .log { position:relative; background-repeat:no-repeat; background-position:center bottom; background-size:contain; }
:host([data-voice]) .chat.pictured .log .bubble { background:rgba(20,24,34,.68); color:#fff; border:1px solid rgba(255,255,255,.25); }
:host([data-voice]) .chat.pictured .log .bubble.me { background:rgba(37,99,235,.72); }
.mood { font-size:1.6em; line-height:1; min-width:1.3em; text-align:center; }
.mood.bounce { animation:r1pop .6s ease; }
@keyframes r1pop { 40% { transform:scale(1.6) rotate(-8deg); } }
.chathead .picture { display:flex; align-items:center; padding:0 10px; }
.chathead .picture[hidden] { display:none; }
/* speaker page: the conversation is a pop-up opened from a small floating bot */
:host([data-voice]) [data-view="chat"] { display:none !important; }
.body { position:relative; }
ha-card:is(.watching, .asking, .immersive) .botfab { display:none; }
ha-card.watching .chat.botpop { bottom:14px !important; }
.botfab { position:absolute; right:16px; bottom:14px; z-index:30; width:54px; height:54px; min-width:54px; padding:0; border:0; border-radius:50%; display:flex; align-items:center; justify-content:center; background:linear-gradient(135deg,#6366f1,#8b5cf6); color:#fff; box-shadow:0 6px 18px rgba(0,0,0,.5); cursor:pointer; --mdc-icon-size:28px; }
.botfab:hover { background:linear-gradient(135deg,#7477ff,#9d70ff); }
:host([data-voice]) .chat.botpop { position:absolute; right:16px; bottom:78px; z-index:31; width:min(380px, calc(100% - 24px)); height:min(600px, calc(100% - 88px)); min-height:0; max-width:none; margin:0; padding:12px; gap:8px; box-sizing:border-box; border:1px solid var(--line); border-radius:18px; background:#161a26; color:#f1f1f1; box-shadow:0 14px 40px rgba(0,0,0,.65); --line:#394056; }
:host([data-voice]) .chat.botpop[hidden] { display:none; }
.botpop .chathead strong { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.botpop .chathead button { flex:none; min-width:36px; padding:0 8px; }
.botpop .log { flex:1; min-height:80px; }
.botpop .suggest { flex-wrap:nowrap; overflow-x:auto; flex:none; }
@container (max-width:700px) {
  :host([data-voice]) .chat.botpop { right:6px; left:6px; width:auto; bottom:74px; height:calc(100% - 80px); }
  .botfab { right:12px; bottom:10px; }
}
`;

const r1Icon = (icon) => `<ha-icon icon="${icon}"></ha-icon>`;
const r1Btn = (key, icon, label) => `<button data-press="${key}">${r1Icon(icon)}${label}</button>`;
const r1Switch = (key, icon, label) => `<button data-switch="${key}" aria-pressed="false">${r1Icon(icon)}${label}</button>`;
const r1Slider = (key, label, unit = "") => `<label class="slider"><span class="dim">${label}</span><input type="range" data-number="${key}" aria-label="${label}"><span class="dim" data-value="${key}" data-unit="${unit}"></span></label>`;
const r1Select = (key, label) => `<select class="grow" data-select="${key}" aria-label="${label}"></select>`;
const r1Nav = (view, icon, label) => `<button data-view="${view}">${r1Icon(icon)}<span>${label}</span></button>`;

const R1_HTML = `
<ha-card>
  <header class="top">
    <div class="row"><button class="menu" id="menu" aria-expanded="false" aria-label="Menu">${r1Icon("mdi:menu")}</button><button class="brand row" id="brand" aria-label="Trang chủ"><img class="brandlogo" src="${R1_LOGO}" alt=""><span>QZPLAY</span></button></div>
    <div class="searchbar">
      <form id="form"><input id="query" type="search" maxlength="150" enterkeyhint="search" placeholder="Tìm kiếm" aria-label="Tìm kiếm"><button id="search" type="submit" aria-label="Tìm">${r1Icon("mdi:magnify")}</button></form>
      <button class="round" data-press="wakeup" aria-label="Gọi trợ lý trên loa" title="Gọi trợ lý trên loa">${r1Icon("mdi:microphone")}</button>
    </div>
    <div class="actions">
      <button id="searchToggle" class="phone" aria-expanded="false" aria-label="Tìm kiếm" title="Tìm kiếm">${r1Icon("mdi:magnify")}</button>
      <button data-pop="volume" aria-expanded="false" aria-label="Âm lượng" title="Âm lượng">${r1Icon("mdi:volume-high")}</button>
      <button data-pop="speaker" id="speakerButton" aria-expanded="false" aria-label="Thông tin loa" title="Thông tin loa">${r1Icon("mdi:speaker")}<span class="dot" id="speakerDot"></span></button>
    </div>
    <div class="pop row" data-panel="volume" hidden>${r1Icon("mdi:volume-high")}<input class="grow" type="range" data-number="volume_slide" aria-label="Âm lượng"><strong data-value="volume_slide" data-unit="%"></strong></div>
    <div class="pop" data-panel="speaker" hidden><strong><span class="dot" id="state" role="img"></span><span id="speakerName">Phicomm R1</span></strong></div>
  </header>

  <nav class="tabs phone">
    <button data-view="youtube">Trang chủ</button><button data-view="zing">Âm nhạc</button><button data-view="playlist">Playlist &amp; Radio</button>
  </nav>

  <div class="body">
    <nav class="side">
      ${r1Nav("youtube", "mdi:home", "Trang chủ")}${r1Nav("zing", "mdi:music", "MP3")}${r1Nav("playlist", "mdi:playlist-play", "Playlist")}${r1Nav("favorite", "mdi:heart-outline", "Yêu thích")}
      <hr>${r1Nav("chat", "mdi:robot-outline", "Trợ lý AI")}${r1Nav("control", "mdi:tune-variant", "Điều khiển")}${r1Nav("system", "mdi:cog-outline", "Hệ thống")}
    </nav>
    <main class="main" id="main">
      <div class="content" id="content">
      <section class="screen" id="screen" aria-label="Đang phát" hidden>
        <div class="player" id="player">
          <div class="bg" id="bg"></div>
          <div class="stage" id="stage"><div class="disc" id="disc"></div></div>
          <div class="video" id="video" hidden></div>
        </div>
        <input class="seek" type="range" id="seek" min="0" max="0" value="0" aria-label="Tua bài">
        <div class="bar">
          <button data-act="prev" aria-label="Bài trước">${r1Icon("mdi:skip-previous")}</button>
          <button data-act="toggle" class="play" aria-label="Phát hoặc tạm dừng"><ha-icon class="toggleicon" icon="mdi:play"></ha-icon></button>
          <button data-act="next" aria-label="Bài sau">${r1Icon("mdi:skip-next")}</button>
          <button data-press="dung_media_player" aria-label="Dừng">${r1Icon("mdi:stop")}</button>
          <span class="time"><span id="pos">0:00</span> / <span id="dur">0:00</span></span>
          <button data-switch="${R1_REPEAT}" aria-pressed="false" aria-label="Lặp lại danh sách" title="Lặp lại danh sách">${r1Icon("mdi:repeat")}</button>
          <button id="autoplay" aria-pressed="true" aria-label="Tự phát tiếp" title="Tự phát tiếp">${r1Icon("mdi:playlist-play")}</button>
          <button id="full" aria-label="Toàn màn hình" title="Toàn màn hình"><ha-icon id="fullIcon" icon="mdi:fullscreen"></ha-icon></button>
          <button id="minimize" aria-label="Thu nhỏ" title="Thu nhỏ">${r1Icon("mdi:picture-in-picture-bottom-right")}</button>
          <button class="videotoggle" id="videoToggle" aria-pressed="false">${r1Icon("mdi:youtube")}<span id="videoLabel">Xem video</span></button>
        </div>
        <div class="note" id="videoNote" hidden>Hình chạy trên thiết bị này, đang tắt tiếng và có thể lệch so với loa.</div>
        <div class="headline" id="npTitle"></div>
        <div class="under"><div class="channel"><span class="avatar" id="npAvatar"></span><div class="grow"><div class="artist" id="npArtist"></div><div class="dim" id="npMeta"></div></div></div>
          <div class="acts"><button type="button" class="like" id="like"><ha-icon id="likeIcon" icon="mdi:heart-outline"></ha-icon><span id="likeText"></span></button><button type="button" id="share">${r1Icon("mdi:share-outline")}<span id="shareText">Chia sẻ</span></button><button type="button" class="askai" id="askAi" hidden>${r1Icon("mdi:creation")}<span>Hỏi AI</span></button></div></div>
      </section>
      <div class="listing">
      <div class="chips" id="chips"></div>
      <div class="msg" id="msg" role="status"></div>
      <div class="grid" id="results"></div>
      <div class="more"><button type="button" id="more" hidden></button></div>

      <section class="pane" data-page="playlist" hidden>
        <div class="panel"><h3>Playlist trên loa</h3>
          <div class="row">${r1Select("playlist_duoc_chon", "Playlist")}${r1Btn("phat_playlist_duoc_chon", "mdi:play", "Phát")}</div>
          <div class="two">${r1Btn("playlist_prev_button", "mdi:skip-previous", "Bài trước")}${r1Btn("playlist_next_button", "mdi:skip-next", "Bài sau")}</div>
          ${r1Switch("phat_lap_lai_danh_sach_nhac", "mdi:repeat", "Lặp lại danh sách")}</div>
        <div class="panel"><h3>Đài radio</h3>
          <div class="row">${r1Select("kenh_radio_duoc_chon", "Đài radio")}${r1Btn("phat_radio_duoc_chon", "mdi:play", "Phát")}</div>
          ${r1Btn("dung_radio", "mdi:stop", "Dừng radio")}</div>
      </section>

      <section class="chat" data-page="chat" hidden>
        <div class="chathead"><strong>Trợ lý AI</strong><select class="grow" id="agent" aria-label="Chọn trợ lý"></select><button type="button" id="chatNew">${r1Icon("mdi:refresh")}Mới</button></div>
        <div class="log" id="chatLog" aria-live="polite"></div>
        <div class="suggest" id="suggest"></div>
        <div class="talk" id="talk" hidden><button type="button" data-press="wakeup">${r1Icon("mdi:microphone")}Gọi loa trò chuyện</button><button type="button" data-press="r1_stop_listening">${r1Icon("mdi:microphone-off")}Dừng nghe</button></div>
        <form class="say" id="chatForm"><input id="chatText" type="text" maxlength="500" autocomplete="off" placeholder="Nhập tin nhắn…" aria-label="Tin nhắn"><button type="button" class="round" data-press="wakeup" aria-label="Nói với loa" title="Nói với loa">${r1Icon("mdi:microphone")}</button><button type="submit" class="round send" id="chatSend" aria-label="Gửi">${r1Icon("mdi:send")}</button></form>
        <div class="dim" id="chatNote">Trợ lý chạy trong Home Assistant và có thể điều khiển thiết bị trong nhà. Câu trả lời hiện ở đây, loa không đọc lại.</div>
      </section>

      <section class="pane" data-page="control" hidden>
        <div class="panel"><h3>Trợ lý</h3><div class="two">
          ${r1Switch("mic_microphone_active", "mdi:microphone", "Micro")}${r1Switch("che_do_hoi_thoai_active", "mdi:forum", "Hội thoại")}
          ${r1Switch("wakeup_hotword_in_media_player_active", "mdi:account-voice", "Gọi khi phát")}${r1Switch("den_led_cho_active", "mdi:led-on", "LED chờ")}
          ${r1Btn("doc_gio_hien_tai", "mdi:clock-outline", "Đọc giờ")}${r1Btn("doc_lich_am_gio_hoang_dao", "mdi:calendar-text", "Đọc lịch âm")}</div></div>
        <div class="panel"><h3>Hẹn giờ và yên tĩnh</h3>${r1Slider("hen_gio_tat_nhac", "Tắt nhạc sau", " phút")}<div class="two">
          ${r1Switch("khong_lam_phien_ban_dem", "mdi:sleep", "Không làm phiền")}${r1Switch("diem_gio_chan_active", "mdi:bell-ring", "Điểm giờ")}</div></div>
        <div class="panel"><h3>Equalizer</h3>${r1Switch("equalizer_active", "mdi:equalizer", "Bật equalizer")}<div class="row">${r1Select("che_do_am_thanh_eq", "Chế độ âm thanh")}</div>
          ${r1Slider("eq_bass_100_hz", "100 Hz")}${r1Slider("eq_low_mid_250_hz", "250 Hz")}${r1Slider("eq_mid_630_hz", "630 Hz")}
          ${r1Slider("eq_presence_1_6_khz", "1,6 kHz")}${r1Slider("eq_treble_4_khz", "4 kHz")}${r1Slider("eq_air_10_khz", "10 kHz")}</div>
      </section>

      <section class="pane" data-page="system" hidden>
        <div class="panel"><h3>Trạng thái loa</h3><div id="sensors"></div></div>
        <div class="panel"><h3>Giao diện</h3><div class="two"><button data-theme-pick="dark">Tối</button><button data-theme-pick="light">Sáng</button></div></div>
        <div class="panel"><h3>Bảo trì</h3>${r1Btn("dong_bo_trang_thai", "mdi:sync", "Đồng bộ trạng thái")}
          <button data-press="restart_vbot_button" data-confirm="Khởi động lại VBot?">${r1Icon("mdi:restart")}Khởi động lại VBot</button>
          <button data-press="reboot_system_os_button" data-confirm="Khởi động lại cả loa?">${r1Icon("mdi:power-cycle")}Khởi động lại loa</button></div>
      </section>
      </div>
      </div>
    </main>
  </div>

  <div class="dock">
  <footer class="mini" id="mini">
    <div class="art"><div class="cover" id="cover"></div></div>
    <div class="minitext" id="miniText" role="button" tabindex="0" aria-label="Mở màn đang phát"><div class="title" id="title"></div><div class="dim" id="playState"></div></div>
    <button id="expand" aria-label="Phóng to" title="Phóng to">${r1Icon("mdi:arrow-expand")}</button>
    <div class="controls">
      <button data-act="prev" aria-label="Bài trước">${r1Icon("mdi:skip-previous")}</button>
      <button data-act="toggle" class="play" aria-label="Phát hoặc tạm dừng"><ha-icon class="toggleicon" icon="mdi:play"></ha-icon></button>
      <button data-press="dung_media_player" aria-label="Dừng">${r1Icon("mdi:stop")}</button>
      <button data-act="next" aria-label="Bài sau">${r1Icon("mdi:skip-next")}</button>
    </div>
  </footer>
  <nav class="bottom phone">
    ${r1Nav("youtube", "mdi:home", "Trang chủ")}${r1Nav("favorite", "mdi:heart-outline", "Yêu thích")}
    <button data-press="wakeup" aria-label="Gọi trợ lý trên loa"><span class="plus">${r1Icon("mdi:microphone")}</span></button>
    ${r1Nav("chat", "mdi:robot-outline", "Trợ lý AI")}${r1Nav("control", "mdi:tune-variant", "Điều khiển")}${r1Nav("system", "mdi:cog-outline", "Hệ thống")}
  </nav>
  </div>
</ha-card>`;

const R1_SENSORS = [["trang_thai_loa", "Loa"], ["nguon_phat_thuc_te", "Nguồn phát"], ["lua_chon_may_chu_ket_noi", "Máy chủ"],
  ["trang_thai_ket_noi_mqtt", "MQTT"], ["dia_chi_ip", "Địa chỉ IP"], ["ten_wifi", "Wi-Fi"], ["ram_he_thong", "RAM"],
  ["bo_nho_trong", "Bộ nhớ"], ["phien_ban", "Phiên bản"]];

// Titles arrive HTML-escaped from the speaker. A textarea decodes entities without running markup.
function r1Decode(text) {
  const box = document.createElement("textarea");
  box.innerHTML = String(text || "");
  return box.value;
}

function r1Duration(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return String(value || "");
  const h = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60), s = Math.floor(n % 60);
  const two = (x) => String(x).padStart(2, "0");
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}

function r1Clock(value) {
  return Number(value) > 0 ? r1Duration(value) : "0:00";
}

function r1VideoId(item) {
  if (!item || r1IsZing(item)) return "";
  const match = /(?:[?&]v=|youtu\.be\/|\/shorts\/)([\w-]{11})/.exec(String(item.url)) || /\/vi\/([\w-]{11})\//.exec(String(item.thumbnail));
  return match ? match[1] : "";
}

function r1Ago(value) {
  const time = Date.parse(value || "");
  if (!Number.isFinite(time)) return "";
  const days = Math.floor((Date.now() - time) / 86400000);
  if (days < 1) return "hôm nay";
  if (days < 7) return `${days} ngày trước`;
  if (days < 30) return `${Math.floor(days / 7)} tuần trước`;
  if (days < 365) return `${Math.floor(days / 30)} tháng trước`;
  return `${Math.floor(days / 365)} năm trước`;
}

function r1Views(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return "";
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(".0", "")} Tr lượt xem`;
  if (n >= 1e3) return `${Math.round(n / 1e3)} N lượt xem`;
  return `${n} lượt xem`;
}

// ---- Personal history and "Dành cho bạn", kept only on this device (localStorage), with limits so long use stays small:
// at most 150 songs (90 days), 40 searches (60 days), the suggestion feed is made again after 6 hours, ~150 KB in all.
const R1_ME_KEY = "r1-personal-v1";
const R1_ME = { history: 150, historyDays: 90, queries: 40, queryDays: 60, feedHours: 6, feed: 40, seeds: 4, bytes: 150000 };
const R1_DAY = 864e5;
function r1MeLoad() {
  try {
    const d = JSON.parse(localStorage.getItem(R1_ME_KEY) || "null");
    if (d && Array.isArray(d.history)) return { queries: [], feed: null, ...d };
  } catch (e) { /* start empty */ }
  return { history: [], queries: [], feed: null };
}
function r1MeSave(d) {
  const now = Date.now();
  d.history = d.history.filter((h) => now - h.last < R1_ME.historyDays * R1_DAY).sort((a, b) => b.last - a.last).slice(0, R1_ME.history);
  d.queries = d.queries.filter((q) => now - q.last < R1_ME.queryDays * R1_DAY).sort((a, b) => b.last - a.last).slice(0, R1_ME.queries);
  if (d.feed && now - d.feed.at > R1_ME.feedHours * 36e5) d.feed = null;
  let text = JSON.stringify(d);
  while (text.length > R1_ME.bytes && d.history.length > 10) {
    d.history = d.history.slice(0, Math.floor(d.history.length * 0.8));
    d.feed = null;
    text = JSON.stringify(d);
  }
  try { localStorage.setItem(R1_ME_KEY, text); } catch (e) { /* storage full or off */ }
  return d;
}
// how much a song or search counts now: times used, halved every 14 days
const r1MeScore = (e) => e.n * Math.pow(0.5, (Date.now() - e.last) / (14 * R1_DAY));

const r1IsZing = (item) => String(item.url).startsWith("zingmp3://");
// Keep only what the card and the speaker need, so stored lists stay small.
const r1Slim = (item) => ({ title: item.title, url: item.url, uploader: item.uploader, duration: item.duration,
  thumbnail: item.thumbnail, id: item.id, views: item.views, upload_date: item.upload_date });

// ---- AI BOX (info.dourok.voicebot) bridge: its two WebSockets stand in for the Home Assistant calls this card makes.
//   :8082  music (search, play, pause, seek, next...) and the Xiaozhi chat
//   :8080  the speaker itself (volume)
// `url(port)` gives the address to open (ws:// on the speaker page, a signed wss:// path through Home Assistant).
// `real` is the Home Assistant connection when there is one: everything that is not the speaker goes there.
const R1_AIBOX_MAX_VOL = 15;
// Finer volume: each of Android's 15 steps is split in 3 with the speaker's DAC (-0/-2/-4 dB on both drivers,
// their bass/treble trim kept): 45 levels of about 2 dB instead of 15 big jumps.
const R1_LEVELS = 45, R1_DAC_ZERO = 231, R1_DAC_STEP = 2;
const r1LevelSplit = (n) => { if (n <= 0) return { vol: 0, sub: 0 }; const vol = Math.ceil(n / 3); return { vol, sub: 3 * vol - n }; };
const R1_AIBOX_PLAY_ERRORS = [
  [/no audio streams/i, "Loa không lấy được âm thanh của video này (video bị giới hạn hoặc là phát trực tiếp). Hãy chọn video khác."],
  [/not found in search/i, "Loa không tìm thấy bài này trên Zing MP3. Hãy tìm lại rồi chọn."],
];

// ---- YouTube through the TriTue player (yt-dlp on the server, sent to the speaker by DLNA), because AI BOX's
// own YouTube reader no longer gets the audio. A "dlna" adapter is given by the page:
//   play(items)        start items[0], the rest follow (items are YouTube results of this card)
//   cmd(action, value) pause | resume | stop | seek (seconds) | next | prev
//   state()            { state: PLAYING | PAUSED_PLAYBACK | STOPPED | NO_MEDIA_PRESENT | TRANSITIONING, position, duration }
//   ownQueue           true when the server moves to the next song itself; otherwise the bridge does it while the page is open
const R1_DLNA_STATES = { playing: "PLAYING", paused: "PAUSED_PLAYBACK", buffering: "TRANSITIONING" };
// "phát trên máy này": máy tính (app QZPLAY Windows, trình duyệt máy tính) hay điện thoại
const R1_HERE = /QZPLAYWindows|Windows NT|X11|CrOS/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1))
  ? ["mdi:monitor", "Máy tính"] : ["mdi:cellphone", "Điện thoại"];
const r1YoutubeId = (url) => (/(?:[?&]v=|youtu\.be\/|\/shorts\/)([\w-]{11})/.exec(String(url)) || [])[1];

// Speaker page: the speaker's own CGI (yt.sh) asks Home Assistant to play and reads the DLNA state on the speaker.
function r1DlnaSpeaker(base) {
  const call = async (action, body) => {
    // GET with the values in the address: the phone app passes GET requests on to the speaker
    const response = await fetch(`${base}?${new URLSearchParams({ a: action, ...(body || {}) })}`, { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success === false) throw new Error(data.message || "Loa không nhận lệnh phát.");
    return data;
  };
  return {
    ownQueue: false,
    play: (items) => call("play", { v: r1YoutubeId(items[0].url) }),
    cmd: (action, value) => (action === "seek" ? call("seek", { t: String(Math.round(value)) }) : call(action, {})),
    // the speaker reports the video it plays (yt.sh keeps it): picture and title for a page opened meanwhile
    state: async () => {
      const s = await call("state");
      const id = /^[\w-]{11}$/.test(s.video || "") ? s.video : "";
      if (id) { s.picture = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; s.title = await r1VideoTitle(id); }
      return s;
    },
  };
}

// a YouTube video's title (YouTube's oEmbed), kept per video; "" when it is not known
const r1Titles = new Map();
function r1VideoTitle(id) {
  if (!r1Titles.has(id)) r1Titles.set(id, fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent("https://youtu.be/" + id)}&format=json`)
    .then((r) => (r.ok ? r.json() : {})).then((d) => String(d.title || "")).catch(() => ""));
  return r1Titles.get(id);
}

// Home Assistant: the TriTue integration's single queue, played on the speaker's DLNA entity.
// The integration then moves to the next song by itself, also with every page closed.
function r1DlnaHass(getReal, entry, entity) {
  const real = () => {
    const hass = getReal();
    if (!hass) throw new Error("Chưa kết nối Home Assistant.");
    return hass;
  };
  const queue = (body) => real().callApi("POST", "tritue_youtube_player/queue", body);
  const playQueue = () => real().callService("tritue_youtube_player", "play_queue", { entry_id: entry, entity_id: [entity] });
  const service = (name, data = {}) => real().callService("media_player", name, { entity_id: entity, ...data });
  return {
    ownQueue: true,
    async play(items) {
      await queue({ action: "clear" });
      await queue({ action: "add", items: items.map((item) => ({ source: "youtube", id: r1YoutubeId(item.url), title: r1Decode(item.title) || "YouTube",
        artist: item.uploader || "", duration_seconds: Number(item.duration) || 0, thumbnail_url: item.thumbnail || "" })) });
      await playQueue();
    },
    async cmd(action, value) {
      if (action === "pause") return service("media_pause");
      if (action === "resume") return service("media_play");
      if (action === "seek") return service("media_seek", { seek_position: Math.round(value) });
      if (action === "next" || action === "prev") {
        const answer = await queue({ action });
        if (!answer || !answer.item) throw new Error(action === "next" ? "Đã hết danh sách." : "Đây là bài đầu.");
        return playQueue();
      }
      try { await real().callService("tritue_youtube_player", "stop_session", { entry_id: entry }); }
      catch (error) { await service("media_stop"); }
    },
    async state() {
      const s = real().states[entity];
      if (!s) return { state: "NO_MEDIA_PRESENT", position: 0, duration: 0 };
      const a = s.attributes || {};
      let position = Number(a.media_position) || 0;
      if (s.state === "playing" && a.media_position_updated_at) position += (Date.now() - Date.parse(a.media_position_updated_at)) / 1000;
      return { state: R1_DLNA_STATES[s.state] || "STOPPED", position: Math.round(position), duration: Number(a.media_duration) || 0,
        title: a.media_title || "", artist: a.media_artist || "", picture: a.entity_picture || "" };
    },
  };
}

// Phone: the YouTube IFrame player plays on this phone or computer instead of the speaker (picture and sound).
// `host` is the element it is drawn in. Videos whose owner forbids embedding report `failed` and are skipped.
let r1YtApi = null;
function r1LoadYtApi() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (!r1YtApi) r1YtApi = new Promise((resolve, reject) => {
    const before = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { if (before) before(); resolve(window.YT); };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => { r1YtApi = null; reject(new Error("Không tải được trình phát YouTube (kiểm tra mạng).")); };
    document.head.append(script);
  });
  return r1YtApi;
}

// Width / height of a video. oEmbed says 16:9 for vertical ones too; the still "frame0" has the video's own shape.
function r1VideoShape(id) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image.naturalWidth > 120 ? image.naturalWidth / image.naturalHeight : 16 / 9);
    image.onerror = () => resolve(16 / 9);
    image.src = `https://i.ytimg.com/vi/${id}/frame0.jpg`;
  });
}

function r1PhonePlayer(host, onShape) {
  let wanted = "";
  let player = null;
  let failed = false;
  // volume of the player on this device (0-100): the card's volume bar moves it while YouTube plays here
  let vol = 100;
  try { const v = Number(localStorage.getItem("r1_local_vol")); if (localStorage.getItem("r1_local_vol") !== null && Number.isFinite(v)) vol = v; } catch (e) { /* not kept */ }
  const applyVol = () => {
    if (!player || !player.setVolume) return;
    try { player.setVolume(vol); if (vol > 0 && player.isMuted && player.isMuted()) player.unMute(); } catch (e) { /* not ready */ }
  };
  const make = (YT, id) => new Promise((resolve) => {
    const box = document.createElement("div");
    host.replaceChildren(box);
    player = new YT.Player(box, {
      videoId: id, width: "100%", height: "100%",
      playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: (e) => { applyVol(); e.target.playVideo(); resolve(); },
        onError: () => { failed = true; resolve(); },
      },
    });
  });
  return {
    ownQueue: false,
    phone: true,
    async play(items) {
      const YT = await r1LoadYtApi();
      failed = false;
      const id = r1YoutubeId(items[0].url);
      wanted = id;
      r1VideoShape(id).then((shape) => { if (wanted === id && onShape) onShape(shape); });
      if (!player || !player.loadVideoById) await make(YT, id);
      else player.loadVideoById(id);
    },
    async cmd(action, value) {
      if (!player || !player.getPlayerState) return;
      if (action === "pause") player.pauseVideo();
      else if (action === "resume") player.playVideo();
      else if (action === "seek") player.seekTo(value, true);
      else if (action === "stop") player.stopVideo();
    },
    async state() {
      if (!player || !player.getPlayerState) return { state: "NO_MEDIA_PRESENT", position: 0, duration: 0, failed };
      const code = player.getPlayerState();
      const map = { 1: "PLAYING", 2: "PAUSED_PLAYBACK", 3: "TRANSITIONING", 0: "STOPPED" };
      return { state: failed ? "STOPPED" : map[code] || "NO_MEDIA_PRESENT", failed,
        position: Math.round(player.getCurrentTime() || 0), duration: Math.round(player.getDuration() || 0) };
    },
    stopNow() { try { if (player && player.stopVideo) player.stopVideo(); } catch (e) { /* not ready */ } },
    get volume() { return vol; },
    setVolume(v) {
      vol = Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
      try { localStorage.setItem("r1_local_vol", String(vol)); } catch (e) { /* not kept */ }
      applyVol();
    },
  };
}

// ---- Sound presets for the speaker (AI BOX: Android Equalizer 60/230/910/3600/14000 Hz + Bass Boost + Loudness Enhancer on
// the whole output). A preset is either given straight in the speaker's units, or as 6 bands at 100..10000 Hz (dB) +
// preamp + bass boost % + loudness %, interpolated (log frequency) onto the speaker's 5 bands by r1SoundTarget().
const R1_BAND_HZ = [100, 250, 630, 1600, 4000, 10000];
const R1_EQ_HZ = [60, 230, 910, 3600, 14000];
const R1_SOUNDS = [
  // Suggested from the R1's drivers (2.75" full-range + 1.25" tweeter + 2 passive radiators, no published measurement):
  // little boost at 60 Hz (below what the driver plays it only adds distortion), some warmth, presence and air.
  // Given straight in the speaker's units: 5 bands (mB), bass boost (0-1000), loudness (mB). A guess until measured.
  ["r1_medium", "Đầm vừa", { levels: [300, 100, 0, 200, 300], bass: 150, loudness: 100 }],
  ["r1_balanced", "Cân bằng", { levels: [200, 0, 0, 100, 0], bass: 150, loudness: 100 }],
];
function r1SoundTarget([, , bands, preamp, bass, loud]) {
  if (!Array.isArray(bands)) return bands; // given straight in the speaker's units
  const at = (hz) => {
    const f = R1_BAND_HZ;
    if (hz <= f[0]) return bands[0];
    if (hz >= f[f.length - 1]) return bands[bands.length - 1];
    for (let i = 0; i < f.length - 1; i += 1) {
      if (hz >= f[i] && hz <= f[i + 1]) {
        const t = (Math.log10(hz) - Math.log10(f[i])) / (Math.log10(f[i + 1]) - Math.log10(f[i]));
        return bands[i] + (bands[i + 1] - bands[i]) * t;
      }
    }
    return 0;
  };
  // the speaker keeps whole dB: round here too so the active preset can be recognized
  return { levels: R1_EQ_HZ.map((hz) => Math.round(at(hz)) * 100), bass: bass * 10, loudness: Math.max(0, Math.round(loud * 15 + preamp * 100)) };
}
function r1SoundCommands(preset) {
  if (!preset) return ["set_eq_enable", "set_bass_enable", "set_loudness_enable"].map((type) => ({ type, enable: false }));
  const t = r1SoundTarget(preset);
  return [
    { type: "set_eq_enable", enable: true },
    ...t.levels.map((level, band) => ({ type: "set_eq_bandlevel", band, level })),
    { type: "set_bass_enable", enable: t.bass > 0 }, { type: "set_bass_strength", strength: t.bass },
    { type: "set_loudness_enable", enable: true }, { type: "set_loudness_gain", gain: t.loudness },
  ];
}
// which preset the speaker's settings are (null: effects off, "custom": something else)
function r1SoundOf(config) {
  if (!config || !config.eq) return undefined;
  const eq = config.eq, bass = config.bass || {}, loud = config.loudness || {};
  if (!eq.Eq_Enable && !bass.Bass_Enable && !loud.Loudness_Enable) return null;
  const levels = (eq.Bands && eq.Bands.list || []).map((b) => b.BandLevel);
  const found = R1_SOUNDS.find((p) => {
    const t = r1SoundTarget(p);
    return eq.Eq_Enable && t.levels.every((l, i) => l === levels[i])
      && Math.abs((bass.Bass_Enable ? bass.Current_Strength : 0) - t.bass) <= 10
      && Math.abs(Number(loud.Current_Gain || 0) - t.loudness) <= 10;
  });
  return found ? found[0] : "custom";
}

class R1Aibox {
  constructor({ url, onChange, onChat, dlna, onError, noSpeaker, search }) {
    // user edition: no speaker at all (no WebSocket to AI BOX); YouTube search comes from `search(query)`
    this.noSpeaker = Boolean(noSpeaker);
    this.searchFn = search || null;
    this.onError = onError || (() => {});
    this.url = url;
    this.onChange = onChange;
    this.onChat = onChat;
    this.dlna = dlna || null;
    this.mode = "aibox"; // "dlna" while a YouTube song plays through the TriTue player
    this.dq = { items: [], index: 0 }; // songs the bridge moves through itself (speaker page)
    this.ds = { state: "", position: 0, duration: 0 };
    this.dsAt = Date.now();
    this.dStarting = 0; // time a song was asked for, until the speaker reports it playing
    this.dStopped = false; // the stop came from this page: not the end of a song
    this.dRepeat = false;
    this.real = null;
    this.playback = {};
    this.playbackAt = Date.now();
    this.current = {}; // AI BOX leaves the title out of its playback updates: the chosen song is kept here
    this.volume = null;
    this.level = null;
    try { this.sub = Number(localStorage.getItem("r1_vol_sub")) || 0; } catch (e) { this.sub = 0; }
    this.waiters = [];
    this.chain = Promise.resolve();
    this.zingSeen = new Map(); // Zing song id -> item, for searching again before playing
    this.VOLUME = r1id("number", "volume_slide");
    this.REPEAT = r1id("switch", R1_REPEAT);
    const none = { open: false, send() { throw new Error("Bản này chỉ phát trên điện thoại."); } };
    this.music = this.noSpeaker ? none : this._socket(8082, (data) => this._onMusic(data));
    this.speaker = this.noSpeaker ? none : this._socket(8080, (data) => this._onSpeaker(data), () => { this.speaker.send({ type: "get_info" }); this.speaker.send({ type: "get_eq_config" }); });
    setInterval(() => { if (this.speaker.open && !document.hidden) this.speaker.send({ type: "get_info" }); }, 3000);
    setInterval(() => { if (this.playback.is_playing && !document.hidden) this._render(); }, 1000);
    {
      // every 10 s also look whether a TriTue song plays (page opened again, another page started it)
      let tick = 0;
      setInterval(() => {
        if (document.hidden || !this.dlna) return;
        tick += 1;
        if (this.mode === "dlna" || (tick % 5 === 1 && !this.playback.is_playing)) this._dlnaPoll();
      }, 2000);
    }
  }

  // ---- TriTue / DLNA
  async _dlnaPoll() {
    if (this.dPolling) return;
    this.dPolling = true;
    try {
      const before = this.ds;
      const adapter = this.dlna;
      const now = await adapter.state();
      if (adapter !== this.dlna) return; // the target changed meanwhile: this answer is about the other player
      if (this.mode !== "dlna") {
        if (!["PLAYING", "PAUSED_PLAYBACK"].includes(now.state) || this.playback.is_playing) return;
        this.mode = "dlna";
        this.current = { title: now.title || "", artist: "", thumbnail: now.picture || "" };
      }
      this.ds = now;
      this.dsAt = Date.now();
      if (now.state === "PLAYING") { this.dStarting = 0; this.dStopped = false; }
      if (now.failed && this.dStarting) {
        // the video's owner does not allow playing it outside YouTube: go on with the next one
        this.dStarting = 0;
        this.onError(`Video "${this.current.title}" không cho phát ngoài YouTube, chuyển bài kế.`);
        this._dlnaNext(1, false).catch((error) => this.onError(error.message));
      }
      const ended = ["STOPPED", "NO_MEDIA_PRESENT"].includes(now.state);
      if (ended && this.dStarting && Date.now() - this.dStarting > R1_OPEN_MS) this.dStarting = 0; // it never started
      // the song ran to its end (not stopped here): the speaker page goes on with its list
      if (ended && before.state === "PLAYING" && !this.dStopped && !this.dlna.ownQueue
        && before.duration > 0 && before.position >= before.duration - 12) this._dlnaNext(this.dRepeat ? 0 : 1, false).catch(() => {});
      this._render();
    } catch (error) { /* the next poll tries again */ }
    finally { this.dPolling = false; }
  }

  async _dlnaStart(items) {
    // music of AI BOX itself stops for the speaker's YouTube, not for a video watched on the phone
    if (this.playback.is_playing && !(this.dlna && this.dlna.phone)) try { this.music.send({ action: "stop" }); } catch (error) { /* AI BOX not reachable */ }
    this.mode = "dlna";
    this.dq = { items, index: 0 };
    this._dlnaCurrent(items[0]);
    await this._dlnaPlay(items);
  }

  _dlnaCurrent(item) {
    this.current = { id: r1YoutubeId(item.url), title: r1Decode(item.title) || "", artist: item.uploader || "", thumbnail: item.thumbnail || "" };
  }

  // A new song while one plays: TriTue takes the speaker's short stop for a user's stop and drops the speaker,
  // so the song playing is stopped first and the new one asked for once the speaker has stopped.
  async _dlnaHalt() {
    if (!["PLAYING", "PAUSED_PLAYBACK", "TRANSITIONING"].includes(this.ds.state)) return;
    this.dStopped = true;
    try { await this.dlna.cmd("stop"); } catch (error) { return; }
    for (let i = 0; i < 8; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      try { if (!["PLAYING", "PAUSED_PLAYBACK", "TRANSITIONING"].includes((await this.dlna.state()).state)) break; } catch (error) { break; }
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  async _dlnaPlay(items, halt = true) {
    this.dStopped = true; // the song before stops on its way out
    if (halt && !this.dlna.phone) await this._dlnaHalt();
    this.dStarting = Date.now();
    this.ds = { state: "TRANSITIONING", position: 0, duration: Number(items[0].duration) || 0 };
    this._render();
    try {
      await this.dlna.play(items);
    } catch (error) {
      this.dStarting = 0;
      this.ds = { state: "STOPPED", position: 0, duration: 0 };
      this._render();
      throw error;
    }
    setTimeout(() => this._dlnaPoll(), 1500);
  }

  async _dlnaNext(step, halt = true) {
    if (this.dlna.ownQueue) {
      await this._dlnaHalt();
      await this.dlna.cmd(step > 0 ? "next" : "prev");
      this.dStarting = Date.now();
      return;
    }
    const index = this.dq.index + step;
    const item = this.dq.items[index];
    if (!item) { this.ds = { ...this.ds, state: "STOPPED" }; this._render(); throw new Error(step > 0 ? "Đã hết danh sách." : "Đây là bài đầu."); }
    this.dq.index = index;
    this._dlnaCurrent(item);
    await this._dlnaPlay([item], halt);
  }

  async _dlnaCmd(action, value) {
    if (action === "stop") { this.dStopped = true; this.dStarting = 0; }
    await this.dlna.cmd(action, value);
    if (action === "pause") this.ds = { ...this.ds, state: "PAUSED_PLAYBACK" };
    else if (action === "resume") this.ds = { ...this.ds, state: "PLAYING" };
    else if (action === "seek") this.ds = { ...this.ds, position: value };
    else if (action === "stop") this.ds = { ...this.ds, state: "STOPPED", position: 0 };
    this.dsAt = Date.now();
    this._render();
    setTimeout(() => this._dlnaPoll(), 1200);
  }

  // Choose where YouTube plays: the speaker (TriTue) or this phone. The two are independent: the speaker goes on
  // playing while the phone searches and watches; back on "Loa" the speaker's song, list and position come back.
  // Leaving the phone stops its video (its player is taken off the page).
  setTarget(adapter) {
    if (adapter === this.dlna) return;
    this.sessions = this.sessions || new Map();
    const old = this.dlna;
    const busy = ["PLAYING", "PAUSED_PLAYBACK", "TRANSITIONING"].includes(this.ds.state);
    if (old && old.phone) {
      if (this.mode === "dlna" && busy) old.cmd("stop").catch(() => {});
      this._tellApp(false, false, "");
    } else if (old) {
      this.sessions.set(old, { mode: this.mode, ds: this.ds, dsAt: this.dsAt, dq: this.dq, current: this.current,
        dStarting: this.dStarting, dStopped: this.dStopped });
    }
    this.dlna = adapter;
    const saved = !adapter.phone && this.sessions.get(adapter);
    if (saved) {
      Object.assign(this, saved);
      this.sessions.delete(adapter);
      setTimeout(() => this._dlnaPoll(), 300);
    } else {
      this.mode = "aibox";
      this.ds = { state: "", position: 0, duration: 0 };
      if (adapter.phone) this.current = {};
    }
    this._render();
  }

  // AI BOX starts its own music (voice, Zing): the DLNA song stops so the two do not play together
  _leaveDlna() {
    if (this.mode !== "dlna") return;
    if (this.dlna.phone) this._tellApp(false, false, "");
    this.mode = "aibox";
    this.dStopped = true;
    this.dStarting = 0;
    if (["PLAYING", "PAUSED_PLAYBACK", "TRANSITIONING"].includes(this.ds.state)) this.dlna.cmd("stop").catch(() => {});
    this.ds = { state: "STOPPED", position: 0, duration: 0 };
  }

  setReal(hass) {
    this.real = hass;
    this._render();
  }

  // ---- one WebSocket that reconnects by itself
  _socket(port, onMessage, onOpen) {
    let ws = null;
    let tries = 0;
    const self = {
      get open() { return Boolean(ws) && ws.readyState === 1; },
      send(message) {
        if (!self.open) throw new Error("Chưa kết nối được loa. Kiểm tra loa đã bật và cùng Wi-Fi.");
        ws.send(JSON.stringify(message));
      },
    };
    const again = () => setTimeout(connect, Math.min(15000, 1000 * ++tries));
    const connect = async () => {
      let address;
      try { address = await this.url(port); } catch (error) { again(); return; }
      ws = new WebSocket(address);
      ws.onopen = () => { tries = 0; if (onOpen) onOpen(); this._render(); };
      ws.onmessage = (event) => {
        let data;
        try { data = JSON.parse(event.data); } catch (error) { return; }
        onMessage(data);
      };
      ws.onclose = () => { this._render(); again(); };
      ws.onerror = () => { /* onclose follows and reconnects */ };
    };
    connect();
    return self;
  }

  // ---- AI BOX answers have no request id: a reply goes to the oldest request waiting for one of its types.
  // Replies are sent to every open page, so requests are made one at a time.
  _ask(message, types, ms = 25000) {
    const run = () => new Promise((resolve, reject) => {
      const waiter = { types: [].concat(types), resolve };
      waiter.timer = setTimeout(() => {
        this.waiters.splice(this.waiters.indexOf(waiter), 1);
        reject(new Error("Loa không trả lời kịp, thử lại."));
      }, ms);
      this.waiters.push(waiter);
      try {
        this.music.send(message);
      } catch (error) {
        clearTimeout(waiter.timer);
        this.waiters.splice(this.waiters.indexOf(waiter), 1);
        reject(error);
      }
    });
    const result = this.chain.then(run, run);
    this.chain = result.catch(() => {});
    return result;
  }

  _deliver(data) {
    const index = this.waiters.findIndex((w) => w.types.includes(data.type));
    if (index < 0) return;
    const [waiter] = this.waiters.splice(index, 1);
    clearTimeout(waiter.timer);
    waiter.resolve(data);
  }

  _onMusic(data) {
    // the speaker starts its own music: a TriTue song on it stops (a video on the phone keeps playing)
    if ((data.type === "play_started" || data.type === "play_zing") && !(this.dlna && this.dlna.phone)) this._leaveDlna();
    if (data.type === "play_started") {
      const c = this.current;
      this.current = { id: data.video_id || c.id, title: data.title || c.title,
        artist: data.channel || data.artist || (data.title === c.title ? c.artist : ""),
        thumbnail: data.thumbnail_url || (data.video_id ? `https://i.ytimg.com/vi/${data.video_id}/hqdefault.jpg` : c.thumbnail) };
      this.playback = { ...this.playback, title: "", position: 0, duration: 0, is_playing: true };
      this.playbackAt = Date.now();
      this._render();
    } else if (data.type === "playback_state") {
      this.playback = data;
      this.playbackAt = Date.now();
      this._render();
    } else if (data.type === "repeat_toggled" && data.enabled !== undefined) {
      this.playback = { ...this.playback, repeat_enabled: data.enabled };
      this._render();
    } else if (data.type === "chat_message" && this.onChat) {
      this.onChat(data);
    }
    this._deliver(data);
  }

  // sound settings (get_eq_config on :8080)
  readSound() {
    try { this.speaker.send({ type: "get_eq_config" }); } catch (error) { /* not connected yet */ }
  }

  async applySound(preset) {
    for (const message of r1SoundCommands(preset)) {
      this.speaker.send(message);
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    setTimeout(() => this.readSound(), 400);
  }

  /** Lệnh shell trên loa (AI BOX :8080; qua Home Assistant chỉ tài khoản quản trị). Trả chữ in ra. */
  shell(command, timeout = 20000) {
    const id = `r1q${Date.now() % 1e8}${Math.floor(Math.random() * 1e4)}`;
    return new Promise((resolve, reject) => {
      this._shellWait = this._shellWait || {};
      const timer = setTimeout(() => { delete this._shellWait[id]; reject(new Error("Loa không trả lời")); }, timeout);
      this._shellWait[id] = (text) => { clearTimeout(timer); delete this._shellWait[id]; resolve(text); };
      try { this.speaker.send({ type: "shell", type_id: id, shell: command }); } catch (error) { clearTimeout(timer); delete this._shellWait[id]; reject(error); }
    });
  }

  _onSpeaker(data) {
    if (data.type === "shell" && this._shellWait && this._shellWait[data.type_id]) {
      const raw = String(data.data || "");
      this._shellWait[data.type_id](raw.includes(",exitCode") ? raw.split(",exitCode").pop().split("\n").slice(1).join("\n").trim() : raw.trim());
      return;
    }
    if (data.type === "get_eq_config" && data.data) {
      try {
        this.sound = JSON.parse(data.data);
        const mixer = this.sound.Mixer || {};
        if (mixer["DAC Digital Volume L"] !== undefined) this.dac = { L: Number(mixer["DAC Digital Volume L"]), R: Number(mixer["DAC Digital Volume R"] ?? mixer["DAC Digital Volume L"]) };
        if (this.onSound) this.onSound(this.sound);
      } catch (error) { /* partial */ }
      return;
    }
    if (data.type !== "get_info" || !data.data) return;
    try {
      const info = JSON.parse(data.data);
      if (info.vol !== undefined && info.vol !== this.volume) {
        // changed elsewhere (voice, buttons, AI BOX page): whole Android step, our DAC part as it is
        this.volume = info.vol;
        this.level = info.vol ? Math.max(1, 3 * info.vol - (this.sub || 0)) : 0;
        this._render();
      }
    } catch (error) { /* a partial answer is skipped */ }
  }

  _render() {
    if (this.mode === "dlna") return this._renderDlna();
    const b = this.playback;
    const p = { ...b, title: b.title || this.current.title, artist: b.artist || this.current.artist,
      thumbnail_url: b.thumbnail_url || this.current.thumbnail };
    // after "stop" the speaker keeps the old length but reports position 0 and not playing
    const known = Boolean(p.title) && (p.is_playing || Number(p.position) > 0);
    const state = !this.music.open && !this.noSpeaker ? "unavailable" : !known ? "idle" : p.is_playing ? "playing" : "paused";
    const own = {
      [R1_PLAYER]: { entity_id: R1_PLAYER, state, attributes: !known ? {} : {
        media_title: p.title, media_artist: p.artist || "", entity_picture: p.thumbnail_url || "",
        media_position: Number(p.position) || 0, media_duration: Number(p.duration) || 0,
        media_position_updated_at: new Date(this.playbackAt).toISOString() } },
      [this.VOLUME]: { entity_id: this.VOLUME, state: String(this.level ?? 0), attributes: { min: 0, max: R1_LEVELS, step: 1 } },
      [this.REPEAT]: { entity_id: this.REPEAT, state: p.repeat_enabled ? "on" : "off", attributes: {} },
    };
    this._emit(own);
  }

  // the phone app keeps music on the phone going in the background (notification, wake lock)
  _tellApp(active, playing, title) {
    if (!window.R1App || !window.R1App.nowPlaying) return;
    const key = `${active}|${playing}|${title}`;
    if (key === this.appKey) return;
    this.appKey = key;
    try { window.R1App.nowPlaying(playing, active, title || ""); } catch (error) { /* app without it */ }
  }

  _renderDlna() {
    const d = this.ds;
    const c = this.current;
    if (this.dlna.phone) this._tellApp(["PLAYING", "PAUSED_PLAYBACK", "TRANSITIONING"].includes(d.state) || Boolean(this.dStarting),
      d.state === "PLAYING", c.title);
    // Home Assistant moves through the queue by itself: its entity then knows the song better than this page
    const moved = this.dlna.ownQueue && d.title && d.title !== c.title;
    const title = moved ? d.title : c.title || d.title || "YouTube";
    const known = ["PLAYING", "PAUSED_PLAYBACK"].includes(d.state);
    const state = known ? (d.state === "PLAYING" ? "playing" : "paused") : "idle";
    this._emit({
      [R1_PLAYER]: { entity_id: R1_PLAYER, state, attributes: !known ? {} : {
        media_title: title, media_artist: moved ? d.artist || "" : c.artist || "",
        entity_picture: moved ? d.picture || "" : c.thumbnail || d.picture || "",
        media_position: Number(d.position) || 0, media_duration: Number(d.duration) || 0,
        media_position_updated_at: new Date(this.dsAt).toISOString() } },
      [this.VOLUME]: { entity_id: this.VOLUME, state: String(this.level ?? 0), attributes: { min: 0, max: R1_LEVELS, step: 1 } },
      [this.REPEAT]: { entity_id: this.REPEAT, state: this.dRepeat ? "on" : "off", attributes: {} },
    });
  }

  _emit(own) {
    const real = this.real || {};
    this.onChange({ ...real, states: { ...(real.states || {}), ...own },
      callService: (...a) => this.callService(...a), callWS: (m) => this.callWS(m), __r1aibox: true });
  }

  async callService(domain, service, data) {
    const entity = data && data.entity_id;
    const send = (message) => this.music.send(message);
    if (this.mode === "dlna") {
      const mine = (d, s, e) => domain === d && (service === s || s === "*") && (e === undefined || entity === e);
      if (mine("media_player", "media_pause", R1_PLAYER)) return this._dlnaCmd("pause");
      if (mine("media_player", "media_play", R1_PLAYER)) return this._dlnaCmd("resume");
      if (mine("media_player", "media_seek", R1_PLAYER)) return this._dlnaCmd("seek", Math.round(data.seek_position));
      if (mine("button", "*", r1id("button", "dung_media_player"))) return this._dlnaCmd("stop");
      if (mine("rest_command", "r1_youtube_next")) return this._dlnaNext(1);
      if (mine("rest_command", "r1_youtube_previous")) return this._dlnaNext(-1);
      if (mine("switch", "*", this.REPEAT)) { this.dRepeat = !this.dRepeat; this._render(); return; }
    }
    if (domain === "media_player" && entity === R1_PLAYER && service === "media_pause") send({ action: "pause" });
    else if (domain === "media_player" && entity === R1_PLAYER && service === "media_play") send({ action: "resume" });
    else if (domain === "media_player" && entity === R1_PLAYER && service === "media_seek") send({ action: "seek", position: Math.round(data.seek_position) });
    else if (domain === "switch" && entity === this.REPEAT) send({ action: "toggle_repeat" });
    else if (domain === "number" && entity === this.VOLUME) {
      const level = Math.max(0, Math.min(R1_LEVELS, Math.round(data.value)));
      const { vol, sub } = r1LevelSplit(level);
      if (vol !== this.volume) {
        this.speaker.send({ type: "set_vol", vol });
        this.speaker.send({ type: "send_message", what: 4, arg1: 5, arg2: vol }); // the same pair the AI BOX page sends
      }
      const was = this.sub || 0;
      if (sub !== was) {
        // the drivers' own trim (set on the AI BOX page) stays: only our part moves
        const base = this.dac || { L: R1_DAC_ZERO, R: R1_DAC_ZERO };
        const move = (v) => String(Math.max(211, Math.min(251, v + R1_DAC_STEP * (was - sub))));
        const next = { L: move(base.L), R: move(base.R) };
        this.speaker.send({ type: "sends", list: [
          { type: "setMixerValue", controlName: "DAC Digital Volume L", value: next.L },
          { type: "setMixerValue", controlName: "DAC Digital Volume R", value: next.R }] });
        this.dac = { L: Number(next.L), R: Number(next.R) };
      }
      this.volume = vol;
      this.sub = sub;
      this.level = level;
      try { localStorage.setItem("r1_vol_sub", String(sub)); } catch (e) { /* not kept */ }
      this._render();
    }
    else if (domain === "button" && entity === r1id("button", "dung_media_player")) send({ action: "stop" });
    else if (domain === "button" && entity === r1id("button", "wakeup")) send({ action: "chat_wake_up" });
    else if (domain === "rest_command" && service === "r1_youtube_next") send({ action: "next" });
    else if (domain === "rest_command" && service === "r1_youtube_previous") send({ action: "previous" });
    else if (this.real && !String(entity || "").includes(R1_PRE)) return this.real.callService(domain, service, data);
    else throw new Error("Chức năng này nằm ở trang cài đặt loa (AI BOX).");
  }

  async _search(action, type, query, convert) {
    const reply = await this._ask({ action, query: String(query || "").trim() }, type);
    if (reply.success === false) throw new Error(reply.message || "Loa không tìm được.");
    const results = (reply.songs || []).map(convert);
    if (type === "zing_result") results.forEach((item) => this.zingSeen.set(item.id, item));
    return { success: true, results };
  }

  async _play(message, item) {
    this.current = { id: message.video_id || message.song_id, title: item.title || "", artist: item.uploader || "", thumbnail: item.thumbnail || "" };
    this._render();
    // YouTube answers play_started, Zing answers play_zing
    const reply = await this._ask(message, ["play_started", "play_zing", "error"], 30000);
    if (reply.type === "error" || reply.success === false) {
      this.current = {};
      this._render();
      const raw = String(reply.message || "");
      const error = new Error((R1_AIBOX_PLAY_ERRORS.find(([match]) => match.test(raw)) || [0, raw || "Loa không phát được bài này."])[1]);
      error.raw = raw;
      throw error;
    }
    if (reply.type === "play_zing") {
      this.current = { ...this.current, title: reply.song_name || this.current.title, artist: reply.artist_name || this.current.artist };
      this._render();
    }
    return { success: true };
  }

  // Search and play: the rest_command calls the card makes in Home Assistant.
  async callWS(message) {
    const data = message.service_data || {};
    const youtube = (s) => ({ title: s.title, url: `https://www.youtube.com/watch?v=${s.video_id}`, uploader: s.channel || "",
      duration: s.duration_seconds, thumbnail: s.thumbnail_url || `https://i.ytimg.com/vi/${s.video_id}/hqdefault.jpg`, id: s.video_id });
    const zing = (s) => ({ title: s.title, url: `zingmp3://${s.song_id}`, uploader: s.artist || "",
      duration: s.duration_seconds, thumbnail: s.thumbnail_url || "", id: s.song_id });
    let content;
    if (message.type !== "call_service" || message.domain !== "rest_command") content = undefined;
    else if (message.service === "r1_youtube_search" && this.searchFn) content = { success: true, results: (await this.searchFn(data.query)).map(youtube) };
    else if (message.service === "r1_youtube_search") content = await this._search("search_songs", "search_result", data.query, youtube);
    else if (message.service === "r1_zing_search") content = await this._search("search_zing", "zing_result", data.query, zing);
    else if (message.service === "r1_youtube_play") {
      const items = JSON.parse(data.items_json || "[]").filter((i) => r1YoutubeId(i.url));
      if (!items.length) throw new Error("Chỉ phát được video YouTube.");
      if (this.dlna) {
        // the TriTue player gets the chosen song and the ones after it
        await this._dlnaStart(items);
        content = { success: true };
      } else {
        // AI BOX plays one video and finds the next one itself ("Tự phát tiếp" on the speaker)
        content = await this._play({ action: "play_song", video_id: r1YoutubeId(items[0].url) }, items[0]);
      }
    } else if (message.service === "r1_play_url" && String(data.url).startsWith("zingmp3://")) {
      this._leaveDlna();
      const songId = String(data.url).slice("zingmp3://".length);
      const item = this.zingSeen.get(songId) || { title: "" };
      try {
        content = await this._play({ action: "play_zing", song_id: songId }, item);
      } catch (error) {
        // AI BOX plays a Zing song only from its own latest Zing search: search again for this title, then retry
        if (!/not found in search/i.test(error.raw || "") || !item.title) throw error;
        await this._search("search_zing", "zing_result", item.title, zing);
        content = await this._play({ action: "play_zing", song_id: songId }, item);
      }
    }
    if (content) return { response: { status: 200, content } };
    if (this.real) return this.real.callWS(message);
    // the speaker page keeps favorites and settings in this browser
    if (message.type === "frontend/get_user_data") {
      try { return { value: JSON.parse(localStorage.getItem(message.key)) }; } catch (e) { return { value: null }; }
    }
    if (message.type === "frontend/set_user_data") { localStorage.setItem(message.key, JSON.stringify(message.value)); return {}; }
    throw new Error("Chức năng này nằm ở trang cài đặt loa (AI BOX).");
  }

  send(message) { this.music.send(message); }
}

class R1YoutubeCard extends HTMLElement {
  setConfig(config) {
    this._config = config || {};
    this._view = "youtube";
    this._results = { youtube: [], zing: [] };
    this._more = { youtube: 0, zing: 0 };
    this._lastQuery = { youtube: "", zing: "" };
    this._favorites = [];
    try {
      const saved = JSON.parse(localStorage.getItem(R1_LAST_KEY) || "null");
      if (saved) { this._results = { ...this._results, ...saved.results }; this._lastQuery = { ...this._lastQuery, ...saved.query }; this._more = { ...this._more, ...saved.more }; }
    } catch (e) { /* storage unavailable: start empty */ }
  }

  set hass(hass) {
    // config "aibox": the speaker runs AI BOX; its WebSockets stand in for the VBot entities and rest_commands
    if (this._config.aibox && !hass.__r1aibox) {
      if (!this._aibox) {
        this._aibox = this._makeAibox();
        setTimeout(() => this._checkUpdate(), 6000);
        setInterval(() => this._checkUpdate(), 1800000);
      }
      this._aibox.setReal(this._config.aibox_direct || this._config.relay ? null : hass); // the speaker page has no Home Assistant
      return;
    }
    this._hass = hass;
    if (!this.shadowRoot) {
      this._build();
      this._loadUserData();
      if (this._config.aibox) this._setupAibox();
    }
    this._update();
  }

  // Speaker page: "aibox_direct" opens ws:// to the speaker. Home Assistant: a signed wss:// path through the
  // phicomm_r1 integration proxy (/api/r1/ws and /api/r1/spk), so it also works when HA is opened over HTTPS.
  _makeAibox() {
    const host = String(this._config.aibox).trim();
    const direct = Boolean(this._config.aibox_direct);
    // YouTube through the TriTue player: "tritue_cgi" on the speaker page, "tritue_entry" + "tritue_entity" in Home Assistant
    const c = this._config;
    const dlna = c.tritue_cgi ? r1DlnaSpeaker(c.tritue_cgi)
      : c.tritue_entry && c.tritue_entity ? r1DlnaHass(() => this._aibox && this._aibox.real, c.tritue_entry, c.tritue_entity) : null;
    this._speakerDlna = dlna;
    if (c.user_only) {
      // user edition: YouTube only, on this phone; search through the server's search-only address
      return new R1Aibox({
        noSpeaker: true,
        url: async () => { throw new Error("no speaker"); },
        search: async (query) => {
          const response = await fetch(`${c.search_url}?q=${encodeURIComponent(String(query || "").trim())}`, { cache: "no-store" });
          const data = await response.json().catch(() => ({}));
          if (response.status === 429) throw new Error("Tìm quá nhanh, chờ một chút rồi thử lại.");
          if (!response.ok) throw new Error("Máy chủ tìm kiếm đang bận, thử lại sau.");
          return (data.items || []).filter((r) => r.id && (!r.kind || r.kind === "video")).map((r) => ({ video_id: r.id, title: r.title, channel: r.channel || "",
            duration_seconds: r.duration || 0, thumbnail_url: r.thumbnail || "" }));
        },
        onChange: (h) => { this.hass = h; },
        onError: (text) => this._message(text, true),
      });
    }
    return new R1Aibox({
      dlna,
      onError: (text) => this._message(text, true),
      url: async (port) => {
        if (direct) return `ws://${host}:${port}`;
        // remote control: R1 Hub (https://YOUR_DOMAIN) passes the socket on to the speaker over MQTT; "aibox" is the speaker id
        if (c.relay) return `${location.origin.replace(/^http/, "ws")}/ws/${encodeURIComponent(host)}/${port}`;
        await null; // the bridge is stored before its first connection asks for an address
        const real = this._aibox && this._aibox.real;
        if (!real) throw new Error("Home Assistant not ready");
        // "aibox" may name the R1 Link IP sensor (sensor.…_ip) instead of a fixed address: the IP follows the speaker
        let ip = host;
        if (/^sensor\./.test(host)) {
          const s = real.states && real.states[host];
          ip = s ? String(s.state) : "";
          if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) throw new Error("Loa chưa báo IP (R1 Link đang mất kết nối)");
        }
        const path = `/api/r1/${port === 8082 ? "ws" : "spk"}?ip=${encodeURIComponent(ip)}&port=${port}`;
        const signed = await real.callWS({ type: "auth/sign_path", path, expires: 60 });
        const base = (real.auth?.data?.hassUrl || location.origin).replace(/^http/, "ws");
        return base + signed.path;
      },
      onChange: (h) => { this.hass = h; },
      onChat: (data) => this._aiboxChat(data),
    });
  }

  _setupAibox() {
    // the speaker settings page only exists for VBot; AI BOX has its own (http://<loa>:8081)
    const style = document.createElement("style");
    style.textContent = '[data-view="control"], [data-page="control"], [data-press="r1_stop_listening"] { display:none !important; }';
    if (this._config.user_only) {
      // user edition: nothing about the speaker
      style.textContent += ' [data-pop="volume"], [data-panel="volume"], [data-view="zing"], [data-page="zing"], [data-view="playlist"], [data-page="playlist"],'
        + ' [data-press]:not([data-press="dung_media_player"]), .targets, [data-switch] { display:none !important; }';
      const panel = this.shadowRoot.querySelector('[data-panel="speaker"]');
      panel.querySelector("strong").textContent = "QZPLAY";
      this._el("state").hidden = true;
    }
    this.shadowRoot.append(style);
    if (this._config.phone_mode) { this._setupAsk(); this._setupPhone(); }
    if (!this._config.user_only) this._setupSound();
    // history kept on this device: how much, and a way to clear it
    this.menuItem("mdi:history", "Xoá lịch sử", () => { if (window.confirm("Xoá lịch sử nghe và đề xuất trên máy này?")) this._meClear(); }, "", 90);
    if (!this._config.voice) return;
    // two-way text chat with Xiaozhi (AI BOX "chat_send_text")
    this._el("chatForm").style.display = "";
    this._el("chatText").placeholder = "Nhắn cho Xiaozhi…";
    this._el("chatNote").textContent = "";
  }

  // "Phát trên: Loa / Điện thoại": YouTube plays on the speaker (TriTue) or here, with picture (YouTube embed).
  // "Hỏi AI" (the ✦ pill next to share, and the round button on the lists). Speaker chosen: the speaker's own assistant.
  // Phone chosen: "Hỏi về video này", answered by R1 Hub (/api/ask); the AI key and model are set on its admin page
  // and serve every app. The page also says hello there, so each phone shows up on the admin page.
  _setupAsk() {
    const ha = this.shadowRoot.querySelector("ha-card");
    const box = document.createElement("section");
    box.className = "ask";
    box.id = "ask";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.innerHTML = `<div class="head"><ha-icon class="spark" icon="mdi:creation"></ha-icon><strong id="askTitle"></strong><button type="button" id="askClose" aria-label="Đóng">${r1Icon("mdi:close")}</button></div>`
      + `<div class="asklog" id="askLog" aria-live="polite"></div><form id="askForm"><input id="askText" type="text" maxlength="500" autocomplete="off" enterkeyhint="send" placeholder="Đặt câu hỏi…" aria-label="Câu hỏi">`
      + `<button type="submit" aria-label="Gửi">${r1Icon("mdi:arrow-up")}</button></form><div class="tiny">AI có thể sai, hãy kiểm tra lại thông tin quan trọng.</div>`;
    const body = this.shadowRoot.querySelector(".body");
    body.append(box);
    if (!this._config.voice) {
      const fab = document.createElement("button");
      fab.type = "button";
      fab.className = "botfab";
      fab.setAttribute("aria-label", "Hỏi AI");
      fab.innerHTML = r1Icon("mdi:creation");
      fab.addEventListener("click", () => this._openAsk(true));
      body.append(fab);
    }
    this._el("askAi").hidden = false;
    this._el("askAi").addEventListener("click", () => {
      if (this._phone || !this._openTalk) this._openAsk(this._el("ask").hidden);
      else this._openTalk(!this.talkOpen);
    });
    this._el("askClose").addEventListener("click", () => this._openAsk(false));
    box.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); this._openAsk(false); } });
    this._el("askForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = this._el("askText").value.trim();
      if (!text || this._asking) return;
      this._el("askText").value = "";
      this._askAi(text);
    });
    // the sheet starts right under the picture
    const place = () => {
      if (box.hidden) return;
      const watching = ha.classList.contains("watching");
      const top = watching ? this._el("player").getBoundingClientRect().bottom - body.getBoundingClientRect().top : 0;
      box.style.setProperty("--ask-top", `${Math.max(0, Math.round(top))}px`);
    };
    this._askPlace = place;
    if (window.ResizeObserver) { const seen = new ResizeObserver(place); seen.observe(this._el("player")); seen.observe(body); }
    this._hello();
  }

  _device() {
    const App = window.R1App;
    if (App && App.deviceId) return App.deviceId();
    if (this._deviceId) return this._deviceId;
    let id = "";
    try { id = localStorage.getItem("r1-device-id") || ""; } catch (e) { /* not kept */ }
    if (!/^[A-Za-z0-9-]{16,64}$/.test(id)) {
      id = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
      try { localStorage.setItem("r1-device-id", id); } catch (e) { /* not kept */ }
    }
    return (this._deviceId = id);
  }

  // text/plain on purpose: no CORS preflight
  // hub address: card option "hub" (HACS install), else the constant above
  _hubUrl() { const c = this._config || {}; return r1Trim(c.hub || R1_HUB); }
  _hubLan() { const c = this._config || {}; return r1Trim(c.hub_lan || R1_HUB_LAN); }

  async _hub(path, data) {
    let reply;
    if (!r1Set(this._hubUrl())) throw new Error("Chưa khai báo hub: thêm \"hub: https://...\" vào cấu hình thẻ.");
    try { reply = await fetch(`${this._hubUrl()}${path}`, { method: "POST", body: JSON.stringify({ d: this._device(), ...data }), cache: "no-store" }); }
    catch (e) { throw new Error("Không nối được máy chủ, kiểm tra mạng."); }
    const out = await reply.json().catch(() => ({}));
    if (!reply.ok) throw Object.assign(new Error(out.error || `Máy chủ đang bận (${reply.status}).`), { status: reply.status });
    return out;
  }

  async _hello() {
    const App = window.R1App, ua = navigator.userAgent;
    const name = App && App.deviceName ? App.deviceName() : /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Máy tính Windows" : "Trình duyệt";
    try {
      const r = await this._hub("/api/hello", { name, app: App && App.version ? App.version() : "", ed: this._config.user_only ? "khach" : App ? "loa" : "web" });
      this._aiOn = Boolean(r.ai);
      if (r.names) {
        let wait = {};
        try { wait = JSON.parse(localStorage.getItem("r1-names-wait") || "{}"); } catch (e) { /* none */ }
        const names = { ...r.names };
        for (const [id, name] of Object.entries(wait)) { if (name) names[id] = name; else delete names[id]; }
        this._keepNames(names);
        if (Object.keys(wait).length) this._sendNames(wait);
      }
    } catch (e) { this._aiOn = undefined; }
  }

  _share() {
    const id = r1VideoId(this._current);
    if (!id) return;
    const url = `https://youtu.be/${id}`, title = this._nowTitle() || "";
    if (window.R1App && window.R1App.share) { window.R1App.share(url, title); return; }
    if (navigator.share) { navigator.share({ title, url }).catch(() => {}); return; }
    const field = document.createElement("textarea");
    field.value = url;
    field.style.cssText = "position:fixed; opacity:0";
    document.body.append(field);
    field.select();
    const ok = document.execCommand("copy");
    field.remove();
    this._el("shareText").textContent = ok ? "Đã chép liên kết" : url;
    clearTimeout(this._shareTimer);
    this._shareTimer = setTimeout(() => { this._el("shareText").textContent = "Chia sẻ"; }, 2500);
  }

  _askVideo() {
    const watching = this.shadowRoot.querySelector("ha-card").classList.contains("watching");
    const item = watching ? this._current : null;
    return { v: r1VideoId(item) || "", title: watching ? this._nowTitle() || "" : "", channel: item ? r1Decode(item.uploader) : "", dur: Math.round(this._position().duration || 0) };
  }

  async _openAsk(on) {
    const box = this._el("ask");
    if (!box || box.hidden === !on) return;
    box.hidden = !on;
    this.shadowRoot.querySelector("ha-card").classList.toggle("asking", on);
    if (!on) { this._el("askText").blur(); return; }
    this._el("main").scrollTop = 0;
    this._askPlace();
    if (!this._aiOn) await this._hello();
    this._askStart(this._askVideo());
  }

  // leaving the watch page closes the sheet; another video starts a new conversation
  _askFollow(visible) {
    const box = this._el("ask");
    if (!box || box.hidden) return;
    const video = this._askVideo();
    if (this._askAbout && this._askAbout.title && !visible) { this._openAsk(false); return; }
    if (this._askAbout && (video.v || video.title) !== (this._askAbout.v || this._askAbout.title)) this._askStart(video);
  }

  _askStart(video) {
    const same = this._askAbout && (this._askAbout.v || this._askAbout.title) === (video.v || video.title);
    const label = video.title ? "Hỏi về video này" : "Hỏi AI";
    this._el("askTitle").textContent = label;
    this._el("ask").setAttribute("aria-label", label);
    const log = this._el("askLog");
    if (same && log.childElementCount && this._askWasOn === this._aiOn) { this._askAbout = video; return; } // opened again: the talk is still there
    this._askAbout = video;
    this._askWasOn = this._aiOn;
    this._asking = false;
    log.replaceChildren();
    const say = (text) => { const d = document.createElement("div"); d.className = "ai"; d.textContent = text; log.append(d); };
    if (this._aiOn === undefined) { say("Không nối được máy chủ, kiểm tra mạng."); return; }
    if (!this._aiOn) { say("Hỏi AI chưa được bật."); return; }
    if (!video.title) { say("Bạn muốn hỏi gì?"); return; }
    this._askPick("mdi:text-box-outline", "Tóm tắt video này", () => this._askAi("Tóm tắt video này"));
    this._askPick("mdi:playlist-play", "Đề xuất nội dung liên quan", () => this._askRelated());
    this._hub("/api/ask", { ...video, mode: "ideas" }).then((r) => {
      if (this._askAbout !== video || log.querySelector(".me")) return;
      for (const q of r.items || []) this._askPick("", q, () => this._askAi(q));
    }).catch(() => { /* the two fixed ones are enough */ });
  }

  _askPick(icon, text, run) {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = icon ? r1Icon(icon) : "";
    b.append(text);
    b.addEventListener("click", () => { if (!this._asking) run(); });
    this._el("askLog").append(b);
    return b;
  }

  // one turn: the question, a moving "waiting" line, then what `done` makes of the answer
  async _askTurn(question, data, done) {
    const video = this._askAbout || this._askVideo(), log = this._el("askLog");
    this._asking = true;
    log.querySelectorAll(":scope > button").forEach((b) => b.remove());
    const me = document.createElement("div");
    me.className = "me";
    me.textContent = question;
    const ai = document.createElement("div");
    ai.className = `ai wait${video.v && data.mode === "ask" ? "" : " plain"}`;
    log.append(me, ai);
    log.scrollTop = log.scrollHeight;
    try {
      const r = await this._hub("/api/ask", { ...video, ...data });
      ai.className = "ai";
      done(r, ai);
    } catch (error) {
      ai.className = "ai err";
      ai.textContent = error.message;
    }
    if (!ai.isConnected) return; // another video meanwhile
    this._asking = false;
    log.scrollTop = me.offsetTop - log.offsetTop;
  }

  _askAi(text) { return this._askTurn(text, { mode: "ask", q: text }, (r, ai) => { ai.textContent = r.text || ""; }); }

  _askRelated() {
    return this._askTurn("Đề xuất nội dung liên quan", { mode: "related" }, (r, ai) => {
      if (!ai.isConnected) return;
      ai.textContent = "Chọn để tìm:";
      for (const q of r.items || []) this._askPick("mdi:magnify", q, () => {
        this._openAsk(false);
        this._leaveWatch("youtube");
        this._el("query").value = q;
        this._search(q);
      });
    });
  }

  // "Âm thanh": the speaker's sound preset (see R1_SOUNDS). It changes everything the speaker plays.
  _setupSound() {
    const style = document.createElement("style");
    style.textContent = ".sounds { display:flex; flex-wrap:wrap; gap:6px; margin-top:10px; } .sounds button { min-height:34px; padding:0 12px;"
      + " border-radius:999px; border:1px solid var(--line, #444); background:transparent; color:inherit; font:inherit; font-size:13px; cursor:pointer; }"
      + " .sounds button[aria-pressed=\"true\"] { background:#cc0000; border-color:#cc0000; color:#fff; } .soundnow { margin-top:10px; font-size:12px; line-height:1.5; }";
    this.shadowRoot.append(style);
    const button = document.createElement("button");
    button.dataset.pop = "sound";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Âm thanh loa");
    button.title = "Âm thanh loa";
    button.innerHTML = r1Icon("mdi:tune-vertical");
    const volume = this.shadowRoot.querySelector('.actions [data-pop="volume"]');
    volume.parentNode.insertBefore(button, volume);
    const panel = document.createElement("div");
    panel.className = "pop";
    panel.dataset.panel = "sound";
    panel.hidden = true;
    panel.innerHTML = '<strong>Âm thanh</strong><div class="sounds" id="sounds"></div><div class="dim soundnow" id="soundNow"></div>';
    this.shadowRoot.querySelector('[data-panel="speaker"]').after(panel);
    const list = [[null, "Tắt"], ...R1_SOUNDS.map((p) => [p[0], p[1]])];
    this._el("sounds").replaceChildren(...list.map(([id, label]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.sound = id || "off";
      b.textContent = label;
      b.addEventListener("click", async () => {
        this._el("soundNow").textContent = "";
        try { await this._aibox.applySound(R1_SOUNDS.find((p) => p[0] === id)); }
        catch (error) { this._el("soundNow").textContent = `Không đổi được: ${error.message || error}`; }
      });
      return b;
    }));
    this._aibox.onSound = (config) => this._showSound(config);
    button.addEventListener("click", () => { this._togglePanel("sound"); if (!panel.hidden) this._aibox.readSound(); });
    if (this._aibox.sound) this._showSound(this._aibox.sound);
  }

  _showSound(config) {
    if (!this.shadowRoot || !this._el("sounds")) return;
    const which = r1SoundOf(config);
    this._all("#sounds button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sound === (which === null ? "off" : which))));
    const eq = config.eq || {}, bass = config.bass || {}, loud = config.loudness || {};
    const bands = (eq.Bands && eq.Bands.list || []).map((b) => `${b.BandLevel >= 0 ? "+" : ""}${b.BandLevel / 100}`).join(" ");
    // only something worth saying: settings made elsewhere that match no preset
    this._el("soundNow").textContent = which === "custom" ? `Đang tự chỉnh: ${bands} dB` : "";
  }

  // Where YouTube plays: chosen in the speaker panel (top right). The phone app starts on the phone; choosing the
  // speaker stops the phone. The panel button shows a phone or a speaker so the choice stays visible.
  _setupPhone() {
    const style = document.createElement("style");
    style.textContent = ".targets { display:flex; gap:6px; margin-top:12px; } .targets button { flex:1; display:inline-flex; align-items:center;"
      + " justify-content:center; gap:6px; min-height:38px; border-radius:999px; border:1px solid var(--line, #444); background:transparent;"
      + " color:inherit; font:inherit; font-size:13px; cursor:pointer; } .targets button[aria-pressed=\"true\"] { background:#cc0000; border-color:#cc0000; color:#fff; }";
    this.shadowRoot.append(style);
    const row = document.createElement("div");
    row.className = "targets";

    for (const [phone, icon, label] of [[true, R1_HERE[0], R1_HERE[1]], [false, "mdi:speaker", "Loa"]]) {
      const b = document.createElement("button");
      b.dataset.target = phone ? "phone" : "speaker";
      b.innerHTML = `${r1Icon(icon)}<span>${label}</span>`;
      b.addEventListener("click", () => this._setTarget(phone));
      row.append(b);
    }
    this.shadowRoot.querySelector('[data-panel="speaker"]').append(row);
    window.R1AppVolumeKey = (d) => this.volumeStep(d);
    this._phoneHost = document.createElement("div");
    this._phoneHost.style.cssText = "position:absolute; inset:0";
    let saved = null;
    try { saved = localStorage.getItem("r1_play_target"); } catch (e) { /* not kept */ }
    this._setTarget(this._config.user_only ? true : saved ? saved === "phone" : Boolean(this._config.phone_default));
  }

  _setTarget(phone) {
    this._phone = phone;
    this._openAsk(false);
    if (phone && this._openTalk) this._openTalk(false);
    this.shadowRoot.querySelector("ha-card").classList.toggle("onphone", Boolean(phone));
    if (phone && !this._phonePlayer) this._phonePlayer = r1PhonePlayer(this._phoneHost, (shape) => {
      this._el("player").classList.toggle("tall", shape < 0.9);
      if (window.R1App && window.R1App.videoShape) window.R1App.videoShape(shape < 0.9); // which way full screen turns
    });
    this._aibox.setTarget(phone ? this._phonePlayer : this._speakerDlna);
    try { localStorage.setItem("r1_play_target", phone ? "phone" : "speaker"); } catch (e) { /* not kept */ }
    this.shadowRoot.querySelectorAll(".targets button").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.target === "phone") === phone)));
    const icon = this.shadowRoot.querySelector("#speakerButton ha-icon");
    if (icon) icon.setAttribute("icon", phone ? R1_HERE[0] : "mdi:speaker");
    const where = phone ? "YouTube phát trên máy này" : "YouTube phát ra loa";
    this._el("speakerButton").title = where;
    this._el("speakerButton").setAttribute("aria-label", `${where}. Thông tin loa`);
    this._videoId = null;
    this._el("video").replaceChildren(...(phone ? [this._phoneHost] : []));
    this._syncGroups();
    // phone app: with "Loa" chosen, the phone's volume keys move the speaker's volume
    if (window.R1App && window.R1App.speakerMode) window.R1App.speakerMode(!phone && !this._config.user_only);
    if (this._hass) this._update();
  }

  // Xiaozhi chat lines -> the conversation pop-up (speaker page only)
  _aiboxChat(data) {
    if (!this._config.voice || !this.shadowRoot) return;
    const content = String(data.content || "").trim();
    if (!content) return;
    const moods = { "😐": "neutral", "😊": "happy", "😂": "laughing", "😄": "funny", "😢": "sad", "😠": "angry", "😭": "crying",
      "🥰": "loving", "😳": "embarrassed", "😲": "surprised", "😱": "shocked", "🤔": "thinking", "😉": "winking", "😎": "cool",
      "😌": "relaxed", "😕": "confused", "😴": "sleepy" };
    const time = new Date(Number(data.timestamp) || Date.now()).toLocaleTimeString("vi-VN", { hour12: false });
    const key = `${data.timestamp}|${data.message_type}|${content}`;
    let item;
    if (data.message_type === "user") {
      const text = content.replace(/^(🎤|⌨️|💬|📝)\s*/u, "");
      this._typed = this._typed || [];
      const mine = this._typed.indexOf(text); // typed here: already shown
      if (mine >= 0) { this._typed.splice(mine, 1); return; }
      item = { key, time, type: "stt", text };
    } else if (moods[content]) {
      item = { key, time, type: "llm", emotion: moods[content] };
    } else {
      item = { key, time, type: "tts", text: content };
    }
    this.showTalk([item], 1);
  }

  getCardSize() { return 12; }

  _el(id) { return this.shadowRoot.getElementById(id); }
  _all(selector) { return this.shadowRoot.querySelectorAll(selector); }

  _build() {
    this.attachShadow({ mode: "open" }).innerHTML = `<style>${R1_STYLE}</style>${R1_HTML}`;
    this._setTheme(this._config.theme || "dark");
    this.toggleAttribute("data-guest", Boolean(this._config.guest));
    const on = (id, event, fn) => this._el(id).addEventListener(event, fn);

    this._all("[data-view]").forEach((b) => b.addEventListener("click", () => this._leaveWatch(b.dataset.view)));
    on("brand", "click", () => this._leaveWatch("youtube"));
    on("menu", "click", () => {
      const open = this.shadowRoot.querySelector("ha-card").classList.toggle("menu-open");
      this._el("menu").setAttribute("aria-expanded", String(open));
    });
    for (const id of ["cover", "miniText"]) on(id, "click", () => this._openWatch());
    on("miniText", "keydown", (e) => { if (e.key === "Enter") this._openWatch(); });
    this._all("[data-pop]").forEach((b) => b.addEventListener("click", () => this._togglePanel(b.dataset.pop)));
    // touching a panel keeps it open; touching anywhere else closes it
    const inPanel = (e) => e.composedPath().some((n) => n.classList && n.classList.contains("pop"));
    for (const type of ["pointerdown", "pointermove", "input", "change", "keydown", "scroll"])
      this.shadowRoot.addEventListener(type, (e) => { if (inPanel(e)) this._armVolumeHide(); }, true);
    this.shadowRoot.addEventListener("pointerdown", (e) => {
      if (inPanel(e) || e.composedPath().some((n) => n.dataset && n.dataset.pop)) return;
      const open = [...this._all("[data-panel]")].find((p) => !p.hidden);
      if (open) this._togglePanel(open.dataset.panel);
    }, true);
    this._all("[data-theme-pick]").forEach((b) => b.addEventListener("click", () => {
      this._setTheme(b.dataset.themePick);
      this._saveUserData(R1_THEME_KEY, b.dataset.themePick);
    }));
    this._all("[data-press]").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.confirm && !window.confirm(b.dataset.confirm)) return;
      // radio, playlist and stop replace whatever was chosen from the grid
      if (/^(phat_|playlist_|dung_)/.test(b.dataset.press)) {
        this._chosen = null;
        this._dropHold(); // stop means stop: no bridging
      }
      this._call("button", "press", { entity_id: r1id("button", b.dataset.press) });
    }));
    this._all("[data-switch]").forEach((b) => b.addEventListener("click", () =>
      this._call("switch", "toggle", { entity_id: r1id("switch", b.dataset.switch) })));
    this._all("[data-select]").forEach((s) => s.addEventListener("change", () =>
      this._call("select", "select_option", { entity_id: r1id("select", s.dataset.select), option: s.value })));
    this._all("[data-number]").forEach((input) => {
      input.addEventListener("input", () => {
        this._dragging = input;
        this._showValue(input.dataset.number, input.value);
        if (this._localVolume(input)) this._phonePlayer.setVolume(input.value); // playing here: the player's own volume, live
      });
      input.addEventListener("change", () => {
        this._dragging = null;
        if (this._localVolume(input)) { this._phonePlayer.setVolume(input.value); return; }
        this._call("number", "set_value", { entity_id: r1id("number", input.dataset.number), value: Number(input.value) });
      });
    });

    const actions = {
      toggle: () => {
        const playing = this._hass.states[R1_PLAYER]?.state === "playing";
        this._call("media_player", playing ? "media_pause" : "media_play", { entity_id: R1_PLAYER });
      },
      prev: () => this._call("rest_command", "r1_youtube_previous", {}),
      next: () => this._call("rest_command", "r1_youtube_next", {}),
    };
    this._all("[data-act]").forEach((b) => b.addEventListener("click", actions[b.dataset.act]));
    on("seek", "input", (e) => { this._seeking = true; this._el("pos").textContent = r1Clock(e.target.value); });
    on("seek", "change", (e) => {
      this._seeking = false;
      this._call("media_player", "media_seek", { entity_id: R1_PLAYER, seek_position: Number(e.target.value) });
    });
    on("more", "click", () => this._loadMore());
    on("autoplay", "click", () => {
      this._autoplay = !this._autoplay;
      try { localStorage.setItem(R1_AUTOPLAY_KEY, this._autoplay ? "on" : "off"); } catch (e) { /* optional */ }
      this._showAutoplay();
      this._toast(this._autoplay ? "Tự phát tiếp: bật. Áp dụng từ lần chọn bài tiếp theo."
        : "Tự phát tiếp: tắt. Từ lần chọn tiếp theo, loa chỉ nhận một bài.");
    });
    on("full", "click", () => this._setImmersive(!this._immersive));
    this._onFullscreen = () => { if (!document.fullscreenElement && this._immersive && this._nativeFull) this._setImmersive(false); };
    this._onKey = (e) => { if (e.key === "Escape" && this._immersive) this._setImmersive(false); };
    document.addEventListener("fullscreenchange", this._onFullscreen);
    window.addEventListener("keydown", this._onKey);
    on("chatForm", "submit", (e) => { e.preventDefault(); this._chat(this._el("chatText").value); });
    on("chatNew", "click", () => { this._conversationId = null; this._el("chatLog").replaceChildren(); this._bubble("bot", this._greeting()); });
    on("agent", "change", (e) => {
      this._conversationId = null;
      try { localStorage.setItem(R1_AGENT_KEY, e.target.value); } catch (error) { /* optional */ }
    });
    const phrases = this._config.voice ? ["Xin chào cả nhà", "Cơm chín rồi, mời cả nhà ăn cơm", "Đến giờ đi ngủ rồi"]
      : ["Mấy giờ rồi?", "Thời tiết hôm nay thế nào?", "Đèn nào đang bật?"];
    this._el("suggest").replaceChildren(...phrases.map((text) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.addEventListener("click", () => this._chat(text));
      return b;
    }));
    if (this._config.voice) this._setupVoice();
    this._bubble("bot", this._greeting());
    on("minimize", "click", () => { this._float = true; this._leaveWatch(this._view); });
    on("expand", "click", () => this._openWatch());
    on("like", "click", () => { if (this._current) { this._toggleFavorite(this._current); this._updateScreen(); } });
    on("share", "click", () => this._share());
    on("videoToggle", "click", () => { this._wantVideo = !this._wantVideo; this._updateScreen(); });
    // the mini player is only needed while the big screen is scrolled out of sight
    if (window.IntersectionObserver) {
      new IntersectionObserver(([entry]) => { this._screenSeen = entry.isIntersecting; this._updateMini(); },
        { root: this._el("main"), threshold: 0.35 }).observe(this._el("screen"));
      // cuộn gần tới cuối danh sách thì tự tải thêm (nút "Tải thêm bài" vẫn còn để dự phòng)
      new IntersectionObserver(([entry]) => { this._nearEnd = entry.isIntersecting; this._autoMore(); },
        { root: this._el("main"), rootMargin: "0px 0px 600px 0px" }).observe(this.shadowRoot.querySelector(".more"));
    }
    on("searchToggle", "click", () => {
      const header = this.shadowRoot.querySelector(".top");
      const open = header.classList.toggle("searching");
      this._el("searchToggle").setAttribute("aria-expanded", String(open));
      if (!open) return;
      this._watch = false;
      if (!["youtube", "zing"].includes(this._view)) this._show("youtube");
      else this._updateScreen();
      this._el("query").focus();
    });
    on("form", "submit", (e) => {
      e.preventDefault();
      // read first: switching view puts the previous query back into the box
      const typed = this._el("query").value;
      this._watch = false;
      this._channel = "";
      if (this._view !== "zing") this._show("youtube");
      this._el("query").value = typed;
      this._search(typed);
    });

    this._el("sensors").replaceChildren(...R1_SENSORS.map(([key, label]) => {
      const row = document.createElement("div");
      row.className = "kv";
      const name = document.createElement("span");
      name.className = "dim";
      name.textContent = label;
      const value = document.createElement("span");
      value.dataset.sensor = key;
      row.append(name, value);
      return row;
    }));
    this._autoplay = true;
    try { this._autoplay = localStorage.getItem(R1_AUTOPLAY_KEY) !== "off"; } catch (e) { /* default on */ }
    this._showAutoplay();
    this._show("youtube");
  }

  _setImmersive(on) {
    const ha = this.shadowRoot.querySelector("ha-card");
    this._immersive = Boolean(on);
    ha.classList.toggle("immersive", this._immersive);
    this._el("fullIcon").setAttribute("icon", this._immersive ? "mdi:fullscreen-exit" : "mdi:fullscreen");
    this._el("full").setAttribute("aria-label", this._immersive ? "Thoát toàn màn hình" : "Toàn màn hình");
    // Phones without element full screen (iPhone) keep the fixed overlay from the style sheet.
    if (this._immersive && ha.requestFullscreen) ha.requestFullscreen().then(() => { this._nativeFull = true; }).catch(() => {});
    else if (!this._immersive) {
      if (this._nativeFull && document.fullscreenElement) document.exitFullscreen().catch(() => {});
      this._nativeFull = false;
    }
    this._el("main").scrollTop = 0;
  }

  _bubble(kind, text) {
    const bubble = document.createElement("div");
    bubble.className = `bubble ${kind}`;
    bubble.textContent = text;
    const log = this._el("chatLog");
    log.append(bubble);
    while (log.children.length > 100) log.firstChild.remove();
    log.scrollTop = log.scrollHeight;
    return bubble;
  }

  // Page served by the speaker: the chat page makes the speaker listen, or read typed text aloud.
  _setupVoice() {
    this.setAttribute("data-voice", "");
    this._all('[data-view="chat"] span').forEach((span) => { span.textContent = "Nói chuyện"; });
    this.shadowRoot.querySelector(".chathead strong").textContent = "Nói chuyện với loa";
    this._el("agent").hidden = true;
    this._el("talk").hidden = false;
    this._setupPicture();
    this._setupPopup();
    this.shadowRoot.querySelector('#chatForm [data-press="wakeup"]').remove();
    this._el("chatText").placeholder = "Gõ câu để loa đọc to…";
    this._el("chatNew").style.marginLeft = "auto";
    this._el("chatNote").textContent = "Bấm Gọi loa trò chuyện rồi nói. Lời của bạn và Xiaozhi hiện ở đây.";
    this._el("chatForm").style.display = "none";
    this._el("suggest").style.display = "none";
    this.shadowRoot.querySelector(".chathead strong").textContent = "Xiaozhi";
  }

  _setupPopup() {
    const panel = this.shadowRoot.querySelector(".chat");
    panel.removeAttribute("data-page"); // no longer a page of its own
    panel.classList.add("botpop");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Trò chuyện với Xiaozhi");
    const button = (id, icon, label) => {
      const b = document.createElement("button");
      b.type = "button";
      b.id = id;
      b.innerHTML = r1Icon(icon);
      b.title = label;
      b.setAttribute("aria-label", label);
      return b;
    };
    const fab = button("botFab", "mdi:creation", "Hỏi AI");
    fab.className = "botfab";
    fab.setAttribute("aria-expanded", "false");
    const close = button("botClose", "mdi:close", "Đóng khung chat");
    const fresh = this._el("chatNew");
    fresh.innerHTML = r1Icon("mdi:refresh");
    fresh.title = "Xoá khung chat";
    fresh.setAttribute("aria-label", "Xoá khung chat");
    fresh.after(close);
    this.shadowRoot.querySelector(".body").append(panel, fab);
    const open = (on) => {
      this.talkOpen = on;
      panel.hidden = !on;
      fab.setAttribute("aria-expanded", String(on));
      fab.innerHTML = r1Icon(on ? "mdi:chevron-down" : "mdi:creation");
      if (on) this._el("chatLog").scrollTop = this._el("chatLog").scrollHeight;
    };
    this._openTalk = open;
    fab.addEventListener("click", () => (this._phone ? this._openAsk(true) : open(panel.hidden)));
    close.addEventListener("click", () => open(false));
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); open(false); } });
    open(false);
  }

  // The conversation picture (for example an anime character) is chosen by the viewer and stays in this browser.
  _setupPicture() {
    const head = this.shadowRoot.querySelector(".chathead");
    const make = (icon, label) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "picture";
      b.innerHTML = r1Icon(icon);
      b.title = label;
      b.setAttribute("aria-label", label);
      return b;
    };
    const mood = document.createElement("span");
    mood.className = "mood";
    mood.id = "mood";
    mood.setAttribute("aria-hidden", "true");
    this.shadowRoot.querySelector(".chathead strong").after(mood);
    const pick = make("mdi:image-outline", "Chọn ảnh nền");
    const drop = make("mdi:delete-outline", "Bỏ ảnh nền");
    const file = document.createElement("input");
    file.type = "file";
    file.accept = "image/*";
    file.id = "pictureFile";
    file.hidden = true;
    const apply = (url) => {
      this._el("chatLog").style.backgroundImage = url ? `url("${url}")` : "";
      this.shadowRoot.querySelector(".chat").classList.toggle("pictured", Boolean(url));
      drop.hidden = !url;
    };
    pick.addEventListener("click", () => file.click());
    drop.addEventListener("click", () => {
      try { localStorage.removeItem("r1-chat-picture"); } catch (e) { /* optional */ }
      apply("");
    });
    file.addEventListener("change", async () => {
      const chosen = file.files[0];
      file.value = "";
      if (!chosen) return;
      try {
        const image = await createImageBitmap(chosen);
        const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        // webp keeps a cut-out character transparent
        const url = canvas.toDataURL("image/webp", 0.85);
        apply(url);
        try { localStorage.setItem("r1-chat-picture", url); } catch (e) { this._bubble("err", "Ảnh quá lớn để ghi nhớ; chỉ dùng đến khi tải lại trang."); }
      } catch (error) {
        this._bubble("err", "Không đọc được ảnh này.");
      }
    });
    this._el("chatNew").before(pick, drop, file);
    let saved = "";
    try { saved = localStorage.getItem("r1-chat-picture") || ""; } catch (e) { /* optional */ }
    apply(saved.startsWith("data:image/") ? saved : "");
  }

  // Lines of the speaker's conversation, oldest first; each one is shown once.
  showTalk(items, seen) {
    if (!this._heard) this._heard = new Set();
    const moods = { neutral: "😐", happy: "😊", laughing: "😂", funny: "😄", sad: "😢", angry: "😠", crying: "😭", loving: "🥰",
      embarrassed: "😳", surprised: "😲", shocked: "😱", thinking: "🤔", winking: "😉", cool: "😎", relaxed: "😌", confused: "😕", sleepy: "😴" };
    let mood = "";
    for (const item of items) {
      if (this._heard.has(item.key)) continue;
      this._heard.add(item.key);
      if (item.type === "llm") { mood = moods[item.emotion] || ""; continue; }
      // sentences starting with % are the assistant's own tool calls, not speech
      if (!item.text || item.text.startsWith("%")) continue;
      const bubble = this._bubble(item.type === "stt" ? "me" : "bot", item.text);
      bubble.title = item.time;
    }
    if (mood) {
      const face = this._el("mood");
      face.textContent = mood;
      face.classList.remove("bounce");
      void face.offsetWidth;
      face.classList.add("bounce");
    }
    if (!items.length && seen === 0 && !this._toldEmpty) {
      this._toldEmpty = true;
      this._bubble("bot", "Chưa thấy nhật ký trò chuyện. Hãy kiểm tra phần Logs trên trang VBot đã bật chưa.");
    }
  }

  _greeting() {
    return this._config.voice ? "Bấm Gọi loa trò chuyện rồi nói. Lời của bạn và Xiaozhi sẽ hiện ở đây." : "Xin chào! Bạn cần giúp gì?";
  }

  async _speak(text) {
    const waiting = this._bubble("bot", "Đang gửi tới loa…");
    try {
      await this._hass.callService("rest_command", "r1_say", { text });
      waiting.textContent = "Đã gửi cho loa đọc.";
    } catch (error) {
      waiting.textContent = `Không gửi được: ${error.message || error}`;
      waiting.className = "bubble err";
    }
  }

  _fillAgents() {
    if (this._config.voice) return;
    const states = this._hass.states;
    const ids = Object.keys(states).filter((id) => id.startsWith("conversation.")).sort();
    const select = this._el("agent");
    const signature = ids.join();
    if (select.dataset.signature === signature) return;
    select.dataset.signature = signature;
    select.replaceChildren(...ids.map((id) => new Option(states[id].attributes?.friendly_name || id, id)));
    if (!ids.length) return;
    let wanted = this._config.agent;
    try { wanted = localStorage.getItem(R1_AGENT_KEY) || wanted; } catch (e) { /* use config */ }
    select.value = [wanted, "conversation.ag_auto_ai_agent", "conversation.home_assistant", ids[0]].find((id) => ids.includes(id));
  }

  async _chat(raw) {
    const text = String(raw || "").trim();
    if (!text || this._chatting) return;
    this._chatting = true;
    this._el("chatText").value = "";
    this._el("chatSend").disabled = true;
    if (this._config.voice && this._aibox) {
      try {
        this._aibox.send({ action: "chat_send_text", text });
        (this._typed = this._typed || []).push(text);
        this._bubble("me", text);
      } catch (error) {
        this._bubble("err", error.message);
      }
      this._chatting = false;
      this._el("chatSend").disabled = false;
      return;
    }
    this._bubble("me", this._config.voice ? `🔊 ${text}` : text);
    if (this._config.voice) {
      await this._speak(text);
      this._chatting = false;
      this._el("chatSend").disabled = false;
      return;
    }
    const waiting = this._bubble("bot", "…");
    try {
      const request = { type: "conversation/process", text, language: "vi" };
      if (this._el("agent").value) request.agent_id = this._el("agent").value;
      if (this._conversationId) request.conversation_id = this._conversationId;
      const reply = await this._hass.callWS(request);
      this._conversationId = reply.conversation_id || null;
      waiting.textContent = reply.response?.speech?.plain?.speech || "(Trợ lý không trả lời bằng chữ.)";
      if (reply.response?.response_type === "error") waiting.className = "bubble err";
    } catch (error) {
      waiting.textContent = `Không gửi được: ${error.message || error}`;
      waiting.className = "bubble err";
    } finally {
      this._chatting = false;
      this._el("chatSend").disabled = false;
      this._el("chatLog").scrollTop = this._el("chatLog").scrollHeight;
    }
  }

  _showAutoplay() {
    const button = this._el("autoplay");
    button.classList.toggle("on", this._autoplay);
    button.setAttribute("aria-pressed", String(this._autoplay));
  }

  _toast(message) {
    this._message(message);
    this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message }, bubbles: true, composed: true }));
  }

  _leaveWatch(view) {
    this._watch = false;
    this._channel = "";
    this.shadowRoot.querySelector("ha-card").classList.remove("menu-open");
    this._show(view);
    this._el("main").scrollTop = 0;
  }

  _openWatch() {
    this._watch = true;
    this._float = false;
    if (!["youtube", "zing", "favorite"].includes(this._view)) this._show("youtube");
    else this._updateScreen();
    this._el("main").scrollTop = 0;
  }

  // an open panel closes by itself when left alone (volume 5 s, the others 8 s)
  _armVolumeHide() {
    clearTimeout(this._volumeTimer);
    const panel = [...this._all("[data-panel]")].find((p) => !p.hidden);
    if (!panel) return;
    this._volumeTimer = setTimeout(() => {
      if (this._dragging) this._armVolumeHide();
      else if (!panel.hidden) this._togglePanel(panel.dataset.panel);
    }, panel.dataset.panel === "volume" ? 5000 : 8000);
  }

  // a row in the speaker panel's menu (YouTube-style settings list); order: lower first
  menuItem(icon, label, onClick, value = "", order = 50, group = "") {
    const panel = this.shadowRoot && this.shadowRoot.querySelector('[data-panel="speaker"]');
    if (!panel) return null;
    let menu = panel.querySelector(".pmenu");
    if (!menu) { menu = document.createElement("div"); menu.className = "pmenu"; panel.append(menu); }
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.order = String(order);
    if (group) b.dataset.group = group;
    b.innerHTML = `${r1Icon(icon)}<span class="label"></span><span class="val"></span>`;
    b.querySelector(".label").textContent = label;
    b.querySelector(".val").textContent = value;
    b.addEventListener("click", () => { this._togglePanel("speaker"); onClick(); });
    const after = [...menu.children].find((c) => Number(c.dataset.order) > order);
    menu.insertBefore(b, after || null);
    this._syncGroups();
    return b;
  }

  // one fine volume level up or down (the phone's volume keys while "Loa" is chosen); shows the volume bar
  volumeStep(d) {
    const b = this._aibox;
    if (!b || this._phone || this._config.user_only || b.level === undefined) return false;
    const next = Math.max(0, Math.min(R1_LEVELS, Number(b.level || 0) + d));
    this._call("number", "set_value", { entity_id: r1id("number", "volume_slide"), value: next });
    const panel = this.shadowRoot.querySelector('[data-panel="volume"]');
    if (panel && panel.hidden) this._togglePanel("volume");
    else this._armVolumeHide();
    return true;
  }

  // Speaker details (name, state, speaker rows) only while YouTube plays on the speaker ("Loa")
  _syncGroups() {
    if (!this.shadowRoot) return;
    const speaker = !this._phone && !this._config.user_only;
    const panel = this.shadowRoot.querySelector('[data-panel="speaker"]');
    if (!panel) return;
    for (const el of [panel.querySelector(":scope > strong"), this._el("state")]) if (el) el.hidden = !speaker;
    panel.querySelectorAll('[data-group="speaker"]').forEach((b) => { b.hidden = !speaker; });
    const menu = panel.querySelector(".pmenu");
    if (menu) menu.hidden = ![...menu.children].some((b) => !b.hidden);
  }

  // Names the viewer gives the speakers: kept on this device (works offline) and, under the device id, on R1 Hub,
  // because the home page and the remote page of the app do not share their storage.
  _names() {
    try { return JSON.parse(localStorage.getItem("r1-names") || "{}") || {}; } catch (e) { return this._nameMap || {}; }
  }

  _keepNames(names) {
    this._nameMap = names;
    try { localStorage.setItem("r1-names", JSON.stringify(names)); } catch (e) { /* not kept */ }
    if (this._speakers) this.setSpeakers(...this._speakers);
  }

  async _renameSpeaker(id, now) {
    const name = await this._askName(now);
    if (name === null) return;
    const names = { ...this._names() };
    if (name) names[id] = name; else delete names[id];
    this._keepNames(names);
    let wait = {};
    try { wait = JSON.parse(localStorage.getItem("r1-names-wait") || "{}"); } catch (e) { /* none */ }
    wait[id] = name;
    try { localStorage.setItem("r1-names-wait", JSON.stringify(wait)); } catch (e) { /* not kept */ }
    this._sendNames(wait);
  }

  // what could not be sent (no network) goes again at the next start
  async _sendNames(wait) {
    try {
      for (const id of Object.keys(wait)) {
        await this._hub("/api/rename", { id, name: wait[id] });
        delete wait[id];
        localStorage.setItem("r1-names-wait", JSON.stringify(wait));
      }
    } catch (e) { /* later */ }
  }

  _askName(now) {
    return new Promise((resolve) => {
      const veil = document.createElement("div");
      veil.className = "renbox";
      veil.innerHTML = `<form role="dialog" aria-label="Đổi tên loa"><strong>Đổi tên loa</strong><input type="text" maxlength="30" autocomplete="off" enterkeyhint="done" placeholder="Ví dụ: Loa phòng khách" aria-label="Tên loa">`
        + `<div class="dim">Để trống để về tên gốc.</div><div class="btns"><button type="button">Huỷ</button><button type="submit" class="ok">Lưu</button></div></form>`;
      const input = veil.querySelector("input");
      input.value = now;
      const end = (value) => { veil.remove(); resolve(value); };
      veil.addEventListener("click", (e) => { if (e.target === veil) end(null); });
      veil.querySelector("button[type=button]").addEventListener("click", () => end(null));
      veil.addEventListener("keydown", (e) => { if (e.key === "Escape") end(null); });
      veil.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); end(input.value.trim().slice(0, 30)); });
      this.shadowRoot.querySelector("ha-card").append(veil);
      input.focus();
      input.select();
    });
  }

  // ---- cập nhật loa ngay trên thẻ (Home Assistant / trang loa): so gói trên loa với gói trên máy chủ
  async _checkUpdate() {
    const c = this._config || {};
    const a = this._aibox;
    if (c.relay || c.guest || c.user_only || !a || !a.speaker || !a.speaker.open || this._updating) return;
    if (!r1Set(this._hubUrl()) || !r1Set(this._hubLan())) return; // chưa khai báo hub: không có gói cập nhật để so
    try {
      const [have, want] = await Promise.all([
        a.shell("cat /sdcard/playmusic/data/bundle 2>/dev/null || echo 0", 8000),
        fetch(`${this._hubUrl()}/setup/VERSION`, { cache: "no-store" }).then((r) => r.text()),
      ]);
      const mine = parseInt(have, 10) || 0, latest = parseInt(want, 10) || 0;
      const old = this.shadowRoot && this.shadowRoot.querySelector('.pmenu [data-upd]');
      if (old) old.remove();
      if (!latest || mine >= latest) return;
      const b = this.menuItem("mdi:update", "Cập nhật loa", () => this._runUpdate(), "● Có bản mới", 80, "speaker");
      if (b) { b.dataset.upd = "1"; b.querySelector(".val").style.color = "#e67e22"; }
      if (!this._updToldAt || Date.now() - this._updToldAt > 6 * 3600e3) { this._updToldAt = Date.now(); this._message("Loa có bản cập nhật mới: mở menu loa → Cập nhật loa."); }
    } catch (error) { /* chưa quản trị / chưa nối loa: bỏ qua */ }
  }

  async _runUpdate() {
    if (!window.confirm("Cập nhật loa? Vòng đèn sẽ chạy trong lúc cập nhật, nháy xanh lá khi xong, rồi loa tự khởi động lại (khoảng 1–2 phút).")) return;
    const cmd = `( B=/system/bin/busybox; $B wget -q -T 20 -O /sdcard/r1-install.sh ${this._hubLan()}/setup/install.sh`
      + " && R1REBOOT=1 sh /sdcard/r1-install.sh > /sdcard/r1-update.log 2>&1 ) </dev/null >/dev/null 2>&1 & echo started";
    try {
      const out = await this._aibox.shell(cmd, 15000);
      if (!/started/.test(out)) throw new Error(out || "Loa không chạy được lệnh");
      this._updating = true;
      const b = this.shadowRoot.querySelector('.pmenu [data-upd]');
      if (b) { b.querySelector(".label").textContent = "Đang cập nhật…"; b.querySelector(".val").textContent = ""; b.disabled = true; }
      this._message("Đang cập nhật loa: vòng đèn chạy, xong loa tự khởi động lại.");
      setTimeout(() => { this._updating = false; this._checkUpdate(); }, 240000);
    } catch (error) { this._message(`Không cập nhật được: ${error.message}`, true); }
  }

  // several speakers: a list to pick from (current one ticked); one speaker: just its name on top
  setSpeakers(list, current, pick) {
    if (!this.shadowRoot) return;
    this._speakers = [list, current, pick];
    const names = this._names();
    list = list.map((s) => ({ ...s, name: names[s.id] || s.name }));
    this.shadowRoot.querySelectorAll(".pmenu [data-spk]").forEach((b) => b.remove());
    const head = this.shadowRoot.getElementById("speakerName");
    const mine = list.find((s) => s.id === current);
    if (head && mine) head.textContent = mine.name;
    if (mine) {
      const b = this.menuItem("mdi:pencil-outline", "Đổi tên loa", () => this._renameSpeaker(current, mine.name), "", 25, "speaker");
      if (b) b.dataset.spk = "rename";
    }
    if (list.length < 2) { this._syncGroups(); return; }
    list.forEach((s, i) => {
      const b = this.menuItem(s.id === current ? "mdi:check" : "mdi:speaker", s.name, () => { if (s.id !== current) pick(s); },
        "", 1 + i / 100, "speaker");
      if (b) {
        b.dataset.spk = s.id;
        const v = b.querySelector(".val");
        v.innerHTML = `<span class="dot${s.online === false ? " off" : ""}"></span>`;
        v.title = s.online === false ? "Mất kết nối" : "Đang kết nối";
      }
    });
  }

  _togglePanel(name) {
    this._all("[data-panel]").forEach((panel) => { panel.hidden = panel.dataset.panel !== name || !panel.hidden; });
    this._all("[data-pop]").forEach((b) => {
      const open = !this.shadowRoot.querySelector(`[data-panel="${b.dataset.pop}"]`).hidden;
      b.classList.toggle("open", open);
      b.setAttribute("aria-expanded", String(open));
    });
    this._armVolumeHide();
  }

  _show(view) {
    this._view = view;
    const lists = view === "youtube" || view === "zing" || view === "favorite";
    this._all("[data-view]").forEach((b) => b.classList.toggle("on", b.dataset.view === view));
    this._all("[data-page]").forEach((p) => { p.hidden = p.dataset.page !== view; });
    this._el("chips").hidden = !lists;
    this._el("results").hidden = !lists;
    if (!lists) this._el("more").hidden = true;
    this._el("msg").hidden = !lists;
    this._el("content").classList.toggle("chatting", view === "chat");
    if (view === "chat" && this._hass) this._fillAgents();
    if (this._hass) this._updateScreen();
    if (!lists) return;
    this._el("query").placeholder = view === "zing" ? "Tìm trên Zing MP3" : "Tìm kiếm";
    if (view !== "favorite") this._el("query").value = this._lastQuery[view] || "";
    this._renderChips();
    this._renderGrid();
    if (view === "favorite") this._message(this._favorites.length ? "" : "Chưa có bài nào. Bấm biểu tượng tim ở một bài để lưu.");
    else this._message(this._results[view].length ? "" : "Nhập tên bài hoặc chọn một chủ đề ở trên.");
    // nothing searched yet: open "Dành cho bạn" when this device has a history
    if (view === "youtube" && !this._results.youtube.length && !this._feed && r1MeLoad().history.length) this._forYou(false);
  }

  connectedCallback() {
    this._timer = setInterval(() => this._tick(), 1000);
    if (this._hass && this.shadowRoot) this._updateScreen();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    if (this._immersive) this._setImmersive(false);
    this._setVideo("");
  }

  // The speaker reports a position now and then; count forward from it while playing.
  _position() {
    const player = this._hass?.states[R1_PLAYER];
    const attrs = player?.attributes || {};
    const duration = Number(attrs.media_duration) || 0;
    let position = Number(attrs.media_position) || 0;
    const stamp = Date.parse(attrs.media_position_updated_at || "");
    if (player?.state === "playing" && Number.isFinite(stamp)) position += Math.max(0, (Date.now() - stamp) / 1000);
    return { position: duration ? Math.min(position, duration) : position, duration };
  }

  _tick() {
    if (!this.shadowRoot || this._el("screen").hidden || this._seeking) return;
    const { position, duration } = this._position();
    const input = this._el("seek");
    input.max = Math.round(duration);
    input.value = Math.round(position);
    input.disabled = !duration;
    this._el("pos").textContent = r1Clock(position);
    this._el("dur").textContent = r1Clock(duration);
  }

  _setVideo(id) {
    if (!this.shadowRoot || (this._videoId || "") === id) return;
    this._videoId = id;
    const box = this._el("video");
    box.replaceChildren();
    if (!id) return;
    const frame = document.createElement("iframe");
    // Home Assistant sends no referrer by default, which YouTube embeds reject.
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.title = "Video YouTube";
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0&start=${Math.floor(this._position().position)}`;
    box.append(frame);
  }

  _isActive() {
    return Boolean(this._nowTitle()) || ["playing", "paused"].includes(this._hass?.states[R1_PLAYER]?.state);
  }

  _updateScreen() {
    const player = this._hass?.states[R1_PLAYER];
    // _watch is undefined until the user decides: a speaker that is already playing opens the watch page.
    const visible = this._isActive() && this._watch !== false && ["youtube", "zing", "favorite"].includes(this._view);
    this._el("screen").hidden = !visible;
    this._el("content").classList.toggle("watching", visible);
    this.shadowRoot.querySelector("ha-card").classList.toggle("watching", visible);
    this._el("screen").classList.toggle("playing-now", player?.state === "playing");
    const item = this._current;
    this._el("npTitle").textContent = this._nowTitle() || (this._phone ? "Đang phát trên máy này" : "Đang phát trên loa");
    const uploader = item ? r1Decode(item.uploader) : "";
    this._el("npArtist").textContent = uploader || "Phicomm R1";
    const letter = (uploader.trim()[0] || "♪").toUpperCase();
    this._el("npAvatar").textContent = letter;
    this._el("npAvatar").style.background = R1_AVATARS[letter.charCodeAt(0) % R1_AVATARS.length];
    this._el("npMeta").textContent = item ? [r1Views(item.views), r1Ago(item.upload_date)].filter(Boolean).join(" • ") : "";
    // "Của <kênh>" only exists on the watch page, so rebuild the list when that context changes
    const channel = visible ? uploader : "";
    if (channel !== (this._pageChannel || "")) {
      this._pageChannel = channel;
      const filtered = Boolean(this._channel);
      this._channel = "";
      if (["youtube", "zing", "favorite"].includes(this._view)) {
        this._renderChips();
        if (filtered) this._renderGrid();
      }
    }
    const picture = this._picture ? `url(${JSON.stringify(this._picture)})` : "";
    this._el("bg").style.backgroundImage = picture;
    this._el("disc").style.backgroundImage = picture;
    this._el("disc").classList.toggle("blank", !picture);
    const like = this._el("like");
    like.hidden = !item;
    const liked = Boolean(item) && this._favorites.some((f) => f.url === item.url);
    like.classList.toggle("fav", liked);
    this._el("likeText").textContent = liked ? "Đã thích" : "Yêu thích";
    this._el("likeIcon").setAttribute("icon", liked ? "mdi:heart" : "mdi:heart-outline");
    like.setAttribute("aria-label", liked ? "Bỏ yêu thích" : "Thêm vào yêu thích");
    const id = r1VideoId(item);
    this._el("share").hidden = !id;
    this._askFollow(visible);
    if (this._phone) {
      // the phone player is the picture itself: always shown, no muted copy
      this._el("videoToggle").hidden = true;
      this._el("videoNote").hidden = true;
      this._el("video").hidden = !visible;
      this._el("player").classList.toggle("has-video", visible);
      this._el("stage").hidden = visible;
      this._tick();
      this._updateMini();
      if (!visible && this._immersive) this._setImmersive(false);
      return;
    }
    const showVideo = visible && Boolean(this._wantVideo) && Boolean(id);
    this._el("videoToggle").hidden = !id;
    this._el("videoToggle").setAttribute("aria-pressed", String(showVideo));
    this._el("videoLabel").textContent = showVideo ? "Ẩn video" : "Xem video";
    this._el("videoNote").hidden = !showVideo;
    this._el("video").hidden = !showVideo;
    this._el("player").classList.toggle("has-video", showVideo);
    this._el("stage").hidden = showVideo;
    this._setVideo(showVideo ? id : "");
    this._tick();
    this._updateMini();
    if (!visible && this._immersive) this._setImmersive(false);
  }

  _updateMini() {
    const covered = !this._el("screen").hidden && this._screenSeen;
    const ha = this.shadowRoot.querySelector("ha-card");
    ha.classList.toggle("float", Boolean(this._float) && this._el("screen").hidden && this._isActive());
    this._el("mini").hidden = !this._isActive() || Boolean(covered);
  }

  _renderChips() {
    const current = this._view === "favorite" ? "" : this._lastQuery[this._view];
    const chip = (label, active, onClick) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.className = active ? "on" : "";
      b.addEventListener("click", onClick);
      return b;
    };
    const topics = this._view === "favorite" ? [] : R1_CHIPS.map(([label, query]) =>
      chip(label, query === current && !this._pageChannel, () => { this._el("query").value = query; this._search(query); }));
    const pick = (name) => { this._channel = name; this._renderChips(); this._renderGrid(); };
    const own = this._pageChannel;
    const mine = this._view === "youtube" && !own ? [
      chip("Dành cho bạn", this._feed === "foryou", () => this._forYou(this._feed === "foryou")),
      chip("Nghe lại", this._feed === "history", () => this._history()),
    ] : [];
    this._el("chips").replaceChildren(
      ...(own ? [chip("Tất cả", !this._channel, () => pick("")), chip(`Của ${own}`, this._channel === own, () => pick(own))] : []),
      ...mine,
      chip("Ngẫu nhiên", false, () => this._shuffle()),
      ...(current && !this._feed ? [chip("↻ Tìm lại", false, () => this._search(current))] : []),
      ...topics);
  }

  _setTheme(theme) {
    this.dataset.theme = theme === "light" ? "light" : "dark";
    this._all("[data-theme-pick]").forEach((b) => b.classList.toggle("on", b.dataset.themePick === this.dataset.theme));
  }

  // Favorites and theme live in Home Assistant user data, so they follow the user across devices.
  async _loadUserData() {
    try {
      const [fav, theme] = await Promise.all([R1_FAV_KEY, R1_THEME_KEY].map((key) => this._hass.callWS({ type: "frontend/get_user_data", key })));
      if (Array.isArray(fav?.value)) this._favorites = fav.value.filter((item) => item && item.url);
      if (theme?.value) this._setTheme(theme.value);
      this._favoritesReady = true;
      this._renderGrid();
    } catch (error) {
      this._message(`Không đọc được danh sách yêu thích: ${error.message || error}`, true);
    }
  }

  async _saveUserData(key, value) {
    try {
      await this._hass.callWS({ type: "frontend/set_user_data", key, value });
    } catch (error) {
      this._message(`Không lưu được: ${error.message || error}`, true);
    }
  }

  _toggleFavorite(item) {
    // Saving before the stored list has loaded would overwrite it.
    if (!this._favoritesReady) return this._message("Chưa tải xong danh sách yêu thích, thử lại sau.", true);
    const index = this._favorites.findIndex((f) => f.url === item.url);
    if (index >= 0) this._favorites.splice(index, 1);
    else this._favorites.unshift(r1Slim(item));
    this._favorites = this._favorites.slice(0, 100);
    this._saveUserData(R1_FAV_KEY, this._favorites);
    this._renderGrid();
  }

  _message(text, error) {
    const box = this._el("msg");
    box.textContent = text;
    box.classList.toggle("err", Boolean(error));
  }

  // Errors from controls are raised as a Home Assistant toast, visible on every page of the card.
  async _call(domain, service, data) {
    try {
      await this._hass.callService(domain, service, data);
    } catch (error) {
      const text = `Lệnh không thực hiện được: ${error.message || error}`;
      this._message(text, true);
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: text }, bubbles: true, composed: true }));
    }
  }

  // Calls a rest_command and returns the speaker's JSON reply.
  async _ask(service, data) {
    const reply = await this._hass.callWS({
      type: "call_service", domain: "rest_command", service, service_data: data, return_response: true,
    });
    const response = reply.response || {};
    if (response.status >= 400) throw new Error(`Loa trả về HTTP ${response.status}`);
    const content = typeof response.content === "string" ? JSON.parse(response.content) : response.content;
    if (!content || !content.success) throw new Error(content?.message || "Loa báo không thành công");
    return content;
  }

  async _search(text) {
    const source = this._view === "zing" ? "zing" : "youtube";
    const query = String(text || "").trim();
    if (!query) return this._message("Hãy nhập tên bài hát.", true);
    if (this._searching) return;
    this._searching = true;
    this._channel = "";
    this._el("search").disabled = true;
    this._message("Đang tìm…");
    try {
      const content = await this._ask(source === "zing" ? "r1_zing_search" : "r1_youtube_search", { query });
      this._results[source] = (content.results || []).filter((item) => item && item.url).map(r1Slim);
      this._lastQuery[source] = query;
      this._more[source] = 0;
      if (source === "youtube") { this._feed = ""; this._meQuery(query); }
      this._remember();
      if (this._view !== source) return;
      this._renderChips();
      this._renderGrid();
      this._message(this._results[source].length ? "" : "Không tìm thấy bài nào.");
    } catch (error) {
      this._message(`Không tìm được: ${error.message || error}`, true);
    } finally {
      this._searching = false;
      this._el("search").disabled = false;
      this._updateMore();
    }
  }

  _remember() {
    try {
      localStorage.setItem(R1_LAST_KEY, JSON.stringify({ results: this._results, query: this._lastQuery, more: this._more }));
    } catch (e) { /* optional */ }
  }

  _updateMore() {
    const button = this._el("more");
    const source = this._view;
    const listed = source === "youtube" || source === "zing";
    button.hidden = !listed || Boolean(this._channel) || !this._results[source].length || this._more[source] >= R1_MORE.length;
    button.disabled = Boolean(this._searching);
    button.textContent = this._searching ? "Đang tải…" : "Tải thêm bài";
    // đáy danh sách vẫn trong tầm nhìn (danh sách ngắn, màn hình lớn): tải tiếp
    if (!this._searching && !button.hidden) setTimeout(() => this._autoMore(), 300);
  }

  _autoMore() {
    const button = this._el("more");
    if (!this._nearEnd || this._searching || button.hidden) return;
    if (this._autoFailAt && Date.now() - this._autoFailAt < 15000) return; // vừa lỗi: không gọi dồn
    this._loadMore();
  }

  async _loadMore() {
    const source = this._view === "zing" ? "zing" : "youtube";
    const query = this._lastQuery[source];
    if (!query || this._searching) return;
    this._searching = true;
    this._updateMore();
    try {
      const known = new Set(this._results[source].map((item) => item.url));
      let added = [];
      // some added words bring nothing new: move on to the next ones in the same press
      while (!added.length && this._more[source] < R1_MORE.length) {
        const content = await this._ask(source === "zing" ? "r1_zing_search" : "r1_youtube_search",
          { query: `${query} ${R1_MORE[this._more[source]]}` });
        if (this._lastQuery[source] !== query) return;
        this._more[source] += 1;
        added = (content.results || []).filter((item) => item && item.url && !known.has(item.url)).map(r1Slim);
      }
      this._results[source] = this._results[source].concat(added);
      this._remember();
      if (this._view !== source) return;
      this._renderGrid();
      this._message(added.length ? "" : "Không còn bài mới cho từ khoá này.");
    } catch (error) {
      this._message(`Không tải thêm được: ${error.message || error}`, true);
      this._autoFailAt = Date.now();
    } finally {
      this._searching = false;
      this._updateMore();
    }
  }

  _meSong(item) {
    if (!item || !item.url) return;
    const d = r1MeLoad();
    const e = d.history.find((h) => h.url === item.url);
    if (e) { e.n += 1; e.last = Date.now(); }
    else d.history.unshift({ ...r1Slim(item), n: 1, last: Date.now() });
    r1MeSave(d);
  }

  _meQuery(query) {
    const q = String(query || "").trim();
    if (!q) return;
    const d = r1MeLoad();
    const e = d.queries.find((x) => x.q.toLowerCase() === q.toLowerCase());
    if (e) { e.n += 1; e.last = Date.now(); }
    else d.queries.unshift({ q, n: 1, last: Date.now() });
    r1MeSave(d);
  }

  _showList(items, feed, note) {
    this._results.youtube = items;
    this._lastQuery.youtube = "";
    this._more.youtube = R1_MORE.length; // no "Tải thêm bài" for these lists
    this._feed = feed;
    this._channel = "";
    this._el("query").value = "";
    this._renderChips();
    this._renderGrid();
    this._message(note);
  }

  _history() {
    const d = r1MeLoad();
    const items = d.history.map(({ n, last, ...item }) => item);
    this._showList(items, "history", items.length ? "" : "Chưa có bài nào. Các bài bạn nghe sẽ hiện ở đây (chỉ lưu trên máy này).");
  }

  // Suggestions: search for the channels and searches this device uses most (recent ones count more),
  // mix the results and leave out what was just heard. Kept for 6 hours.
  async _forYou(refresh) {
    if (this._feeding) return;
    let d = r1MeLoad();
    if (!d.history.length && !d.queries.length) {
      return this._showList([], "foryou", "Nghe vài bài, mục này sẽ gợi ý theo sở thích của bạn (chỉ lưu trên máy này).");
    }
    let items = !refresh && d.feed ? d.feed.items : null;
    if (!items) {
      this._feeding = true;
      this._feed = "foryou";
      this._renderChips();
      this._message("Đang tạo đề xuất cho bạn…");
      try {
        const channels = new Map();
        d.history.forEach((h) => { const who = r1Decode(h.uploader).trim(); if (who) channels.set(who, (channels.get(who) || 0) + r1MeScore(h)); });
        const ranked = [
          ...[...channels].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([who]) => who),
          ...[...d.queries].sort((a, b) => r1MeScore(b) - r1MeScore(a)).slice(0, 2).map((x) => x.q),
          ...d.history.slice(0, 1).map((h) => r1Decode(h.title)),
        ];
        const seeds = [...new Set(ranked.map((x) => x.toLowerCase()))].slice(0, R1_ME.seeds)
          .map((low) => ranked.find((x) => x.toLowerCase() === low));
        const lists = [];
        for (const seed of seeds) {
          try {
            const content = await this._ask("r1_youtube_search", { query: seed });
            lists.push((content.results || []).filter((i) => i && i.url).map(r1Slim));
          } catch (error) { /* skip this seed */ }
        }
        const recent = new Set(d.history.slice(0, 15).map((h) => h.url));
        const seen = new Set();
        items = [];
        for (let i = 0; items.length < R1_ME.feed && lists.some((l) => i < l.length); i += 1) {
          for (const list of lists) {
            const item = list[i];
            if (!item || seen.has(item.url) || recent.has(item.url)) continue;
            seen.add(item.url);
            items.push(item);
          }
        }
        d = r1MeLoad();
        d.feed = { at: Date.now(), items: items.slice(0, R1_ME.feed) };
        r1MeSave(d);
      } finally {
        this._feeding = false;
      }
    }
    if (this._view !== "youtube") return;
    this._showList(items, "foryou", items.length ? "" : "Chưa tạo được đề xuất. Bấm lại \"Dành cho bạn\" sau ít phút.");
  }

  _meClear() {
    try { localStorage.removeItem(R1_ME_KEY); } catch (e) { /* nothing kept */ }
    if (this._feed) this._showList([], "", "Đã xoá lịch sử và đề xuất trên máy này.");
    this._meInfo();
  }

  _meInfo() {
    const box = this._el("meInfo");
    if (!box) return;
    const d = r1MeLoad();
    let size = 0;
    try { size = (localStorage.getItem(R1_ME_KEY) || "").length; } catch (e) { /* unknown */ }
    box.textContent = `Lịch sử trên máy này: ${d.history.length} bài, ${d.queries.length} từ khoá (${Math.ceil(size / 1024)} KB)`;
  }

  _visible() {
    const list = this._view === "favorite" ? this._favorites : this._results[this._view] || [];
    return this._channel ? list.filter((item) => r1Decode(item.uploader) === this._channel) : list;
  }

  _shuffle() {
    const list = [...this._visible()];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    if (!list.length) return this._message("Chưa có bài để phát ngẫu nhiên.", true);
    this._play(list, 0);
  }

  // YouTube: send the chosen item and the YouTube items after it, so next/previous work.
  // Zing: the speaker is given one link at a time.
  async _play(list, index) {
    if (this._starting) return;
    this._starting = true;
    const item = list[index];
    const title = r1Decode(item.title);
    this._message(`Đang mở: ${title}`);
    this._expect = { title, item, previous: this._rawTitle(), until: Date.now() + R1_OPEN_MS };
    this._watch = true;
    this._float = false;
    if (String(item.thumbnail).startsWith("https://")) new Image().src = item.thumbnail;
    this._update();
    this._el("main").scrollTop = 0;
    try {
      if (r1IsZing(item)) await this._ask("r1_play_url", { url: item.url });
      else await this._ask("r1_youtube_play", { items_json: JSON.stringify(list.slice(index).filter((i) => !r1IsZing(i)).slice(0, this._autoplay ? R1_PLAY_LIMIT : 1)) });
      this._chosen = item;
      this._meSong(item);
      this._chosenStarted = false;
      this._watch = true;
      this._float = false;
      this._message("");
      this._update();
      this._el("main").scrollTop = 0;
    } catch (error) {
      this._dropHold();
      this._update();
      this._message(`Không phát được: ${error.message || error}`, true);
    } finally {
      this._starting = false;
    }
  }

  _renderGrid() {
    const liked = new Set(this._favorites.map((f) => f.url));
    const make = (tag, className, text) => {
      const el = document.createElement(tag);
      if (className) el.className = className;
      if (text !== undefined) el.textContent = text;
      return el;
    };
    this._shown = this._visible().slice();
    this._el("results").replaceChildren(...this._shown.map((item, index) => {
      const card = make("div", "card");
      const open = make("button", "open");
      open.type = "button";
      const pic = make("span", "pic");
      if (String(item.thumbnail).startsWith("https://")) {
        const image = make("img");
        image.alt = "";
        image.loading = "lazy";
        image.referrerPolicy = "no-referrer";
        image.src = item.thumbnail;
        pic.append(image);
      }
      const time = r1Duration(item.duration);
      if (time) pic.append(make("span", "badge", time));
      pic.append(make("span", "playing", "ĐANG PHÁT"));
      const uploader = r1Decode(item.uploader);
      const letter = (uploader.trim()[0] || "♪").toUpperCase();
      const avatar = make("span", "avatar", letter);
      avatar.style.background = R1_AVATARS[letter.charCodeAt(0) % R1_AVATARS.length];
      const text = make("span", "grow");
      text.append(make("span", "name", r1Decode(item.title)), make("span", "who", uploader),
        make("span", "who", [r1Views(item.views), r1Ago(item.upload_date)].filter(Boolean).join(" • ")));
      const meta = make("span", "meta");
      meta.append(avatar, text);
      open.append(pic, meta);
      open.addEventListener("click", () => this._play(this._shown, index));
      const fav = liked.has(item.url);
      const heart = make("button", fav ? "heart fav" : "heart", fav ? "♥" : "♡");
      heart.type = "button";
      heart.setAttribute("aria-label", fav ? "Bỏ yêu thích" : "Thêm vào yêu thích");
      heart.addEventListener("click", () => this._toggleFavorite(item));
      card.append(open, heart);
      return card;
    }));
    this._markPlaying();
    this._updateMore();
  }

  // The speaker sends no title for Zing links, so fall back to the Zing item chosen here.
  // The title to show: what the speaker reports, bridged over the gap while it changes songs.
  _nowTitle() {
    return this._shownTitle || "";
  }

  _resolveTitle() {
    const raw = this._rawTitle();
    const time = Date.now();
    const wanted = this._expect;
    if (wanted) {
      // done when the chosen song is reported, another new song shows up, or it takes too long
      if (raw === wanted.title || (raw && raw !== wanted.previous) || time > wanted.until) this._expect = null;
      else return wanted.title;
    }
    if (raw) {
      this._heldTitle = raw;
      this._holdUntil = time + R1_HOLD_MS;
      return raw;
    }
    return time < (this._holdUntil || 0) ? this._heldTitle || "" : "";
  }

  _dropHold() {
    this._expect = null;
    this._holdUntil = 0;
    this._heldTitle = "";
  }

  _rawTitle() {
    const player = this._hass?.states[R1_PLAYER];
    const reported = r1Decode(player?.attributes.media_title);
    if (reported || !this._chosen || !r1IsZing(this._chosen)) return reported;
    return ["playing", "paused"].includes(player?.state) ? r1Decode(this._chosen.title) : "";
  }

  // Forget the chosen item once it has played and the speaker is idle again.
  _trackChosen(state) {
    if (!this._chosen) return;
    if (state === "playing") this._chosenStarted = true;
    else if (state === "idle" && this._chosenStarted) this._chosen = null;
  }

  // Several results can share a title: mark the one that was clicked, otherwise only the first match.
  _markPlaying() {
    const now = this._hass?.states[R1_PLAYER]?.state === "playing" ? this._nowTitle() : "";
    const matches = (this._shown || []).map((item) => Boolean(now) && r1Decode(item.title) === now);
    let mark = this._chosen ? matches.findIndex((hit, i) => hit && this._shown[i].url === this._chosen.url) : -1;
    if (mark < 0) mark = matches.indexOf(true);
    [...this._el("results").children].forEach((card, i) => card.classList.toggle("now", i === mark));
  }

  // The speaker reports only a title. A song started elsewhere (voice, another phone) is looked up
  // once by that title, to get its picture, channel and video link. Only an equal title is accepted.
  async _lookup(title, duration) {
    this._looked = this._looked || new Set();
    if (this._looking || this._searching || this._starting || this._looked.has(title) || !this._favoritesReady) return;
    this._looking = true;
    this._looked.add(title);
    try {
      const content = await this._ask("r1_youtube_search", { query: title.slice(0, 150) });
      const items = (content.results || []).filter((item) => item && item.url).map(r1Slim);
      const plain = (text) => r1Decode(text).replace(/\s+/g, " ").trim().toLowerCase();
      const same = items.filter((item) => plain(item.title) === plain(title));
      const match = same.find((item) => duration && Math.abs(Number(item.duration) - duration) < 3) || same[0];
      // keep the speaker's spelling so the rest of the card recognises it as the playing song
      this._found = match ? { ...match, title } : null;
      // a device that has not searched yet gets these as its first list
      if (!this._results.youtube.length && !this._searching) {
        this._results.youtube = items;
        this._lastQuery.youtube = title;
        this._more.youtube = 0;
        this._remember();
        if (this._view === "youtube") {
          this._renderChips();
          this._renderGrid();
          this._message("");
        }
      }
    } catch (error) {
      // only decoration is missing; try the same title again a little later, three times in all
      this._lookupFails = this._lookupFails || {};
      this._lookupFails[title] = (this._lookupFails[title] || 0) + 1;
      if (this._lookupFails[title] < 3) setTimeout(() => this._looked.delete(title), 15000);
    } finally {
      this._looking = false;
      if (this._found || this._results.youtube.length) this._update();
    }
  }

  // the volume bar while YouTube plays on this device (phone, PC): it moves the player here, not the speaker
  _localVolume(input) {
    return input.dataset.number === "volume_slide" && Boolean(this._phone) && Boolean(this._phonePlayer);
  }

  _showValue(key, raw) {
    let value = Number(raw);
    const input = this.shadowRoot && this.shadowRoot.querySelector(`[data-number="${key}"]`);
    const max = input ? Number(input.max) : 100;
    this._all(`[data-value="${key}"]`).forEach((el) => {
      // "%" means a share of the slider, whatever its real scale (the speaker has 45 levels)
      const shown = el.dataset.unit === "%" && max > 0 && max !== 100 ? Math.round(value / max * 100) : Math.round(value * 10) / 10;
      el.textContent = Number.isFinite(value) ? `${shown}${el.dataset.unit}` : "";
    });
  }

  _update() {
    const states = this._hass.states;
    const player = states[R1_PLAYER];
    const attrs = player?.attributes || {};
    const labels = { playing: "Đang phát", paused: "Tạm dừng", idle: "Đang chờ", off: "Đã tắt", unavailable: "Mất kết nối" };
    const label = player ? labels[player.state] || player.state : "Không thấy loa";
    this._shownTitle = this._resolveTitle();
    const bridging = Boolean(this._shownTitle) && this._shownTitle !== this._rawTitle();
    if (!bridging) this._trackChosen(player?.state);
    const now = this._nowTitle();
    const offline = !player || player.state === "unavailable";
    this._el("title").textContent = now || "Chưa phát bài nào";
    const device = this._phone || this._config.user_only ? R1_HERE[1] : "Phicomm R1";
    // chấm: xanh = loa đang kết nối (nhấp nháy khi phát), đỏ = mất kết nối; chữ chỉ để rê chuột / đọc màn hình
    const ps = this._el("playState");
    ps.textContent = device;
    if (!this._phone && !this._config.user_only) {
      const d = document.createElement("span");
      d.className = `dot${offline ? " off" : player.state === "playing" ? " live" : ""}`;
      d.title = label;
      ps.append(d);
    }
    for (const dot of [this._el("state"), this._el("speakerDot")]) {
      if (!dot) continue;
      dot.className = `dot${offline ? " off" : player.state === "playing" ? " live" : ""}`;
      dot.title = label;
      dot.setAttribute("aria-label", label);
      dot.hidden = Boolean(this._config.user_only) || (dot.id === "speakerDot" && this._phone); // phát trên máy này: nút không nói về loa
    }
    this._el("speakerButton").classList.toggle("warn", offline);
    this._all(".toggleicon").forEach((icon) => icon.setAttribute("icon", player?.state === "playing" ? "mdi:pause" : "mdi:play"));

    const known = [this._expect?.item, this._chosen, ...this._favorites, ...this._results.youtube, ...this._results.zing, this._found]
      .find((item) => item && now && r1Decode(item.title) === now);
    this._current = known || null;
    if (!known && now && !bridging) this._lookup(now, Number(attrs.media_duration) || 0);
    const found = (attrs.media_title && !bridging ? attrs.entity_picture : "") || known?.thumbnail || (bridging ? "" : attrs.entity_picture) || "";
    // nothing new to show during a gap: leave the picture alone
    const picture = found || (bridging ? this._picture || "" : "");
    if (picture !== this._picture) {
      this._picture = picture;
      this._el("cover").style.backgroundImage = picture ? `url(${JSON.stringify(picture)})` : "";
    }

    this._all("[data-number]").forEach((input) => {
      if (this._localVolume(input)) {
        input.disabled = false;
        if (this._dragging === input) return;
        input.min = 0; input.max = 100; input.step = 1;
        input.value = this._phonePlayer.volume;
        this._showValue(input.dataset.number, input.value);
        return;
      }
      const entity = states[r1id("number", input.dataset.number)];
      input.disabled = !entity || entity.state === "unavailable";
      if (!entity || this._dragging === input) return;
      input.min = entity.attributes.min ?? 0;
      input.max = entity.attributes.max ?? 100;
      input.step = entity.attributes.step ?? 1;
      input.value = entity.state;
      this._showValue(input.dataset.number, entity.state);
    });
    this._all("[data-switch]").forEach((button) => {
      const entity = states[r1id("switch", button.dataset.switch)];
      const active = entity?.state === "on";
      button.classList.toggle("on", active);
      button.setAttribute("aria-pressed", String(active));
      button.disabled = !entity || entity.state === "unavailable";
    });
    this._all("[data-select]").forEach((select) => {
      const entity = states[r1id("select", select.dataset.select)];
      const options = entity?.attributes.options || [];
      const signature = JSON.stringify(options);
      if (signature !== select.dataset.signature) {
        select.dataset.signature = signature;
        select.replaceChildren(...options.map((name) => new Option(name, name)));
      }
      if (entity && this.shadowRoot.activeElement !== select) select.value = entity.state;
    });
    this._all("[data-sensor]").forEach((el) => {
      el.textContent = states[r1id("sensor", el.dataset.sensor)]?.state ?? "—";
    });
    this._markPlaying();
    this._updateScreen();
  }
}

// "custom:qzplay-card" (tên mới) và "custom:r1-youtube-card" (tên cũ) là cùng một thẻ; file có thể được nạp hai lần
// (HACS + /local), nên chỉ đăng ký khi chưa có
if (!customElements.get("r1-youtube-card")) customElements.define("r1-youtube-card", R1YoutubeCard);
if (!customElements.get("qzplay-card")) customElements.define("qzplay-card", class extends R1YoutubeCard {});
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "qzplay-card"))
  window.customCards.push({ type: "qzplay-card", name: "QZPLAY", description: "YouTube & nhạc cho loa Phicomm R1 (AI BOX)", documentationURL: "https://github.com/Quiz99/qzplay-card" });
