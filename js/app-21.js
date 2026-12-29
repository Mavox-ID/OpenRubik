"use strict";
  const $ = function (id) {
    return document.getElementById(id);
  };
  const E = createEngines();
  const COLORS = ["#f4f4f4", "#ec3030", "#52d467", "#f3ee1f", "#e89c1f", "#2b61ff"];
  const BLANK = "repeating-linear-gradient(45deg,#c4cbd6,#c4cbd6 4px,#e6eaf0 4px,#e6eaf0 8px)";
  const FT = [
    "rotateX(90deg)",
    "rotateY(90deg)",
    "",
    "rotateX(-90deg)",
    "rotateY(-90deg)",
    "rotateY(180deg)",
  ];
  const UPV = [
    [0, 0, -1],
    [0, 1, 0],
    [0, 1, 0],
    [0, 0, 1],
    [0, 1, 0],
    [0, 1, 0],
  ];
  const RIGHTV = [
    [1, 0, 0],
    [0, 0, -1],
    [1, 0, 0],
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
  ];
  const ICON = {
    rew: '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 8a5 5 0 1 0 1.6-3.7M3 2v3.5h3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>',
    stop: '<svg width="16" height="16" viewBox="0 0 16 16"><rect x="3" y="3" width="10" height="10" fill="currentColor"/></svg>',
  };
  const LOGO =
    '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' +
    '<g stroke="#111" stroke-width="1.6" stroke-linejoin="round">' +
    '<polygon points="50,3 68,13 50,23 32,13" fill="#52d467"/>' +
    '<polygon points="32,13 50,23 50,43 32,33" fill="#ec3030"/>' +
    '<polygon points="68,13 50,23 50,43 68,33" fill="#2b61ff"/></g>' +
    '<g stroke="#111" stroke-width=".8" fill="none"><path d="M41 18L41 38M32 23L50 33M59 18L59 38M68 23L50 33M41 8L59 18M59 8L41 18"/></g>' +
    '<text x="50" y="70" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-weight="900" font-size="27" fill="#000">Open</text>' +
    '<text x="50" y="96" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-weight="900" font-size="27" fill="#000">Rubik</text></svg>';

  function el(tag, cls) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function say(node, text, kind) {
    node.textContent = text || "";
    node.className = "err" + (kind ? " " + kind : "");
  }
  function paintEl(e, v) {
    e.style.background = v < 0 ? BLANK : COLORS[v];
  }
  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }
  function layerTok(face, prime, lay) {
    const t = lay.wide ? (lay.d <= 2 ? face + "w" : lay.d + face + "w") : lay.d <= 1 ? face : lay.d + face;
    return t + (prime ? "'" : "");
  }
  function layerBar(node, N, lay, onChange) {
    node.innerHTML = "";
    node.classList.add("lbar");
    const a = el("div", "seg"),
      b = el("div", "seg");
    node.appendChild(a);
    node.appendChild(b);
    const opts = [];
    for (let i = 1; i <= N - 1; i++) opts.push({ v: i, label: String(i) });
    if (lay.d > N - 1) lay.d = 1;
    segmented(a, opts, lay.d, function (v) {
      lay.d = +v;
      onChange();
    });
    segmented(
      b,
      [
        { v: 0, label: "Layer" },
        { v: 1, label: "Wide" },
      ],
      lay.wide ? 1 : 0,
      function (v) {
        lay.wide = !!+v;
        onChange();
      },
    );
  }
  function toEng(m) {
    return /^[URFDLB]w/.test(m) ? m[0].toLowerCase() + m.slice(2) : m;
  }
  function disp(m) {
    return m[0] !== m[0].toUpperCase() ? m[0].toUpperCase() + "w" + m.slice(1) : m;
  }
  function inPoly(pts, x, y) {
    let c = false;
    for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
      const xi = pts[a][0],
        yi = pts[a][1],
        xj = pts[b][0],
        yj = pts[b][1];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function sleep(ms) {
    return new Promise(function (r) {
      setTimeout(r, ms);
    });
  }
  function segmented(node, opts, val, cb) {
    node.innerHTML = "";
    opts.forEach(function (o) {
      const b = el("button");
      b.textContent = o.label;
      b.dataset.v = o.v;
      if (String(o.v) === String(val)) b.classList.add("on");
      b.onclick = function () {
        Array.prototype.forEach.call(node.children, function (c) {
          c.classList.toggle("on", c === b);
        });
        cb(o.v);
      };
      node.appendChild(b);
    });
    return {
      set: function (v) {
        Array.prototype.forEach.call(node.children, function (c) {
          c.classList.toggle("on", c.dataset.v === String(v));
        });
      },
    };
  }
  async function copyText(t) {
    try {
      await navigator.clipboard.writeText(t);
      return true;
    } catch (e) {
      const ta = el("textarea");
      ta.value = t;
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (_) {}
      ta.remove();
      return ok;
    }
  }
  function plural(n) {
    return n === 1 ? "move" : "moves";
  }

  const FNAME = { U: "up", D: "down", L: "left", R: "right", F: "front", B: "back", M: "middle", E: "middle", S: "middle" };
  function tokInfo(m) {
    let d = 0,
      r = m;
    const mm = /^(\d+)/.exec(m);
    if (mm) {
      d = +mm[1];
      r = m.slice(mm[1].length);
    }
    const ch = r[0],
      U = ch.toUpperCase();
    let wide = ch !== U,
      rest = r.slice(1);
    if (rest[0] === "w") {
      wide = true;
      rest = rest.slice(1);
    }
    return {
      U: U,
      wide: wide,
      depth: d ? d : wide ? 2 : 1,
      inner: !!d && !wide,
      two: rest.indexOf("2") >= 0,
      prime: rest.indexOf("'") >= 0,
    };
  }
  function fname(m) {
    const t = tokInfo(m);
    if (t.inner) return "layer " + t.depth + " " + FNAME[t.U];
    if (t.wide && t.depth > 2) return t.depth + " wide " + FNAME[t.U];
    return (t.wide ? "wide " : "") + FNAME[t.U];
  }
  function moveIcon(name, N) {
    const t0 = tokInfo(name),
      U = t0.U,
      two = t0.two,
      prime = t0.prime;
    const cell = 28 / N,
      len = t0.inner ? cell : cell * t0.depth,
      off = t0.inner ? cell * (t0.depth - 1) : 0;
    function sq(x, y, w, h) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.5" class="hl"/>';
    }
    let hl;
    if (U === "U") hl = sq(2, 2 + off, 28, len);
    else if (U === "D") hl = sq(2, 30 - off - len, 28, len);
    else if (U === "L") hl = sq(2 + off, 2, len, 28);
    else if (U === "R") hl = sq(30 - off - len, 2, len, 28);
    else if (U === "M") hl = sq(2 + cell * ((N - 1) / 2), 2, cell, 28);
    else if (U === "E") hl = sq(2, 2 + cell * ((N - 1) / 2), 28, cell);
    else if (U === "S") hl = sq(2 + cell * ((N - 1) / 2), 2, cell, 28) + sq(2, 2 + cell * ((N - 1) / 2), 28, cell);
    else hl = sq(2, 2, 28, 28);
    const dirs = { U: "←", D: "→", L: "↓", R: "↑", M: "↓", E: "→" },
      flip = { "←": "→", "→": "←", "↑": "↓", "↓": "↑" };
    let g;
    if (U === "F" || U === "S") g = prime ? "↺" : "↻";
    else if (U === "B") g = prime ? "↻" : "↺";
    else {
      g = dirs[U] || "↻";
      if (prime) g = flip[g];
    }
    let grid = "";
    for (let k = 1; k < N; k++) {
      const v = (2 + cell * k).toFixed(1);
      grid += "M" + v + " 2V30M2 " + v + "H30";
    }
    return (
      '<svg viewBox="0 0 32 32" width="34" height="34"><rect x="2" y="2" width="28" height="28" rx="2" class="' +
      (U === "B" ? "gb gbb" : "gb") +
      '"/>' +
      hl +
      '<path class="gl" d="' +
      grid +
      '"/>' +
      '<text x="16" y="' +
      (N === 2 ? "22" : "23") +
      '" text-anchor="middle" class="gt">' +
      g +
      "</text>" +
      (two ? '<text x="24.5" y="13" text-anchor="middle" class="g2">2</text>' : "") +
      "</svg>"
    );
  }
  const TURN = {
    U: ["front edge goes left", "front edge goes right"],
    D: ["front edge goes right", "front edge goes left"],
    L: ["front edge goes down", "front edge goes up"],
    R: ["front edge goes up", "front edge goes down"],
    F: ["clockwise as you look at it", "counterclockwise as you look at it"],
    M: ["front edge goes down", "front edge goes up"],
    E: ["front edge goes right", "front edge goes left"],
    S: ["clockwise as you look at it", "counterclockwise as you look at it"],
    B: [
      "top edge goes left, counterclockwise as seen from the front",
      "top edge goes right, clockwise as seen from the front",
    ],
  };
  const LAYER = { U: "Top", D: "Bottom", L: "Left", R: "Right", F: "Front", B: "Back", M: "Middle", E: "Middle", S: "Middle" };
  function moveWords(m) {
    const t = tokInfo(m);
    const part = t.inner
      ? " layer " + t.depth
      : t.wide
        ? t.depth === 2
          ? " two layers"
          : " " + t.depth + " layers"
        : " layer";
    return LAYER[t.U] + part + ": " + (t.two ? "half turn" : TURN[t.U][t.prime ? 1 : 0]);
  }
  function chipHTML(m, N) {
    return moveIcon(m, N) + "<span>" + disp(m) + "</span><small>" + fname(m) + "</small>";
  }

  const WORKER_GLUE =
    "\nvar CUR=0;function REPORT(f){self.postMessage({id:CUR,prog:f});}self.onmessage=function(e){var d=e.data;CUR=d.id;try{var r=API[d.cmd].apply(null,d.args);self.postMessage({id:d.id,ok:true,res:r});}catch(err){self.postMessage({id:d.id,ok:false,err:String(err&&err.message||err)});}};\n";
  let worker = null,
    wid = 0;
  const pending = new Map();
  function direct(cmd, args, resolve, reject) {
    setTimeout(function () {
      try {
        resolve(E[cmd].apply(null, args));
      } catch (err) {
        reject(err);
      }
    }, 20);
  }
  try {
    const url = URL.createObjectURL(new Blob([ENGINE_SRC + WORKER_GLUE], { type: "text/javascript" }));
    worker = new Worker(url);
    worker.onmessage = function (e) {
      const d = e.data,
        p = pending.get(d.id);
      if (!p) return;
      if (d.prog !== undefined) {
        if (p.onprog) p.onprog(d.prog);
        return;
      }
      pending.delete(d.id);
      if (d.ok) p.resolve(d.res);
      else p.reject(new Error(d.err));
    };
    worker.onerror = function () {
      worker = null;
      pending.forEach(function (p) {
        direct(p.cmd, p.args, p.resolve, p.reject);
      });
      pending.clear();
    };
  } catch (e) {
    worker = null;
  }
  function callEngine(cmd, args, onprog) {
    return new Promise(function (resolve, reject) {
      if (worker) {
        const id = ++wid;
        pending.set(id, { resolve: resolve, reject: reject, cmd: cmd, args: args, onprog: onprog });
        worker.postMessage({ id: id, cmd: cmd, args: args });
      } else direct(cmd, args, resolve, reject);
    });
  }
  callEngine("warmup", []).catch(function () {});

  const Wait = (function () {
    const GUESS = { curvy: 1600, heli: 1500, diamond: 900, mpyra: 1500, redi: 1200, crystal: 500, starminx: 500, skewbult: 700, dino: 2500, pmorph: 2500, picture: 600, 2: 500, 3: 600, 4: 1800, 5: 3500, 6: 6000, 7: 8000, mirror: 1500, pyra: 400, skewb: 400, kilo: 500, mega: 800, fto: 900, floppy: 300, domino: 700, tower3: 600, tower4: 800, cuboid4: 4000, void: 1500, ghost: 1500 };
    const CUBE =
      '<svg viewBox="0 0 32 32" width="30" height="30"><path d="M16 3 28 9.5v13L16 29 4 22.5v-13z" fill="#1c2b3f"/><path d="M16 5.2 26 10.6 16 16 6 10.6z" fill="#f4f4f4"/><path d="M6 12.4 15 17.3v9.4L6 21.8z" fill="#52d467"/><path d="M17 17.3 26 12.4v9.4l-9 4.9z" fill="#2b61ff"/><path d="M10.5 7.9 16 5.2 21.5 7.9 16 10.6z" fill="#ec3030"/></svg>';
    function guess(kind) {
      const v = +lsGet("ob-eta-" + kind);
      return v > 0 ? v : GUESS[kind] || 800;
    }
    function start(anchor, kind) {
      const box = document.createElement("div");
      box.className = "wait";
      box.innerHTML = '<div class="wtrack"><i class="wfill"></i><span class="wcube">' + CUBE + '</span></div><div class="wtxt"></div>';
      anchor.parentNode.insertBefore(box, anchor.nextSibling);
      const fill = box.querySelector(".wfill"),
        cube = box.querySelector(".wcube"),
        txt = box.querySelector(".wtxt");
      const t0 = performance.now(),
        est = guess(kind);
      let real = 0,
        raf = 0,
        shown = 0;
      function frame() {
        const t = performance.now() - t0,
          fake = 0.95 * (1 - Math.exp(-t / (est * 0.7)));
        const f = Math.min(0.98, Math.max(real, fake));
        shown = Math.max(shown, f);
        fill.style.width = shown * 100 + "%";
        cube.style.left = shown * 100 + "%";
        cube.style.transform = "translate(-50%,-50%) rotate(" + ((t / 5) % 360) + "deg)";
        const left = real > 0.08 ? (t * (1 - real)) / real : Math.max(0, est - t);
        txt.textContent = left < 900 ? "Almost done" : "About " + Math.ceil(left / 1000) + " s left";
        raf = requestAnimationFrame(frame);
      }
      frame();
      return {
        prog: function (f) {
          real = Math.max(real, f);
        },
        stop: function (ok) {
          cancelAnimationFrame(raf);
          if (ok) {
            const took = performance.now() - t0;
            lsSet("ob-eta-" + kind, String(Math.round((est + took) / 2)));
          }
          box.remove();
        },
      };
    }
    return { start: start };
  })();

  function cloneTag(t) {
    return { pos: t.pos.slice(), nor: t.nor.slice(), up: t.up.slice() };
  }
  function idStk(g) {
    const out = [];
    for (let h = 0; h < g.total; h++) out.push({ pos: g.pos[h].slice(), nor: g.nor[h].slice(), up: UPV[g.fof[h]].slice() });
    return out;
  }
  function picMap(view) {
    const g = view.g,
      h = new Array(g.total).fill(-1),
      k = new Array(g.total).fill(0);
    view.stk.forEach(function (t, hh) {
      const f = E.normalFace(t.nor),
        i = g.map.get(t.pos[0] + "," + t.pos[1] + "," + t.pos[2] + "|" + f);
      if (i === undefined) return;
      const deg = Math.round((Math.atan2(dot(t.up, RIGHTV[f]), dot(t.up, UPV[f])) * 180) / Math.PI);
      h[i] = hh;
      k[i] = ((Math.round(deg / 90) % 4) + 4) % 4;
    });
    return { h: h, k: k };
  }
  function advanceTag(N, tag, moves) {
    const t = cloneTag(tag);
    for (const m of moves) {
      const info = E.moveInfo(N, m);
      if (info.test(t.pos)) {
        t.pos = E.rotClockwise(t.pos, info.k, info.q);
        t.nor = E.rotClockwise(t.nor, info.k, info.q);
        t.up = E.rotClockwise(t.up, info.k, info.q);
      }
    }
    return t;
  }

