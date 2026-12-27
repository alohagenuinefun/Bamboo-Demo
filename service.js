// Demo only: the Service page for all the gear, with made-up service records. It uses the real pages' own controls.
import { S, set, GEAR, left, level, demoSay } from "./sim.js?v=48";
const { P, ringSvg, hrs, col, esc, press } = globalThis.BambooParts;
const word = (it, x) => { const a = Math.abs(x), u = it.unit === "days" ? (Math.round(a) === 1 ? "day" : "days") : "h"; return x < 0 ? `Overdue by ${hrs(a)} ${u}` : `Due in ${hrs(a)} ${u}`; };
const when = (it, v) => (it.unit === "days" ? new Date(v * 864e5).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : `${hrs(v, 1)}\u00a0h`);
const every = (it) => (it.unit === "days" ? (it.every % 365 === 0 ? (it.every === 365 ? "every year" : `every ${it.every / 365} years`) : it.every === 7 ? "every week" : `every ${it.every}\u00a0days`) : `every ${hrs(it.every)}\u00a0h`);
export const ring = (g, it) => { const x = left(g, it), q = level(g, it); return ringSvg(x < 0 ? 1 : x / it.every, col(q)) + `<b>${hrs(Math.abs(x))}<small>${x < 0 ? "overdue" : it.unit === "days" ? "days" : "hours"}</small></b>`; };
globalThis.BambooRing = ring;
const soon = (a) => (level(a.g, a.it) === "ok" ? 1e5 : 0) + (a.it.unit === "days" ? a.x : a.x / 2);
let sel = "gen"; export const pick = (id) => { if (GEAR.some((g) => g.id === id)) sel = id; };
addEventListener("hass-more-info", (e) => { const m = String(e.detail.entityId).match(/log_service\/(\w+)/); pick(m ? m[1] : /onan_log_service/.test(e.detail.entityId) ? "gen" : sel); }, true);
P.maintenance = {
  html: () => `<div class="lay"><div class="p" data-k="next"><h3>Coming up</h3><div id="nx"></div></div>
<div class="p" data-k="pick"><div class="chips" style="margin:0 0 16px">${GEAR.map((g) => `<button data-gx="${g.id}" aria-pressed="${g.id === sel}">${esc(g.short)}</button>`).join("")}</div><div class="rh"><h3 style="margin:0" id="gn"></h3><span class="chip" id="mg"></span></div><div id="gb"></div></div>
<div class="p" data-k="svc"><h3 id="st"></h3><div class="svg" id="sl"></div></div>
<div class="p" data-k="undo" id="un"><h3>Last record</h3><p class="sub" id="ut" style="margin:0 0 14px"></p><button class="pill up" id="ub" data-svc="script.demo_undo_service" data-ask="Undo the last record?||Undo" data-done="Undone" style="min-height:54px;font-size:16px"><span>Undo last record</span></button></div></div>`,
  lay: { w1: [["next", "pick", "svc", "undo"]], w2: [["pick", "next", "undo"], ["svc"]], w3: [["pick", "next", "undo"], ["svc"]] }, cols: { w2: "1fr 1.3fr", w3: "1fr 1.9fr" },
  init(c) { c.root.querySelectorAll("[data-gx]").forEach((b) => (b.onclick = () => { sel = b.dataset.gx; this.up(c); })); },
  up(c) {
    const { $, st } = c, g = GEAR.find((x) => x.id === sel), h = (e, t) => { if (e._h !== t) { e._h = t; e.innerHTML = t; return true; } }, hr = g.hours ? parseFloat(st(g.hours).state) : null; press(c.root, "gx", sel);
    const run = g.running?.(c.hass.states); $("gn").textContent = g.name; $("mg").hidden = !g.running; $("mg").textContent = run ? "Running" : "Off"; $("mg").style.color = run ? col("ok") : "";
    h($("gb"), hr === null ? `<p class="sub" style="margin:10px 0 0">Checked by the calendar, not by hours.</p>` : `<div style="text-align:center;margin:14px 0 4px"><div class="big" style="font-size:50px">${hrs(hr, 1)}<small>h</small></div><p class="sub" style="margin-top:4px">Hours run</p></div>`);
    $("st").textContent = g.name + " service";
    if (c._g !== sel) { c._g = sel; $("sl").innerHTML = g.items.map((it) => `<div class="si"><div class="ring" id="r-${it.k}"></div><div><b class="sn">${esc(it.n)}</b><p id="s-${it.k}"></p><small id="e-${it.k}"></small></div><button class="pill up" data-svc="script.demo_log_service" data-item="${g.id}/${it.k}" id="b-${it.k}" data-done="Recorded"><span>Record done</span></button></div>`).join(""); }
    for (const it of g.items) { const x = left(g, it), q = level(g, it), last = parseFloat(st(it.last).state); h($("r-" + it.k), ring(g, it)); $("s-" + it.k).textContent = word(it, x); $("s-" + it.k).style.color = q === "ok" ? "" : col(q); $("e-" + it.k).textContent = `Last ${it.unit === "days" ? "" : "at "}${when(it, last)}, ${every(it)}`; $("b-" + it.k).dataset.ask = `Record ${it.n.toLowerCase()} as done?|Saves it as done ${it.unit === "days" ? "today" : `at ${hrs(hr, 1)} hours`}. You can undo it.|Record`; }
    const all = GEAR.flatMap((g) => g.items.map((it) => ({ g, it, x: left(g, it) }))).sort((a, b) => soon(a) - soon(b)).slice(0, 4);
    if (h($("nx"), all.map(({ g, it, x }) => `<button data-go="${g.id}" style="display:flex;width:100%;align-items:center;gap:12px;padding:12px 0;text-align:left;border-top:1px solid var(--ln)"><i class="d" style="--c:${col(level(g, it))}"></i><span style="flex:1"><b style="display:block;font-weight:600">${esc(it.n)}</b><span class="sub">${esc(g.name)}</span></span><b style="white-space:nowrap">${x < 0 ? "Overdue" : hrs(x) + (it.unit === "days" ? " days" : " h")}</b></button>`).join(""))) c.root.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => { sel = b.dataset.go; this.up(c); c.host.shadowRoot.querySelectorAll(".chips button").forEach((x) => x.getAttribute("aria-pressed") === "true" && x.scrollIntoView({ block: "nearest", inline: "center" })); c.root.querySelector("[data-k=pick]").scrollIntoView({ block: "center", behavior: "smooth" }); }));
    const u = (st("demo.service_undo")?.state || "").split("|"); $("un").hidden = u.length !== 4; if (u.length === 4) { $("ut").textContent = u[2] + ", " + u[3]; $("ub").dataset.ask = `Undo the last record?|Puts ${u[2].toLowerCase()} back to how it was.|Undo`; }
  },
};
