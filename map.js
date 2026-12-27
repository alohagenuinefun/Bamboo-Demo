// Bamboo conditions map card v5 â€” live PacIOOS WRF 2 km wind + SWAN 500 m waves, shaded by the user's limits.
// Region dropdown (default Maui); finer 2 km grid when zoomed. No external code; data fetched from PacIOOS ERDDAP in the browser.
(() => {
const COAST = "M630 399 638 407 634 416 638 419 635 425 625 425 617 424 611 425 601 427 590 428 583 422 587 417 594 412 604 406 613 401 623 398 630 399ZM534 312 539 317 545 323 548 328 548 332 547 338 540 347 524 353 512 356 496 357 490 348 487 341 487 335 487 328 486 322 480 319 467 314 462 308 464 301 473 298 486 296 520 301 534 312ZM816 336 823 349 822 361 816 371 808 374 800 383 792 383 774 390 762 390 755 390 749 390 732 397 721 402 716 404 708 402 704 402 700 400 695 402 680 402 672 395 671 392 666 387 670 385 670 380 666 359 664 353 664 347 662 342 660 341 659 339 655 337 649 338 644 339 643 343 638 344 634 342 629 338 622 338 614 333 610 334 606 329 598 321 588 310 588 304 584 300 586 294 588 285 592 277 594 273 599 272 601 270 601 267 605 265 608 265 612 266 614 265 616 264 618 263 620 265 623 268 626 268 631 271 636 273 637 277 642 277 642 282 642 285 647 289 650 293 653 298 656 303 662 303 666 299 672 300 677 299 686 298 690 297 701 291 707 289 712 289 718 289 722 289 727 291 728 291 730 291 731 292 732 293 736 292 742 295 743 299 745 300 748 303 751 306 757 310 761 314 762 316 766 317 768 317 768 315 773 318 775 322 776 325 788 326 799 331 816 336ZM568 221 570 220 572 221 571 223 574 224 578 223 582 225 575 235 565 244 552 250 540 255 527 257 514 256 500 254 475 248 460 243 437 245 421 245 409 246 400 246 392 246 386 245 382 240 382 234 384 229 389 225 395 223 400 218 401 212 397 207 397 204 401 205 406 206 414 205 418 206 420 210 426 210 457 214 474 216 487 217 490 213 490 210 492 208 494 207 499 212 500 218 509 220 517 222 534 222 542 221 546 220 550 219 553 219 559 219 564 220 568 221ZM247 164 251 169 258 174 265 177 268 178 264 182 256 189 252 192 248 193 247 191 248 188 245 186 236 188 229 189 223 191 218 194 214 194 211 193 209 191 206 188 196 184 190 181 186 177 185 174 185 170 182 171 179 175 181 179 168 180 168 178 170 177 167 175 162 175 162 172 161 170 162 168 161 165 164 164 168 162 172 161 173 158 169 155 166 154 163 153 162 154 161 158 157 157 155 154 152 152 154 156 155 161 154 162 146 157 143 155 145 159 151 165 155 168 158 170 156 175 150 177 143 178 131 180 124 181 119 182 118 182 115 181 112 179 109 168 106 160 101 155 97 151 91 148 90 140 88 136 82 131 78 129 74 124 74 117 73 108 72 105 58 95 59 94 71 91 85 91 95 91 101 91 104 91 109 91 110 88 113 86 119 83 126 78 128 76 127 74 130 71 133 65 138 61 145 55 156 53 160 53 162 54 164 56 167 59 172 63 173 66 175 68 175 70 179 73 176 78 181 84 186 87 187 93 191 95 192 97 193 100 196 100 199 100 202 103 204 108 205 113 204 115 202 115 200 117 200 122 202 125 203 130 206 131 210 133 212 136 216 140 221 142 221 144 224 145 227 143 230 139 226 136 226 133 229 131 238 132 241 131 242 133 238 138 236 143 238 148 242 150 247 155 248 157 247 161 247 164ZM1183 719 1201 727 1208 732 1212 738 1211 747 1207 751 1192 768 1177 772 1156 790 1141 794 1141 798 1129 800 1120 807 1099 812 1082 817 1068 813 1061 813 1054 815 1045 820 1034 826 1028 833 1022 833 1016 836 1009 840 1004 843 988 852 983 853 968 865 966 871 966 882 960 888 949 897 944 910 940 915 932 919 925 925 923 924 923 917 916 911 902 905 886 897 877 892 864 888 857 887 856 881 853 875 848 874 846 866 844 853 847 837 854 792 854 784 850 777 846 767 840 753 838 746 834 743 832 736 832 729 828 723 827 716 823 707 817 699 811 696 805 688 797 668 800 660 804 652 811 647 817 643 821 640 823 634 827 630 841 626 848 615 852 612 859 600 866 593 871 592 874 583 875 579 874 573 868 568 856 552 851 538 851 528 851 518 857 506 860 503 874 503 895 507 904 509 906 511 907 513 907 516 913 524 925 528 934 533 940 538 948 542 954 547 962 545 974 545 986 550 1010 557 1039 570 1079 592 1094 602 1111 617 1121 628 1121 641 1121 657 1122 669 1130 669 1144 664 1153 670 1158 676 1157 690 1162 698 1166 706 1183 719Z";
const LON0 = -158.45, LAT1 = 21.88, PX = 333.333, PY = 311.089;
const X = lon => (lon - LON0) * PX, Y = lat => (LAT1 - lat) * PY;
const COLORS = ['#2e9e62', '#e0a030', '#d64a3a', '#3a78d8', '#8452c8']; // good, marginal, outside, light wind, too little wind
const ERD = 'https://pae-paha.pacioos.hawaii.edu/erddap/griddap/';
const REGIONS = {
  maui: { name: 'Maui', lon: [-157.12, -155.95], lat: [20.5, 21.24], wstride: 1, sstride: 3 },
  molokai: { name: 'MolokaÊ»i', lon: [-157.36, -156.6], lat: [20.9, 21.3], wstride: 1, sstride: 3 },
  oahu: { name: 'OÊ»ahu', lon: [-158.35, -157.55], lat: [21.2, 21.78], wstride: 1, sstride: 3 },
  all: { name: 'All islands', lon: [-158.45, -155.75], lat: [20.25, 21.88], wstride: 3, sstride: 4 }
};
const SPOTS = [
  ['Mala', 20.89, -156.69, 1, 0.3, 'start'], ['Airport Beach', 20.9437, -156.696, 1, -0.5, 'start'],
  ['Lahaina', 20.8708, -156.6785, 1, 1.2, 'start'], ['Honolua', 21.014, -156.639, 1, -0.6, 'start'],
  ['Kaunakakai', 21.08, -157.027, 0, 1.7, 'middle'], ['MÄnele', 20.743, -156.887, 0, 1.7, 'middle'],
  ['Ko Olina', 21.328, -158.123, -1, 0.3, 'end'], ['KÄneÊ»ohe', 21.46, -157.808, 1, 0.3, 'start']];
const LABELS = [['OÊ»ahu', -157.98, 21.47], ['MolokaÊ»i', -157.05, 21.13], ['LÄnaÊ»i', -156.93, 20.83], ['Maui', -156.3, 20.8], ['KahoÊ»olawe', -156.6, 20.53]];
const pad = n => String(n).padStart(2, '0');
const isoHour = d => d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + ':00:00Z';
const rng = (a, b, s) => '%5B(' + a + '):' + s + ':(' + b + ')%5D';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

class BambooConditionsMap extends HTMLElement {
  constructor() { super(); this.mode = 'sail'; this.cache = {}; this._slotIdx = 0; this.attachShadow({ mode: 'open' });
    try { this.region = localStorage.getItem('bamboo_map_region') || 'maui'; } catch (e) { this.region = 'maui'; }
    if (!REGIONS[this.region]) this.region = 'maui';
    const cv = document.createElement('canvas'); this.ctx = cv.getContext('2d'); this.coast = new Path2D(COAST); }
  setConfig(c) { this.config = c || {}; }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 'full', rows: 'auto' }; }
  set hass(h) {
    this._hass = h;
    const key = ['input_number.sailing_min_wind', 'input_number.sailing_max_wind', 'input_number.sailing_max_sea', 'input_number.whale_watch_max_wind', 'input_number.whale_watch_max_sea', 'input_number.anchoring_max_wind', 'input_number.anchoring_max_sea', 'input_number.sailing_no_wind_max', 'input_number.mala_wind_ratio_e', 'input_number.mala_wind_ratio_ne'].map(e => h.states[e] ? h.states[e].state : '').join('|')
      + '|' + ['sensor.bamboo_position_latitude', 'sensor.bamboo_position_longitude'].map(e => { const v = h.states[e] ? parseFloat(h.states[e].state) : NaN; return isNaN(v) ? '' : (Math.round(v / 0.002) * 0.002).toFixed(3); }).join('|'); // position rounded to ~200 m so GPS jitter on the mooring doesn't redraw the map every few seconds (made the page jump on iPhone)
    if (key !== this._key) { const first = !this._key; this._key = key; if (!this.slots) this.makeSlots(); if (first) this.load(); else this.render(this.current || null); }
  }
  makeSlots() {
    const now = new Date(); const out = [{ label: 'Now', t: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours())) }];
    const hst = new Date(now.getTime() - 10 * 3600e3);
    for (let d = 0; d < 4; d++) for (const [part, hr] of [['morning', 9], ['midday', 12], ['afternoon', 15]]) {
      const t = new Date(Date.UTC(hst.getUTCFullYear(), hst.getUTCMonth(), hst.getUTCDate() + d, hr + 10));
      if (t.getTime() < now.getTime() + 3600e3) continue;
      const day = d === 0 ? 'Today' : (d === 1 ? 'Tomorrow' : t.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'Pacific/Honolulu' }));
      out.push({ label: day + ' ' + part, t });
    }
    this.slots = out;
  }
  limits() {
    const n = (e, d) => { const s = this._hass && this._hass.states[e]; const v = s ? parseFloat(s.state) : NaN; return isNaN(v) ? d : v; };
    return {
      sail: { calm: n('input_number.sailing_no_wind_max', 5), min: n('input_number.sailing_min_wind', 10), max: n('input_number.sailing_max_wind', 20), sea: n('input_number.sailing_max_sea', 2) },
      whale: { min: 0, max: n('input_number.whale_watch_max_wind', 12), sea: n('input_number.whale_watch_max_sea', 1) },
      anchor: { min: 0, max: n('input_number.anchoring_max_wind', 15), sea: n('input_number.anchoring_max_sea', 0.6) }
    }[this.mode];
  }
  land(lon, lat) { return this.ctx.isPointInPath(this.coast, X(lon), Y(lat)); }
  async fetchSlot(t) {
    const R = REGIONS[this.region]; const T = isoHour(t); const key = this.region + '|' + T; if (this.cache[key]) return this.cache[key];
    const wlat = rng(clamp(R.lat[0], 20.2, 21.892), clamp(R.lat[1], 20.2, 21.892), R.wstride), wlon = rng(clamp(R.lon[0], -159.12, -155.64), clamp(R.lon[1], -159.12, -155.64), R.wstride);
    const wu = ERD + 'wrf_mo.json?Uwind%5B(' + T + ')%5D' + wlat + wlon + ',Vwind%5B(' + T + ')%5D' + wlat + wlon;
    const sLat = [clamp(R.lat[0], 20.4, 21.3), clamp(R.lat[1], 20.4, 21.3)], sLon = [clamp(R.lon[0], -157.4, -155.9), clamp(R.lon[1], -157.4, -155.9)];
    const hasSwan = sLat[1] > sLat[0] && sLon[1] > sLon[0];
    const su = hasSwan ? ERD + 'swan_maui_lon180.json?shgt%5B(' + T + ')%5D%5B(0.0)%5D' + rng(sLat[0], sLat[1], R.sstride) + rng(sLon[0], sLon[1], R.sstride) : null;
    const get = u => u ? fetch(u).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null);
    const [w, s] = await Promise.all([get(wu), get(su)]);
    if (!w) throw new Error('No 2 km wind forecast for that hour yet');
    const sstep = 0.005 * R.sstride; const sea = {};
    if (s) for (const r of s.table.rows) if (r[4] != null) sea[Math.round(r[2] / sstep) + ',' + Math.round(r[3] / sstep)] = r[4];
    const seaAt = (la, lo) => { if (!s) return null; const i = Math.round(la / sstep), j = Math.round(lo / sstep);
      for (let rr = 0; rr <= 3; rr++) { let best = null; for (let a = -rr; a <= rr; a++) for (let b = -rr; b <= rr; b++) { const v = sea[(i + a) + ',' + (j + b)]; if (v != null && (best == null || v > best)) best = v; } if (best != null) return best; } return null; };
    const lats = [...new Set(w.table.rows.map(r => r[1]))].sort((a, b) => a - b), lons = [...new Set(w.table.rows.map(r => r[2]))].sort((a, b) => a - b);
    const dlat = lats.length > 1 ? lats[1] - lats[0] : 0.054, dlon = lons.length > 1 ? lons[1] - lons[0] : 0.06;
    const cells = [];
    w.table.rows.forEach(r => { const la = r[1], lo = r[2], u = r[3], v = r[4]; if (u == null || v == null) return;
      cells.push({ i: lats.indexOf(la), j: lons.indexOf(lo), la, lo, kn: Math.hypot(u, v) * 1.944, dir: (Math.atan2(-u, -v) * 180 / Math.PI + 360) % 360, h: seaAt(la, lo), land: this.land(lo, la) }); });
    return (this.cache[key] = { cells, dlat, dlon, swan: !!s });
  }
  malaRatio(d) { // Mala lee correction from Bamboo Analysis: E trades x mala_wind_ratio_e, NE x mala_wind_ratio_ne
    const n = (e, x) => { const st = this._hass && this._hass.states[e]; const v = st ? parseFloat(st.state) : NaN; return isNaN(v) ? x : v; };
    if (d >= 67.5 && d < 112.5) return n('input_number.mala_wind_ratio_e', 1); if (d >= 22.5 && d < 67.5) return n('input_number.mala_wind_ratio_ne', 1); return 1; }
  rank(c, t) { const w = c.kn;
    const hr = c.h == null ? 0 : (c.h <= t.sea ? 0 : (c.h <= t.sea + 0.5 ? 1 : 2));
    if (t.min > 0 && w < t.min && hr < 2) return (w > t.calm) ? 3 : 4; // not enough wind: blue = very light, purple = no wind (at or below the no-wind limit)
    const wr = (w >= t.min && w <= t.max) ? 0 : (w <= t.max + 5 ? 1 : 2);
    return Math.max(wr, hr); }
  async load() {
    this.current = null; this.render(null, 'Loading forecastâ€¦');
    try { this.current = await this.fetchSlot(this.slots[this._slotIdx].t); this.render(this.current); }
    catch (e) { this.render(null, e.message); }
  }
  render(data, msg) {
    const t = this.limits(); const h = this._hass; const R = REGIONS[this.region];
    const vx = X(R.lon[0]), vy = Y(R.lat[1]), vw = X(R.lon[1]) - vx, vh = Y(R.lat[0]) - vy, s = vw / 900;
    let heat = '', arrows = '', spots = '';
    const cells = data ? data.cells : null;
    const near = (la, lo) => { if (!cells) return null; let best = null, bd = 1e9; for (const c of cells) { if (c.land) continue; const d = (c.la - la) ** 2 + (c.lo - lo) ** 2; if (d < bd) { bd = d; best = c; } } return bd < 0.01 ? best : null; };
    if (cells) {
      const cw = data.dlon * PX + 1, ch = data.dlat * PY + 1;
      const every = Math.max(1, Math.round(0.24 * s / data.dlon));
      for (const c of cells) if (!c.land) heat += `<rect x="${(X(c.lo) - cw / 2).toFixed(1)}" y="${(Y(c.la) - ch / 2).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" fill="${COLORS[this.rank(c, t)]}"/>`;
      for (const c of cells) if (!c.land && c.i % every === 0 && c.j % every === 0) arrows += `<g transform="translate(${X(c.lo).toFixed(1)} ${Y(c.la).toFixed(1)}) rotate(${(c.dir + 180).toFixed(0)}) scale(${s.toFixed(3)})"><path d="M0 9V-9M-4 -4 0 -9 4 -4"/></g>`;
    }
    for (const [name, la, lo, dx, dy, anc] of SPOTS) { if (lo < R.lon[0] || lo > R.lon[1] || la < R.lat[0] || la > R.lat[1]) continue; let c = near(la, lo); let nm = name; if (c && name === 'Mala') { const k = this.malaRatio(c.dir); if (k !== 1) { c = Object.assign({}, c, { kn: c.kn * k }); nm = 'Mala (adj.)'; } } const col = c ? COLORS[this.rank(c, t)] : '#8fa6bf';
      spots += `<circle cx="${X(lo).toFixed(1)}" cy="${Y(la).toFixed(1)}" r="${(5.5 * s).toFixed(2)}" fill="${col}" stroke="#0b1726" stroke-width="${(2 * s).toFixed(2)}"/><text x="${(X(lo) + dx * 9 * s).toFixed(1)}" y="${(Y(la) + dy * 12 * s).toFixed(1)}" text-anchor="${anc}">${nm}${c ? ' Â· ' + Math.round(c.kn) + ' kn' + (c.h != null ? ' Â· ' + c.h.toFixed(1) + ' m' : '') : ''}</text>`; }
    const bl = h && parseFloat(h.states['sensor.bamboo_position_latitude']?.state), bo = h && parseFloat(h.states['sensor.bamboo_position_longitude']?.state);
    const boat = (bl && bo) ? `<circle cx="${X(bo).toFixed(1)}" cy="${Y(bl).toFixed(1)}" r="${(10 * s).toFixed(2)}" fill="none" stroke="#ffffff" stroke-width="${(2.5 * s).toFixed(2)}"/>` : '';
    const labels = LABELS.filter(([n, lo, la]) => lo > R.lon[0] && lo < R.lon[1] && la > R.lat[0] && la < R.lat[1]).map(([n, lo, la]) => `<text x="${X(lo).toFixed(1)}" y="${Y(la).toFixed(1)}">${n}</text>`).join('');
    const modes = [['sail', 'â›µ Sailing'], ['whale', 'ðŸ‹ Whale watch'], ['anchor', 'âš“ Anchoring']].map(([m, l]) => `<button data-mode="${m}" aria-pressed="${this.mode === m}" class="${this.mode === m ? 'on' : ''}">${l}</button>`).join('');
    const slots = this.slots.map((x, k) => `<button data-slot="${k}" aria-pressed="${this._slotIdx === k}" class="chip ${this._slotIdx === k ? 'on' : ''}">${x.label}</button>`).join('');
    const opts = Object.entries(REGIONS).map(([k, r]) => `<option value="${k}" ${k === this.region ? 'selected' : ''}>${r.name}</option>`).join('');
    const lim = this.mode === 'sail' ? `${t.min}â€“${t.max} kn, sea â‰¤ ${t.sea} m, no wind â‰¤ ${t.calm} kn` : `wind â‰¤ ${t.max} kn, sea â‰¤ ${t.sea} m`;
    this.shadowRoot.innerHTML = `<style>
      :host{display:block} ha-card{overflow:hidden}
      .top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:12px 12px 8px}
      .modes{display:flex;gap:4px;background:var(--secondary-background-color);border-radius:10px;padding:3px}
      button{font:inherit;font-size:13px;font-weight:600;border:none;border-radius:8px;min-height:36px;padding:0 12px;cursor:pointer;background:transparent;color:var(--secondary-text-color)}
      button.on{background:var(--primary-color);color:var(--text-primary-color,#fff)}
      select{font:inherit;font-size:14px;font-weight:600;min-height:36px;border-radius:8px;padding:0 8px;background:var(--secondary-background-color);color:var(--primary-text-color);border:1px solid var(--divider-color)}
      .chips{display:flex;gap:6px;overflow-x:auto;padding:0 12px 10px;scrollbar-width:thin;cursor:grab}
      .chip{flex:none;border:1px solid var(--divider-color);border-radius:18px}
      svg{display:block;width:100%;height:auto} .lim{font-size:12px;color:var(--secondary-text-color)}
      .foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;padding:8px 12px;font-size:12px;color:var(--secondary-text-color)}
      .lg{display:flex;flex-wrap:wrap;gap:12px;align-items:center} .lg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-1px}
    </style><ha-card>
      <div class="top"><label><span style="position:absolute;left:-9999px">Area</span><select aria-label="Area">${opts}</select></label><div class="modes" role="group" aria-label="Activity">${modes}</div><span class="lim">Your limits: ${lim}</span></div>
      <div class="chips" role="group" aria-label="Forecast time">${slots}</div>
      <svg viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" role="img" aria-label="Map of ${R.name} waters shaded by how well the forecast fits your limits">
        <defs><filter id="soft" filterUnits="userSpaceOnUse" x="${vx}" y="${vy}" width="${vw}" height="${vh}"><feGaussianBlur stdDeviation="${(5 * s).toFixed(2)}"/></filter><clipPath id="vb"><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}"/></clipPath></defs>
        <rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#aad3df"/>
        <g clip-path="url(#vb)"><g filter="url(#soft)" opacity="0.62">${heat}</g></g>
        <path d="${COAST}" fill="#f2efe9" stroke="#a89b86" stroke-width="${s.toFixed(2)}"/>
        <g font-family="sans-serif" font-size="${(13 * s).toFixed(1)}" font-weight="600" fill="#6b604f" text-anchor="middle">${labels}</g>
        <g stroke="#1d3b5a" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.7">${arrows}</g>
        ${boat}
        <g font-family="sans-serif" font-size="${(12 * s).toFixed(1)}" font-weight="600" fill="#0b1726" stroke="#ffffff" stroke-width="${(3 * s).toFixed(2)}" paint-order="stroke">${spots}</g>
        ${msg ? `<text x="${(vx + vw / 2).toFixed(1)}" y="${(vy + vh - 12 * s).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="${(13 * s).toFixed(1)}" fill="#1d3b5a">${msg}</text>` : ''}
      </svg>
      <div class="foot"><span class="lg"><span><i style="background:${COLORS[0]}"></i>Good</span><span><i style="background:${COLORS[1]}"></i>Marginal</span><span><i style="background:${COLORS[2]}"></i>${this.mode === 'sail' ? 'Too rough' : 'Outside limits'}</span>${this.mode === 'sail' ? `<span><i style="background:${COLORS[3]}"></i>Very light</span><span><i style="background:${COLORS[4]}"></i>No wind</span>` : ''}<span>â—¯ Bamboo</span></span>
      <span>Wind: PacIOOS WRF 2 km${data && !data.swan ? ' Â· no wave model here (wind only)' : ' Â· Sea: PacIOOS SWAN 500 m'}</span></div>
    </ha-card>`;
    const root = this.shadowRoot;
    const chipsEl = root.querySelector('.chips');
    if (chipsEl) {
      chipsEl.addEventListener('scroll', () => { this._chipScroll = chipsEl.scrollLeft; }, { passive: true });
      const want = this._chipScroll;
      const apply = () => { if (want != null) chipsEl.scrollLeft = want; else { const on = chipsEl.querySelector('.on'); if (on) chipsEl.scrollLeft = Math.max(0, on.offsetLeft - 12); } };
      apply(); requestAnimationFrame(apply);
    }
    root.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { this.mode = b.dataset.mode; this.render(this.current); });
    root.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => { this._slotIdx = +b.dataset.slot; this.load(); });
    root.querySelector('select').onchange = e => { this.region = e.target.value; try { localStorage.setItem('bamboo_map_region', this.region); } catch (x) {} this.load(); };
    { // desktop: mouse wheel scrolls the time chips sideways, and click-drag scrolls them (a drag doesn't count as a click)
      const cs = root.querySelector('.chips');
      if (cs) {
        cs.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && cs.scrollWidth > cs.clientWidth) { cs.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
        let down = null, moved = false;
        cs.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = { x: e.clientX, s: cs.scrollLeft }; moved = false; });
        cs.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 4) { moved = true; cs.scrollLeft = down.s - dx; cs.style.cursor = 'grabbing'; } });
        const up = () => { down = null; cs.style.cursor = ''; };
        cs.addEventListener('pointerup', up); cs.addEventListener('pointerleave', up);
        cs.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
      }
    }
  }
}
if (!customElements.get('bamboo-conditions-map')) customElements.define('bamboo-conditions-map', BambooConditionsMap);
window.customCards = window.customCards || []; window.customCards.push({ type: 'bamboo-conditions-map', name: 'Bamboo conditions map', description: 'Live wind/sea heat map vs. your limits' });
})();