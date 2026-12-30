"use strict";
  function miniSlide(size) {
    const pal = ["#e0312d", "#fbbc15", "#62d416", "#27b3e8", "#8e4bff", "#ff7a1a", "#2f48d8", "#12cfa5"];
    const ink = ' stroke="#050506" stroke-width="0.06" stroke-linejoin="round"',
      t = 0.3;
    let out = "";
    out += isoQuad([3, 0, 0], [3, 3, 0], [3, 3, t], [3, 0, t], "#23262d", ink);
    out += isoQuad([0, 3, 0], [3, 3, 0], [3, 3, t], [0, 3, t], "#121317", ink);
    out += isoQuad([0, 0, t], [3, 0, t], [3, 3, t], [0, 3, t], "#1a1c22", ink);
    const order = [0, 1, 3, 2, 4, 6, 5, 7];
    const sorted = order.slice().sort(function (a, b) {
      return (a % 3) + ((a / 3) | 0) - ((b % 3) + ((b / 3) | 0));
    });
    sorted.forEach(function (i) {
      const x0 = (i % 3) + 0.08,
        y0 = ((i / 3) | 0) + 0.08,
        x1 = x0 + 0.84,
        y1 = y0 + 0.84,
        z0 = t,
        z1 = t + 0.22,
        c = pal[i % pal.length],
        sk = ' stroke="#050506" stroke-width="0.05" stroke-linejoin="round"';
      out += isoQuad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], darken(c, 0.55), sk);
      out += isoQuad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], darken(c, 0.7), sk);
      out += isoQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], c, sk);
      out += isoQuad([x0 + 0.1, y0 + 0.1, z1], [x0 + 0.5, y0 + 0.1, z1], [x0 + 0.5, y0 + 0.2, z1], [x0 + 0.1, y0 + 0.2, z1], "rgba(255,255,255,0.5)");
    });
    return '<svg class="mini" width="' + size + '" height="' + size + '" viewBox="-2.75 -0.7 5.5 4.5">' + out + "</svg>";
  }
  function slNeigh(n, i) {
    const r = (i / n) | 0,
      c = i % n,
      o = [];
    if (r > 0) o.push(i - n);
    if (r < n - 1) o.push(i + n);
    if (c > 0) o.push(i - 1);
    if (c < n - 1) o.push(i + 1);
    return o;
  }
  function slSolve(n, state) {
    const N = n * n,
      s = state.slice(),
      out = [],
      locked = new Uint8Array(N);
    function step(to) {
      const b = s.indexOf(0);
      out.push(s[to]);
      s[b] = s[to];
      s[to] = 0;
    }
    function place(tiles) {
      const k = tiles.length,
        goal = tiles.map(function (t) {
          return t - 1;
        });
      const pos = tiles.map(function (t) {
        return s.indexOf(t);
      });
      const b0 = s.indexOf(0);
      const key = function (p, b) {
        return (((k > 1 ? p[0] * N + p[1] : p[0]) * N + b) | 0);
      };
      const start = key(pos, b0);
      const prev = new Map();
      prev.set(start, [-1, -1]);
      let fr = [[pos.slice(), b0]],
        found = null;
      const isGoal = function (p) {
        for (let q = 0; q < k; q++) if (p[q] !== goal[q]) return false;
        return true;
      };
      if (isGoal(pos)) return;
      while (fr.length && !found) {
        const nx = [];
        for (let q = 0; q < fr.length && !found; q++) {
          const p = fr[q][0],
            b = fr[q][1],
            ck = key(p, b);
          const nb = slNeigh(n, b);
          for (let j = 0; j < nb.length; j++) {
            const t = nb[j];
            if (locked[t]) continue;
            const np = p.slice();
            for (let z = 0; z < k; z++) if (np[z] === t) np[z] = b;
            const kk = key(np, t);
            if (prev.has(kk)) continue;
            prev.set(kk, [ck, t]);
            if (isGoal(np)) {
              found = kk;
              break;
            }
            nx.push([np, t]);
          }
        }
        fr = nx;
      }
      const seq = [];
      let cur = found;
      while (cur !== start) {
        const pr = prev.get(cur);
        seq.push(pr[1]);
        cur = pr[0];
      }
      seq.reverse().forEach(step);
    }
    function final3(top, left) {
      const cells = [];
      for (let r = top; r < n; r++) for (let c = left; c < n; c++) cells.push(r * n + c);
      const idx = {};
      cells.forEach(function (c, i) {
        idx[c] = i;
      });
      const lab = {};
      cells.forEach(function (c, i) {
        lab[c === N - 1 ? 0 : c + 1] = i === 8 ? 0 : i + 1;
      });
      const nb = cells.map(function (c) {
        return slNeigh(n, c)
          .filter(function (x) {
            return idx[x] !== undefined;
          })
          .map(function (x) {
            return idx[x];
          });
      });
      const enc = function (a) {
        let v = 0;
        for (let i = 0; i < 9; i++) v = v * 9 + a[i];
        return v;
      };
      const st = cells.map(function (c) {
        return lab[s[c]];
      });
      const goal = [1, 2, 3, 4, 5, 6, 7, 8, 0];
      const gk = enc(goal);
      if (enc(st) === gk) return;
      const prev = new Map();
      prev.set(enc(st), null);
      let fr = [st],
        found = false;
      while (fr.length && !found) {
        const nx = [];
        for (let q = 0; q < fr.length && !found; q++) {
          const a = fr[q],
            ak = enc(a),
            b = a.indexOf(0);
          for (let j = 0; j < nb[b].length; j++) {
            const t = nb[b][j],
              c = a.slice();
            c[b] = c[t];
            c[t] = 0;
            const ck = enc(c);
            if (prev.has(ck)) continue;
            prev.set(ck, [ak, cells[t]]);
            if (ck === gk) {
              found = true;
              break;
            }
            nx.push(c);
          }
        }
        fr = nx;
      }
      const seq = [];
      let cur = gk;
      while (prev.get(cur)) {
        seq.push(prev.get(cur)[1]);
        cur = prev.get(cur)[0];
      }
      seq.reverse().forEach(step);
    }
    let top = 0,
      left = 0;
    while (n - top > 3 || n - left > 3) {
      const rows = n - top,
        cols = n - left;
      if (rows >= cols) {
        const ts = [];
        for (let c = left; c < n; c++) ts.push(top * n + c + 1);
        for (let q = 0; q < ts.length - 2; q++) {
          place([ts[q]]);
          locked[ts[q] - 1] = 1;
        }
        place(ts.slice(-2));
        ts.slice(-2).forEach(function (t) {
          locked[t - 1] = 1;
        });
        top++;
      } else {
        const ts = [];
        for (let r = top; r < n; r++) ts.push(r * n + left + 1);
        for (let q = 0; q < ts.length - 2; q++) {
          place([ts[q]]);
          locked[ts[q] - 1] = 1;
        }
        place(ts.slice(-2));
        ts.slice(-2).forEach(function (t) {
          locked[t - 1] = 1;
        });
        left++;
      }
    }
    final3(top, left);
    return out;
  }
  function buildSlidePage() {
    const root = $("tab-slide");
    root.innerHTML =
      '<div class="sl">' +
      '<div class="row" id="sl-ctl"><div class="seg" id="sl-size"><button data-n="3">3×3</button><button data-n="4" class="on">4×4</button><button data-n="5">5×5</button></div>' +
      '<button class="btn primary" id="sl-scr">Scramble</button><button class="btn" id="sl-reset">Reset</button><button class="btn primary" id="sl-solve">Solve</button></div>' +
      '<div class="sl-boardwrap"><div class="sl-board" id="sl-board"></div></div>' +
      '<div class="sl-hud"><div class="rl-cell"><small>Moves</small><b id="sl-moves">0</b></div><div class="rl-cell"><small>Time</small><b id="sl-time">0.00</b></div></div>' +
      '<div class="err" id="sl-msg"></div>' +
      '<div id="sl-sol" hidden><div class="soltitle" id="sl-soltitle"></div><div class="chips" id="sl-chips"></div><div id="sl-player"></div><button class="btn primary" id="sl-back">Back</button></div>' +
      '<div class="row" id="sl-pic"><label class="btn">Picture<input type="file" id="sl-file" accept="image/*" hidden></label><button class="btn" id="sl-def">Default</button>' +
      '<label class="sl-chk"><input type="checkbox" id="sl-num" checked><span>Numbers</span></label></div>' +
      "</div>";
    const board = $("sl-board"),
      msg = $("sl-msg");
    let n = 4,
      state = [],
      tiles = [],
      moves = 0,
      t0 = 0,
      tmr = 0,
      armed = false,
      mode = "play",
      busy = false,
      idleP = Promise.resolve(),
      startKeep = null;
    function drawDefault() {
      const c = document.createElement("canvas");
      c.width = c.height = 600;
      const x = c.getContext("2d");
      const g = x.createLinearGradient(0, 0, 0, 600);
      g.addColorStop(0, "#3a7bd5");
      g.addColorStop(0.55, "#f6d365");
      g.addColorStop(1, "#fda085");
      x.fillStyle = g;
      x.fillRect(0, 0, 600, 600);
      x.fillStyle = "#fff4c2";
      x.beginPath();
      x.arc(430, 220, 84, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = "#5b4b8a";
      x.beginPath();
      x.moveTo(0, 400);
      x.lineTo(120, 270);
      x.lineTo(230, 380);
      x.lineTo(340, 250);
      x.lineTo(470, 390);
      x.lineTo(600, 300);
      x.lineTo(600, 600);
      x.lineTo(0, 600);
      x.fill();
      x.fillStyle = "#2f6f4e";
      x.beginPath();
      x.moveTo(0, 450);
      x.quadraticCurveTo(150, 350, 300, 440);
      x.quadraticCurveTo(450, 520, 600, 400);
      x.lineTo(600, 600);
      x.lineTo(0, 600);
      x.fill();
      x.fillStyle = "#1d4a35";
      x.beginPath();
      x.moveTo(0, 520);
      x.quadraticCurveTo(200, 470, 380, 530);
      x.quadraticCurveTo(500, 570, 600, 500);
      x.lineTo(600, 600);
      x.lineTo(0, 600);
      x.fill();
      let seed = 7;
      const rnd = function () {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      const dots = ["#ffffff", "#ec3030", "#52d467", "#2b61ff", "#f3ee1f", "#ff7a1a"];
      for (let k = 0; k < 70; k++) {
        x.fillStyle = dots[k % dots.length];
        x.globalAlpha = 0.55 + rnd() * 0.4;
        x.beginPath();
        x.arc(rnd() * 600, rnd() * 600, 5 + rnd() * 13, 0, Math.PI * 2);
        x.fill();
      }
      x.globalAlpha = 1;
      x.fillStyle = "#ec3030";
      x.fillRect(110, 190, 46, 46);
      x.fillStyle = "#2b61ff";
      x.fillRect(156, 236, 46, 46);
      x.fillStyle = "#52d467";
      x.fillRect(64, 236, 46, 46);
      return c.toDataURL("image/jpeg", 0.9);
    }
    let pic = drawDefault();
    function solvedState() {
      const s = [];
      for (let i = 1; i < n * n; i++) s.push(i);
      s.push(0);
      return s;
    }
    function put(t, ms) {
      const d = tiles[t],
        i = state.indexOf(t);
      d.style.transition = ms > 0 ? "left " + ms + "ms ease, top " + ms + "ms ease" : "none";
      d.style.left = ((i % n) * 100) / n + "%";
      d.style.top = (((i / n) | 0) * 100) / n + "%";
    }
    function layout(ms) {
      for (let t = 1; t < n * n; t++) put(t, ms);
    }
    function tileDir(a, t) {
      const b = a.indexOf(0),
        i = a.indexOf(t);
      return b === i - n ? "u" : b === i + n ? "d" : b === i - 1 ? "l" : "r";
    }
    function slide(t) {
      const b = state.indexOf(0),
        i = state.indexOf(t);
      state[b] = t;
      state[i] = 0;
    }
    function isSolved() {
      for (let i = 0; i < n * n - 1; i++) if (state[i] !== i + 1) return false;
      return true;
    }
    function build() {
      board.innerHTML = "";
      tiles = [];
      for (let t = 1; t < n * n; t++) {
        const d = el("div", "sl-t"),
          im = el("i"),
          lb = el("b"),
          h = t - 1;
        im.style.backgroundImage = 'url("' + pic + '")';
        im.style.backgroundSize = n * 100 + "% " + n * 100 + "%";
        im.style.backgroundPosition = ((h % n) * 100) / (n - 1) + "% " + (((h / n) | 0) * 100) / (n - 1) + "%";
        lb.textContent = t;
        d.style.width = d.style.height = 100 / n + "%";
        d.appendChild(im);
        d.appendChild(lb);
        d.onclick = function () {
          if (slideSwiped) return;
          userMove(t);
        };
        d.addEventListener("pointerdown", function (e) {
          if (mode !== "play" || busy) return;
          slideDrag = { t: t, x: e.clientX, y: e.clientY, id: e.pointerId };
          slideSwiped = false;
        });
        board.appendChild(d);
        tiles[t] = d;
      }
      board.classList.toggle("nonum", !$("sl-num").checked);
      layout(0);
    }
    let slideDrag = null,
      slideSwiped = false;
    board.style.touchAction = "none";
    board.addEventListener("pointermove", function (e) {
      if (!slideDrag) return;
      const dx = e.clientX - slideDrag.x,
        dy = e.clientY - slideDrag.y,
        size = board.getBoundingClientRect().width / n;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < size * 0.28) return;
      const t = slideDrag.t,
        b = state.indexOf(0),
        i = state.indexOf(t),
        horiz = Math.abs(dx) > Math.abs(dy);
      slideDrag = null;
      let ok = false;
      if (horiz && ((b / n) | 0) === ((i / n) | 0)) ok = dx > 0 ? b > i : b < i;
      if (!horiz && b % n === i % n) ok = dy > 0 ? b > i : b < i;
      if (!ok) return;
      slideSwiped = true;
      userMove(t);
    });
    function endSlideDrag() {
      slideDrag = null;
      if (slideSwiped)
        setTimeout(function () {
          slideSwiped = false;
        }, 0);
    }
    board.addEventListener("pointerup", endSlideDrag);
    board.addEventListener("pointercancel", endSlideDrag);
    function clock() {
      $("sl-time").textContent = ((performance.now() - t0) / 1000).toFixed(2);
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
      $("sl-moves").textContent = "0";
      $("sl-time").textContent = "0.00";
      say(msg, "");
      state = solvedState();
      if (sc) {
        let b = n * n - 1,
          last = -1;
        for (let k = 0; k < 60 * n * n || isSolved(); k++) {
          const nb = slNeigh(n, b).filter(function (x) {
            return x !== last;
          });
          const t = nb[(Math.random() * nb.length) | 0];
          state[b] = state[t];
          state[t] = 0;
          last = b;
          b = t;
        }
        armed = true;
      }
      layout(0);
    }
    function userMove(t) {
      if (mode !== "play" || busy) return;
      const b = state.indexOf(0),
        i = state.indexOf(t),
        rb = (b / n) | 0,
        ri = (i / n) | 0;
      if (rb !== ri && b % n !== i % n) return;
      const step = rb === ri ? (i > b ? 1 : -1) : i > b ? n : -n,
        list = [];
      for (let p = b + step; ; p += step) {
        list.push(state[p]);
        if (p === i) break;
      }
      list.forEach(function (x) {
        slide(x);
      });
      list.forEach(function (x) {
        put(x, 110);
      });
      moves += list.length;
      $("sl-moves").textContent = moves;
      if (armed && !t0) {
        t0 = performance.now();
        tmr = setInterval(clock, 50);
      }
      if (armed && isSolved()) {
        armed = false;
        stopClock();
        clock();
        say(msg, "Solved", "ok");
      }
    }
    function dirMove(dr, dc) {
      const b = state.indexOf(0),
        r = ((b / n) | 0) + dr,
        c = (b % n) + dc;
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      userMove(state[r * n + c]);
    }
    const view = {
      get busy() {
        return busy;
      },
      idle: function () {
        return idleP;
      },
      setState: function (s) {
        state = s.slice();
        layout(0);
        return Promise.resolve();
      },
      move: function (m, ms) {
        const t = parseInt(m, 10);
        slide(t);
        put(t, ms);
        busy = true;
        idleP = sleep(Math.max(ms, 0)).then(function () {
          busy = false;
        });
        return idleP;
      },
    };
    const arrow = { u: "up", d: "down", l: "left", r: "right" },
      flip = { u: "d", d: "u", l: "r", r: "l" };
    const adapter = {
      apply: function (s, mv) {
        const a = s.slice();
        mv.forEach(function (m) {
          const t = parseInt(m, 10),
            b = a.indexOf(0),
            i = a.indexOf(t);
          a[b] = t;
          a[i] = 0;
        });
        return a;
      },
      invert: function (m) {
        return parseInt(m, 10) + flip[m.slice(-1)];
      },
      chip: function (m) {
        return "<span>" + parseInt(m, 10) + "</span><small>" + arrow[m.slice(-1)] + "</small>";
      },
      words: function (m) {
        return "Slide tile " + parseInt(m, 10) + " " + arrow[m.slice(-1)] + " into the empty space";
      },
      tag: function () {
        return null;
      },
      adv: function () {
        return null;
      },
      box: "sl-chips",
    };
    const player = makePlayer("sl", view, function () {
      return "slide";
    }, adapter);
    const prow = $("sl-player").querySelector(".row:not(.parts)");
    prow.insertBefore($("sl-back"), prow.firstChild);
    function enter(list, start) {
      mode = "sol";
      $("sl-ctl").hidden = true;
      $("sl-pic").hidden = true;
      $("sl-sol").hidden = false;
      $("sl-soltitle").textContent = list.length + " " + plural(list.length);
      view.setState(start);
      player.load(list, start, null);
    }
    $("sl-back").onclick = function () {
      mode = "play";
      player.stop();
      player.clear();
      $("sl-sol").hidden = true;
      $("sl-ctl").hidden = false;
      $("sl-pic").hidden = false;
      if (startKeep) state = startKeep.slice();
      layout(0);
    };
    $("sl-solve").onclick = function () {
      if (mode !== "play" || busy) return;
      if (isSolved()) {
        say(msg, "Solved", "ok");
        return;
      }
      stopClock();
      say(msg, "");
      startKeep = state.slice();
      const start = state.slice();
      setTimeout(function () {
        const sim = start.slice(),
          list = slSolve(n, start).map(function (t) {
            const d = tileDir(sim, t),
              b = sim.indexOf(0),
              i = sim.indexOf(t);
            sim[b] = t;
            sim[i] = 0;
            return t + d;
          });
        enter(list, start);
      }, 20);
    };
    $("sl-scr").onclick = function () {
      if (mode !== "play" || busy) return;
      reset(true);
    };
    $("sl-reset").onclick = function () {
      if (mode !== "play" || busy) return;
      reset(false);
    };
    $("sl-size").onclick = function (e) {
      const b = e.target.closest("button");
      if (!b || mode !== "play" || busy) return;
      n = +b.dataset.n;
      Array.prototype.forEach.call($("sl-size").children, function (x) {
        x.classList.toggle("on", x === b);
      });
      state = solvedState();
      build();
      reset(false);
    };
    $("sl-num").onchange = function () {
      board.classList.toggle("nonum", !this.checked);
    };
    $("sl-def").onclick = function () {
      pic = drawDefault();
      build();
    };
    $("sl-file").onchange = function () {
      const f = this.files && this.files[0];
      this.value = "";
      if (!f) return;
      const fr = new FileReader();
      fr.onload = function () {
        const im = new Image();
        im.onload = function () {
          const c = document.createElement("canvas");
          c.width = c.height = 600;
          const iw = im.naturalWidth,
            ih = im.naturalHeight,
            q = Math.min(iw, ih);
          c.getContext("2d").drawImage(im, (iw - q) / 2, (ih - q) / 2, q, q, 0, 0, 600, 600);
          pic = c.toDataURL("image/jpeg", 0.9);
          build();
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(f);
    };
    document.addEventListener("keydown", function (e) {
      if (curTab !== "slide" || mode !== "play" || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key,
        m = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowLeft: [0, 1], ArrowRight: [0, -1] }[k];
      if (!m) return;
      e.preventDefault();
      dirMove(m[0], m[1]);
    });
    state = solvedState();
    build();
    return {
      pause: function () {
        player.stop();
      },
      refresh: function () {
        layout(0);
      },
    };
  }
