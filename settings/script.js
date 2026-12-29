(function () {
  "use strict";
  var KEY = "ob-settings";
  var CUBE_DEF = ["#f4f4f4", "#ec3030", "#52d467", "#f3ee1f", "#e89c1f", "#2b61ff"];
  var PYRA_DEF = ["#52d467", "#ec3030", "#2b61ff", "#f3ee1f"];
  var CUBE_FACES = ["Top", "Right", "Front", "Bottom", "Left", "Back"];
  var PYRA_FACES = ["Front", "Left", "Right", "Bottom"];
  var MIR = [
    ["Silver", "#c3c8d0"],
    ["Gold", "#d9b13b"],
    ["Blue", "#4d8fe8"],
    ["Green", "#43b86a"],
    ["Rose", "#e08aa0"],
    ["Black", "#4a4f58"],
  ];
  var DODE_DEF = ["#f4f4f4", "#52d467", "#ec3030", "#8b5cf6", "#f3ee1f", "#2b61ff", "#e89c1f", "#b7e36a", "#8a94a6", "#f59ac3", "#7fe3ff", "#7a4a28"];
  var DODE_FACES = ["U", "F", "R", "BR", "BL", "L", "DR", "DBR", "DB", "DBL", "DL", "D"];
  var FTO_DEF = ["#f4f4f4", "#ec3030", "#52d467", "#f3ee1f", "#e89c1f", "#2b61ff", "#8b5cf6", "#8a94a6"];
  var FTO_FACES = ["Top", "Front", "Right", "Back", "Left", "Bottom", "Back right", "Back left"];
  function defOf(k) {
    return k === "pyra" || k === "pmorph" || k === "mpyra" ? PYRA_DEF : k === "kilo" || k === "mega" || k === "skewbult" || k === "crystal" || k === "starminx" ? DODE_DEF : k === "fto" || k === "diamond" ? FTO_DEF : CUBE_DEF;
  }
  function facesOf(k) {
    return k === "pyra" || k === "pmorph" || k === "mpyra" ? PYRA_FACES : k === "kilo" || k === "mega" || k === "skewbult" || k === "crystal" || k === "starminx" ? DODE_FACES : k === "fto" || k === "diamond" ? FTO_FACES : CUBE_FACES;
  }
  var PUZZLES = [
    ["2", "2×2"],
    ["3", "3×3"],
    ["4", "4×4"],
    ["5", "5×5"],
    ["6", "6×6"],
    ["7", "7×7"],
    ["skewb", "Skewb"],
    ["pyra", "Pyraminx"],
    ["kilo", "Kilominx"],
    ["mega", "Megaminx"],
    ["fto", "FTO"],
    ["floppy", "Floppy Cube"],
    ["domino", "Domino Cube"],
    ["tower3", "2x2x3 Tower"],
    ["tower4", "2x2x4 Tower"],
    ["cuboid4", "3x3x4 Cuboid"],
    ["void", "Void Cube"],
    ["dino", "Dino Cube"],
    ["redi", "Redi Cube"],
    ["heli", "Helicopter Cube"],
    ["curvy", "Curvy Copter"],
    ["mpyra", "Master Pyraminx"],
    ["diamond", "Skewb Diamond"],
    ["pmorph", "Pyramorphix"],
    ["skewbult", "Skewb Ultimate"],
    ["crystal", "Pyraminx Crystal"],
    ["starminx", "Starminx"],
    ["ghost", "Ghost Cube"],
    ["picture", "Picture Cube"],
  ];
  var EXTRA = ["5", "6", "7", "kilo", "mega", "fto", "floppy", "domino", "tower3", "tower4", "cuboid4", "void", "ghost", "picture", "dino", "redi", "heli", "curvy", "slide", "hring", "clock", "mpyra", "diamond", "pmorph", "skewbult", "crystal", "starminx"];
  function extraLabel(n) {
    return /^\d$/.test(n) ? n + "×" + n : { kilo: "Kilominx", mega: "Megaminx", fto: "FTO", floppy: "Floppy Cube", domino: "Domino Cube", tower3: "2x2x3 Tower", tower4: "2x2x4 Tower", cuboid4: "3x3x4 Cuboid", void: "Void Cube", ghost: "Ghost Cube", picture: "Picture Cube", dino: "Dino Cube", redi: "Redi Cube", heli: "Helicopter Cube", curvy: "Curvy Copter", slide: "Sliding 15", hring: "Hungarian Rings", clock: "Rubik's Clock", mpyra: "Master Pyraminx", diamond: "Skewb Diamond", pmorph: "Pyramorphix", skewbult: "Skewb Ultimate", crystal: "Pyraminx Crystal", starminx: "Starminx" }[n];
  }
  var TABS = [
    ["2", "2×2"],
    ["4", "4×4"],
    ["mirror", "Mirror"],
    ["pyra", "Pyraminx"],
    ["skewb", "Skewb"],
    ["slide", "Sliding 15"],
    ["hring", "Hungarian Rings"],
    ["clock", "Rubik's Clock"],
    ["rem", "Rem-Level"],
  ];
  var DEFAULT_ACCENT = "#e89c1f";
  var $ = function (id) {
    return document.getElementById(id);
  };
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function lsGet(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  }
  function lsSet(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  }
  function lsDel(k) {
    try {
      localStorage.removeItem(k);
    } catch (e) {}
  }
  function isHex(x) {
    return /^#[0-9a-f]{6}$/i.test(x || "");
  }
  function darken(hex, k) {
    var n = parseInt(hex.slice(1), 16);
    var f = function (v) {
      return Math.round(v * (1 - k))
        .toString(16)
        .padStart(2, "0");
    };
    return "#" + f((n >> 16) & 255) + f((n >> 8) & 255) + f(n & 255);
  }
  function ink(hex) {
    var n = parseInt(hex.slice(1), 16);
    var l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    return l > 0.62 ? "#1c2b3f" : "#ffffff";
  }
  function setAccent(hex) {
    var s = document.documentElement.style;
    s.setProperty("--accent", hex);
    s.setProperty("--accent-d", darken(hex, 0.14));
    s.setProperty("--accent-ink", ink(hex));
  }
  function hsl(h, s, l) {
    s /= 100;
    l /= 100;
    var a = s * Math.min(l, 1 - l);
    var f = function (n) {
      var k = (n + h / 30) % 12;
      var c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(255 * c)
        .toString(16)
        .padStart(2, "0");
    };
    return "#" + f(0) + f(8) + f(4);
  }
  function systemTheme() {
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function saveCookieTheme(t) {
    try {
      document.cookie = "theme=" + t + "; max-age=31536000; path=/; SameSite=Lax";
    } catch (e) {}
    lsSet("theme", t);
  }
  function readSaved() {
    var s = {};
    try {
      s = JSON.parse(lsGet(KEY) || "{}") || {};
    } catch (e) {
      s = {};
    }
    var cookie = null;
    try {
      var m = document.cookie.match(/(?:^|; )theme=(light|dark)/);
      if (m) cookie = m[1];
    } catch (e) {}
    var d = {
      lang: s.lang || "en",
      theme: s.theme || cookie || "system",
      accent: isHex(lsGet("ob-accent")) ? lsGet("ob-accent").toLowerCase() : "",
      hide: { theme: false, accent: false, timer: false },
      tabs: {},
      show: {},
      colors: {},
      mirror: isHex(lsGet("ob-mirror")) ? lsGet("ob-mirror").toLowerCase() : MIR[0][1],
      instant: !!s.instant,
      speed: +s.speed > 0 ? +s.speed : 0.26,
      hold: typeof s.hold === "number" && s.hold >= 0 && s.hold <= 1 ? s.hold : 0.3,
      dragturn: s.dragturn !== false,
      sound: s.sound !== false,
      analytics: s.analytics !== false,
    };
    (s.hide || []).forEach(function (k) {
      d.hide[k] = true;
    });
    TABS.forEach(function (t) {
      d.tabs[t[0]] = (s.hideTabs || []).indexOf(t[0]) < 0;
    });
    EXTRA.forEach(function (n) {
      d.show[n] = (s.show || []).indexOf(n) >= 0;
    });
    PUZZLES.forEach(function (p) {
      var def = defOf(p[0]);
      var arr = null;
      try {
        arr = JSON.parse(lsGet("ob-pc-" + p[0]) || "null");
      } catch (e) {
        arr = null;
      }
      if (!Array.isArray(arr) || arr.length !== def.length || !arr.every(isHex)) arr = def.slice();
      d.colors[p[0]] = arr.map(function (x) {
        return x.toLowerCase();
      });
    });
    return d;
  }
  var D = readSaved();
  var base = JSON.stringify(D);
  var autosave = lsGet("ob-autosave") === "1";
  var app = $("app");
  var dialog = null;

  function dirty() {
    return JSON.stringify(D) !== base;
  }
  function refreshBar() {
    var on = dirty();
    $("apply").classList.toggle("dis", !on);
    $("discard").classList.toggle("dis", !on);
  }
  function preview() {
    setAccent(D.accent || DEFAULT_ACCENT);
    var t = D.theme === "system" ? systemTheme() : D.theme;
    document.documentElement.setAttribute("data-theme", t);
  }
  function change() {
    preview();
    refreshBar();
  }
  var GA_ID = "",
    gaReady = false;
  (function () {
    var s = {};
    try {
      s = JSON.parse(lsGet(KEY) || "{}") || {};
    } catch (e) {}
    if (!/^G-[A-Z0-9]{6,}$/.test(GA_ID) || s.analytics === false) return;
    gaReady = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
    var tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(tag);
  })();
  function track(out) {
    if (!gaReady) return;
    var prev = {};
    try {
      prev = JSON.parse(lsGet(KEY) || "{}") || {};
    } catch (e) {}
    Object.keys(out).forEach(function (k) {
      if (JSON.stringify(prev[k]) === JSON.stringify(out[k])) return;
      var v = Array.isArray(out[k]) ? "n=" + out[k].length : String(out[k]);
      window.gtag("event", "setting_change", { name: k, value: v.slice(0, 40) });
    });
  }
  function persist() {
    var old = readSaved();
    var hide = [];
    ["theme", "accent", "timer"].forEach(function (k) {
      if (D.hide[k]) hide.push(k);
    });
    var hideTabs = [];
    TABS.forEach(function (t) {
      if (!D.tabs[t[0]]) hideTabs.push(t[0]);
    });
    var show = EXTRA.filter(function (n) {
      return D.show[n];
    });
    var out = {
      lang: D.lang,
      theme: D.theme,
      hide: hide,
      hideTabs: hideTabs,
      show: show,
      instant: D.instant,
      speed: D.speed,
      hold: D.hold,
      dragturn: D.dragturn,
      sound: D.sound,
      analytics: D.analytics,
    };
    track(out);
    lsSet(KEY, JSON.stringify(out));
    if (D.accent) lsSet("ob-accent", D.accent);
    else lsDel("ob-accent");
    lsSet("ob-mirror", D.mirror);
    PUZZLES.forEach(function (p) {
      var def = defOf(p[0]);
      var same = D.colors[p[0]].every(function (c, i) {
        return c.toLowerCase() === def[i];
      });
      if (same) lsDel("ob-pc-" + p[0]);
      else lsSet("ob-pc-" + p[0], JSON.stringify(D.colors[p[0]]));
    });
    if (D.theme === "system") {
      try {
        document.cookie = "theme=; max-age=0; path=/; SameSite=Lax";
      } catch (e) {}
      lsDel("theme");
    } else saveCookieTheme(D.theme);
    base = JSON.stringify(D);
    refreshBar();
    return old.lang !== D.lang;
  }
  function apply() {
    var reload = persist();
    toast("Saved");
    if (reload) location.reload();
  }
  var toastTimer = 0;
  function toast(text) {
    var t = $("toast");
    if (!t) {
      t = el("div", "sp-toast");
      t.id = "toast";
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove("on");
    }, 1400);
  }
  function section(title, note) {
    var s = el("section", "sp-sec");
    s.appendChild(el("h2", "sec", title));
    if (note) s.appendChild(el("p", "sp-note", note));
    var card = el("div", "sp-card");
    s.appendChild(card);
    app.appendChild(s);
    return card;
  }
  function row(card, label, ctl) {
    var r = el("div", "sp-row");
    r.appendChild(el("span", "sp-lab", label));
    var c = el("div", "sp-ctl");
    c.appendChild(ctl);
    r.appendChild(c);
    card.appendChild(r);
    return r;
  }
  function seg(opts, val, cb) {
    var box = el("div", "seg");
    opts.forEach(function (o) {
      var b = el("button", o[0] === val ? "on" : "", o[1]);
      b.type = "button";
      b.onclick = function () {
        Array.prototype.forEach.call(box.children, function (x) {
          x.classList.toggle("on", x === b);
        });
        cb(o[0]);
      };
      box.appendChild(b);
    });
    return box;
  }
  function toggle(val, cb) {
    var b = el("button", "sw");
    b.type = "button";
    b.setAttribute("role", "switch");
    b.setAttribute("aria-checked", val ? "true" : "false");
    b.onclick = function () {
      var v = b.getAttribute("aria-checked") !== "true";
      b.setAttribute("aria-checked", v ? "true" : "false");
      cb(v);
    };
    return b;
  }
  function select(opts, val, cb) {
    var s = el("select", "inp sp-sel");
    opts.forEach(function (o) {
      var op = el("option", "", o[1]);
      op.value = o[0];
      if (o[0] === val) op.selected = true;
      s.appendChild(op);
    });
    s.onchange = function () {
      cb(s.value);
    };
    return s;
  }
  function colorInput(val, cb) {
    var i = document.createElement("input");
    i.type = "color";
    i.value = val;
    i.oninput = function () {
      cb(i.value.toLowerCase());
    };
    return i;
  }

  function build() {
    app.innerHTML = "";
    var g = section("General");
    row(
      g,
      "Language",
      select(window.OBI18N.langs, D.lang, function (v) {
        D.lang = v;
        change();
      }),
    );
    row(
      g,
      "Theme",
      seg(
        [
          ["light", "Light"],
          ["dark", "Dark"],
          ["system", "System"],
        ],
        D.theme,
        function (v) {
          D.theme = v;
          change();
        },
      ),
    );
    var a = section("Appearance");
    var sw = el("div", "sp-sw");
    var list = [DEFAULT_ACCENT];
    ["#52d467", "#ec3030", "#2b61ff", "#f4f4f4", "#f3ee1f"].forEach(function (x) {
      list.push(x);
    });
    [32, 58, 74].forEach(function (l) {
      for (var h = 0; h < 360; h += 30) list.push(hsl(h, l > 60 ? 80 : 70, l > 60 ? l : l));
    });
    ["#1c2b3f", "#4a5568", "#8a94a6", "#c3c8d0"].forEach(function (x) {
      list.push(x);
    });
    var custom = colorInput(D.accent || DEFAULT_ACCENT, function (v) {
      D.accent = v;
      mark();
      change();
    });
    function mark() {
      Array.prototype.forEach.call(sw.children, function (b) {
        b.classList.toggle("on", (D.accent || DEFAULT_ACCENT).toLowerCase() === b.dataset.c);
      });
    }
    list.forEach(function (c) {
      var b = el("button", "sp-chip");
      b.type = "button";
      b.dataset.c = c.toLowerCase();
      b.style.background = c;
      b.setAttribute("aria-label", c);
      b.onclick = function () {
        D.accent = c.toLowerCase() === DEFAULT_ACCENT ? "" : c.toLowerCase();
        custom.value = c;
        mark();
        change();
      };
      sw.appendChild(b);
    });
    mark();
    var ar = el("div", "sp-row col");
    ar.appendChild(el("span", "sp-lab", "Accent colour"));
    ar.appendChild(sw);
    var cr = el("div", "sp-row");
    cr.appendChild(el("span", "sp-lab", "Custom colour"));
    var cc = el("div", "sp-ctl");
    cc.appendChild(custom);
    var dr = el("button", "btn", "Default");
    dr.type = "button";
    dr.onclick = function () {
      D.accent = "";
      custom.value = DEFAULT_ACCENT;
      mark();
      change();
    };
    cc.appendChild(dr);
    cr.appendChild(cc);
    a.appendChild(ar);
    a.appendChild(cr);

    var u = section("Interface", "Switch off to remove an element from the site.");
    [
      ["theme", "Theme switch"],
      ["accent", "Accent colour button"],
      ["timer", "Timer section"],
    ].forEach(function (x) {
      row(
        u,
        x[1],
        toggle(!D.hide[x[0]], function (v) {
          D.hide[x[0]] = !v;
          change();
        }),
      );
    });
    TABS.forEach(function (t) {
      row(
        u,
        t[1],
        toggle(D.tabs[t[0]], function (v) {
          D.tabs[t[0]] = v;
          change();
          build();
        }),
      );
    });

    var x = section("Extra puzzles");
    EXTRA.forEach(function (n) {
      row(
        x,
        extraLabel(n),
        toggle(D.show[n], function (v) {
          D.show[n] = v;
          change();
          build();
        }),
      );
    });

    var c = section("Puzzle colours");
    PUZZLES.forEach(function (p) {
      if (EXTRA.indexOf(p[0]) >= 0 && !D.show[p[0]]) return;
      var names = facesOf(p[0]);
      var def = defOf(p[0]);
      var box = el("div", "sp-faces");
      var inputs = [];
      names.forEach(function (nm, i) {
        var lb = el("label", "sp-face");
        var inp = colorInput(D.colors[p[0]][i], function (v) {
          D.colors[p[0]][i] = v;
          change();
        });
        inputs.push(inp);
        lb.appendChild(inp);
        lb.appendChild(el("span", "", nm));
        box.appendChild(lb);
      });
      var rs = el("button", "btn", "Reset colours");
      rs.type = "button";
      rs.onclick = function () {
        def.forEach(function (v, i) {
          D.colors[p[0]][i] = v;
          inputs[i].value = v;
        });
        change();
      };
      var r = el("div", "sp-row col");
      var h = el("div", "sp-rowhead");
      h.appendChild(el("span", "sp-lab", p[1]));
      h.appendChild(rs);
      r.appendChild(h);
      r.appendChild(box);
      c.appendChild(r);
    });
    var mr = el("div", "sp-row col");
    mr.appendChild(el("span", "sp-lab", "Mirror"));
    var msw = el("div", "sp-sw");
    var mcustom = colorInput(D.mirror, function (v) {
      D.mirror = v;
      mmark();
      change();
    });
    function mmark() {
      Array.prototype.forEach.call(msw.children, function (b) {
        b.classList.toggle("on", D.mirror === b.dataset.c);
      });
    }
    MIR.forEach(function (m) {
      var b = el("button", "sp-chip");
      b.type = "button";
      b.dataset.c = m[1];
      b.style.background = m[1];
      b.title = m[0];
      b.setAttribute("aria-label", m[0]);
      b.onclick = function () {
        D.mirror = m[1];
        mcustom.value = m[1];
        mmark();
        change();
      };
      msw.appendChild(b);
    });
    mmark();
    mr.appendChild(msw);
    var mrow = el("div", "sp-row");
    mrow.appendChild(el("span", "sp-lab", "Cube colour"));
    var mc = el("div", "sp-ctl");
    mc.appendChild(mcustom);
    mrow.appendChild(mc);
    c.appendChild(mr);
    c.appendChild(mrow);

    var p = section("Play");
    row(
      p,
      "Instant moves by default",
      toggle(D.instant, function (v) {
        D.instant = v;
        change();
      }),
    );
    var rng = document.createElement("input");
    rng.type = "range";
    rng.min = "0.05";
    rng.max = "1";
    rng.step = "0.01";
    rng.value = D.speed;
    var rv = el("b", "sp-val", D.speed.toFixed(2) + " s");
    rng.oninput = function () {
      D.speed = +rng.value;
      rv.textContent = D.speed.toFixed(2) + " s";
      change();
    };
    var rw = el("div", "sp-range");
    rw.appendChild(rng);
    rw.appendChild(rv);
    row(p, "Turn speed", rw);
    var hg = document.createElement("input");
    hg.type = "range";
    hg.min = "0";
    hg.max = "1";
    hg.step = "0.05";
    hg.value = D.hold;
    var hv = el("b", "sp-val", D.hold.toFixed(2) + " s");
    hg.oninput = function () {
      D.hold = +hg.value;
      hv.textContent = D.hold.toFixed(2) + " s";
      change();
    };
    var hw = el("div", "sp-range");
    hw.appendChild(hg);
    hw.appendChild(hv);
    row(p, "Timer hold time", hw);
    row(
      p,
      "Drag the figure to turn layers",
      toggle(D.dragturn, function (v) {
        D.dragturn = v;
        change();
      }),
    );

    var pv = section("Privacy");
    row(
      pv,
      "Usage statistics",
      toggle(D.analytics, function (v) {
        D.analytics = v;
        change();
      }),
    );

    var r = section("Rem-Level");
    row(
      r,
      "Sound",
      toggle(D.sound, function (v) {
        D.sound = v;
        change();
      }),
    );

    var dt = section("Data");
    var del = el("button", "btn", "Delete");
    del.type = "button";
    del.onclick = function () {
      try {
        Object.keys(localStorage).forEach(function (k) {
          if (k.indexOf("ob-times-") === 0) localStorage.removeItem(k);
        });
      } catch (e) {}
      del.classList.add("dis");
      toast("Saved");
    };
    row(dt, "Delete all timer records", del);
    var rst = el("button", "btn", "Reset all settings");
    rst.type = "button";
    rst.onclick = function () {
      D = {
        lang: "en",
        theme: "system",
        accent: "",
        hide: { theme: false, accent: false, timer: false },
        tabs: {},
        show: { 5: false, 6: false, 7: false, kilo: false, mega: false, fto: false, floppy: false, domino: false, tower3: false, tower4: false, cuboid4: false, void: false, ghost: false, picture: false, dino: false, redi: false, heli: false, curvy: false, slide: false, hring: false, clock: false, mpyra: false, diamond: false, pmorph: false, skewbult: false, crystal: false, starminx: false },
        colors: {},
        mirror: MIR[0][1],
        instant: false,
        speed: 0.26,
        hold: 0.3,
        dragturn: true,
        sound: true,
        analytics: true,
      };
      TABS.forEach(function (t) {
        D.tabs[t[0]] = true;
      });
      PUZZLES.forEach(function (q) {
        D.colors[q[0]] = defOf(q[0]).slice();
      });
      build();
      change();
    };
    row(dt, "Reset all settings", rst);
  }

  function openDialog(href) {
    if (dialog) return;
    dialog = el("div", "dlg");
    var card = el("div", "dlg-card");
    card.appendChild(el("h2", "", "Unsaved changes"));
    card.appendChild(el("p", "", "If you leave now, your changes will not be saved."));
    var row2 = el("div", "rl-btns");
    var stay = el("button", "btn", "Stay");
    var leave = el("button", "btn", "Leave");
    var both = el("button", "btn primary", "Apply and leave");
    stay.onclick = function () {
      dialog.remove();
      dialog = null;
    };
    leave.onclick = function () {
      base = JSON.stringify(D);
      location.href = href;
    };
    both.onclick = function () {
      persist();
      location.href = href;
    };
    row2.appendChild(stay);
    row2.appendChild(leave);
    row2.appendChild(both);
    card.appendChild(row2);
    dialog.appendChild(card);
    document.body.appendChild(dialog);
    if (window.OBI18N) window.OBI18N.walk(dialog);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    if (!dirty()) return;
    if (autosave) {
      persist();
      return;
    }
    e.preventDefault();
    openDialog(a.href);
  });
  window.addEventListener("beforeunload", function (e) {
    if (dirty() && !autosave) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
  function leaveSave() {
    if (autosave && dirty()) persist();
  }
  window.addEventListener("pagehide", leaveSave);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") leaveSave();
  });
  $("apply").onclick = function () {
    if (dirty()) apply();
  };
  $("discard").onclick = function () {
    if (!dirty()) return;
    D = JSON.parse(base);
    build();
    preview();
    refreshBar();
  };
  var autoBtn = $("auto");
  autoBtn.setAttribute("aria-checked", autosave ? "true" : "false");
  autoBtn.onclick = function () {
    autosave = autoBtn.getAttribute("aria-checked") !== "true";
    autoBtn.setAttribute("aria-checked", autosave ? "true" : "false");
    lsSet("ob-autosave", autosave ? "1" : "0");
  };
  preview();
  build();
  refreshBar();
})();
