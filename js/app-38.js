"use strict";
  const CK_PIN = [[0, 0], [0, 2], [2, 2], [2, 0]],
    CK_NONC = [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]],
    CK_NAMES = ["UL", "UR", "DR", "DL"],
    CK_BACK = [1, 0, 3, 2];
  function ckVar(face, r, c) {
    for (let i = 0; i < 4; i++) if (CK_PIN[i][0] === r && CK_PIN[i][1] === c) return i;
    for (let i = 0; i < 5; i++) if (CK_NONC[i][0] === r && CK_NONC[i][1] === c) return (face ? 9 : 4) + i;
    return -1;
  }
  function ckBlock(p) {
    const r = CK_PIN[p][0] === 0 ? 0 : 1,
      c = CK_PIN[p][1] === 0 ? 0 : 1;
    return [[r, c], [r, c + 1], [r + 1, c], [r + 1, c + 1]];
  }
  function ckEffect(P, X) {
    const e = new Array(14).fill(0),
      seen = {};
    if ((P >> X) & 1) {
      for (let p = 0; p < 4; p++)
        if ((P >> p) & 1)
          ckBlock(p).forEach(function (q) {
            const k = q[0] + "," + q[1];
            if (seen[k]) return;
            seen[k] = 1;
            e[ckVar(0, q[0], q[1])] += 1;
          });
    } else {
      const Q = 15 ^ P;
      for (let p = 0; p < 4; p++)
        if ((Q >> p) & 1)
          ckBlock(p).forEach(function (q) {
            const k = q[0] + "," + q[1];
            if (seen[k]) return;
            seen[k] = 1;
            const v = ckVar(0, q[0], q[1]);
            if (v < 4) e[v] += 1;
            else e[ckVar(1, q[0], q[1])] -= 1;
          });
    }
    return e;
  }
  function ckParse(m) {
    const g = /^([FB])(UL|UR|DR|DL)(\d+)([+-])\(([A-Z.]*)\)$/.exec(m),
      face = g[1] === "B" ? 1 : 0,
      nm = function (s) {
        const i = CK_NAMES.indexOf(s);
        return face ? CK_BACK[i] : i;
      };
    let up = 0;
    g[5].split(".").forEach(function (s) {
      if (s) up |= 1 << nm(s);
    });
    const kf = (g[4] === "+" ? 1 : -1) * parseInt(g[3], 10) * (face ? -1 : 1);
    return { face: face, X: nm(g[2]), P: face ? 15 ^ up : up, kf: kf };
  }
  function ckName(P, X, kf) {
    const front = (P >> X) & 1,
      face = front ? 0 : 1,
      k = front ? kf : -kf,
      list = [];
    for (let p = 0; p < 4; p++) {
      const up = front ? (P >> p) & 1 : 1 - ((P >> p) & 1);
      if (up) list.push(CK_NAMES[face ? CK_BACK[p] : p]);
    }
    list.sort(function (a, b) {
      return CK_NAMES.indexOf(a) - CK_NAMES.indexOf(b);
    });
    return (face ? "B" : "F") + CK_NAMES[face ? CK_BACK[X] : X] + Math.abs(k) + (k > 0 ? "+" : "-") + "(" + list.join(".") + ")";
  }
  function ckApply(s, m) {
    const q = ckParse(m),
      e = ckEffect(q.P, q.X),
      o = s.slice();
    for (let i = 0; i < 14; i++) o[i] = (((s[i] + e[i] * q.kf) % 12) + 12) % 12;
    o[14] = q.P;
    return o;
  }
  const CK_INV12 = [0, 1, 0, 0, 0, 5, 0, 7, 0, 0, 0, 11];
  function ckInvert(M) {
    const n = M.length,
      A = M.map(function (r, i) {
        return r
          .map(function (v) {
            return ((v % 12) + 12) % 12;
          })
          .concat(
            Array.from({ length: n }, function (_, j) {
              return i === j ? 1 : 0;
            })
          );
      });
    for (let c = 0; c < n; c++) {
      let p = -1;
      for (let r = c; r < n; r++)
        if (CK_INV12[A[r][c]]) {
          p = r;
          break;
        }
      if (p < 0) return null;
      const t = A[c];
      A[c] = A[p];
      A[p] = t;
      const iv = CK_INV12[A[c][c]];
      A[c] = A[c].map(function (v) {
        return (v * iv) % 12;
      });
      for (let r = 0; r < n; r++)
        if (r !== c && A[r][c]) {
          const f = A[r][c];
          A[r] = A[r].map(function (v, j) {
            return (((v - f * A[c][j]) % 12) + 12) % 12;
          });
        }
    }
    return A.map(function (r) {
      return r.slice(n);
    });
  }
  let CK_LIB = null;
  function ckLib() {
    if (CK_LIB) return CK_LIB;
    const all = [],
      seen = {};
    for (let P = 0; P < 16; P++)
      for (let X = 0; X < 4; X++) {
        const e = ckEffect(P, X),
          k = e.join(",");
        if (!seen[k]) {
          seen[k] = 1;
          all.push({ P: P, X: X, e: e });
        }
      }
    const bases = [];
    for (let tries = 0; bases.length < 40 && tries < 20000; tries++) {
      const idx = all
        .map(function (_, i) {
          return i;
        })
        .sort(function () {
          return Math.random() - 0.5;
        })
        .slice(0, 14);
      const M = [];
      for (let j = 0; j < 14; j++)
        M.push(
          idx.map(function (i) {
            return all[i].e[j];
          })
        );
      const inv = ckInvert(M);
      if (inv) bases.push({ idx: idx, inv: inv });
    }
    return (CK_LIB = { all: all, bases: bases });
  }
  function ckSolve(s) {
    const L = ckLib();
    let best = null;
    L.bases.forEach(function (b) {
      const t = [];
      let cost = 0;
      for (let i = 0; i < 14; i++) {
        let a = 0;
        for (let j = 0; j < 14; j++) a += b.inv[i][j] * (((-s[j] % 12) + 12) % 12);
        t.push(a % 12);
        cost += Math.min(a % 12, 12 - (a % 12));
      }
      if (!best || cost < best.cost) best = { b: b, t: t, cost: cost };
    });
    const steps = [];
    best.b.idx.forEach(function (ti, i) {
      let k = best.t[i];
      if (k > 6) k -= 12;
      if (k) steps.push({ P: L.all[ti].P, X: L.all[ti].X, kf: k });
    });
    steps.sort(function (a, b) {
      return a.P - b.P;
    });
    return steps.map(function (st) {
      return ckName(st.P, st.X, st.kf);
    });
  }
  function miniClock(size) {
    let out = '<rect x="-0.62" y="-0.62" width="3.24" height="3.24" rx="0.4" fill="#2f5fb8" stroke="#050506" stroke-width="0.08"/>';
    const hands = [2, 5, 9, 11, 3, 7, 0, 4, 8];
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++) {
        const a = hands[r * 3 + c] * 30;
        out +=
          '<circle cx="' + c + '" cy="' + r + '" r="0.43" fill="#f3f6fb" stroke="#101a30" stroke-width="0.06"/>' +
          '<line x1="' + c + '" y1="' + r + '" x2="' + (c + 0.32 * Math.sin((a * Math.PI) / 180)).toFixed(3) + '" y2="' + (r - 0.32 * Math.cos((a * Math.PI) / 180)).toFixed(3) + '" stroke="#16223a" stroke-width="0.12" stroke-linecap="round"/>';
      }
    [[0.5, 0.5], [1.5, 0.5], [0.5, 1.5], [1.5, 1.5]].forEach(function (p) {
      out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="0.17" fill="#e89c1f" stroke="#050506" stroke-width="0.05"/>';
    });
    return '<svg class="mini" width="' + size + '" height="' + size + '" viewBox="-0.75 -0.75 3.5 3.5">' + out + "</svg>";
  }
  function buildClockPage() {
    const root = $("tab-clock"),
      NS = "http://www.w3.org/2000/svg";
    root.innerHTML =
      '<div class="sl">' +
      '<div class="row" id="ck-ctl"><button class="btn" data-a="1">1</button><button class="btn" data-a="2">2</button><button class="btn" data-a="3">3</button><button class="btn" data-a="4">4</button><button class="btn" data-a="5">5</button><button class="btn" data-a="6">6</button><button class="btn wide" id="ck-dir">Clockwise</button></div>' +
      '<div class="row" id="ck-act"><button class="btn primary" id="ck-scr">Scramble</button><button class="btn" id="ck-reset">Reset</button><button class="btn primary" id="ck-solve">Solve</button></div>' +
      '<div class="ck-faces"><div class="ck-face"><small>Front</small><svg class="ck-svg" id="ck-f0" viewBox="-0.7 -0.7 3.4 3.4"></svg></div><div class="ck-face"><small>Back</small><svg class="ck-svg" id="ck-f1" viewBox="-0.7 -0.7 3.4 3.4"></svg></div></div>' +
      '<div class="sl-hud"><div class="rl-cell"><small>Moves</small><b id="ck-moves">0</b></div><div class="rl-cell"><small>Time</small><b id="ck-time">0.00</b></div></div>' +
      '<div class="err" id="ck-msg"></div>' +
      '<div id="ck-sol" hidden><div class="soltitle" id="ck-soltitle"></div><div class="chips" id="ck-chips"></div><div id="ck-player"></div><button class="btn primary" id="ck-back">Back</button></div>' +
      "</div>";
    const msg = $("ck-msg"),
      faces = [$("ck-f0"), $("ck-f1")],
      hands = [{}, {}],
      ang = [{}, {}],
      pins = [[], []];
    let state = new Array(14).fill(0).concat([15]),
      amount = 1,
      sign = 1,
      moves = 0,
      t0 = 0,
      tmr = 0,
      armed = false,
      mode = "play",
      busy = false,
      idleP = Promise.resolve(),
      startKeep = null;
    function mk(tag, attrs) {
      const e = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach(function (k) {
        e.setAttribute(k, attrs[k]);
      });
      return e;
    }
    function isCorner(r, c) {
      return (r === 0 || r === 2) && (c === 0 || c === 2);
    }
    function cornerAt(f, r, c) {
      const pc = f ? 2 - c : c;
      for (let i = 0; i < 4; i++) if (CK_PIN[i][0] === r && CK_PIN[i][1] === pc) return i;
      return -1;
    }
    function dispVal(f, r, c) {
      const pc = f ? 2 - c : c;
      if (isCorner(r, c)) {
        const v = state[ckVar(0, r, pc)];
        return f ? (12 - v) % 12 : v;
      }
      return state[ckVar(f, r, pc)];
    }
    for (let f = 0; f < 2; f++) {
      const svg = faces[f];
      svg.appendChild(mk("rect", { x: -0.62, y: -0.62, width: 3.24, height: 3.24, rx: 0.4, class: "ck-body" + (f ? " b" : "") }));
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++) {
          const g = mk("g", { transform: "translate(" + c + " " + r + ")", "data-f": f, "data-r": r, "data-c": c });
          g.appendChild(mk("circle", { cx: 0, cy: 0, r: 0.45, class: "ck-dial" + (isCorner(r, c) ? " w" : "") }));
          let t = "";
          for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI) / 6;
            t += "M" + (0.36 * Math.sin(a)).toFixed(3) + " " + (-0.36 * Math.cos(a)).toFixed(3) + "L" + (0.41 * Math.sin(a)).toFixed(3) + " " + (-0.41 * Math.cos(a)).toFixed(3);
          }
          g.appendChild(mk("path", { d: t, class: "ck-tick" }));
          const h = mk("g", { class: "ck-hand" });
          h.appendChild(mk("path", { d: "M-0.07 0L0 -0.34L0.07 0Z" }));
          h.appendChild(mk("circle", { cx: 0, cy: 0, r: 0.07 }));
          g.appendChild(h);
          svg.appendChild(g);
          hands[f][r + "," + c] = h;
          ang[f][r + "," + c] = 0;
        }
      for (let p = 0; p < 4; p++) {
        const x = (CK_PIN[p][1] === 0 ? 0.5 : 1.5),
          y = CK_PIN[p][0] === 0 ? 0.5 : 1.5,
          e = mk("circle", { cx: f ? 2 - x : x, cy: y, r: 0.17, class: "ck-pin", "data-pin": p });
        svg.appendChild(e);
        pins[f][p] = e;
      }
    }
    function setAng(f, r, c, a) {
      ang[f][r + "," + c] = a;
      hands[f][r + "," + c].setAttribute("transform", "rotate(" + a.toFixed(2) + ")");
    }
    function settle() {
      for (let f = 0; f < 2; f++) {
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) setAng(f, r, c, dispVal(f, r, c) * 30);
        for (let p = 0; p < 4; p++) {
          const up = f ? !((state[14] >> p) & 1) : (state[14] >> p) & 1;
          pins[f][p].setAttribute("class", "ck-pin" + (up ? " up" : ""));
        }
      }
    }
    function isSolved() {
      for (let i = 0; i < 14; i++) if (state[i]) return false;
      return true;
    }
    function spin(m, ms) {
      const q = ckParse(m),
        e = ckEffect(q.P, q.X),
        next = ckApply(state, m),
        start = [];
      state = next;
      for (let f = 0; f < 2; f++)
        for (let p = 0; p < 4; p++) {
          const up = f ? !((q.P >> p) & 1) : (q.P >> p) & 1;
          pins[f][p].setAttribute("class", "ck-pin" + (up ? " up" : ""));
        }
      const jobs = [];
      for (let f = 0; f < 2; f++)
        for (let r = 0; r < 3; r++)
          for (let c = 0; c < 3; c++) {
            const pc = f ? 2 - c : c,
              corner = isCorner(r, c),
              v = corner ? ckVar(0, r, pc) : ckVar(f, r, pc),
              d = e[v] * q.kf * (corner && f ? -1 : 1);
            if (d) jobs.push([f, r, c, ang[f][r + "," + c], d * 30]);
          }
      if (ms <= 0 || !jobs.length) {
        settle();
        return Promise.resolve();
      }
      const t1 = performance.now();
      return new Promise(function (res) {
        function fr(now) {
          const k = Math.min(1, (now - t1) / ms),
            ez = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          jobs.forEach(function (j) {
            setAng(j[0], j[1], j[2], j[3] + j[4] * ez);
          });
          if (k < 1) requestAnimationFrame(fr);
          else {
            settle();
            res();
          }
        }
        requestAnimationFrame(fr);
      });
    }
    function clock() {
      $("ck-time").textContent = ((performance.now() - t0) / 1000).toFixed(2);
    }
    function stopClock() {
      clearInterval(tmr);
      tmr = 0;
    }
    function reset(sc) {
      stopClock();
      t0 = 0;
      moves = 0;
      armed = false;
      $("ck-moves").textContent = "0";
      $("ck-time").textContent = "0.00";
      say(msg, "");
      state = new Array(14).fill(0).concat([15]);
      if (sc) {
        for (let i = 0; i < 14; i++) state[i] = (Math.random() * 12) | 0;
        state[14] = (Math.random() * 16) | 0;
        armed = true;
        if (isSolved()) return reset(true);
      }
      settle();
    }
    function userTurn(f, r, c) {
      if (mode !== "play" || busy) return;
      const X = cornerAt(f, r, c);
      if (X < 0) return;
      const a = amount * sign,
        m = ckName(state[14], X, f ? -a : a);
      busy = true;
      moves++;
      $("ck-moves").textContent = moves;
      if (armed && !t0) {
        t0 = performance.now();
        tmr = setInterval(clock, 50);
      }
      spin(m, 220).then(function () {
        busy = false;
        if (armed && isSolved()) {
          armed = false;
          stopClock();
          clock();
          say(msg, "Solved", "ok");
        }
      });
    }
    function userPin(f, p) {
      if (mode !== "play" || busy) return;
      state[14] ^= 1 << p;
      settle();
    }
    let dialDrag = null,
      dialMoved = false;
    faces.forEach(function (svg, f) {
      svg.style.touchAction = "none";
      function toSvg(e) {
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        return pt.matrixTransform(svg.getScreenCTM().inverse());
      }
      svg.addEventListener("pointerdown", function (e) {
        if (mode !== "play" || busy || e.button !== 0 || e.target.closest(".ck-pin")) return;
        const g = e.target.closest("g[data-r]");
        if (!g || !isCorner(+g.dataset.r, +g.dataset.c)) return;
        const r = +g.dataset.r,
          c = +g.dataset.c,
          p = toSvg(e);
        dialDrag = { f: f, r: r, c: c, cx: c, cy: r, last: Math.atan2(p.y - r, p.x - c), total: 0, base: ang[f][r + "," + c], svg: svg, start: p };
        dialMoved = false;
        dialDrag.pid = e.pointerId;
      });
      svg.addEventListener("pointermove", function (e) {
        if (!dialDrag || dialDrag.svg !== svg) return;
        const p = toSvg(e),
          a = Math.atan2(p.y - dialDrag.cy, p.x - dialDrag.cx);
        let d = a - dialDrag.last;
        if (d > Math.PI) d -= 2 * Math.PI;
        if (d < -Math.PI) d += 2 * Math.PI;
        dialDrag.last = a;
        dialDrag.total += (d * 180) / Math.PI;
        if (!dialMoved && Math.hypot(p.x - dialDrag.start.x, p.y - dialDrag.start.y) > 0.12) {
          dialMoved = true;
          svg.setPointerCapture(dialDrag.pid);
        }
        if (dialMoved) setAng(dialDrag.f, dialDrag.r, dialDrag.c, dialDrag.base + dialDrag.total);
      });
      function endDial() {
        if (!dialDrag || dialDrag.svg !== svg) return;
        const dd = dialDrag;
        dialDrag = null;
        if (!dialMoved) return;
        setTimeout(function () {
          dialMoved = false;
        }, 0);
        const hours = Math.max(-6, Math.min(6, Math.round(dd.total / 30)));
        settle();
        if (!hours) return;
        const ka = amount,
          ks = sign;
        amount = Math.abs(hours);
        sign = hours > 0 ? 1 : -1;
        userTurn(dd.f, dd.r, dd.c);
        amount = ka;
        sign = ks;
      }
      svg.addEventListener("pointerup", endDial);
      svg.addEventListener("pointercancel", endDial);
      svg.addEventListener("click", function (e) {
        if (dialMoved) return;
        const pin = e.target.closest(".ck-pin"),
          g = e.target.closest("g[data-r]");
        if (pin) userPin(f, +pin.dataset.pin);
        else if (g) userTurn(f, +g.dataset.r, +g.dataset.c);
      });
      svg.addEventListener("contextmenu", function (e) {
        const g = e.target.closest("g[data-r]");
        e.preventDefault();
        if (!g) return;
        const keep = sign;
        sign = -sign;
        userTurn(f, +g.dataset.r, +g.dataset.c);
        sign = keep;
      });
    });
    function syncCtl() {
      Array.prototype.forEach.call($("ck-ctl").querySelectorAll("[data-a]"), function (b) {
        b.classList.toggle("on", +b.dataset.a === amount);
      });
      $("ck-dir").textContent = sign > 0 ? "Clockwise" : "Counterclockwise";
      $("ck-dir").classList.toggle("on", sign < 0);
    }
    $("ck-ctl").onclick = function (e) {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.id === "ck-dir") sign = -sign;
      else amount = +b.dataset.a;
      syncCtl();
    };
    const view = {
      get busy() {
        return busy;
      },
      idle: function () {
        return idleP;
      },
      setState: function (s) {
        state = s.slice();
        settle();
        return Promise.resolve();
      },
      move: function (m, ms) {
        busy = true;
        idleP = spin(m, Math.max(ms, 0)).then(function () {
          busy = false;
        });
        return idleP;
      },
    };
    const adapter = {
      apply: function (s, mv) {
        let c = s.slice();
        mv.forEach(function (m) {
          c = ckApply(c, m);
        });
        return c;
      },
      invert: function (m) {
        return m.replace(/(\d+)([+-])/, function (_, n, sg) {
          return n + (sg === "+" ? "-" : "+");
        });
      },
      chip: function (m) {
        const g = /^([FB])(UL|UR|DR|DL)(\d+)([+-])\(([A-Z.]*)\)$/.exec(m);
        return "<span>" + g[2] + g[3] + g[4] + "</span><small>" + (g[1] === "F" ? "front " : "back ") + (g[5] ? g[5].replace(/\./g, " ") : "") + "</small>";
      },
      words: function (m) {
        const g = /^([FB])(UL|UR|DR|DL)(\d+)([+-])\(([A-Z.]*)\)$/.exec(m);
        return "On the " + (g[1] === "F" ? "front" : "back") + " side keep pins " + g[5].replace(/\./g, " ") + " up, turn the " + g[2] + " wheel " + (g[4] === "+" ? "clockwise" : "counterclockwise") + " by " + g[3];
      },
      tag: function () {
        return null;
      },
      adv: function () {
        return null;
      },
      box: "ck-chips",
    };
    const player = makePlayer("ck", view, function () {
      return "clock";
    }, adapter);
    const prow = $("ck-player").querySelector(".row:not(.parts)");
    prow.insertBefore($("ck-back"), prow.firstChild);
    function leave() {
      mode = "play";
      player.stop();
      player.clear();
      $("ck-sol").hidden = true;
      $("ck-ctl").hidden = false;
      $("ck-act").hidden = false;
      if (startKeep) state = startKeep.slice();
      settle();
    }
    $("ck-back").onclick = leave;
    $("ck-solve").onclick = function () {
      if (mode !== "play" || busy) return;
      if (isSolved()) {
        say(msg, "Solved", "ok");
        return;
      }
      stopClock();
      startKeep = state.slice();
      const start = state.slice(),
        list = ckSolve(start);
      mode = "sol";
      $("ck-ctl").hidden = true;
      $("ck-act").hidden = true;
      $("ck-sol").hidden = false;
      $("ck-soltitle").textContent = list.length + " " + plural(list.length);
      view.setState(start);
      player.load(list, start, null);
    };
    $("ck-scr").onclick = function () {
      if (mode !== "play" || busy) return;
      reset(true);
    };
    $("ck-reset").onclick = function () {
      if (mode !== "play" || busy) return;
      reset(false);
    };
    syncCtl();
    settle();
    return {
      pause: function () {
        player.stop();
      },
      refresh: function () {
        settle();
      },
      setSize: function () {},
      load: function () {},
      setPuzzle: function () {},
    };
  }
