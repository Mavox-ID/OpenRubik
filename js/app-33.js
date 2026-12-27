"use strict";
  function turnsOf(list, order) {
    const out = [];
    list.forEach(function (m) {
      const prime = m.charAt(m.length - 1) === "'",
        b = prime ? m.slice(0, -1) : m,
        e = prime ? order - 1 : 1;
      const last = out[out.length - 1];
      if (last && last.b === b) {
        last.e = (last.e + e) % order;
        if (!last.e) out.pop();
      } else out.push({ b: b, e: e });
    });
    const res = [];
    out.forEach(function (x) {
      if (x.e * 2 <= order) for (let i = 0; i < x.e; i++) res.push(x.b);
      else for (let i = 0; i < order - x.e; i++) res.push(x.b + "'");
    });
    return res;
  }
  function inverseList(list) {
    return list
      .slice()
      .reverse()
      .map(function (m) {
        return m.charAt(m.length - 1) === "'" ? m.slice(0, -1) : m + "'";
      });
  }


  const ROOT = document.body.dataset.root || "";
  const PAGE_PATH = {
    3: "",
    2: "2x2",
    4: "4x4",
    5: "5x5",
    6: "6x6",
    7: "7x7",
    mirror: "mirror",
    ghost: "ghost",
    picture: "picture",
    pyra: "pyraminx",
    skewb: "skewb",
    rem: "rem-level",
    slide: "sliding-15",
    hring: "hungarian-rings",
    clock: "rubiks-clock",
    kilo: "kilominx",
    mega: "megaminx",
    fto: "fto",
    floppy: "floppy",
    domino: "domino",
    tower3: "2x2x3",
    tower4: "2x2x4",
    cuboid4: "3x3x4",
    void: "void",
    dino: "dino",
    redi: "redi",
    heli: "helicopter",
    curvy: "curvy-copter",
    mpyra: "master-pyraminx",
    pmorph: "pyramorphix",
    skewbult: "skewb-ultimate",
    crystal: "pyraminx-crystal",
    starminx: "starminx",
    diamond: "skewb-diamond",
  };
  const PAGE_P = document.body.dataset.puzzle || "3";
  const PAGE_VIEW = document.body.dataset.view === "mix" ? "mix" : "solver";
  const NO_MIX = { rem: 1, fto: 1, slide: 1, hring: 1, clock: 1 };
  function pageUrl(p, view) {
    const v = !NO_MIX[p] && view === "mix" ? "mix/" : "";
    const base = PAGE_PATH[p] ? PAGE_PATH[p] + "/" : "";
    return ROOT + base + v || "./";
  }
  const Handoff = {
    set: function (p, d) {
      try {
        sessionStorage.setItem("ob-hand", JSON.stringify({ p: p, d: d }));
      } catch (e) {}
    },
    take: function (p) {
      try {
        const r = JSON.parse(sessionStorage.getItem("ob-hand") || "null");
        sessionStorage.removeItem("ob-hand");
        return r && r.p === p ? r.d : null;
      } catch (e) {
        return null;
      }
    },
  };
  const PUZ_LABEL = {
    mirror: "Mirror",
    2: "2×2",
    3: "3×3",
    4: "4×4",
    5: "5×5",
    6: "6×6",
    7: "7×7",
    pyra: "Pyraminx",
    skewb: "Skewb",
    kilo: "Kilominx",
    mega: "Megaminx",
    fto: "FTO",
    floppy: "Floppy Cube",
    domino: "Domino Cube",
    tower3: "2x2x3 Tower",
    tower4: "2x2x4 Tower",
    cuboid4: "3x3x4 Cuboid",
    void: "Void Cube",
    dino: "Dino Cube",
    redi: "Redi Cube",
    heli: "Helicopter Cube",
    curvy: "Curvy Copter",
    slide: "Sliding 15",
    hring: "Hungarian Rings",
    clock: "Rubik's Clock",
    mpyra: "Master Pyraminx",
    pmorph: "Pyramorphix",
    skewbult: "Skewb Ultimate",
    crystal: "Pyraminx Crystal",
    starminx: "Starminx",
    diamond: "Skewb Diamond",
    ghost: "Ghost Cube",
    picture: "Picture Cube",
    rem: "Rem-Level",
  };
  const FACE_NAMES = {
    kilo: ["U", "F", "R", "BR", "BL", "L", "DR", "DBR", "DB", "DBL", "DL", "D"],
    mega: ["U", "F", "R", "BR", "BL", "L", "DR", "DBR", "DB", "DBL", "DL", "D"],
    fto: ["Top", "Front", "Right", "Back", "Left", "Bottom", "Back right", "Back left"],
    diamond: ["Top", "Front", "Right", "Back", "Left", "Bottom", "Back right", "Back left"],
    cube: ["Top", "Right", "Front", "Bottom", "Left", "Back"],
    pyra: ["Front", "Left", "Right", "Bottom"],
    pmorph: ["Front", "Left", "Right", "Bottom"],
    mpyra: ["Front", "Left", "Right", "Bottom"],
    skewbult: ["U", "F", "R", "BR", "BL", "L", "DR", "DBR", "DB", "DBL", "DL", "D"],
    crystal: ["U", "F", "R", "BR", "BL", "L", "DR", "DBR", "DB", "DBL", "DL", "D"],
    starminx: ["U", "F", "R", "BR", "BL", "L", "DR", "DBR", "DB", "DBL", "DL", "D"],
  };
  const ACCENTS = ["#52d467", "#ec3030", "#2b61ff", "#e89c1f", "#f4f4f4", "#f3ee1f"];
  const DEFAULT_COLORS = {
    cube: COLORS.slice(),
    pyra: PYRA_COLORS.slice(),
    pmorph: PYRA_COLORS.slice(),
    mpyra: PYRA_COLORS.slice(),
    skewbult: MEGA_COLORS.slice(),
    crystal: MEGA_COLORS.slice(),
    starminx: MEGA_COLORS.slice(),
    kilo: MEGA_COLORS.slice(),
    mega: MEGA_COLORS.slice(),
    fto: FTO_COLORS.slice(),
    diamond: FTO_COLORS.slice(),
  };

  function darken(hex, k) {
    const n = parseInt(hex.slice(1), 16),
      r = (n >> 16) & 255,
      g = (n >> 8) & 255,
      b = n & 255;
    const f = function (v) {
      return Math.round(v * (1 - k))
        .toString(16)
        .padStart(2, "0");
    };
    return "#" + f(r) + f(g) + f(b);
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
  function inkFor(hex) {
    const n = parseInt(hex.slice(1), 16),
      l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    return l > 0.62 ? "#1c2b3f" : "#ffffff";
  }
  function applyAccent(hex) {
    document.documentElement.style.setProperty("--accent", hex);
    document.documentElement.style.setProperty("--accent-d", darken(hex, 0.14));
    document.documentElement.style.setProperty("--accent-ink", inkFor(hex));
  }
  function loadSavedColors() {
    const a = lsGet("ob-accent");
    if (a && /^#[0-9a-f]{6}$/i.test(a)) applyAccent(a);
  }
  function applyPuzzleColors(p) {
    const key = p === "pyra" || BIG_KINDS.indexOf(p) >= 0 ? p : "cube";
    const tgt = pzColors(key),
      def = DEFAULT_COLORS[key];
    let arr = null;
    try {
      arr = JSON.parse(lsGet("ob-pc-" + p) || "null");
    } catch (e) {
      arr = null;
    }
    if (
      !Array.isArray(arr) ||
      arr.length !== def.length ||
      !arr.every(function (x) {
        return /^#[0-9a-f]{6}$/i.test(x);
      })
    )
      arr = def;
    arr.forEach(function (x, i) {
      tgt[i] = x;
    });
  }
  loadSavedColors();
  const SETTINGS = (function () {
    try {
      const o = JSON.parse(lsGet("ob-settings") || "{}");
      return o && typeof o === "object" ? o : {};
    } catch (e) {
      return {};
    }
  })();
  const GA_ID = "";
  let gaReady = false;
  function gaInit() {
    if (gaReady || !/^G-[A-Z0-9]{6,}$/.test(GA_ID) || SETTINGS.analytics === false) return;
    gaReady = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(tag);
  }
  function track(name, params) {
    if (!gaReady) return;
    try {
      window.gtag("event", name, params || {});
    } catch (e) {}
  }
  gaInit();
  document.addEventListener(
    "click",
    function (e) {
      if (!gaReady) return;
      const b = e.target.closest && e.target.closest("button, a, [role=button]");
      if (!b) return;
      const name = b.id || b.dataset.p || b.dataset.m || b.getAttribute("aria-label") || (b.textContent || "").trim().slice(0, 24);
      if (name) track("ui_click", { puzzle: PAGE_P, view: PAGE_VIEW, btn: String(name).slice(0, 40) });
    },
    true
  );
  function sizeOptions() {
    const list = [
      { v: 2, label: "2×2" },
      { v: 3, label: "3×3" },
      { v: 4, label: "4×4" },
    ];
    [5, 6, 7].forEach(function (n) {
      if ((SETTINGS.show || []).indexOf(String(n)) >= 0 || String(n) === PAGE_P) list.push({ v: n, label: n + "×" + n });
    });
    return list.filter(function (o) {
      return (SETTINGS.hideTabs || []).indexOf(String(o.v)) < 0 || String(o.v) === PAGE_P;
    });
  }
  (function () {
    const h = SETTINGS.hide || [];
    ["theme", "accent", "timer"].forEach(function (k) {
      if (h.indexOf(k) >= 0) document.body.classList.add("hide-" + k);
    });
    const box = $("tabs");
    const want = (SETTINGS.show || []).slice();
    if (want.indexOf(PAGE_P) < 0 && !box.querySelector('[data-p="' + PAGE_P + '"]')) want.push(PAGE_P);
    want.forEach(function (n) {
      const b = el("button");
      b.dataset.p = n;
      if (/^\d$/.test(n)) {
        b.innerHTML = n + "&times;" + n;
        box.insertBefore(b, box.querySelector('[data-p="mirror"]'));
      } else if (PUZ_LABEL[n]) {
        b.textContent = PUZ_LABEL[n];
        box.insertBefore(b, box.querySelector('[data-p="rem"]'));
      }
    });
    (SETTINGS.hideTabs || []).forEach(function (p) {
      const b = box.querySelector('[data-p="' + p + '"]');
      if (b && p !== "3" && p !== PAGE_P) b.remove();
    });
  })();


  const TabNav = (function () {
    const box = $("tabs"),
      L = $("tabl"),
      R = $("tabr");
    function upd() {
      const max = box.scrollWidth - box.clientWidth;
      const over = max > 3;
      L.hidden = !over;
      R.hidden = !over;
      L.classList.toggle("off", box.scrollLeft <= 2);
      R.classList.toggle("off", box.scrollLeft >= max - 2);
    }
    function by(d) {
      box.scrollBy({ left: d * box.clientWidth * 0.7, behavior: "smooth" });
    }
    L.onclick = function () {
      by(-1);
    };
    R.onclick = function () {
      by(1);
    };
    box.addEventListener("scroll", upd, { passive: true });
    box.addEventListener(
      "wheel",
      function (e) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && box.scrollWidth > box.clientWidth) {
          box.scrollLeft += e.deltaY;
          e.preventDefault();
        }
      },
      { passive: false },
    );
    window.addEventListener("resize", upd);
    const api = {
      update: upd,
      reveal: function () {
        const on = box.querySelector(".on");
        if (on) {
          const x = on.offsetLeft - box.offsetLeft,
            w = on.offsetWidth;
          if (x < box.scrollLeft + 56 || x + w > box.scrollLeft + box.clientWidth - 56)
            box.scrollLeft = Math.max(0, x + w / 2 - box.clientWidth / 2);
        }
        upd();
      },
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(api.reveal);
    window.addEventListener("load", api.reveal);
    return api;
  })();

  const MIR_SIZE = [0.5, 0.74, 0.98];
  const MIR_COLORS = [
    ["Silver", "#c3c8d0"],
    ["Gold", "#d9b13b"],
    ["Blue", "#4d8fe8"],
    ["Green", "#43b86a"],
    ["Rose", "#e08aa0"],
    ["Black", "#4a4f58"],
  ];
  function applyMirrorColor(hex) {
    const n = parseInt(hex.slice(1), 16),
      r = (n >> 16) & 255,
      g = (n >> 8) & 255,
      b = n & 255;
    const mix = function (c, t, k) {
      return Math.round(c + (t - c) * k);
    };
    const hx = function (a, b2, c) {
      return (
        "#" +
        [a, b2, c]
          .map(function (v) {
            return v.toString(16).padStart(2, "0");
          })
          .join("")
      );
    };
    const root = document.documentElement.style;
    root.setProperty("--mir-a", hx(mix(r, 255, 0.62), mix(g, 255, 0.62), mix(b, 255, 0.62)));
    root.setProperty("--mir-b", hex);
    root.setProperty("--mir-c", hx(mix(r, 0, 0.42), mix(g, 0, 0.42), mix(b, 0, 0.42)));
    root.setProperty("--mir-ink", inkFor(hex));
  }
  (function () {
    const saved = lsGet("ob-mirror");
    applyMirrorColor(/^#[0-9a-f]{6}$/i.test(saved || "") ? saved : MIR_COLORS[0][1]);
  })();

