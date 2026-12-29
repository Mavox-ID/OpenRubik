"use strict";
  class PolyView {
    constructor(kind, svg) {
      this.kind = kind;
      this.info = E.pzInfo(kind);
      this.svg = svg;
      this.state = this.info.home.slice();
      this.mark = this.info.home.map(function (v, i) {
        return i;
      });
      this.lg = logoFrame(this.info, kind);
      this.yaw = PZ_VIEW[kind].yaw;
      this.pitch = PZ_VIEW[kind].pitch;
      this.anim = null;
      this.hi = null;
      this.busy = false;
      this.chain = Promise.resolve();
      svg.setAttribute("viewBox", "-1.3 -1.3 2.6 2.6");
      svg.setAttribute("class", "pzsvg");
      this.bind();
      this.render();
    }
    bind() {
      const self = this;
      let drag = null;
      this.svg.addEventListener("pointerdown", function (e) {
        const t = e.target,
          ok =
            typeof self.dragMove === "function" &&
            !self.busy &&
            !(typeof SETTINGS !== "undefined" && SETTINGS.dragturn === false) &&
            t &&
            t.dataset &&
            t.dataset.i !== undefined;
        drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, hit: ok ? +t.dataset.i : -1 };
        try {
          self.svg.setPointerCapture(e.pointerId);
        } catch (err) {}
      });
      this.svg.addEventListener("pointermove", function (e) {
        if (!drag) return;
        if (drag.hit >= 0) {
          const ux = e.clientX - drag.sx,
            uy = e.clientY - drag.sy;
          if (ux * ux + uy * uy < 100) return;
          const nm = self.dragName(drag.hit, ux, uy);
          drag.hit = -1;
          if (nm) {
            self.dragMove(nm);
            drag = null;
          } else drag = { x: e.clientX, y: e.clientY, hit: -1 };
          return;
        }
        self.yaw += (e.clientX - drag.x) * 0.6;
        self.pitch = Math.max(-85, Math.min(85, self.pitch + (e.clientY - drag.y) * 0.6));
        drag = { x: e.clientX, y: e.clientY };
        self.render();
      });
      const end = function () {
        drag = null;
      };
      this.svg.addEventListener("pointerup", end);
      this.svg.addEventListener("pointercancel", end);
    }
    dragName(i, dx, dy) {
      const s = this.info.stickers && this.info.stickers[i];
      if (!s || !s.poly || !this.info.moves) return null;
      let c = [0, 0, 0];
      s.poly.forEach(function (p) {
        c = vadd(c, p);
      });
      c = vmul(c, 1 / s.poly.length);
      const yaw = this.yaw,
        pitch = this.pitch,
        total = this.info.stickers.length;
      const P = function (v) {
        return projectPt(viewRot(v, yaw, pitch));
      };
      const p0 = P(c),
        dl = Math.hypot(dx, dy);
      let best = null,
        bs = -2,
        bn = 0;
      this.info.moves.forEach(function (mv) {
        if (mv.members.indexOf(i) < 0 || mv.members.length >= total) return;
        [1, -1].forEach(function (sg) {
          const p1 = P(axisRot(c, mv.axis, sg * mv.angle * 0.1)),
            vx = p1[0] - p0[0],
            vy = p1[1] - p0[1],
            l = Math.hypot(vx, vy);
          if (l < 1e-7) return;
          const cs = (vx * dx + vy * dy) / (l * dl);
          if (cs > bs + 0.03 || (cs > bs - 0.03 && mv.members.length < bn)) {
            bs = cs;
            bn = mv.members.length;
            best = mv.name + (sg < 0 ? "'" : "");
          }
        });
      });
      return bs > 0.3 ? best : null;
    }
    logoMarkup(list) {
      const lg = this.lg;
      if (!lg) return null;
      if (!list.some(function (q) {
        return q.i === lg.i;
      }))
        return null;
      let c = lg.c,
        r = lg.r,
        d = lg.d;
      const a = this.anim;
      if (a && a.set.has(lg.i)) {
        c = axisRot(c, a.axis, a.angle);
        r = axisRot(r, a.axis, a.angle);
        d = axisRot(d, a.axis, a.angle);
      }
      const yaw = this.yaw,
        pitch = this.pitch;
      const P = function (v) {
        return projectPt(viewRot(v, yaw, pitch));
      };
      const tl = P(vsub(vsub(c, r), d)),
        tr = P(vsub(vadd(c, r), d)),
        bl = P(vadd(vsub(c, r), d));
      const m = [
        (tr[0] - tl[0]) / 100,
        (tr[1] - tl[1]) / 100,
        (bl[0] - tl[0]) / 100,
        (bl[1] - tl[1]) / 100,
        tl[0],
        tl[1],
      ];
      const col = pzColorOf(this.kind)(this.state[lg.i]);
      const ink = /^#[0-9a-f]{6}$/i.test(col) ? inkFor(col) : "#000000";
      return {
        i: lg.i,
        svg:
          '<g class="logo" style="--logo-ink:' +
          ink +
          '" transform="matrix(' +
          m
            .map(function (v) {
              return v.toFixed(5);
            })
            .join(",") +
          ')" pointer-events="none">' +
          (this.kind === "pyra" ? LOGO_ICON : LOGO_FULL) +
          "</g>",
      };
    }
    render() {
      const list = buildScene(this.info, this.state, this.yaw, this.pitch, this.anim, pzColorOf(this.kind));
      this.svg.innerHTML = sceneSVG(list, this.hi, this.logoMarkup(list));
    }
    resetMark() {
      this.mark = this.info.home.map(function (v, i) {
        return i;
      });
      this.lg = logoFrame(this.info, this.kind);
    }
    setHighlight(list) {
      this.hi = list && list.length ? new Set(list) : null;
      this.render();
    }
    membersOf(name) {
      const base = name.replace("'", "");
      const m = this.info.moves.filter(function (x) {
        return x.name === base;
      })[0];
      return m ? m.members : [];
    }
    setState(s) {
      this.state = s.slice();
      this.resetMark();
      this.render();
      if (this.onChange) this.onChange(this.state);
      return Promise.resolve();
    }
    animate(name, ms) {
      const self = this;
      const prime = name.length > 1 && name.charAt(name.length - 1) === "'";
      const base = prime ? name.slice(0, -1) : name;
      const mv = this.info.moves.filter(function (x) {
        return x.name === base;
      })[0];
      function finish() {
        self.anim = null;
        const dirSign = prime ? -1 : 1;
        if (self.lg && mv.members.indexOf(self.lg.i) >= 0) {
          self.lg.c = axisRot(self.lg.c, mv.axis, dirSign * mv.angle);
          self.lg.r = axisRot(self.lg.r, mv.axis, dirSign * mv.angle);
          self.lg.d = axisRot(self.lg.d, mv.axis, dirSign * mv.angle);
        }
        self.mark = E.pzApply(self.kind, self.mark, [name]);
        if (self.lg) self.lg.i = self.mark.indexOf(self.lg.orig);
        self.state = E.pzApply(self.kind, self.state, [name]);
        self.busy = false;
        self.render();
        if (self.onChange) self.onChange(self.state);
      }
      if (ms <= 30) {
        finish();
        return Promise.resolve();
      }
      this.busy = true;
      const set = new Set(mv.members),
        sign = prime ? -1 : 1;
      return new Promise(function (res) {
        const t0 = performance.now();
        function step(now) {
          const k = Math.min(1, (now - t0) / ms);
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          self.anim = { set: set, axis: mv.axis, angle: sign * mv.angle * e };
          self.render();
          if (k < 1) requestAnimationFrame(step);
          else {
            finish();
            res();
          }
        }
        requestAnimationFrame(step);
      });
    }
    move(name, ms) {
      const self = this;
      this.chain = this.chain.then(function () {
        return self.animate(name, ms);
      });
      return this.chain;
    }
    idle() {
      return this.chain;
    }
  }

  class PolyNet {
    constructor(kind, svg, cb) {
      this.kind = kind;
      this.info = E.pzInfo(kind);
      this.svg = svg;
      this.cb = cb;
      this.cells = [];
      this.marks = new Set();
      const net = this.info.net;
      svg.setAttribute("viewBox", "0 0 " + net.width + " " + net.height);
      svg.setAttribute("class", "pznet");
      let html = "";
      net.stickers.forEach(function (poly, i) {
        html +=
          '<polygon data-i="' +
          i +
          '" points="' +
          poly
            .map(function (p) {
              return p[0].toFixed(1) + "," + p[1].toFixed(1);
            })
            .join(" ") +
          '"/>';
      });
      net.labels.forEach(function (l) {
        html +=
          '<text x="' + l.x + '" y="' + l.y + '" text-anchor="middle" class="pzlab">' + l.text + "</text>";
      });
      svg.innerHTML = html;
      this.cells = Array.prototype.slice.call(svg.querySelectorAll("polygon"));
      const self = this;
      let down = false;
      function paintAt(e) {
        const t = document.elementFromPoint(e.clientX, e.clientY);
        if (t && t.dataset && t.dataset.i !== undefined) self.cb.onPaint(+t.dataset.i);
      }
      svg.addEventListener("pointerdown", function (e) {
        down = true;
        self.cb.onStroke();
        paintAt(e);
        try {
          svg.setPointerCapture(e.pointerId);
        } catch (err) {}
      });
      svg.addEventListener("pointermove", function (e) {
        if (down) paintAt(e);
      });
      const end = function () {
        down = false;
      };
      svg.addEventListener("pointerup", end);
      svg.addEventListener("pointercancel", end);
    }
    render(state) {
      const f = pzColorOf(this.kind),
        marks = this.marks;
      this.cells.forEach(function (c, i) {
        c.style.fill = f(state[i]);
        c.classList.toggle("mk", marks.has(i));
      });
    }
    mark(list) {
      this.marks = new Set(list || []);
    }
  }

  const CUB_SIDE = { M: "middle", S: "middle", E: "middle", U: "top", D: "bottom", R: "right", L: "left", F: "front", B: "back" };
  const CUB_KINDS = ["floppy", "domino", "tower3", "tower4", "cuboid4", "void", "pmorph"];
  function invName(m) {
    if (/2$/.test(m)) return m;
    return m.charAt(m.length - 1) === "'" ? m.slice(0, -1) : m + "'";
  }
  function pzChip(kind, m) {
    const base = m.replace("'", "");
    const prime = m.length > 1 && m.charAt(m.length - 1) === "'";
    const info = E.pzInfo(kind);
    const mv = info.moves.filter(function (x) {
      return x.name === base;
    })[0];
    const lab = mv.tip ? "tip" : mv.half ? "half turn" : prime ? "counter" : "clockwise";
    return miniPuzzle(kind, mv.members, 38) + "<span>" + m + "</span><small>" + lab + "</small>";
  }
  function pzWords(kind, m) {
    const base = m.replace("'", "");
    const prime = m.length > 1 && m.charAt(m.length - 1) === "'";
    const info = E.pzInfo(kind);
    const mv = info.moves.filter(function (x) {
      return x.name === base;
    })[0];
    const v = base.toUpperCase();
    if (CUB_SIDE[base.charAt(0)] && CUB_KINDS.indexOf(kind) >= 0)
      return "Turn the " + CUB_SIDE[base.charAt(0)] + " layer " + (mv.half ? "half a turn" : prime ? "counterclockwise" : "clockwise") + ", looking at that side";
    if (kind === "mpyra")
      return (
        "Turn the top " +
        ("abc".indexOf(base.charAt(1)) + 1) +
        (base.charAt(1) === "a" ? " layer" : " layers") +
        " at corner " +
        base.charAt(0) +
        (prime ? " counterclockwise" : " clockwise") +
        ", looking at that corner"
      );
    if (kind === "heli" || kind === "curvy") return "Turn half of the puzzle at the edge " + v + " by a half turn, looking at that edge";
    if (kind === "crystal") return "Turn the deep layer at face " + v + (prime ? " counterclockwise" : " clockwise") + ", looking at that face";
    if (kind === "skewbult") return "Turn half of the puzzle at the corner " + v + (prime ? " counterclockwise" : " clockwise") + ", looking at that corner";
    if (kind === "diamond") return "Turn half of the puzzle at face " + v + (prime ? " counterclockwise" : " clockwise") + ", looking at that face";
    return (
      (mv.tip ? "Turn only the tip at corner " : "Turn the layer at corner ") +
      v +
      (prime ? " counterclockwise" : " clockwise") +
      ", looking at that corner"
    );
  }

  function buildPuzzlePage(kind) {
    const root = $("tab-" + kind);
    const names =
      PZ_MOVES[kind] ||
      E.pzInfo(kind).moves.map(function (m) {
        return m.name;
      });
    const dod = kind === "kilo" || kind === "mega" || kind === "fto";
    const per = dod ? 6 : kind === "starminx" ? 10 : names.length;
    function padRows(list) {
      const rows = [];
      for (let k = 0; k < list.length; k += per) {
        const c = list.slice(k, k + per);
        rows.push(c);
        const pr = c
          .filter(function (x) {
            return !/2$/.test(x);
          })
          .map(function (x) {
            return x + "'";
          });
        if (pr.length) rows.push(pr);
      }
      return rows;
    }
    root.innerHTML =
      '<h2 class="sec">Solver</h2>' +
      '<div class="view"><div class="netbox"><svg id="' +
      kind +
      '-net"></svg></div><div class="stage pzst" id="' +
      kind +
      '-stage"><svg id="' +
      kind +
      '-svg"></svg></div></div>' +
      '<div class="low">' +
      '<div id="' +
      kind +
      '-edit">' +
      '<div class="row" style="gap:36px"><div class="palette" id="' +
      kind +
      '-pal"></div><div class="mvpad" id="' +
      kind +
      '-pad"></div></div>' +
      '<div class="row"><button class="btn" id="' +
      kind +
      '-blank">Clear</button><button class="btn" id="' +
      kind +
      '-reset">Reset</button><button class="btn" id="' +
      kind +
      '-scr">Scramble</button><button class="btn dis" id="' +
      kind +
      '-undo">Undo</button><button class="btn primary" id="' +
      kind +
      '-solve">Solve</button></div>' +
      "</div>" +
      '<div id="' +
      kind +
      '-sol" hidden><div class="soltitle" id="' +
      kind +
      '-soltitle"></div><div class="chips" id="' +
      kind +
      '-chips"></div><div id="' +
      kind +
      '-player"></div><button class="btn primary" id="' +
      kind +
      '-back">Back</button></div>' +
      '<div class="err" id="' +
      kind +
      '-msg"></div>' +
      "</div>" +
      '<h2 class="sec">Play</h2>' +
      '<div class="view1"><div class="stage pzst" id="' +
      kind +
      '-pstage"><svg id="' +
      kind +
      '-psvg"></svg></div></div>' +
      '<div class="low">' +
      '<div class="mvpad centered" id="' +
      kind +
      '-ppad"></div>' +
      '<div class="row"><button class="btn primary" id="' +
      kind +
      '-pgo">Scramble</button><button class="btn" id="' +
      kind +
      '-preset">Solved</button><button class="btn" id="' +
      kind +
      '-psend">To solver</button></div>' +
      '<div id="' +
      kind +
      '-kit"></div>' +
      '<div class="err" id="' +
      kind +
      '-pmsg"></div>' +
      "</div>";

    const info = E.pzInfo(kind);
    const colorOf = pzColorOf(kind);
    const view = new PolyView(kind, $(kind + "-svg"));
    const pview = new PolyView(kind, $(kind + "-psvg"));
    view.onChange = function (s) {
      net.render(s);
    };
    const msg = $(kind + "-msg");
    let st = info.home.slice(),
      color = 0,
      mode = "edit";
    const hist = [];
    function updUndo() {
      $(kind + "-undo").classList.toggle("dis", !hist.length);
    }
    const net = new PolyNet(kind, $(kind + "-net"), {
      onStroke: function () {
        if (view.busy || mode !== "edit") return;
        hist.push(st.slice());
        updUndo();
        net.mark([]);
      },
      onPaint: function (i) {
        if (view.busy || mode !== "edit") return;
        if (st[i] === color) return;
        st[i] = color;
        net.render(st);
        view.setState(st);
      },
    });
    function sync() {
      net.render(st);
      view.setState(st);
    }
    const pal = $(kind + "-pal");
    function buildPal() {
      pal.innerHTML = "";
      for (let c = 0; c < info.colorCount; c++) {
        const b = el("div", "pc" + (c === color ? " on" : ""));
        b.style.background = pzColors(kind)[c];
        b.onclick = function () {
          color = c;
          Array.prototype.forEach.call(pal.children, function (x) {
            x.classList.toggle("on", x === b);
          });
        };
        pal.appendChild(b);
      }
    }
    buildPal();
    const pad = $(kind + "-pad");
    function padMove(m) {
      if (mode !== "edit" || view.busy) return;
      say(msg, "");
      hist.push(st.slice());
      updUndo();
      net.mark([]);
      view.move(m, 190).then(function () {
        st = view.state.slice();
        net.render(st);
      });
    }
    view.dragMove = padMove;
    padRows(names).forEach(function (row) {
      const r = el("div", "mvrow");
      row.forEach(function (m) {
        const b = el("button", "mv");
        b.textContent = m;
        b.onclick = function () {
          padMove(m);
        };
        r.appendChild(b);
      });
      pad.appendChild(r);
    });
    $(kind + "-blank").onclick = function () {
      if (mode !== "edit" || view.busy) return;
      hist.push(st.slice());
      updUndo();
      st = st.map(function () {
        return -1;
      });
      net.mark([]);
      say(msg, "");
      sync();
    };
    $(kind + "-reset").onclick = function () {
      if (mode !== "edit" || view.busy) return;
      hist.push(st.slice());
      updUndo();
      st = info.home.slice();
      net.mark([]);
      say(msg, "");
      sync();
    };
    $(kind + "-scr").onclick = async function () {
      if (mode !== "edit" || view.busy) return;
      const r = await callEngine("pzScramble", [kind, SCR_LEN[kind]]);
      hist.push(st.slice());
      updUndo();
      st = r.state.slice();
      net.mark([]);
      say(msg, "");
      sync();
    };
    $(kind + "-undo").onclick = function () {
      if (mode !== "edit" || view.busy || !hist.length) return;
      st = hist.pop();
      updUndo();
      net.mark([]);
      say(msg, "");
      sync();
    };

    const adapter = {
      apply: function (s, m) {
        return E.pzApply(kind, s, m);
      },
      invert: invName,
      chip: function (m) {
        return pzChip(kind, m);
      },
      words: function (m) {
        return pzWords(kind, m);
      },
      tag: function (t) {
        return null;
      },
      adv: function (t, m) {
        return null;
      },
      box: kind + "-chips",
    };
    const player = makePlayer(
      kind,
      view,
      function () {
        return kind;
      },
      adapter,
    );
    const prow = $(kind + "-player").querySelector(".row:not(.parts)");
    prow.insertBefore($(kind + "-back"), prow.firstChild);
    function enter(moves, start) {
      mode = "sol";
      $(kind + "-edit").hidden = true;
      $(kind + "-sol").hidden = false;
      $(kind + "-soltitle").textContent = moves.length + " " + plural(moves.length);
      view.setState(start);
      player.load(moves, start, null);
    }
    let startKeep = null;
    $(kind + "-back").onclick = function () {
      const s = startKeep;
      mode = "edit";
      player.stop();
      player.clear();
      $(kind + "-sol").hidden = true;
      $(kind + "-edit").hidden = false;
      if (s) st = s.slice();
      sync();
    };
    $(kind + "-solve").onclick = async function () {
      if (mode !== "edit" || view.busy) return;
      say(msg, "");
      net.mark([]);
      net.render(st);
      if (st.indexOf(-1) >= 0) {
        say(msg, "Fill in every sticker first.");
        return;
      }
      const btn = $(kind + "-solve");
      btn.disabled = true;
      if (dod) say(msg, "Searching for a solution");
      try {
        const d = await callEngine("pzDiagnose", [kind, st]);
        if (d) {
          say(msg, d.msg, "bad");
          net.mark(d.bad);
          net.render(st);
          btn.disabled = false;
          return;
        }
        const wt = Wait.start(msg, kind);
        let r;
        try {
          r = await callEngine("pzSolve", [kind, st]);
        } finally {
          wt.stop(r && r.ok);
        }
        if (dod) say(msg, "");
        if (!r.ok) {
          say(msg, r.error, "bad");
          btn.disabled = false;
          return;
        }
        if (!r.moves.length) {
          say(msg, "Already solved. Nothing to do.");
          btn.disabled = false;
          return;
        }
        startKeep = st.slice();
        enter(r.moves, st.slice());
      } catch (e) {
        say(msg, "Error: " + e.message, "bad");
      }
      btn.disabled = false;
    };

    const pmsg = $(kind + "-pmsg");
    const faceIdx = {};
    info.stickers.forEach(function (stk, i) {
      (faceIdx[stk.face] = faceIdx[stk.face] || []).push(i);
    });
    const faceKeys = Object.keys(faceIdx);
    function doneFaces(state) {
      let n = 0;
      faceKeys.forEach(function (f) {
        const l = faceIdx[f];
        if (
          l.every(function (i) {
            return state[i] === state[l[0]];
          })
        )
          n++;
      });
      return n;
    }
    let lastGen = null;
    const kit = playKit({
      box: $(kind + "-kit"),
      chip: adapter.chip,
      words: adapter.words,
      code: function (m) {
        return m;
      },
      pl: {
        pfx: kind + "m",
        view: pview,
        ad: {
          apply: adapter.apply,
          invert: adapter.invert,
          chip: adapter.chip,
          words: adapter.words,
        },
        home: function () {
          return info.home;
        },
      },
      canMove: function () {
        return !pview.busy;
      },
      mv: function (m, ms) {
        return pview.move(m, ms);
      },
      gen: function (len) {
        return callEngine("pzScramble", [kind, len]).then(function (r) {
          return r.alg;
        });
      },
      parse: function (t) {
        const toks = t
          .replace(/[’‘`´]/g, "'")
          .split(/\s+/)
          .filter(Boolean);
        const ok = {};
        names.forEach(function (n) {
          ok[n] = 1;
        });
        for (const x of toks) if (!ok[x.replace("'", "")]) return { error: "Unknown move: " + x };
        return { moves: toks };
      },
      setSolved: function () {
        return pview.setState(info.home);
      },
      play: function (moves, ms) {
        let p = pview.idle();
        moves.forEach(function (m) {
          p = pview.move(m, ms);
        });
        return p;
      },
      solved: function () {
        if (dod) return Promise.resolve(doneFaces(pview.state) === faceKeys.length);
        return callEngine("pzSolve", [kind, pview.state]).then(function (r) {
          return !!(r && r.ok && !r.moves.length);
        });
      },
      left: function () {
        if (dod) return Promise.resolve([["Faces done", doneFaces(pview.state) + " / " + faceKeys.length]]);
        return callEngine("pzSolve", [kind, pview.state]).then(function (r) {
          return r && r.ok ? [["Moves to finish", r.moves.length]] : [];
        });
      },
      say: function (t) {
        say(pmsg, t);
      },
      placeholder: "Your scramble, e.g. " + names.slice(0, 3).join(" ") + "'",
    });
    kit.setLen(kind, SCR_RANGE[kind][0], SCR_RANGE[kind][1], SCR_RANGE[kind][2]);
    const ppad = $(kind + "-ppad");
    pview.dragMove = function (m) {
      if (pview.busy) return;
      say(pmsg, "");
      if (kit.ms() > 0) pview.setHighlight(pview.membersOf(m));
      kit.move(m);
      pview.idle().then(function () {
        pview.setHighlight(null);
      });
    };
    padRows(names).forEach(function (row) {
      const r = el("div", "mvrow");
      row.forEach(function (m) {
        const b = el("button", "mv");
        b.textContent = m;
        const hi = function () {
          pview.setHighlight(pview.membersOf(m));
        };
        const lo = function () {
          pview.setHighlight(null);
        };
        b.onmouseenter = hi;
        b.onmouseleave = lo;
        b.onfocus = hi;
        b.onblur = lo;
        b.onpointerdown = hi;
        b.onclick = function () {
          if (pview.busy) return;
          if (kit.ms() > 0) hi();
          kit.move(m);
          pview.idle().then(function () {
            pview.setHighlight(null);
          });
        };
        r.appendChild(b);
      });
      ppad.appendChild(r);
    });
    $(kind + "-pgo").onclick = async function () {
      if (pview.busy) return;
      say(pmsg, "");
      await kit.scramble();
    };
    $(kind + "-preset").onclick = function () {
      if (pview.busy) return;
      kit.reset();
      pview.setState(info.home);
    };
    $(kind + "-psend").onclick = function () {
      Handoff.set(kind, { state: Array.prototype.slice.call(pview.state) });
      location.href = pageUrl(kind, "solver");
    };
    function receive(d) {
      st = d.state.slice();
      hist.length = 0;
      updUndo();
      net.mark([]);
      if (mode !== "edit") {
        mode = "edit";
        player.stop();
        player.clear();
        $(kind + "-sol").hidden = true;
        $(kind + "-edit").hidden = false;
      }
      sync();
      say(msg, "");
    }
    sync();
    return {
      pause: function () {
        player.stop();
      },
      refresh: function () {
        buildPal();
        net.render(st);
        view.render();
        pview.render();
      },
      receive: receive,
    };
  }


