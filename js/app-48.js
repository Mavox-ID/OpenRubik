"use strict";
  const Rem = (function () {
    const COL = [
      "#e0312d",
      "#62d416",
      "#fbbc15",
      "#27b3e8",
      "#ff7a1a",
      "#8e4bff",
      "#ff4da6",
      "#12cfa5",
      "#eef1f6",
      "#2f48d8",
    ];
    const TONES = [262, 330, 392, 494, 294, 370, 440, 523, 349, 415];
    const root = $("rl"),
      boardEl = $("rl-board"),
      centerEl = $("rl-center"),
      msgEl = $("rl-msg"),
      overEl = $("rl-over");
    const sN = $("rl-n"),
      sSp = $("rl-sp"),
      sLim = $("rl-lim"),
      sMs = $("rl-ms");
    let n = 4,
      tiles = [],
      phase = "idle",
      seq = [],
      pos = 0,
      mistakes = 0,
      run = 0,
      limTimer = 0,
      raf = 0,
      st = null,
      cfg = null,
      soundOn = SETTINGS.sound !== false,
      limOn = false,
      ac = null;
    centerEl.innerHTML = LOGO;
    function lighten(hex, a) {
      const v = parseInt(hex.slice(1), 16),
        r = v >> 16,
        g = (v >> 8) & 255,
        b = v & 255;
      const m = function (c) {
        return Math.round(c + (255 - c) * a);
      };
      return "rgb(" + m(r) + "," + m(g) + "," + m(b) + ")";
    }
    function clipPoly(poly, f) {
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const A = poly[i],
          B = poly[(i + 1) % poly.length],
          fa = f(A),
          fb = f(B);
        if (fa >= 0) out.push(A);
        if (fa >= 0 !== fb >= 0) {
          const t = fa / (fa - fb);
          out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
        }
      }
      return out;
    }
    function tilePoints(cnt, k) {
      const a = (Math.PI * (180 + (k * 360) / cnt)) / 180,
        b = (Math.PI * (180 + ((k + 1) * 360) / cnt)) / 180;
      const d = 1.6 + 2.6,
        lo = 7.6,
        hi = 92.4;
      const ua = [Math.cos(a), Math.sin(a)],
        ub = [Math.cos(b), Math.sin(b)];
      let poly = [
        [lo, lo],
        [hi, lo],
        [hi, hi],
        [lo, hi],
      ];
      poly = clipPoly(poly, function (p) {
        return ua[0] * (p[1] - 50) - ua[1] * (p[0] - 50) - d;
      });
      poly = clipPoly(poly, function (p) {
        return -(ub[0] * (p[1] - 50) - ub[1] * (p[0] - 50)) - d;
      });
      return poly;
    }
    function build() {
      const parts = [
        '<svg viewBox="0 0 100 100"><defs><linearGradient id="rlg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="100" height="100" rx="10" class="rl-frame"/>',
      ];
      for (let k = 0; k < n; k++) {
        const pts = tilePoints(n, k)
          .map(function (p) {
            return p[0].toFixed(2) + "," + p[1].toFixed(2);
          })
          .join(" ");
        parts.push(
          '<g class="rl-tile" data-i="' +
            k +
            '" style="--lit:' +
            lighten(COL[k], 0.55) +
            '"><polygon class="b" points="' +
            pts +
            '" fill="' +
            COL[k] +
            '" stroke="' +
            COL[k] +
            '" stroke-width="5.2" stroke-linejoin="round"/><polygon class="s" points="' +
            pts +
            '" fill="url(#rlg)" stroke="url(#rlg)" stroke-width="5.2" stroke-linejoin="round" pointer-events="none"/></g>',
        );
      }
      parts.push('<rect x="27" y="27" width="46" height="46" rx="7" class="rl-frame"/></svg>');
      boardEl.innerHTML = parts.join("");
      tiles = Array.prototype.slice.call(boardEl.querySelectorAll(".rl-tile"));
    }
    function tone(freq, ms, type, gain) {
      if (!soundOn) return;
      try {
        if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state === "suspended") ac.resume();
        const o = ac.createOscillator(),
          g = ac.createGain(),
          t = ac.currentTime;
        o.type = type || "sine";
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(gain || 0.18, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t);
        o.stop(t + ms / 1000 + 0.03);
      } catch (e) {}
    }
    function fmt(ms) {
      ms = Math.max(0, Math.floor(ms));
      const h = Math.floor(ms / 3600000),
        m = Math.floor(ms / 60000) % 60,
        s = Math.floor(ms / 1000) % 60,
        t = ms % 1000;
      const p2 = function (v) {
          return v < 10 ? "0" + v : "" + v;
        },
        p3 = function (v) {
          return v < 10 ? "00" + v : v < 100 ? "0" + v : "" + v;
        };
      if (h > 0) return h + ":" + p2(m) + ":" + p2(s) + "." + p3(t);
      if (m > 0) return m + ":" + p2(s) + "." + p3(t);
      return s + "." + p3(t);
    }
    function setMsg(t) {
      msgEl.textContent = t || "";
    }
    function flash(i, ms) {
      return new Promise(function (res) {
        const g = tiles[i];
        if (!g) {
          res();
          return;
        }
        g.classList.add("lit");
        tone(TONES[i], Math.max(ms, 120), "sine", 0.2);
        setTimeout(function () {
          g.classList.remove("lit");
          res();
        }, ms);
      });
    }
    function clearLim() {
      if (limTimer) {
        clearTimeout(limTimer);
        limTimer = 0;
      }
    }
    function armLim() {
      clearLim();
      if (cfg.lim > 0)
        limTimer = setTimeout(function () {
          fail("time");
        }, cfg.lim * 1000);
    }
    function hud() {
      $("rl-lvl").textContent = seq.length;
      $("rl-mis").textContent = mistakes + " / " + cfg.allowed;
    }
    function tick() {
      if (phase === "idle" || phase === "over") return;
      $("rl-time").textContent = fmt(performance.now() - st.t0);
      raf = requestAnimationFrame(tick);
    }
    function rnd() {
      return Math.floor(Math.random() * cfg.n);
    }
    async function playSeq(tok) {
      phase = "show";
      setMsg("Watch");
      clearLim();
      await sleep(550);
      const on = Math.max(120, cfg.speed * 700),
        gap = Math.max(70, cfg.speed * 300);
      for (let i = 0; i < seq.length; i++) {
        if (tok !== run) return;
        await flash(seq[i], on);
        await sleep(gap);
      }
      if (tok !== run) return;
      phase = "input";
      pos = 0;
      setMsg("Repeat");
      st.lastAt = performance.now();
      armLim();
    }
    function levelUp() {
      clearLim();
      phase = "wait";
      st.levelsDone++;
      seq.push(rnd());
      hud();
      setMsg("Level " + seq.length);
      const tok = ++run;
      setTimeout(function () {
        if (tok === run) playSeq(tok);
      }, 250);
    }
    function fail(reason) {
      if (phase !== "input") return;
      clearLim();
      phase = "wait";
      mistakes++;
      st.wrong++;
      hud();
      boardEl.classList.add("bad");
      setTimeout(function () {
        boardEl.classList.remove("bad");
      }, 350);
      tone(110, 380, "sawtooth", 0.16);
      if (mistakes > cfg.allowed) {
        over(reason);
        return;
      }
      setMsg(reason === "time" ? "Time is up" : "Wrong color");
      const tok = ++run;
      setTimeout(function () {
        if (tok === run) playSeq(tok);
      }, 800);
    }
    function answer(i) {
      const t = performance.now();
      st.presses++;
      if (i === seq[pos]) {
        st.correct++;
        const d = t - st.lastAt;
        st.respSum += d;
        st.respN++;
        if (d < st.fast) st.fast = d;
        st.lastAt = t;
        pos++;
        if (pos >= seq.length) levelUp();
        else armLim();
      } else fail("wrong");
    }
    function press(i) {
      if (phase === "idle") {
        flash(i, 200);
        return;
      }
      if (phase !== "input") return;
      flash(i, 200);
      answer(i);
    }
    function bestKey(c) {
      return "rl-best-" + c;
    }
    function getBest(c) {
      try {
        return +(localStorage.getItem(bestKey(c)) || 0);
      } catch (e) {
        return 0;
      }
    }
    function saveBest() {
      try {
        if (st.levelsDone > getBest(cfg.n)) localStorage.setItem(bestKey(cfg.n), String(st.levelsDone));
      } catch (e) {}
    }
    function showBest() {
      const b = getBest(+sN.value);
      $("rl-best").textContent = b ? "Best: " + b : "";
    }
    function rows() {
      const dur = st.tEnd - st.t0,
        acc = st.presses ? Math.round((st.correct * 1000) / st.presses) / 10 : 0;
      const res = { wrong: "Wrong color", time: "Time ran out", stop: "Stopped" }[st.reason];
      return [
        ["Ended by", res],
        ["Level reached", seq.length],
        ["Levels completed", st.levelsDone],
        ["Time", fmt(dur)],
        ["Presses", st.presses],
        ["Correct presses", st.correct],
        ["Mistakes", st.wrong],
        ["Accuracy", acc + "%"],
        ["Average answer", st.respN ? fmt(st.respSum / st.respN) : "none"],
        ["Fastest answer", st.respN ? fmt(st.fast) : "none"],
        ["Colors", cfg.n],
        ["Speed", cfg.speed.toFixed(2) + " s per color"],
        ["Answer time", cfg.lim ? cfg.lim + " s" : "Off"],
        ["Mistakes allowed", cfg.allowed],
      ];
    }
    function renderOver() {
      const rs = rows();
      overEl.innerHTML =
        '<div class="rl-card"><h2>Statistics</h2><dl>' +
        rs
          .map(function (r) {
            return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>";
          })
          .join("") +
        '</dl><div class="rl-btns"><button class="btn" id="rl-copy">Copy</button><button class="btn" id="rl-save">Download</button><button class="btn primary" id="rl-again">Play again</button></div></div>';
      const text =
        "Rem-Level\n" +
        rs
          .map(function (r) {
            return r[0] + ": " + r[1];
          })
          .join("\n");
      $("rl-save").onclick = function () {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
        a.download = "rem-level-statistics.txt";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () {
          URL.revokeObjectURL(a.href);
        }, 1000);
      };
      $("rl-copy").onclick = async function () {
        const ok = await copyText(text);
        $("rl-copy").textContent = ok ? "Copied" : "Error";
        setTimeout(function () {
          const b = $("rl-copy");
          if (b) b.textContent = "Copy";
        }, 1200);
      };
      $("rl-again").onclick = start;
    }
    function over(reason) {
      clearLim();
      run++;
      phase = "over";
      st.reason = reason;
      st.tEnd = performance.now();
      cancelAnimationFrame(raf);
      $("rl-time").textContent = fmt(st.tEnd - st.t0);
      saveBest();
      renderOver();
      showBest();
      setMsg("");
      root.classList.remove("play");
      root.classList.add("over");
    }
    function exit() {
      run++;
      phase = "idle";
      root.classList.remove("play", "over");
      document.body.classList.remove("rl-play");
      setMsg("");
    }
    function start() {
      if (phase === "show" || phase === "input" || phase === "wait") return;
      n = +sN.value;
      cfg = { n: n, speed: +sSp.value, lim: limOn ? +sLim.value : 0, allowed: +sMs.value };
      build();
      st = {
        t0: performance.now(),
        lastAt: 0,
        presses: 0,
        correct: 0,
        wrong: 0,
        levelsDone: 0,
        respSum: 0,
        respN: 0,
        fast: Infinity,
        reason: "",
        tEnd: 0,
      };
      seq = [rnd()];
      pos = 0;
      mistakes = 0;
      root.classList.remove("over");
      root.classList.add("play");
      document.body.classList.add("rl-play");
      hud();
      $("rl-time").textContent = fmt(0);
      phase = "wait";
      const tok = ++run;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
      playSeq(tok);
    }
    function stop() {
      if (phase === "show" || phase === "input" || phase === "wait") over("stop");
    }
    boardEl.addEventListener("pointerdown", function (e) {
      const g = e.target.closest && e.target.closest(".rl-tile");
      if (!g) return;
      e.preventDefault();
      press(+g.dataset.i);
    });
    centerEl.onclick = function () {
      if (phase === "idle") start();
    };
    document.addEventListener("click", function (e) {
      if (phase !== "over" || !root.classList.contains("over")) return;
      if (performance.now() - st.tEnd < 500) return;
      if (e.target.closest && (e.target.closest(".rl-card") || e.target.closest(".modal"))) return;
      exit();
    });
    $("rl-start").onclick = start;
    $("rl-stop").onclick = stop;
    sN.oninput = function () {
      $("rl-nv").textContent = this.value;
      if (phase === "idle") {
        n = +this.value;
        build();
      }
      showBest();
    };
    sSp.oninput = function () {
      $("rl-spv").textContent = (+this.value).toFixed(2) + " s";
    };
    sMs.oninput = function () {
      $("rl-msv").textContent = this.value;
    };
    function updLim() {
      $("rl-limv").textContent = limOn ? sLim.value + " s" : "Off";
      sLim.disabled = !limOn;
    }
    sLim.oninput = updLim;
    segmented(
      $("rl-limseg"),
      [
        { v: 0, label: "Off" },
        { v: 1, label: "On" },
      ],
      0,
      function (v) {
        limOn = v === 1;
        updLim();
      },
    );
    segmented(
      $("rl-snd"),
      [
        { v: 1, label: "On" },
        { v: 0, label: "Off" },
      ],
      soundOn ? 1 : 0,
      function (v) {
        soundOn = v === 1;
      },
    );
    document.addEventListener("keydown", function (e) {
      if (curTab !== "rem" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "Escape") {
        stop();
        return;
      }
      const k = "1234567890".indexOf(e.key);
      if (k >= 0 && k < n && e.key.length === 1) press(k);
    });
    build();
    showBest();
    updLim();
    return {
      pause: function () {
        if (phase === "idle") return;
        stop();
      },
    };
  })();
