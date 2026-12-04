/* hour.js: the mood follows the hour, as Salt QR's does (CLAUDE.md, rule 14). One file, no dependency, loaded in
 * the head so the first frame is right. It sets two attributes on <html>, and a theme-color meta's content where
 * there is one, and nothing else; the colours of every minute are generated and measured in scripts/build-tokens.mjs.
 * It does nothing unless an element carries data-amb-hour beside its data-mood (slate never turns), or where the
 * browser has no color-mix(), so print, a page with no script and an older browser show the mood written.
 *   data-amb-now    lagoon, flare or dusk at rest; "from to" in a blend: "dusk lagoon" from 05:00, "lagoon flare"
 *                   from 16:00, "flare dusk" from 19:00, each turn blended over the hour
 *   data-amb-turn   0 to 59, the minute into the blend; none at rest, and none under reduced motion, where the mood
 *                   turns at the blend's middle instead. On a page of more than 10,000 elements it steps every 5
 *                   minutes (0, 5 ... 55), so a step's restyle of the whole page comes 12 times in the hour, not 60
 * self.ambientHour() reads the clock again (Ambient.mood() calls it; the page's return to the front already does). */
(function () {
  "use strict";
  var TURNS = [[5, "dusk", "lagoon"], [16, "lagoon", "flare"], [19, "flare", "dusk"]], H = 3600000, MIN = 60000, DAY = 24 * H;
  var doc = document, root = doc.documentElement, timer = null;
  var reduced = self.matchMedia ? self.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var canMix = !!(self.CSS && CSS.supports && CSS.supports("color", "color-mix(in srgb, red 50%, blue)"));
  function run() {
    clearTimeout(timer);
    var el = canMix && doc.querySelector('[data-amb-hour]:not([data-mood="slate"])');
    if (!el) {
      root.removeAttribute("data-amb-now"); root.removeAttribute("data-amb-turn");
      if (!canMix) return;   // the hour's colours are all mixed: with no color-mix(), the mood written stands
      // none yet while the body is read: look again before each frame; once read, each minute while one is held at slate
      if (doc.readyState === "loading" && self.requestAnimationFrame) requestAnimationFrame(run);
      else if (doc.querySelector("[data-amb-hour]")) timer = setTimeout(run, MIN);
      return;
    }
    var d = new Date(), ms = ((d.getHours() * 60 + d.getMinutes()) * 60 + d.getSeconds()) * 1000 + d.getMilliseconds();
    var i = TURNS.length - 1;
    while (i >= 0 && TURNS[i][0] * H > ms) i--;
    var t = TURNS[i < 0 ? TURNS.length - 1 : i], into = (ms - t[0] * H + DAY) % DAY, now = t[2], turn = -1;
    var wait = (TURNS[(i + 1) % TURNS.length][0] * H - ms + DAY) % DAY || DAY;
    var step = doc.getElementsByTagName("*").length > 10000 ? 5 * MIN : MIN;   // every minute is measured, so any one is safe
    if (into < H && !reduced.matches) { now = t[1] + " " + t[2]; turn = Math.floor(into / step) * step / MIN; wait = step - ms % step; }
    else if (into < H / 2) { now = t[1]; wait = H / 2 - into; }
    root.setAttribute("data-amb-now", now);
    if (turn < 0) root.removeAttribute("data-amb-turn"); else root.setAttribute("data-amb-turn", String(turn));
    var meta = doc.querySelector('meta[name="theme-color"]'), base = meta ? getComputedStyle(el).getPropertyValue("--amb-base").trim() : "";
    var c = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/.exec(base);   // a mixed colour computes to color(srgb r g b), 0 to 1
    if (c) base = "rgb(" + [c[1], c[2], c[3]].map(function (v) { return Math.round(v * 255); }).join(", ") + ")";
    if (base) meta.setAttribute("content", base);
    timer = setTimeout(run, Math.min(wait, 5 * MIN));   // 5 minutes at most, so a clock moved or a laptop woken catches up
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", run);
  doc.addEventListener("visibilitychange", function () { if (doc.visibilityState === "visible") run(); });
  self.addEventListener("pageshow", run);
  self.addEventListener("focus", run);
  self.ambientHour = run;
  run();
})();
