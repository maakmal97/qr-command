/* Manage - the edit surface, behind Cloudflare Access.
 *
 * Two edits and no more: which accounts are shown, and the order the tiles stand in. Both are
 * one JSON value in KV, written through POST /api/state, which the Worker gates on the Access
 * token. The page itself decides nothing about who is here; if the token is missing the Worker
 * answers 401 and the page says so.
 *
 * The state written is COMPLETE: every account gets an explicit boolean, and the order names
 * every key. The phone treats a key the state names as overriding the bundle's flag, so a
 * complete state is what makes the bundle's flag irrelevant after the first save.
 */
(function () {
  "use strict";

  var CODES = self.QR_CODES || [];
  var elRows = document.getElementById("rows");
  var elSave = document.getElementById("save");
  var elSay = document.getElementById("say");
  var elWho = document.getElementById("who");
  var rows = [];
  var dirty = false;
  var ready = false;   // a read has succeeded; until then Save is shut and nothing can be posted

  function say(t) { elSay.textContent = t; }

  function setDirty(on) {
    dirty = on;
    elSave.disabled = !(on && ready);
    if (on) say("Unsaved changes");
  }

  function byKey(key) {
    for (var i = 0; i < CODES.length; i++) if (CODES[i].key === key) return CODES[i];
    return null;
  }

  function setRow(row, off) {
    row.classList.toggle("off", off);
    row.sw.setAttribute("aria-checked", String(!off));
    row.sub.textContent = off ? "Hidden" : "";
  }

  function move(row, delta) {
    var kids = Array.prototype.slice.call(elRows.children);
    var i = kids.indexOf(row), j = i + delta;
    if (j < 0 || j >= kids.length) return;
    elRows.insertBefore(row, delta < 0 ? kids[j] : kids[j].nextSibling);
    setDirty(true);
  }

  function build(state) {
    elRows.textContent = "";
    rows = [];
    // The state's order first, then anything it does not name in build order.
    var keys = state.order.slice();
    CODES.forEach(function (a) { if (keys.indexOf(a.key) < 0) keys.push(a.key); });
    keys.forEach(function (key) {
      var a = byKey(key);
      if (!a) return;
      var li = document.createElement("li");
      li.className = "row";
      li.dataset.key = key;
      li.style.setProperty("--dot", a.brand);
      // the public list's own title, so one account has one name on both pages
      var title = a.tag ? a.name : a.bank || a.name;

      var h = document.createElement("button");
      h.type = "button";
      h.className = "handle";
      h.setAttribute("aria-label", "Move " + title + ". Drag, or use the arrow keys.");
      h.textContent = "≡";

      var dot = document.createElement("span");
      dot.className = "rowdot";
      dot.setAttribute("aria-hidden", "true");

      var name = document.createElement("span");
      name.className = "rowname";
      name.textContent = title;

      // the state in a word under the name, only while it is off: a switch alone is a colour
      var sub = document.createElement("span");
      sub.className = "rowsub";
      name.appendChild(sub);
      li.sub = sub;

      var sw = document.createElement("button");
      sw.type = "button";
      sw.className = "switch";
      sw.setAttribute("role", "switch");
      sw.setAttribute("aria-label", "Show " + title);
      li.sw = sw;

      li.appendChild(h);
      li.appendChild(dot);
      li.appendChild(name);
      li.appendChild(sw);
      elRows.appendChild(li);
      rows.push(li);

      var off = Object.prototype.hasOwnProperty.call(state.maintenance, key)
        ? state.maintenance[key] === true
        : a.maintenance === true;
      setRow(li, off);

      sw.addEventListener("click", function () {
        setRow(li, !li.classList.contains("off"));
        setDirty(true);
      });
      h.addEventListener("keydown", function (e) {
        if (e.key === "ArrowUp") { e.preventDefault(); move(li, -1); h.focus(); }
        if (e.key === "ArrowDown") { e.preventDefault(); move(li, 1); h.focus(); }
      });
      drag(h, li);
    });
  }

  /* Drag by the handle. The row under the pointer is found by elementFromPoint, which works
   * under pointer capture, and the dragged row is moved before or after it depending on which
   * half of it the pointer is in. touch-action:none on the handle keeps the page from scrolling
   * instead. */
  function drag(h, li) {
    var on = false;
    h.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      on = true;
      li.classList.add("lift");
      h.setPointerCapture(e.pointerId);
    });
    h.addEventListener("pointermove", function (e) {
      if (!on) return;
      var over = document.elementFromPoint(e.clientX, e.clientY);
      var r = over && over.closest ? over.closest(".row") : null;
      if (!r || r === li) return;
      var rect = r.getBoundingClientRect();
      var before = e.clientY < rect.top + rect.height / 2;
      elRows.insertBefore(li, before ? r : r.nextSibling);
      setDirty(true);
    });
    var end = function () { on = false; li.classList.remove("lift"); };
    h.addEventListener("pointerup", end);
    h.addEventListener("pointercancel", end);
  }

  function collect() {
    var state = { maintenance: {}, order: [] };
    Array.prototype.forEach.call(elRows.children, function (li) {
      state.order.push(li.dataset.key);
      state.maintenance[li.dataset.key] = li.classList.contains("off");
    });
    return state;
  }

  function save() {
    if (!ready || !dirty) return;
    elSave.disabled = true;
    say("Saving");
    fetch("/api/state", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(collect()),
    })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
      .then(function (res) {
        if (res.status === 200 && res.body && res.body.ok) {
          setDirty(false);
          say("Saved. Live on the phone now.");
        } else if (res.status === 401) {
          elSave.disabled = false;
          say("Not signed in. Reload to sign in again.");
        } else {
          elSave.disabled = false;
          say("Not saved: " + ((res.body && res.body.error) || ("HTTP " + res.status)));
        }
      })
      .catch(function () { elSave.disabled = false; say("Not saved: no connection"); });
  }

  /* A state, the {} of an empty store (the first Save, so the build's flags are what is shown), or
   * null for anything else. */
  function clean(j) {
    if (!j || typeof j !== "object" || Array.isArray(j)) return null;
    var s = { maintenance: {}, order: [] };
    if (!Object.keys(j).length) return s;
    if (!j.maintenance || typeof j.maintenance !== "object" || Array.isArray(j.maintenance)) return null;
    for (var k in j.maintenance) if (typeof j.maintenance[k] === "boolean") s.maintenance[k] = j.maintenance[k];
    if (Array.isArray(j.order)) s.order = j.order.filter(function (k) { return typeof k === "string"; });
    return s;
  }

  elSave.addEventListener("click", save);
  window.addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  fetch("/api/me", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { elWho.textContent = j && j.ok ? j.email : "Not signed in"; })
    .catch(function () { elWho.textContent = ""; });

  /* NOTHING IS OFFERED UNTIL A READ HAS SUCCEEDED (27 Dec 2026). A Save writes every account, so one
   * made after a failed read wrote the build's flags over what was set here and lifted suspensions.
   * No list is drawn then either: the build's would be a picture of something that is not so.
   *
   * A DAMAGED stored value is the one failure a reload cannot cure and a Save can, so there Save
   * opens with every account hidden: a code comes back only where it is switched on by hand. */
  function mend() {
    var s = { maintenance: {}, order: [] };
    CODES.forEach(function (a) { s.maintenance[a.key] = true; });
    ready = true;
    build(s);
    setDirty(true);
    say("The saved settings are damaged, so every account is set to hidden here. Switch on the ones to show, then Save.");
  }

  fetch("/state.json", { cache: "no-store" })
    .then(function (r) {
      return r.json().then(function (j) {
        if (r.status === 500 && j && j.error === "damaged") return mend();
        var s = r.ok ? clean(j) : null;
        if (!s) throw new Error("not a state");
        ready = true;
        build(s);
      });
    })
    .catch(function () {
      ready = false;
      setDirty(false);
      elRows.textContent = "";
      say("The current settings could not be read. Reload this page before changing anything.");
    });
})();
