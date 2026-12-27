// A pretend boat: states, a slow simulation, and answers to every button. Nothing here talks to anything real.
export const S = {}; const A = {}, HST = "Pacific/Honolulu", now = () => Date.now();
export const set = (k, v, a) => { S[k] = { entity_id: k, state: String(v), attributes: a || S[k]?.attributes || {}, last_changed: new Date().toISOString(), last_updated: new Date().toISOString() }; };
const n = (k) => parseFloat(S[k]?.state), iso = (t) => new Intl.DateTimeFormat("en-CA", { timeZone: HST, year: "numeric", month: "2-digit", day: "2-digit" }).format(t), wd = (t) => new Date(t).toLocaleDateString("en-US", { weekday: "short", timeZone: HST }), clock = (t) => new Date(t).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: HST });
const day0 = new Date(iso(now()) + "T00:00:00-10:00").getTime(), DAY = 864e5;
const put = (p, o) => { for (const k in o) set(p + k, o[k]); };
const ANC = { la: 20.9437, lo: -156.6975 }; let anchor = { ...ANC }, page = "anchor", gen = 0, t0 = now(), nudge = [0, 0];

put("sensor.bamboo_", { nmea2000_130306_wind_angle_degrees: 10, nmea2000_130306_wind_speed_knots: 9.4, nmea2000_127250_heading_degrees: 40, sog: 0.1, cog: 60, depth_feet: 31, nmea2000_127245_position: 0, position_latitude: ANC.la, position_longitude: ANC.lo, true_wind_speed: 9, wind_true_speed: 9, wind_true_direction: 45, wind_apparent_speed: 9.4, wind_apparent_angle: 10, motion_roll_amplitude: 1.6, motion_roll_period: 6, motion_heel: 0.62, autopilot_mode: "heading_hold", autopilot_target_heading: 212 });
set("sensor.bamboo_swell_now", 0.6, { peak_period_s: 13, direction: 310 }); set("binary_sensor.bamboo_autopilot_engaged", "on");
const lim = (k, v, a, b, s) => set(k, v, { min: a, max: b, step: s });
lim("number.anchor_zone_radius", 45, 5, 100, 1); lim("input_number.bamboo_min_depth_alert_feet", 12, 0, 100, 1); lim("input_number.bamboo_wind_alert_threshold_knots", 25, 5, 60, 1); lim("input_number.bamboo_low_battery_alert_percent", 20, 5, 90, 1); lim("input_number.onan_remote_run_limit", 3, 0.5, 12, 0.5);
for (const [k, v, m, s] of [["sailing_no_wind_max", 5, 15, 1], ["sailing_min_wind", 10, 20, 1], ["sailing_max_wind", 25, 40, 1], ["sailing_max_sea", 2, 4, 0.1], ["whale_watch_max_wind", 12, 30, 1], ["whale_watch_max_sea", 1, 3, 0.1], ["anchoring_max_wind", 15, 35, 1], ["anchoring_max_sea", 0.6, 2, 0.1]]) lim("input_number." + k, v, s < 1 ? 0.1 : 1, m, s);
for (const k of ["automation.boat_anchor_alarm", "input_boolean.bamboo_wind_alert_enabled", "input_boolean.bamboo_depth_alert_enabled", "input_boolean.bamboo_low_battery_alert_enabled", "automation.bamboo_start_battery_low_alert"]) set(k, "on");
put("sensor.", { solar_power: 640, engine_charging_power: 0, victron_mk3_ac_input_power: 0, house_battery_power: 300, house_battery_soc: 78, boat_load_power: 330, boat_ac_load_power: 90, boat_dc_load_power: 240, sp04s060l4s250a1_battery: 80, sp04s060l4s250a2_battery: 76, "600w_tex_solar_power": 390, "400w_tex_solar_power": 250, port_start_battery: 12.86, starboard_start_battery: 12.71, victron_mk3_battery_power: -90, port_engine_charge_state: "Off", starboard_engine_room_starboard_engine_charge_state: "Off", mast_camera_battery: 100, port_forward_holding_tank: 41, port_aft_holding_tank: 81, port_engine_hours: 2314.2, starboard_engine_hours: 2287.6, master_holding_tank: 22, fresh_water_tank: 64, fuel_tank: 71, chain_out: 150, watermaker_hours: 412.6, watermaker_salt: 268, watermaker_flow: 0, watermaker_pressure: 0, moon_phase: "waxing_gibbous" });
set("binary_sensor.onan_generator_running", "off"); set("sensor.onan_generator_run_time", "Off"); set("timer.onan_remote_run", "idle"); set("sensor.onan_generator_last_event", "Stopped"); set("input_text.onan_service_undo", "");
const SVC = { oil: ["oil_and_filter", "oil_change", 200, "Oil and filter"], fuel_filter: ["fuel_filter", "fuel_filter", 500, "Fuel filter"], impeller: ["raw_water_impeller", "impeller", 500, "Raw-water impeller"], zinc: ["zinc_anode", "zinc", 500, "Zinc anode"] };
set("input_number.onan_generator_hours", 1486.2); set("input_number.onan_last_oil_change_hours", 1298.6); set("input_number.onan_last_fuel_filter_hours", 1298.6); set("input_number.onan_last_impeller_hours", 1105.0); set("input_number.onan_last_zinc_hours", 1298.6);
const due = () => { for (const k in SVC) set(`sensor.onan_${SVC[k][0]}_due_in`, n(`input_number.onan_last_${SVC[k][1]}_hours`) + SVC[k][2] - n("input_number.onan_generator_hours")); }; due();
set("light.mast_camera_floodlight", "off"); set("select.mast_camera_day_night_mode", "auto", { options: ["auto", "color", "blackwhite"] }); set("select.mast_camera_ptz_preset", "10");

// service records for all the gear: hours for engines and the watermaker, days for the rest
const today = () => Math.floor((now() - 36e6) / DAY), eng = (h, d) => [["oil", "Oil and filter", 200, d[0]], ["fuel", "Fuel filters", 400, d[1]], ["impeller", "Raw-water impeller", 500, d[2]], ["drive", "Sail drive oil", 500, d[3]], ["zinc", "Zincs", 250, d[4]], ["belt", "Drive belt", 800, d[5]]].map(([k, n, e, due]) => [k, n, e, "h", h - e + due]);
const items = (id, l) => l.map(([k, n, every, unit, last]) => { const e = `demo.${id}_${k}_last`; set(e, last); return { k, n, every, unit, last: e }; });
export const GEAR = [
  { id: "gen", short: "Generator", name: "Generator", hours: "input_number.onan_generator_hours", running: (s) => s["binary_sensor.onan_generator_running"].state === "on", items: Object.entries(SVC).map(([k, v]) => ({ k, n: v[3], every: v[2], unit: "h", last: `input_number.onan_last_${v[1]}_hours` })) },
  { id: "port", short: "Port engine", name: "Port engine", hours: "sensor.port_engine_hours", running: () => false, items: items("port", eng(2314.2, [118, 214, 287, 287, 96, 422])) },
  { id: "stbd", short: "Starboard engine", name: "Starboard engine", hours: "sensor.starboard_engine_hours", running: () => false, items: items("stbd", eng(2287.6, [144, 241, 313, 313, 122, 449])) },
  { id: "water", short: "Watermaker", name: "Watermaker", hours: "sensor.watermaker_hours", running: (s) => parseFloat(s["sensor.watermaker_flow"].state) > 0, items: items("water", [["pre", "Pre-filters", 100, "h", 412.6 - 38], ["oil", "Pump oil", 500, "h", 205.4], ["flush", "Fresh-water flush", 7, "days", today() - 2], ["clean", "Membrane cleaning", 365, "days", today() - 171], ["carbon", "Carbon filter", 180, "days", today() - 64]]) },
  { id: "boat", short: "Boat", name: "Boat", hours: null, items: items("boat", [["windlass", "Windlass service", 365, "days", today() - 203], ["rig", "Rigging inspection", 365, "days", today() - 118], ["bottom", "Bottom paint", 730, "days", today() - 392], ["raft", "Life raft service", 1095, "days", today() - 540], ["fire", "Fire extinguishers", 365, "days", today() - 86], ["seacock", "Seacocks and hoses", 180, "days", today() - 71]]) },
];
export const left = (g, it) => (it.unit === "days" ? n(it.last) + it.every - today() : n(it.last) + it.every - n(g.hours));
export const level = (g, it) => { const x = left(g, it); return x < 0 ? "alert" : x <= (it.unit === "days" ? Math.min(14, it.every * 0.2) : 20) ? "watch" : "ok"; };
const worst = (id) => () => { const g = GEAR.find((x) => x.id === id), l = g.items.map((i) => level(g, i)); return l.includes("alert") ? "alert" : l.includes("watch") ? "watch" : "ok"; };
set("demo.service_undo", "");

// weather that is always "this week"
const tides = [], TT = [[3.9, "High", 2.3], [10.4, "Low", 0.5], [14.6, "High", 1.2], [20.9, "Low", -0.3]];
for (let d = -1; d < 4; d++) for (const [h, type, ft] of TT) { const t = day0 + d * DAY + (h + d * 0.8) * 36e5; tides.push({ t: iso(t) + " " + new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: HST }), when: wd(t) + " " + clock(t), type, ft: +(ft + d * 0.1).toFixed(1) }); }
set("sensor.bamboo_next_tide", "ok", { tides });
const W = ["all day (3–10 kn)", "morning to midday (2–9 kn)", "morning (4–11 kn)", "all day (3–8 kn)", "morning to afternoon (3–11 kn)", "midday to evening (5–12 kn)", "morning (6–12 kn)"], SA = ["midday to evening (12–17 kn)", "afternoon to evening (13–19 kn)", "morning to midday (11–16 kn)", "", "afternoon (12–14 kn)", "all day (13–20 kn)", "midday to evening (14–21 kn)"];
set("sensor.bamboo_outlook", "ok", { auau: true, updated: new Date().toISOString(), days: W.map((w, i) => { const t = day0 + i * DAY + 432e5; return { name: wd(t) + " " + iso(t).slice(5).replace("-", "/"), date: iso(t), whale: true, whale_txt: w, sail: !!SA[i], sail_txt: SA[i], whale_a: i !== 3, whale_a_txt: i === 3 ? "" : W[(i + 2) % 7], sail_a: i !== 4, sail_a_txt: i === 4 ? "" : SA[(i + 1) % 7] || "midday (12–15 kn)", anchor: true }; }) });
set("sensor.bamboo_marine_alerts", 0, { alerts: [] }); set("input_select.bamboo_storm_watch", "Clear"); set("input_text.bamboo_storm_watch_summary", "Clear: nothing expected");
const sr = day0 + 6.9 * 36e5, ss = day0 + 17.9 * 36e5, up = now() > sr && now() < ss; set("sun.sun", up ? "above_horizon" : "below_horizon", { next_rising: new Date(now() < sr ? sr : sr + DAY).toISOString(), next_setting: new Date(now() < ss ? ss : ss + DAY).toISOString() });
set("sensor.bamboo_recent_ratings", "ok", { ratings: [{ t: new Date(day0 - DAY + 17 * 36e5).toISOString(), who: "Skipper", activity: "sailing", rating: 5 }, { t: new Date(day0 - 3 * DAY + 11 * 36e5).toISOString(), who: "Crew", activity: "whale watching", rating: 4 }, { t: new Date(day0 - 6 * DAY + 15 * 36e5).toISOString(), who: "Skipper", activity: "anchoring", rating: 3 }] });
set("sensor.bamboo_analysis_daily", "ok", { message: `Best sailing: ${wd(day0 + DAY + 432e5)} afternoon, 13 to 19 kn. Calm mornings most of the week for whales.`, report: "## This week\n- **Sailing:** afternoons fill in from the northeast\n- **Whales:** mornings are lightest\n- **Anchorage:** comfortable every night" });
const ago = (h) => new Date(now() - h * 36e5).toISOString();

function anchorTo(on) { set("device_tracker.boat_location", on ? "anchored" : "not_anchored", { latitude: anchor.la, longitude: anchor.lo }); set("zone.anchor_zone", 0, { latitude: anchor.la, longitude: anchor.lo, radius: n("number.anchor_zone_radius"), passive: !on }); }
anchorTo(true);
export const trail = [];
const rollAt = (ms) => { const t = ms / 1000; return 0.62 + (1.5 + 0.7 * Math.sin(t / 19)) * Math.sin((t * 6.283) / 6.2) + 0.25 * Math.sin(t * 2.3); };
const pitchAt = (ms) => { const t = ms / 1000; return -1.6 + (2.1 + 0.8 * Math.sin(t / 23)) * Math.sin((t * 6.283) / 4.8 + 1) + 0.2 * Math.sin(t * 2.9); };
const posAt = (ms) => { const t = ms / 1000, sw = Math.sin(t / 75) * 24 + Math.sin(t / 1900) * 26, b = ((225 + sw) * Math.PI) / 180, r = 21 + Math.sin(t / 50) * 2.5 + Math.sin(t / 2500) * 4; return [anchor.la + (r * Math.cos(b)) / 111320, anchor.lo + (r * Math.sin(b)) / (111320 * Math.cos(0.3655)), sw]; };
set("sensor.bamboo_position_source", "Bamboo Motion"); set("binary_sensor.bamboo_motion_gps_fix", "on"); set("binary_sensor.starlink_connectivity", "on"); set("notify.demo_phone", new Date(now() - 5 * 36e5).toISOString()); S["automation.boat_anchor_alarm"].attributes = { last_triggered: new Date(now() - 9 * 864e5).toISOString() };
function tick() {
  set("sensor.bamboo_motion_pitch", pitchAt(now()).toFixed(2)); put("sensor.bamboo_", { motion_trim: -1.6, motion_pitch_amplitude: (2.2 + 0.8 * Math.sin(now() / 23000)).toFixed(1) });
  set("sensor.bamboo_motion_roll", rollAt(now()).toFixed(2)); put("sensor.bamboo_", { motion_roll_period: 6.2, motion_roll_amplitude: (1.6 + 0.7 * Math.sin(now() / 19000)).toFixed(1) });
  const t = (now() - t0) / 1000, w = Math.sin(t / 7) + Math.sin(t / 3.1) * 0.4, wind = 9.4 + w * 1.3;
  if (page === "sailing") { // underway
    const hd = 212 + Math.sin(t / 5) * 2.2; put("sensor.bamboo_", { nmea2000_130306_wind_speed_knots: (16.5 + w * 1.4).toFixed(1), nmea2000_130306_wind_angle_degrees: (312 + Math.sin(t / 4) * 5).toFixed(0), wind_apparent_speed: (16.5 + w * 1.4).toFixed(1), wind_apparent_angle: (312 + Math.sin(t / 4) * 5).toFixed(0), nmea2000_127250_heading_degrees: hd.toFixed(1), sog: (7.6 + w * 0.3).toFixed(1), cog: (hd + 3).toFixed(0), depth_feet: 212, nmea2000_127245_position: (Math.sin(t / 3) * 0.06).toFixed(3) });
  } else {
    const [la, lo, sw] = posAt(now());
    const at = S["device_tracker.boat_location"].state; set("device_tracker.boat_location", at, { latitude: la, longitude: lo }); put("sensor.bamboo_", { position_latitude: la.toFixed(6), position_longitude: lo.toFixed(6), motion_gps_latitude: la.toFixed(6), motion_gps_longitude: lo.toFixed(6), motion_gps_speed: 0.1, motion_gps_hdop: 0.5, motion_gps_satellites: 31 }); trail.push([la, lo]); if (trail.length > 90) trail.shift();
    put("sensor.bamboo_", { nmea2000_130306_wind_speed_knots: wind.toFixed(1), nmea2000_130306_wind_angle_degrees: ((360 + Math.cos(t / 16) * 9) % 360).toFixed(0), nmea2000_127250_heading_degrees: (45 + sw).toFixed(0), sog: 0.1, cog: 60, depth_feet: (31 + Math.sin(t / 9) * 0.5).toFixed(1), true_wind_speed: wind.toFixed(1), wind_true_speed: wind.toFixed(1), wind_true_direction: 45, wind_apparent_speed: wind.toFixed(1), wind_apparent_angle: ((360 + Math.cos(t / 16) * 9) % 360).toFixed(0) });
  }
  const s6 = 390 + Math.sin(t / 13) * 25, s4 = 250 + Math.sin(t / 9) * 18, on = S["binary_sensor.onan_generator_running"].state === "on", wm = on && now() - gen > 9000, g = on ? (wm ? 3000 : 1900) : 0, ac = 90 + (Math.sin(t / 8) > 0.6 ? 60 : 0) + (wm ? 1100 : 0), dc = 240 + Math.sin(t / 6) * 14, bat = s6 + s4 + g - ac - dc;
  put("sensor.", { "600w_tex_solar_power": s6.toFixed(0), "400w_tex_solar_power": s4.toFixed(0), solar_power: (s6 + s4).toFixed(0), boat_ac_load_power: ac, boat_dc_load_power: dc.toFixed(0), boat_load_power: (ac + dc).toFixed(0), house_battery_power: bat.toFixed(0), sp04s060l4s250a1_power: (bat * 0.51).toFixed(0), sp04s060l4s250a2_power: (bat * 0.49).toFixed(0), victron_mk3_ac_input_power: g, victron_mk3_battery_power: on ? g - ac : -ac });
  put("sensor.", { watermaker_flow: wm ? (28 + Math.sin(t / 5) * 0.6).toFixed(1) : 0, watermaker_pressure: wm ? (805 + Math.sin(t / 3) * 6).toFixed(0) : 0, watermaker_salt: (268 + (wm ? Math.sin(t / 7) * 9 : 0)).toFixed(0), watermaker_hours: (n("sensor.watermaker_hours") + (wm ? 1 / 3600 : 0)).toFixed(4), fresh_water_tank: Math.min(98, n("sensor.fresh_water_tank") + (wm ? 0.004 : -0.00002)).toFixed(5), chain_out: S["device_tracker.boat_location"].state === "anchored" ? 150 : 0 });
  if (on) { const m = Math.floor((now() - gen) / 6e4); set("sensor.onan_generator_run_time", m ? m + " min" : "Just started"); }
}
export const demoSay = (m) => say(m); const say = (m) => dispatchEvent(new CustomEvent("demo-say", { detail: m }));
export const hass = () => ({ states: { ...S }, user: { id: "demo", name: "Demo" }, callService, callWS });
const push = () => dispatchEvent(new CustomEvent("demo-tick"));
export const setPage = (p) => { page = p; trail.length = p === "anchor" ? trail.length : 0; tick(); };
export const start = () => { for (let i = 80; i > 0; i--) { t0 = now() - (400 - i) * 1000; tick(); } setInterval(() => { tick(); push(); }, 1000); };
async function callService(d, s, x = {}) {
  const e = x.entity_id;
  if (s === "set_value") { set(e, x.value); if (e === "number.anchor_zone_radius") anchorTo(S["device_tracker.boat_location"].state === "anchored"); due(); }
  else if (s === "turn_on" || s === "turn_off") set(e, s === "turn_on" ? "on" : "off");
  else if (d === "select") set(e, x.option);
  else if (d === "button") {
    if (/start/.test(e)) setTimeout(() => { gen = now(); set("binary_sensor.onan_generator_running", "on"); set("timer.onan_remote_run", "active", { finishes_at: new Date(now() + n("input_number.onan_remote_run_limit") * 36e5).toISOString() }); set("sensor.onan_generator_last_event", "Running"); tick(); push(); }, 2600);
    else if (/generator_stop/.test(e)) { set("binary_sensor.onan_generator_running", "off"); set("sensor.onan_generator_run_time", "Off"); set("timer.onan_remote_run", "idle"); set("sensor.onan_generator_last_event", "Stopped"); }
    else { const m = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[e.split("_").pop()]; if (m) dispatchEvent(new CustomEvent("demo-nudge", { detail: m })); }
  }
  else if (d === "smart_anchor") { if (s === "drop_anchor") { const a = S["device_tracker.boat_location"].attributes; anchor = { la: a.latitude + 0.00012, lo: a.longitude + 0.00012 }; trail.length = 0; anchorTo(true); } else if (s === "lift_anchor") anchorTo(false); else { set("number.anchor_zone_radius", 24); anchorTo(true); } }
  else if (s === "onan_log_service") { const v = SVC[x.item], k = `input_number.onan_last_${v[1]}_hours`, h = n("input_number.onan_generator_hours"); set("input_text.onan_service_undo", `${k}|${n(k)}|${v[3]}|${h}`); set(k, h); due(); }
  else if (s === "onan_undo_service") { const u = S["input_text.onan_service_undo"].state.split("|"); if (u.length === 4) { set(u[0], u[1]); set("input_text.onan_service_undo", ""); due(); } }
  else if (s === "demo_log_service") { const [a, b] = x.item.split("/"), g = GEAR.find((q) => q.id === a), it = g.items.find((q) => q.k === b), v = it.unit === "days" ? today() : n(g.hours); set("demo.service_undo", `${it.last}|${n(it.last)}|${g.name} ${it.n.toLowerCase()}|${it.unit === "days" ? "recorded today" : "at " + v.toFixed(1) + " h"}`); set(it.last, v); due(); }
  else if (s === "demo_undo_service") { const u = S["demo.service_undo"].state.split("|"); if (u.length === 4) { set(u[0], u[1]); set("demo.service_undo", ""); due(); } }
  else if (d === "input_button") say("On the boat, this asks what you were doing and how the conditions felt, then learns from it.");
  else if (d === "rest_command") say("On the boat, this puts the mast camera on the helm chartplotter.");
  tick(); setTimeout(push, 60);
}

// Systems: where each icon sits, how it is judged, and what its page shows
const val = (k, u = "", f = 0) => (s) => (Number.isFinite(parseFloat(s[k]?.state)) ? parseFloat(s[k].state).toFixed(f) + u : s[k]?.state || "--"), ok = () => "ok", none = () => "none";
const num = (s, k) => parseFloat(s[k].state), hm = (h) => clock(t0 - h * 36e5), scope = (s) => num(s, "sensor.chain_out") / (num(s, "sensor.bamboo_depth_feet") + 5);
const warm = Array.from({ length: 81 }, (_, i) => (i < 64 ? 176 - 94 * Math.exp(-i / 8) + Math.sin(i * 1.3) * 0.8 : 176 - (i - 64) * 1.6)), DAYS = Array.from({ length: 7 }, (_, i) => wd(day0 - (6 - i) * DAY + 432e5));
const bilge = (runs, last, secs) => [["rows", "", [["Pump", () => "Off, ready"], ["Water in the bilge", () => "Dry"], ["Runs today", () => String(runs[6])], ["Last run", () => last + ", " + secs + " seconds"]]], ["bars", "Pump runs, 7 days", runs, "runs"], ["text", "Warns if the pump runs more often than usual, runs too long, or the water keeps rising."]];
const wave = (a, b, c = 1, noise = 0.06) => Array.from({ length: 73 }, (_, i) => a + b * Math.sin(i / 11.5 * c) + b * noise * 8 * Math.sin(i * 2.7) * Math.sin(i * 0.9)), sunny = (p) => Array.from({ length: 97 }, (_, i) => { const h = (i / 2) % 24, x = Math.sin(((h - 6.5) / 11.5) * Math.PI); return h > 6.5 && h < 18 ? p * x * (0.9 + 0.1 * Math.sin(i * 1.7)) : 0; }), tank = (e, r) => Array.from({ length: 49 }, (_, i) => e - r * (1 - Math.floor(i / 7) / 6));
const engine = (v, h, oil, id) => [["rows", "", [["Status", () => "Off, ready"], ["Coolant", () => "82 °F"], ["Oil pressure, last run", () => oil + " psi"], ["Engine hours", val(h, " h", 1)], ["Start battery", val(v, " V", 2)], ["Last run", () => wd(now() - DAY) + ", 1 h 20 min"]]], ["service", id], ["chart", "Coolant temperature, last run", warm, "°F"], ["chart", "Start battery, 7 days", wave(12.8, 0.12, 2.2), "V"]];
const array = (k, m) => [["rows", "", [["Now", val(k, " W")], ["Array size", () => m + " W"], ["Made today", () => (m * 0.0042).toFixed(1) + " kWh"]]], ["chart", "Last 48 hours", sunny(m * 0.72), "W"]];
const D = {
  anchor: ["Anchor & windlass", [["rows", "", [["Chain out", val("sensor.chain_out", " ft")], ["Depth", val("sensor.bamboo_depth_feet", " ft")], ["Scope", (s) => (num(s, "sensor.chain_out") ? scope(s).toFixed(1) + " to 1" : "Anchor up")], ["Enough for the wind?", (s) => (num(s, "sensor.chain_out") ? (scope(s) >= 3.5 ? "Yes" : "Let out more") : "Anchor up")], ["Windlass", () => "Ready"]]], ["service", "boat", "windlass"], ["chart", "Chain out, last drop", [0, 0, 12, 26, 38, 52, 66, 80, 80, 80, 96, 112, 128, 142, 150, 150, 150, 150], "ft"], ["text", "Counts the chain as it runs over the windlass. Scope is chain out compared with the depth plus the height of the bow."]]], watermaker: ["Watermaker", [["rows", "", [["Status", (s) => (num(s, "sensor.watermaker_flow") ? "Making water" : "Ready, needs the generator")], ["Flow", (s) => num(s, "sensor.watermaker_flow").toFixed(1) + " gal/h"], ["Salt in the water made", val("sensor.watermaker_salt", " ppm")], ["Membrane pressure", val("sensor.watermaker_pressure", " psi")], ["Hours run", val("sensor.watermaker_hours", " h", 1)]]], ["service", "water"], ["bars", "Water made, 7 days", [42, 0, 56, 28, 0, 49, 35], "gal"], ["text", "Start the generator and the watermaker comes on a few seconds later. Fresh is under 500 ppm."]]], water: ["Fresh water", [["gauge", "sensor.fresh_water_tank"], ["rows", "", [["In the tank", (s) => Math.round(num(s, "sensor.fresh_water_tank") * 2.1) + " gal"], ["Used today", () => "19 gal"], ["Lasts about", (s) => Math.floor((num(s, "sensor.fresh_water_tank") * 2.1) / 27) + " days"]]], ["chart", "Last 7 days", [71, 66, 61, 81, 76, 70, 64, 59, 85, 80, 75, 70, 65, 60, 82, 78, 72, 67, 64], "%"]]], generator: ["Generator", [["x"], ["x"], ["text", "Turns amber when a service is 20 hours away, red when it is overdue."]]],
  "holding-port-fwd": ["Port forward holding", [["gauge", "sensor.port_forward_holding_tank"], ["chart", "Last 24 hours", tank(41, 12), "%"]]], "holding-port-aft": ["Port aft holding", [["gauge", "sensor.port_aft_holding_tank"], ["chart", "Last 24 hours", tank(81, 16), "%"], ["text", "Amber from 75 percent, red from 90. Time to plan a pump-out."]]], "holding-master": ["Master holding", [["gauge", "sensor.master_holding_tank"], ["chart", "Last 24 hours", tank(22, 9), "%"]]],
  battery: ["House batteries", [["rows", "", [["Charge", val("sensor.house_battery_soc", "%")], ["Power", val("sensor.house_battery_power", " W")], ["Voltage", () => "26.6 V"], ["Lasts the night?", () => "Yes, about 61% by sunrise"]]], ["chart", "State of charge, 24 hours", wave(72, 13, 0.75, 0), "%"]]],
  "bilge-port": ["Port hull bilge", bilge([1, 0, 1, 1, 0, 1, 1], hm(5.4), 7)], "bilge-stbd": ["Starboard hull bilge", bilge([0, 1, 1, 0, 1, 0, 1], hm(3.9), 6)], "bilge-port-er": ["Port engine room bilge", bilge([1, 1, 2, 1, 1, 2, 1], hm(4.7), 9)], "bilge-stbd-er": ["Starboard engine room bilge", bilge([1, 2, 1, 1, 1, 1, 1], hm(2.2), 8)],
  "solar-600": ["600 W solar", array("sensor.600w_tex_solar_power", 600)], "solar-400": ["400 W solar", array("sensor.400w_tex_solar_power", 400)], fuel: ["Diesel", [["gauge", "sensor.fuel_tank"], ["rows", "", [["In the tank", (s) => Math.round(num(s, "sensor.fuel_tank") * 1.24) + " gal"], ["Generator use", () => "0.6 gal/h"], ["Range on one engine", (s) => Math.round((num(s, "sensor.fuel_tank") * 1.24 * 5.6) / 10) * 10 + " nm"]]], ["chart", "Last 30 days", [96, 95, 93, 92, 92, 90, 87, 86, 85, 85, 83, 80, 79, 78, 78, 76, 74, 73, 72, 71], "%"]]], shore: ["AC input", [["rows", "", [["Now", val("sensor.victron_mk3_ac_input_power", " W")], ["Source", (s) => (s["binary_sensor.onan_generator_running"].state === "on" ? "Generator" : "None")]]]]],
  "engine-port": ["Port engine", engine("sensor.port_start_battery", "sensor.port_engine_hours", 52, "port")], "engine-stbd": ["Starboard engine", engine("sensor.starboard_start_battery", "sensor.starboard_engine_hours", 54, "stbd")], comms: ["Comms & cameras", [["rows", "Satellite internet", [["Status", () => "Connected"], ["Download", () => "164 Mbps"], ["Latency", () => "38 ms"]]], ["chart", "Latency, 24 hours", wave(39, 5, 3), "ms"], ["rows", "Devices", [["Mast camera", () => "Online"], ["Helm screen", () => "Online"]]]]],
  instruments: ["Instruments", [["rows", "Instruments", [["Wind", val("sensor.bamboo_nmea2000_130306_wind_speed_knots", " kn", 1)], ["Heading", val("sensor.bamboo_nmea2000_127250_heading_degrees", "°")], ["Depth", val("sensor.bamboo_depth_feet", " ft", 1)], ["GPS", val("sensor.bamboo_motion_gps_satellites", " satellites")], ["Autopilot", () => "Standby"]]], ["chart", "Wind, 6 hours", wave(10, 2.6, 1.6), "kn"], ["chart", "Depth, 6 hours", wave(31, 1.4, 1), "ft"]]],
};
const EL = `Anchor & windlass|anchor|43|22|anchor|1
Watermaker|water-pump|57|22|watermaker|w
Fresh water|water|43|30|water|1
Generator|generator-stationary|57|30|generator|g
Port forward holding|toilet|9.3|39.2|holding-port-fwd|1
Master holding|toilet|89.5|39|holding-master|1
Port hull bilge|waves-arrow-up|9.1|50.5|bilge-port|1
Starboard hull bilge|waves-arrow-up|91.4|50.5|bilge-stbd|1
Port aft holding|toilet|8.2|61.7|holding-port-aft|a
600 W solar (top 3 panels)|solar-power-variant|24|68.6|solar-600|1
400 W solar (aft 2 panels)|solar-power-variant|49.7|87.3|solar-400|1
Diesel|gas-station|23.3|78.5|fuel|1
AC input (shore or generator)|power-plug|76.5|79.5|shore|1
Port engine|engine|13.1|85.5|engine-port|p
Comms & cameras|access-point-network|26.6|85.5|comms|1
House batteries|car-battery|72.7|85.5|battery|1
Starboard engine|engine|87.4|85.7|engine-stbd|s
Port engine room bilge|waves-arrow-up|15.6|93.4|bilge-port-er|1
Starboard engine room bilge|waves-arrow-up|84.4|93.7|bilge-stbd-er|1
Wind (masthead)|weather-windy|50.4|36.4|instruments|1|s
GPS|crosshairs-gps|66|53|instruments|1|s
Compass / heading|compass-outline|73.5|53|instruments|1|s
Depth|wave|66|57.5|instruments|1|s
Autopilot|steering|73.5|57.5|instruments|1|s`.split("\n").map((l) => l.split("|"));
const HF = { 0: none, 1: ok, p: worst("port"), s: worst("stbd"), w: worst("water"), a: (s) => { const v = parseFloat(s["sensor.port_aft_holding_tank"].state); return v >= 90 ? "alert" : v >= 75 ? "watch" : "ok"; }, g: (s) => { const m = Math.min(...Object.values(SVC).map((v) => parseFloat(s[`sensor.onan_${v[0]}_due_in`].state))); return m < 0 ? "alert" : m <= 20 ? "watch" : "ok"; } };
const SYS = { views: [{ path: "systems", cards: [{ type: "picture-elements", elements: EL.map(([name, icon, x, y, p, h, s]) => ({ name, icon: "mdi:" + icon, variables: { health: "demo", fn: HF[h] }, tap_action: { navigation_path: "/" + p }, style: { left: x + "%", top: y + "%", width: s ? "6.3%" : "9.5%" } })) }] }, ...Object.entries(D).map(([path, [title, c]]) => ({ path, title, cards: c.map((k, i) => (k[0] === "gauge" ? { type: "gauge", entity: k[1] } : k[0] === "x" ? { type: "entities" } : { type: "demo", p: path, i })) }))] };
async function callWS(m) {
  if (m.type === "lovelace/config") return m.url_path === "boat-systems" ? SYS : { views: [{ cards: [{ type: "custom:map-card" }] }] };
  // made-up wind: light mornings, trade winds after noon
  const blow = (t, f) => { const h = ((t - day0) / 36e5 + 2400) % 24, d = Math.floor((t - day0) / DAY); return Math.max(1, 6 + 2 * Math.sin(d * 2.3) + 7 * Math.max(0, Math.sin(((h - 9) / 11) * Math.PI)) + Math.sin(t / 7e5) * 1.1 + Math.sin(t / 2.3e5) * 0.8 + (f ? Math.sin(t / 4.1e4) * 0.9 : 0)); }, W0 = "sensor.bamboo_true_wind_speed";
  if (m.type === "history/history_during_period" && /position/.test(m.entity_ids[0])) { const o = {}; m.entity_ids.forEach((id) => { o[id] = []; for (let t = +new Date(m.start_time); t < now() - 1000; t += 15e3) o[id].push({ s: posAt(t)[/lon/.test(id) ? 1 : 0].toFixed(6), lu: t / 1000 }); }); return o; }
  if (m.type === "history/history_during_period" && /zone/.test(m.entity_ids[0])) return {};
  if (m.type === "history/history_during_period" && /motion/.test(m.entity_ids[0])) { const o = {}; for (const id of m.entity_ids) { o[id] = []; for (let t = +new Date(m.start_time); t < now() - 500; t += 1000) o[id].push({ s: (/pitch/.test(id) ? pitchAt : rollAt)(t).toFixed(2), lu: t / 1000 }); } return o; }
  if (m.type === "history/history_during_period") { const l = []; for (let t = +new Date(m.start_time); t < now(); t += 15e3) l.push({ s: blow(t, 1).toFixed(1), lu: t / 1000 }); return { [W0]: l }; }
  if (m.statistic_ids.includes(W0)) { const st = m.period === "hour" ? 36e5 : 3e5, l = []; for (let t = Math.ceil(+new Date(m.start_time) / st) * st; t < now() - st; t += st) { const v = blow(t + st / 2); l.push({ start: t, mean: v, max: v * 1.25 + 1 + Math.sin(t / 9e5) }); } return { [W0]: l }; }
  const o = {}; m.statistic_ids.forEach((id, k) => (o[id] = Array.from({ length: 720 }, (_, j) => { const h = j % 24, run = j % 168 > 80 && j % 168 < 84; return { start: now() - 30 * DAY + j * 36e5, mean: 12.86 - k * 0.12 - 0.05 * Math.sin((h / 24) * 6.28) + (run ? 1.05 : 0), min: 12.8 - k * 0.12 - (j % 168 === 80 ? 1.5 : 0) }; }))); return o;
}

// the few cards Home Assistant itself would draw
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
class DemoCard extends HTMLElement {
  setConfig(c) { this.d = D[c.p][1][c.i]; this.style.cssText = "display:block;background:var(--ha-card-background);box-shadow:var(--ha-card-box-shadow);border-radius:var(--ha-card-border-radius);padding:18px"; }
  set hass(h) {
    const [k, a, b, u] = this.d;
    if (k === "text") { if (!this.f) { this.f = 1; this.textContent = a; this.style.color = "var(--secondary-text-color)"; } return; }
    if (k === "chart") { if (this.f) return; this.f = 1; const lo = Math.min(...b), hi = Math.max(...b), y = (v) => 88 - ((v - lo) / (hi - lo || 1)) * 76, p = b.map((v, i) => (i ? "L" : "M") + ((i / (b.length - 1)) * 300).toFixed(1) + " " + y(v).toFixed(1)).join(""); this.innerHTML = `<b>${esc(a)}</b><svg viewBox="0 0 300 100" preserveAspectRatio="none" style="display:block;width:100%;height:120px;margin:12px 0 6px"><path d="${p}V100H0Z" fill="var(--primary-color)" opacity=".16"/><path d="${p}" fill="none" stroke="var(--primary-color)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><div style="display:flex;justify-content:space-between;color:var(--secondary-text-color);font-size:14px"><span>Low ${lo.toFixed(hi - lo < 3 ? 1 : 0)} ${u}</span><span>High ${hi.toFixed(hi - lo < 3 ? 1 : 0)} ${u}</span></div>`; return; }
    if (k === "service") { const g = GEAR.find((x) => x.id === a), l = b ? g.items.filter((i) => i.k === b) : g.items, t = `<b style="display:block;margin-bottom:16px">Service</b><div class="rings">${l.map((i) => `<div><div class="ring">${globalThis.BambooRing(g, i)}</div><p style="margin:0">${esc(i.n)}</p></div>`).join("")}</div><button class="pill up" data-more="script.log_service/${a}" style="margin-top:20px;min-height:54px;font-size:16px">Open service log</button>`; if (this.f !== t) { this.f = t; this.innerHTML = t; } return; }
    if (k === "bars") { if (this.f) return; this.f = 1; const m = Math.max(...b, 1); this.innerHTML = `<b>${esc(a)}</b><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;margin-top:14px;text-align:center;font-size:14px">${b.map((v, i) => `<div style="display:grid;gap:6px"><div style="height:92px;display:flex;align-items:flex-end"><div style="width:100%;height:${Math.max(3, (v / m) * 100)}%;border-radius:7px;background:var(--primary-color);opacity:${v ? 1 : 0.25}"></div></div><b>${v}</b><span style="color:var(--secondary-text-color)">${esc(DAYS[i])}</span></div>`).join("")}</div>`; return; }
    const r = (a ? `<b style="display:block;margin-bottom:6px">${esc(a)}</b>` : "") + b.map(([l, f], i) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;${i ? "border-top:1px solid var(--divider-color)" : ""}"><span style="color:var(--secondary-text-color)">${esc(l)}</span><b style="text-align:right">${esc(f(h.states))}</b></div>`).join(""); if (this.f !== r) { this.f = r; this.innerHTML = r; }
  }
}
customElements.define("demo-card", DemoCard);
class DemoAnchor extends HTMLElement {
  setConfig() { this.z = 1; this.style.cssText = "display:block;position:absolute;inset:0"; this.innerHTML = `<svg viewBox="-60 -60 120 120" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;background:#a9d2df" role="img" aria-label="Anchor map"><g fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".5"><path d="M-160 -60Q-60 -20 0 -58T160 -40"/><path d="M-160 40Q-70 70 10 44T160 66"/><path d="M-160 -8Q-80 20 -20 -2T160 12"/></g><circle id="z" fill="#7a9a5a" fill-opacity=".14" stroke="#e08a2b" stroke-width=".9"/><path id="t" fill="none" stroke="#f1df3f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><path id="c" stroke="#43505c" stroke-width=".5" stroke-dasharray="1.5 1.2"/><g id="b"><image href="boat.webp" x="-4" y="-7" width="8" height="14"/></g><g id="a"><circle r="2.6" fill="#171b2c"/><path d="M0 -1.5V1.5M-1.3 .4Q0 2 1.3 .4M-.7 -.6H.7" stroke="#fff" stroke-width=".4" fill="none"/></g></svg><div style="position:absolute;left:12px;top:12px;display:grid;border-radius:10px;overflow:hidden;box-shadow:0 1px 5px #0006"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button></div>`; this.querySelectorAll("button").forEach((b, i) => { b.style.cssText = `width:40px;height:40px;background:#fff;color:#222;font:600 22px system-ui;border:0;cursor:pointer;${i ? "border-top:1px solid #ccc" : ""}`; b.onclick = () => { this.z = Math.max(0.5, Math.min(2.5, this.z * (i ? 0.75 : 1.33))); this.draw(); }; }); }
  set hass(h) { this.h = h; this.draw(); }
  draw() {
    if (!this.h) return; const s = this.h.states, z = s["zone.anchor_zone"].attributes, b = s["device_tracker.boat_location"], q = (i) => this.querySelector("#" + i), M = (la, lo) => [(lo - z.longitude) * 111320 * Math.cos(0.3655), -(la - z.latitude) * 111320], on = b.state === "anchored", [x, y] = M(b.attributes.latitude, b.attributes.longitude), v = 60 / this.z;
    this.querySelector("svg").setAttribute("viewBox", `${-v} ${-v} ${2 * v} ${2 * v}`); q("z").setAttribute("r", z.radius); for (const i of ["z", "c", "a"]) q(i).style.display = on ? "" : "none"; q("t").setAttribute("d", trail.map((p, i) => (i ? "L" : "M") + M(...p).map((k) => k.toFixed(1)).join(" ")).join("")); q("c").setAttribute("d", `M0 0L${x} ${y}`); q("b").setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${s["sensor.bamboo_nmea2000_127250_heading_degrees"].state})`);
  }
}
customElements.define("demo-anchor", DemoAnchor);
const VIEW = { 10: [50, 60, 1.04], Forward: [50, 5, 1.9], "Port Hull": [4, 92, 2], "Starboard Hull": [96, 92, 2], "Forward Deck": [50, 100, 1.8], Port: [2, 30, 2.3], Starboard: [98, 30, 2.3], "Port Aft": [2, 5, 2.6], "Starboard Aft": [98, 5, 2.6] };
class DemoCam extends HTMLElement {
  setConfig() { this.style.cssText = "display:block;width:100%;height:100%;overflow:hidden"; this.innerHTML = '<img src="bows.jpg" alt="Sample view from the mast over the bows" style="transition:transform 1.4s cubic-bezier(.4,0,.2,1),filter .8s">'; this.x = 0; this.y = 0; this.on = (e) => { this.x = Math.max(-30, Math.min(30, this.x + e.detail[0] * 9)); this.y = Math.max(-30, Math.min(30, this.y + e.detail[1] * 9)); this.k = Math.max(this.k || 1, 1.5); this.go(); }; }
  connectedCallback() { addEventListener("demo-nudge", this.on); } disconnectedCallback() { removeEventListener("demo-nudge", this.on); }
  set hass(h) { this.h = h; const p = h.states["select.mast_camera_ptz_preset"]; if (this.p !== p) { this.p = p; this.x = this.y = this.k = 0; } this.go(); }
  go() { const s = this.h.states, v = VIEW[s["select.mast_camera_ptz_preset"].state] || VIEW[10], i = this.firstElementChild, m = s["select.mast_camera_day_night_mode"].state, z = Math.max(v[2], this.k || 0), c = (a) => Math.max(0, Math.min(100, a)); i.style.transformOrigin = `${c(v[0] + this.x)}% ${c(v[1] + this.y)}%`; i.style.transform = `scale(${z})`; i.style.filter = (m === "blackwhite" ? "grayscale(1) contrast(1.15) " : "") + (s["light.mast_camera_floodlight"].state === "on" ? "brightness(1.18)" : ""); }
}
customElements.define("demo-cam", DemoCam);
window.loadCardHelpers = async () => ({ createCardElement(c) { const e = document.createElement(c.type === "custom:map-card" ? "demo-anchor" : c.type === "picture-entity" ? "demo-cam" : "demo-card"); e.setConfig(c); return e; } });

// forecast for the map: the sample grid for Maui, a smooth trade-wind field elsewhere, breezier in the afternoon
const MAP = customElements.get("bamboo-conditions-map");
MAP.prototype.fetchSlot = async function (t) {
  const hr = (new Date(t || now()).getUTCHours() + 14) % 24, d = Math.floor(((+new Date(t || now())) - day0) / DAY), k = 0.72 + 0.3 * Math.max(0, Math.sin(((hr - 7) / 13) * Math.PI)) + 0.13 * Math.sin(d * 1.9), cells = [], g = window.WG[0], maui = this.region === "maui" || !this.region;
  if (maui) for (let i = 0; i < 21; i++) for (let j = 0; j < 30; j++) { const la = 20.506 + i * 0.036, lo = -157.12 + j * 0.04, a = Math.min(6, Math.round(i / 3)), b = Math.min(9, Math.round(j / 3)), h = g[1][a][b] / 10; cells.push({ i, j, la, lo, kn: g[0][i][j] * k, dir: g[2][a][b] * 10, h: h ? h * (0.55 + k * 0.35) : null, land: this.land(lo, la) }); }
  else { const B = { molokai: [-157.4, -156.56, 20.88, 21.32], oahu: [-158.4, -157.5, 21.18, 21.8], all: [-158.5, -155.7, 20.2, 21.9] }[this.region] || [-158.5, -155.7, 20.2, 21.9], ni = 24, nj = 32, dy = (B[3] - B[2]) / ni, dx = (B[1] - B[0]) / nj; for (let i = 0; i <= ni; i++) for (let j = 0; j <= nj; j++) { const la = B[2] + i * dy, lo = B[0] + j * dx; let sh = 1; for (let s = 1; s < 9; s++) if (this.land(lo + s * 0.035, la + s * 0.018)) { sh = 0.3 + s * 0.06; break; } cells.push({ i, j, la, lo, kn: (17 + 4 * Math.sin(la * 9) + 3 * Math.cos(lo * 7)) * k * sh, dir: 62 + 12 * Math.sin(lo * 6), h: (sh < 1 ? 0.6 : 1.5) * (0.6 + k * 0.4), land: this.land(lo, la) }); } await new Promise((r) => setTimeout(r, 250)); return { cells, dlat: dy, dlon: dx }; }
  await new Promise((r) => setTimeout(r, 250)); return { cells, dlat: 0.036, dlon: 0.04 };
};
