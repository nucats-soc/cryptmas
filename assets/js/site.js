const CRYPTMAS = {
  // Discord invite; empty hides the Discord buttons.
  discord: "",
  // Hour (UK time) a day opens on its date. 0 = midnight.
  releaseHour: 0,
  iterations: 600000,          // must match build.py
  days: [
    { n: 1,  gift: "A partridge in a pear tree", date: "2026-12-12" },
    { n: 2,  gift: "Two turtle doves",           date: "2026-12-13" },
    { n: 3,  gift: "Three French hens",          date: "2026-12-14" },
    { n: 4,  gift: "Four calling birds",         date: "2026-12-15" },
    { n: 5,  gift: "Five golden rings",          date: "2026-12-16" },
    { n: 6,  gift: "Six geese a-laying",         date: "2026-12-17" },
    { n: 7,  gift: "Seven swans a-swimming",     date: "2026-12-18" },
    { n: 8,  gift: "Eight maids a-milking",      date: "2026-12-19" },
    { n: 9,  gift: "Nine ladies dancing",        date: "2026-12-20" },
    { n: 10, gift: "Ten lords a-leaping",        date: "2026-12-21" },
    { n: 11, gift: "Eleven pipers piping",       date: "2026-12-22" },
    { n: 12, gift: "Twelve drummers drumming",   date: "2026-12-23" }
  ]
};

const ROOT = document.body.dataset.root || "./";
const BUILT = window.CRYPTMAS_BUILT || [];
const pad = n => String(n).padStart(2, "0");
const dayHref = n => `${ROOT}days/day-${pad(n)}/`;
const dayInfo = n => CRYPTMAS.days.find(d => d.n === n);

function prettyDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dt.getUTCDay()];
  const mo = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
  return `${wd} ${d} ${mo}`;
}

const TEST_DATE = "cryptmas.today";
function testDate() {
  const local = location.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  if (!local) return null;
  const override = new URLSearchParams(location.search).get("today");
  try {
    if (override === "") sessionStorage.removeItem(TEST_DATE);
    else if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) sessionStorage.setItem(TEST_DATE, override);
    return sessionStorage.getItem(TEST_DATE);
  } catch { return override && /^\d{4}-\d{2}-\d{2}$/.test(override) ? override : null; }
}
const TEST_TODAY = testDate();
function todayISO() {
  return TEST_TODAY || new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
}
function londonHour() {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "numeric", hourCycle: "h23" }).format(new Date()));
}
const releaseLabel = () => { const h = CRYPTMAS.releaseHour; return h === 0 ? "midnight" : `${h % 12 || 12}${h < 12 ? "am" : "pm"}`; };
const isOpen = n => {
  const d = dayInfo(n);
  if (!d) return false;
  const today = todayISO();
  return d.date < today || (d.date === today && (TEST_TODAY || londonHour() >= CRYPTMAS.releaseHour));
};
const opensLaterToday = n => { const d = dayInfo(n); return !!d && d.date === todayISO() && !isOpen(n); };
const opensAtMidnight = n => {
  const d = dayInfo(n);
  if (!d || CRYPTMAS.releaseHour !== 0) return false;
  const t = new Date(todayISO() + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + 1);
  return d.date === t.toISOString().slice(0, 10);
};

const KEY_STORE = "cryptmas.keys";
function savedKeys() {
  try { return JSON.parse(localStorage.getItem(KEY_STORE) || "{}"); } catch { return {}; }
}
function saveKey(day, key) {
  try { const k = savedKeys(); k[day] = key; localStorage.setItem(KEY_STORE, JSON.stringify(k)); } catch {}
}
const normalise = key => key.toUpperCase().replace(/[^A-Z0-9]/g, "");

const SOLVED_STORE = "cryptmas.solved";
function solvedDays() {
  try { return JSON.parse(localStorage.getItem(SOLVED_STORE) || "{}"); } catch { return {}; }
}
function setSolved(day, on) {
  try {
    const s = solvedDays();
    if (on) s[day] = true; else delete s[day];
    localStorage.setItem(SOLVED_STORE, JSON.stringify(s));
  } catch {}
}

function renderNav() {
  const el = document.getElementById("site-nav");
  if (!el) return;
  const page = document.body.dataset.page;
  const links = [
    ["calendar", "Calendar", `${ROOT}`],
    ["story", "Transmissions", `${ROOT}story.html`],
    ["play", "How do I play?", `${ROOT}how-to-play.html`],
    ["toolkit", "Toolkit", `${ROOT}toolkit.html`]
  ];
  el.innerHTML = `
    <a class="brand" href="${ROOT}"><img src="${ROOT}assets/img/logo.png" alt="" width="40" height="40"><span class="brand__text">A <span class="brand__nucats">NUCATS</span> Christmas</span></a>
    <nav aria-label="Main"><ul>
      ${links.map(([key, label, href]) =>
        `<li><a href="${href}"${key === page ? ' aria-current="page"' : ""}>${label}</a></li>`).join("")}
    </ul></nav>
    ${CRYPTMAS.discord ? `<a class="button button--blue button--small" href="${CRYPTMAS.discord}">Join the Discord</a>` : ""}
    ${TEST_TODAY ? `<p class="test-banner">Test mode: pretending it's ${prettyDate(TEST_TODAY)}. <a href="?today=">Turn off</a></p>` : ""}`;
}

const GIFT = `<svg viewBox="0 0 40 36" aria-hidden="true"><rect x="3" y="12" width="34" height="23" rx="2" fill="#B8862B" stroke="#2E2117" stroke-width="2"/><rect x="17" y="12" width="6" height="23" fill="#A4262C"/><path d="M20 12 C12 2 4 6 9 11 C12 13 17 12 20 12 C23 12 28 13 31 11 C36 6 28 2 20 12 Z" fill="#A4262C" stroke="#2E2117" stroke-width="1.6"/></svg>`;

function stockingFig(n, open, gift) {
  const colour = !open || n % 2 ? "red" : "green";
  return `<span class="stocking__fig${open ? "" : " is-closed"}">
      ${gift ? `<span class="stocking__gift">${GIFT}</span>` : ""}
      <img src="${ROOT}assets/img/stocking-${colour}.png" alt="" width="204" height="299">
      <span class="stocking__num">${n}</span>
    </span>`;
}

function ordinalDay(iso) {
  const n = Number(iso.slice(8, 10));
  const suffix = n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th";
  return n + suffix;
}

function renderCalendar() {
  const el = document.getElementById("calendar");
  if (!el) return;
  const keys = savedKeys();
  const solved = solvedDays();
  const openDays = CRYPTMAS.days.filter(d => isOpen(d.n) && BUILT.includes(d.n)).map(d => d.n);
  const newest = Math.max(0, ...openDays);
  el.innerHTML = CRYPTMAS.days.map(d => {
    if (openDays.includes(d.n)) {
      const unlocked = !!keys[d.n];
      const done = unlocked && !!solved[d.n];
      const tip = done ? "Solved" : unlocked ? "Back to the puzzle" : d.n === newest ? "New today. Key needed" : "Out now. Key needed";
      return `
        <li class="stocking stocking--open${done ? " stocking--solved" : ""}">
          <a href="${dayHref(d.n)}" data-tip="${tip}" aria-label="Day ${d.n}: ${tip}">
            ${stockingFig(d.n, true, unlocked && !done)}
          </a>
        </li>`;
    }
    const tip = isOpen(d.n) ? "uhhh this shouldn't show: message @.bh on discord ASAP!"
      : opensLaterToday(d.n) ? `Opens at ${releaseLabel()} tonight`
      : opensAtMidnight(d.n) ? "Opens at midnight tonight"
      : `Check back on the ${ordinalDay(d.date)}`;
    return `
      <li class="stocking stocking--closed">
        <div class="stocking__body" tabindex="0" data-tip="${tip}" aria-label="Day ${d.n}: ${tip}">
          ${stockingFig(d.n, false, false)}
        </div>
      </li>`;
  }).join("");
}

const MORSE_MERRY = ["--", ".", ".-.", ".-.", "-.--"];

function drawGarland() {
  const el = document.getElementById("calendar");
  if (!el) return;
  const W = Math.round(el.clientWidth);
  const rowH = parseFloat(getComputedStyle(el).gridAutoRows) || 138;
  if (!W) return;
  const waves = Math.max(2, Math.round(W / 110));
  const lambda = W / waves;
  const y = x => 19 + 5 * Math.sin((2 * Math.PI * x) / lambda);
  const slope = x => 5 * (2 * Math.PI / lambda) * Math.cos((2 * Math.PI * x) / lambda);

  let d = `M0 ${y(0).toFixed(2)}`;
  for (let x = 4; x <= W + 4; x += 4) d += ` L${x} ${y(x).toFixed(2)}`;

  const parts = [];
  let flip = 1;
  const leaf = (x, big) => {
    const angle = Math.atan(slope(x)) * 180 / Math.PI + (flip > 0 ? -40 : 140);
    const len = big ? 10.5 : 9;
    parts.push(`<g transform="translate(${x.toFixed(1)} ${y(x).toFixed(2)}) rotate(${angle.toFixed(1)})">` +
      `<path d="M0 0 Q${len} -${len * 0.55} ${len * 2} 0 Q${len} ${len * 0.55} 0 0 Z" fill="${big ? "#2C4D2A" : "#3E6A3A"}"/></g>`);
    flip = -flip;
  };
  const dot = x => parts.push(`<circle cx="${x.toFixed(1)}" cy="${y(x).toFixed(2)}" r="3.2" fill="#A4262C"/>`);
  const dash = x => {
    const a = Math.atan(slope(x + 6)) * 180 / Math.PI;
    parts.push(`<rect x="${x.toFixed(1)}" y="${(y(x + 6) - 3.2).toFixed(2)}" width="12" height="6.4" rx="3.2" fill="#A4262C" transform="rotate(${a.toFixed(1)} ${(x + 6).toFixed(1)} ${y(x + 6).toFixed(2)})"/>`);
  };

  let x = 10;
  outer: while (true) {
    for (const letter of MORSE_MERRY) {
      for (const sym of letter) {
        if (x > W - 18) break outer;
        if (sym === ".") { dot(x + 3.2); x += 10; } else { dash(x); x += 16; }
      }
      leaf(x + 2); x += 24;
    }
    leaf(x); leaf(x + 8, true); x += 40;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Math.round(rowH)}" viewBox="0 0 ${W} ${Math.round(rowH)}">` +
    `<path d="${d}" fill="none" stroke="#2C4D2A" stroke-width="4" stroke-linecap="round"/>${parts.join("")}</svg>`;
  el.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
let garlandTimer;
window.addEventListener("resize", () => { clearTimeout(garlandTimer); garlandTimer = setTimeout(drawGarland, 120); });

function renderFire() {
  const box = document.getElementById("fireplace");
  if (!box) return;
  const solved = solvedDays();
  const out = CRYPTMAS.days.filter(d => isOpen(d.n) && BUILT.includes(d.n));
  const done = out.filter(d => solved[d.n]).length;
  const warmth = (out.length + done) / 24;
  box.style.setProperty("--warmth", warmth.toFixed(3));
  box.dataset.fire = warmth === 0 ? "cold" : warmth < 0.34 ? "low" : warmth < 0.75 ? "warm" : "roaring";

  const next = CRYPTMAS.days.find(d => !isOpen(d.n));
  const status = document.getElementById("fire-status");
  if (!status) return;
  let text;
  if (!out.length) text = opensLaterToday(1) ? `The fire's very weak... the first puzzle arrives tonight at ${releaseLabel()}`
    : opensAtMidnight(1) ? "The fire's very weak... the first puzzle arrives at midnight tonight"
    : `The fire's very weak... the first puzzle arrives on ${longDate(CRYPTMAS.days[0].date)}`;
  else if (done === 12) text = "All twelve solved. The fire's roaring, and the cat approves.";
  else {
    text = `${out.length} of 12 stockings are up and you've solved ${done}. Every puzzle you solve makes the fire bigger.`;
    if (next && opensLaterToday(next.n)) text += ` The next one opens tonight at ${releaseLabel()}.`;
    else if (next && opensAtMidnight(next.n)) text += " The next one opens at midnight.";
    else if (next) text += ` The next one opens on ${prettyDate(next.date)}.`;
    else text += " That's all of them. See you at the CTF in January.";
  }
  status.textContent = text;
}

function longDate(iso) {
  const d = new Date(iso + "T12:00:00Z");
  const weekday = d.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
  const month = d.toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
  return `${weekday} ${ordinalDay(iso)} ${month}`;
}

function wireCat() {
  const cat = document.querySelector(".cat");
  if (!cat) return;
  let timer;
  cat.addEventListener("click", () => {
    cat.classList.remove("is-meowing");
    void cat.offsetWidth;
    cat.classList.add("is-meowing");
    clearTimeout(timer);
    timer = setTimeout(() => cat.classList.remove("is-meowing"), 1500);
  });
}

function renderFoot() {
  const el = document.getElementById("site-foot");
  if (!el) return;
  el.innerHTML = `
    <p>A small, festive puzzle adventure by the <a href="https://nucats.org/">NUCATS</a> team – Happy Holidays!${CRYPTMAS.discord ? ` Hints and flags live on <a href="${CRYPTMAS.discord}">our Discord</a>.` : ""}</p>`;
  document.querySelectorAll("[data-discord]").forEach(a => {
    if (CRYPTMAS.discord) { a.href = CRYPTMAS.discord; a.hidden = false; }
  });
}

function renderDayLine() {
  const el = document.getElementById("daynum");
  const n = Number(document.body.dataset.day);
  if (!el || !n) return;
  const ord = ["first","second","third","fourth","fifth","sixth","seventh","eighth","ninth","tenth","eleventh","twelfth"][n - 1];
  el.textContent = `On the ${ord} day of Cryptmas my true love gave to me,`;
}

function renderDayNav() {
  const el = document.getElementById("day-nav");
  if (!el) return;
  const n = Number(document.body.dataset.day);
  const prev = dayInfo(n - 1), next = dayInfo(n + 1);
  const prevHtml = prev ? `<a href="${dayHref(prev.n)}">Day ${prev.n}: ${prev.gift}</a>` : `<span></span>`;
  let nextHtml = `<span></span>`;
  if (next && isOpen(next.n) && BUILT.includes(next.n)) nextHtml = `<a href="${dayHref(next.n)}">Day ${next.n}: ${next.gift}</a>`;
  else if (next) nextHtml = `<span class="muted">Day ${next.n} opens ${opensLaterToday(next.n) ? `tonight at ${releaseLabel()}` : opensAtMidnight(next.n) ? "at midnight" : prettyDate(next.date)}</span>`;
  el.innerHTML = prevHtml + nextHtml;
}

const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const derived = {};

function deriveKey(blob, key) {
  const id = blob.day + ":" + normalise(key);
  if (!derived[id]) {
    derived[id] = (async () => {
      const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(normalise(key)), "PBKDF2", false, ["deriveKey"]);
      return crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: fromB64(blob.salt), iterations: blob.iter, hash: "SHA-256" },
        base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    })();
  }
  return derived[id];
}

async function decrypt(blob, key) {
  const k = await deriveKey(blob, key);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(blob.iv) }, k, fromB64(blob.ct));
  return JSON.parse(new TextDecoder().decode(plain));
}

function reveal(el, payload) {
  el.classList.add("unsealed");
  const urls = {};
  for (const [name, f] of Object.entries(payload.files || {})) {
    urls[name] = URL.createObjectURL(new Blob([fromB64(f.b64)], { type: f.type }));
  }
  const tpl = document.createElement("template");
  tpl.innerHTML = payload.html;
  tpl.content.querySelectorAll("[src^='sealed:'],[href^='sealed:']").forEach(node => {
    const attr = node.hasAttribute("src") ? "src" : "href";
    const name = node.getAttribute(attr).slice(7);
    if (urls[name]) node.setAttribute(attr, urls[name]);
  });
  el.replaceChildren(tpl.content);
  el.querySelectorAll("script").forEach(old => {
    const s = document.createElement("script");
    s.textContent = old.textContent;
    old.replaceWith(s);
  });
}

function lockedView(el, blob) {
  const d = dayInfo(blob.day);
  const preview = blob.ct.slice(0, 220).replace(/(.{44})/g, "$1\n");
  const opened = isOpen(blob.day);
  const form = opened ? `
      <form class="seal-form">
        <label for="key-${blob.day}-${el.dataset.idx}">Day ${blob.day} key</label>
        <div class="seal-row">
          <input id="key-${blob.day}-${el.dataset.idx}" name="key" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX">
          <button class="button" type="submit">Unlock</button>
        </div>
        <p class="seal-msg" role="status"></p>
      </form>` : `<p class="seal-when">Arrives ${opensLaterToday(d.n) ? `tonight at ${releaseLabel()}` : opensAtMidnight(d.n) ? "at midnight tonight" : prettyDate(d.date)}.</p>`;
  el.innerHTML = `
    <div class="seal">
      <p class="seal-title">Sealed transmission, day ${blob.day}</p>
      <pre class="seal-cipher" aria-hidden="true">${preview}…</pre>
      ${form}
    </div>`;
  const f = el.querySelector("form");
  if (f) f.addEventListener("submit", async e => {
    e.preventDefault();
    const key = f.key.value, msg = f.querySelector(".seal-msg");
    if (!normalise(key)) return;
    msg.textContent = "Decrypting…";
    try {
      await decrypt(blob, key);
      saveKey(blob.day, key);
      unsealAll(blob.day);
    } catch {
      delete derived[blob.day + ":" + normalise(key)];
      msg.textContent = "That key doesn't fit this lock. Check it against today's post in Discord.";
    }
  });
}

const blocks = [...document.querySelectorAll(".sealed")].map((el, i) => {
  el.dataset.idx = i;
  return { el, blob: JSON.parse(el.querySelector("script").textContent) };
});

function solvedPanel(el, day) {
  const box = document.createElement("section");
  box.className = "panel solved-panel";
  const draw = () => {
    const on = !!solvedDays()[day];
    box.innerHTML = on
      ? `<p><strong>Solved.</strong> Your stocking's empty and the fire's a little bigger.</p>
         <button type="button" class="linklike">Mark as not solved</button>`
      : `<p>Got the flag and posted it in #flags? Tick it off here to empty your stocking and feed the fire. Only this browser sees it.</p>
         <button type="button" class="button">I've solved this one</button>`;
    box.querySelector("button").onclick = () => { setSolved(day, !on); draw(); };
  };
  draw();
  el.appendChild(box);
}

async function unsealAll(onlyDay) {
  const keys = savedKeys();
  for (const b of blocks) {
    if (onlyDay && b.blob.day !== onlyDay) continue;
    if (b.el.classList.contains("unsealed")) continue;
    const key = keys[b.blob.day];
    if (key) {
      try {
        reveal(b.el, await decrypt(b.blob, key));
        if (String(b.blob.day) === document.body.dataset.day) solvedPanel(b.el, b.blob.day);
        continue;
      } catch {}
    }
    if (!b.el.querySelector(".seal")) lockedView(b.el, b.blob);
  }
}

if (TEST_TODAY) {
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    const url = new URL(a.getAttribute("href"), location.href);
    if (url.protocol !== location.protocol || url.host !== location.host) return;
    if (url.searchParams.has("today")) return;
    url.searchParams.set("today", TEST_TODAY);
    a.href = url.href;
  }, true);
}

console.log("%cLooking under the hood? Good instinct.", "font: 16px Georgia, serif; color: #A4262C");
console.log("%cThat's how you'll solve most of these. Crawlers get told where not to go; you might want to check what they're told.", "font: 13px Georgia, serif; color: #6B5641");

renderNav();
renderCalendar();
drawGarland();
renderFire();
renderFoot();
wireCat();
renderDayLine();
renderDayNav();
if (blocks.length) {
  if (window.crypto && crypto.subtle) unsealAll();
  else blocks.forEach(b => b.el.innerHTML = '<p class="seal-when">This browser can\'t decrypt pages. Open the site over https in a recent browser.</p>');
}
