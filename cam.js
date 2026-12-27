// The mast camera: one wide scene stitched from a recording of Bamboo's real camera, seen through a lens you can swing around.
const RAD = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), HOME = [0, -27];
const VIEW = { 10: HOME, Forward: [0, -10], "Port Hull": [-95, -48], "Starboard Hull": [92, -50], "Forward Deck": [0, -73], Port: [-84, -12], Starboard: [85, -12], "Port Aft": [-104, -42], "Starboard Aft": [103, -42] };
const VS = "attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}";
const FS = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec3 r;uniform vec2 f;uniform vec4 m;
void main(){vec2 q=v*f;float s=sin(r.z),c=cos(r.z);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);float k=dot(q,q);q*=1.+.045*k;
float ct=cos(r.y),st=sin(r.y),y=q.y*ct+st,z=-q.y*st+ct,cp=cos(r.x),sp=sin(r.x),x=q.x*cp+z*sp,w=-q.x*sp+z*cp;
float lo=atan(x,w),la=atan(y,length(vec2(x,w)));vec2 u=vec2(lo/6.2831853+.5,(.41887902-la)/1.98967535);
vec3 g=texture2D(t,clamp(u,vec2(.0005),vec2(.9995))).rgb;g*=1.-.1*k;
float l=dot(g,vec3(.3,.59,.11));vec3 ir=vec3(clamp((l-.08)*1.25,0.,1.))*vec3(.93,1.,.95);g=mix(g,ir,m.x);g*=m.y;gl_FragColor=vec4(g,1.);}`;
let loaded = null, opened = false;
const load = () => (loaded ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = new URL("mast.webp?v=2", import.meta.url).href; }));
class DemoCam extends HTMLElement {
  setConfig() {
    this.style.cssText = "display:block;width:100%;height:100%;position:relative;overflow:hidden;background:#10202c";
    this.innerHTML = '<canvas role="img" tabindex="0" aria-label="Mast camera. Drag to look around." style="display:block;width:100%;height:100%;touch-action:none;cursor:grab;outline-offset:-4px;user-select:none;-webkit-user-select:none"></canvas><img alt="" style="display:none">';
    this.cv = this.firstElementChild; this.ph = this.lastElementChild; this.p = HOME[0]; this.t = HOME[1]; this.vp = this.vt = 0; this.to = null; this.fov = this.fz = 74; this.pad = [0, 0]; this.pts = new Map(); this.glow = 1; this.irv = 0;
    const cv = this.cv, xy = (e) => [e.offsetX, e.offsetY];
    cv.onpointerdown = (e) => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} this.pts.set(e.pointerId, xy(e)); this.free(); this.vp = this.vt = 0; cv.style.cursor = "grabbing"; this.lt = performance.now(); };
    cv.onpointermove = (e) => {
      const o = this.pts.get(e.pointerId); if (!o) return; const n = xy(e), d = this.span(); this.pts.set(e.pointerId, n); if (this.pts.size === 2) { const q = this.span(); if (d && q) this.fz = clamp((this.fz * d) / q, 34, 84); return; } if (this.pts.size > 2) return;
      const k = this.deg() / cv.clientHeight, dp = (-(n[0] - o[0]) * k) / Math.max(0.45, Math.cos(this.t * RAD)), dt = (n[1] - o[1]) * k, now = performance.now(), s = Math.max(0.008, (now - this.lt) / 1000); this.lt = now; this.p += dp; this.t += dt; this.vp += (dp / s - this.vp) * 0.35; this.vt += (dt / s - this.vt) * 0.35;
    };
    const end = (e) => { if (!this.pts.delete(e.pointerId)) return; cv.style.cursor = "grab"; if (performance.now() - this.lt > 90) this.vp = this.vt = 0; }; cv.onpointerup = cv.onpointercancel = end;
    let tap = 0; cv.addEventListener("click", () => { const n = performance.now(); if (n - tap < 320) this.fz = this.fz < 60 ? 74 : 44; tap = n; });
    cv.onkeydown = (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d) { e.preventDefault(); this.free(); this.vp += d[0] * 34; this.vt += d[1] * 24; } };
    // the pad: a tap nudges, holding keeps it moving until you let go
    this.on = (e) => { const [x, y] = e.detail; if (!x && !y) { const w = this.padAt ? performance.now() - this.padAt : 999; clearTimeout(this.pt); this.pt = setTimeout(() => (this.pad = [0, 0]), Math.max(0, 200 - w)); return; } clearTimeout(this.pt); this.free(true); this.pad = [x, -y]; this.padAt = performance.now(); };
    const first = !opened; opened = true; Promise.all([load(), new Promise((r) => setTimeout(r, first ? 4300 : 1500))]).then(([i]) => { this.start(i); }).catch(() => {});
  }
  span() { const a = [...this.pts.values()]; return a.length === 2 ? Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) : 0; }
  deg() { return 2 * Math.atan(this.half()[1]) / RAD; }
  half() { const a = (this.cv.clientWidth || 1) / (this.cv.clientHeight || 1), h = Math.tan((this.fov / 2) * RAD) * Math.min(1.12, Math.max(0.8, Math.sqrt(a) * 0.86)); return [h, h / a]; }
  free(quiet) { this.to = null; const r = this.getRootNode(), g = (i) => r.getElementById?.(i); if (quiet) return; for (const i of ["vt", "vn"]) if (g(i)) g(i).textContent = "Looking around"; r.querySelectorAll?.("[data-view]").forEach((b) => b.setAttribute("aria-pressed", "false")); }
  start(img) {
    const cv = this.cv, g = (this.g = cv.getContext("webgl", { antialias: false, alpha: false })); if (!g) { this.ph.src = img.src; this.ph.style.cssText = "display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:cover"; cv.style.display = "none"; return; }
    const sh = (k, s) => { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); return o; }, P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, VS)); g.attachShader(P, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(P); g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(P, "a"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    let src = img; const mx = g.getParameter(g.MAX_TEXTURE_SIZE); if (img.naturalWidth > mx) { src = document.createElement("canvas"); src.width = mx; src.height = Math.round((img.naturalHeight * mx) / img.naturalWidth); src.getContext("2d").drawImage(img, 0, 0, src.width, src.height); }
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    this.u = Object.fromEntries(["r", "f", "m"].map((k) => [k, g.getUniformLocation(P, k)])); this.last = 0; this.loop(); requestAnimationFrame(() => (this.ph.src = this.shape()));
  }
  // a stand-in picture, only so the page knows the camera is up and what shape to make it
  shape() { return "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"/>'); }
  loop() { if (this.run) return; this.run = true; const f = (n) => { if (!this.isConnected) { this.run = false; return; } requestAnimationFrame(f); if (n - this.last < 14) return; const dt = Math.min(0.05, (n - (this.last || n)) / 1000); this.last = n; this.step(dt, n); }; requestAnimationFrame(f); }
  step(dt, n) {
    const held = this.pts.size > 0;
    if (this.to) { const w = 2.7, go = (p, v, t, mx) => { let a = w * w * (t - p) - 2 * w * v; v += a * dt; v = clamp(v, -mx, mx); return [p + v * dt, v]; }; [this.p, this.vp] = go(this.p, this.vp, this.to[0], 78); [this.t, this.vt] = go(this.t, this.vt, this.to[1], 48); if (Math.abs(this.to[0] - this.p) + Math.abs(this.to[1] - this.t) < 0.02) this.vp = this.vt = 0; }
    else if (!held) { const [x, y] = this.pad, e = 1 - Math.exp(-dt * (x || y ? 7 : 4)); this.vp += (x * 42 - this.vp) * e; this.vt += (y * 28 - this.vt) * e; this.p += this.vp * dt; this.t += this.vt * dt; }
    const P = 108, hi = Math.abs(this.p) > 92 ? -12 - (Math.abs(this.p) - 92) * 1.6 : -7, soft = (v, a, b) => (v < a ? a + (v - a) * (held ? 0.85 : Math.exp(-dt * 9)) : v > b ? b + (v - b) * (held ? 0.85 : Math.exp(-dt * 9)) : v); const p0 = this.p, t0 = this.t; this.p = soft(p0, -P, P); this.t = soft(t0, -76, hi); if (!held) { if (p0 !== this.p) this.vp *= 0.6; if (t0 !== this.t) this.vt *= 0.6; }
    this.fov += (this.fz - this.fov) * (1 - Math.exp(-dt * 8)); const s = this.h?.states || {}, nm = s["select.mast_camera_day_night_mode"]?.state, lt = s["light.mast_camera_floodlight"]?.state === "on"; this.irv += ((nm === "blackwhite" ? 1 : 0) - this.irv) * (1 - Math.exp(-dt * 6)); this.glow += ((lt ? 1.14 : 1) - this.glow) * (1 - Math.exp(-dt * 6));
    // she never sits quite still
    const c = n / 1000, sw = matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 1, ro = sw * (0.75 * Math.sin(c * 1.01) + 0.3 * Math.sin(c * 0.43)), pt = sw * (0.45 * Math.sin(c * 1.31 + 1) + 0.2 * Math.sin(c * 0.6));
    const cv = this.cv, D = Math.min(2, devicePixelRatio || 1), W = Math.round(cv.clientWidth * D), H = Math.round(cv.clientHeight * D); if (!W || !H || !this.g) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const g = this.g, u = this.u; g.viewport(0, 0, W, H); g.uniform3f(u.r, (this.p + ro * 0.35) * RAD, (this.t + pt) * RAD, ro * RAD); g.uniform2fv(u.f, this.half()); g.uniform4f(u.m, this.irv, this.glow, 0, 0); g.drawArrays(g.TRIANGLES, 0, 3); this.aim();
  }
  // the cone on the little boat follows where the camera really points
  aim() { const c = this.getRootNode().getElementById?.("cone"); if (!c) return; const T = [[-76, 40], [-73, 42], [-48, 82], [-27, 100], [-10, 150], [-4, 160]], t = clamp(this.t, -76, -4); let i = 1; while (T[i][0] < t) i++; const [a, b] = [T[i - 1], T[i]], L = a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]); c.style.transition = "none"; c.style.opacity = 1; c.style.transform = `rotate(${this.p.toFixed(1)}deg) scale(${(L / 88).toFixed(3)})`; }
  connectedCallback() { addEventListener("demo-nudge", this.on); if (this.u) this.loop(); } disconnectedCallback() { removeEventListener("demo-nudge", this.on); setTimeout(() => { if (!this.isConnected && this.g) { this.g.getExtension("WEBGL_lose_context")?.loseContext(); this.g = this.u = null; } }, 1500); }
  set hass(h) { this.h = h; const s = h.states["select.mast_camera_ptz_preset"], k = s.state + s.last_changed; if (this.k !== k) { const a = this.k === undefined; this.k = k; const v = VIEW[s.state] || HOME; this.to = v; this.pad = [0, 0]; if (a) [this.p, this.t] = v; } }
}
customElements.define("demo-cam", DemoCam);
