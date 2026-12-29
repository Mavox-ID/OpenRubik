"use strict";
  function playKit(o) {
    const box = o.box;
    box.className = "pk";
    box.innerHTML =
      '<div class="pk-scr" hidden><div class="soltitle"></div><div class="chips" id="' +
      o.pl.pfx +
      '-chips"></div><div id="' +
      o.pl.pfx +
      '-player"></div></div>' +
      '<div class="algrow pk-in"><input class="inp grow" placeholder="' +
      (o.placeholder || "Your scramble, e.g. F R2 U'") +
      '" spellcheck="false" autocomplete="off" /><button class="btn sq">OK</button></div>' +
      '<div class="pk-opt"><div class="pk-o"><span>Instant moves</span><div class="seg"></div></div>' +
      '<div class="pk-o"><span>Turn speed</span><div class="speed"><input type="range" min="0.05" max="1" step="0.01"><span></span></div></div>' +
      '<div class="pk-o"><span>Scramble length</span><div class="speed"><input type="range" step="1" class="pk-len"><span></span></div></div></div>' +
      '<div class="pk-clock"><div class="rl-cell"><small>Time</small><b>0.000</b></div><div class="rl-cell"><small>Moves</small><b>0</b></div><button class="btn">Statistics</button></div>' +
      '<div class="pk-stats" hidden></div>';
    const scrEl = box.querySelector(".pk-scr"),
      titEl = box.querySelector(".soltitle"),
      chipEl = box.querySelector(".chips"),
      inp = box.querySelector("input.inp"),
      okBtn = box.querySelector(".pk-in .btn"),
      rng = box.querySelector('input[type="range"]'),
      rv = box.querySelector(".speed span"),
      lenRng = box.querySelector(".pk-len"),
      lenVal = lenRng.parentNode.querySelector("span"),
      clockEl = box.querySelector(".pk-clock b"),
      cntEl = box.querySelectorAll(".pk-clock b")[1],
      stBtn = box.querySelector(".pk-clock .btn"),
      stEl = box.querySelector(".pk-stats");
    const pl = makePlayer(o.pl.pfx, o.pl.view, o.pl.getN || null, o.pl.ad ? Object.assign({ box: o.pl.pfx + "-chips" }, o.pl.ad) : null);
    let log = [],
      t0 = 0,
      tEnd = 0,
      raf = 0,
      instant = !!SETTINGS.instant,
      speed = +SETTINGS.speed > 0 ? +SETTINGS.speed : 0.26,
      shown = false,
      busy = false;
    let lenKey = "",
      len = 0;
    function setLen(key, mn, df, mx) {
      lenKey = key;
      lenRng.min = mn;
      lenRng.max = mx;
      const sv = +lsGet("ob-len-" + key);
      len = sv >= mn && sv <= mx ? sv : df;
      lenRng.value = len;
      lenVal.textContent = String(len);
    }
    lenRng.oninput = function () {
      len = +lenRng.value;
      lenVal.textContent = String(len);
      lsSet("ob-len-" + lenKey, String(len));
    };
    rng.value = speed;
    rv.textContent = speed.toFixed(2) + " s";
    rng.oninput = function () {
      speed = +rng.value;
      rv.textContent = speed.toFixed(2) + " s";
    };
    segmented(
      box.querySelector(".pk-o .seg"),
      [
        { v: 0, label: "Off" },
        { v: 1, label: "On" },
      ],
      instant ? 1 : 0,
      function (v) {
        instant = v === 1;
        rng.disabled = instant;
      },
    );
    rng.disabled = instant;
    function ms() {
      return instant ? 0 : speed * 1000;
    }
    function scrMs() {
      return instant ? 0 : Math.min(speed * 1000, 70);
    }
    function tick() {
      clockEl.textContent = fmtSec(performance.now() - t0);
      if (t0 && !tEnd) raf = requestAnimationFrame(tick);
    }
    function resetRun() {
      log = [];
      t0 = 0;
      tEnd = 0;
      cancelAnimationFrame(raf);
      clockEl.textContent = "0.000";
      cntEl.textContent = "0";
      stEl.hidden = true;
      shown = false;
    }
    async function drawStats() {
      const now = tEnd || performance.now(),
        el = t0 ? now - t0 : 0,
        n = log.length;
      const rows = [
        ["Moves made", n],
        ["Time", fmtSec(el)],
        ["Average per move", n ? (el / n / 1000).toFixed(2) + " s" : "none"],
      ];
      let left = [];
      try {
        left = (await o.left()) || [];
      } catch (e) {
        left = [];
      }
      const dl = function (list) {
        return (
          "<dl>" +
          list
            .map(function (r) {
              return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>";
            })
            .join("") +
          "</dl>"
        );
      };
      const codes = log
        .map(function (x) {
          return o.code(x.m);
        })
        .join(" ");
      stEl.innerHTML =
        dl(rows) +
        '<div class="pk-codes">' +
        (codes || "No moves yet") +
        "</div>" +
        (left.length ? "<h3>Left to do</h3>" + dl(left) : "") +
        '<div class="rl-btns"><button class="btn">Copy</button></div>';
      stEl.querySelector(".btn").onclick = async function () {
        const ok = await copyText(codes);
        this.textContent = ok ? "Copied" : "Error";
        const b = this;
        setTimeout(function () {
          b.textContent = "Copy";
        }, 1200);
      };
      stEl.hidden = false;
      shown = true;
    }
    stBtn.onclick = function () {
      if (shown && !stEl.hidden) {
        stEl.hidden = true;
        shown = false;
      } else drawStats();
    };
    function showSeq(moves) {
      scrEl.hidden = !moves.length;
      titEl.textContent = moves.length ? "Scramble: " + moves.length + " " + plural(moves.length) : "";
    }
    async function runScramble(moves) {
      if (busy) return;
      busy = true;
      resetRun();
      pl.stop();
      await o.setSolved();
      showSeq(moves);
      pl.load(moves, o.pl.home(), o.pl.tag ? o.pl.tag() : null);
      await o.play(moves, scrMs());
      pl.end();
      busy = false;
    }
    function custom() {
      const r = o.parse(inp.value);
      if (r.error) {
        o.say(r.error);
        return;
      }
      if (!r.moves.length) return;
      o.say("");
      runScramble(r.moves);
    }
    okBtn.onclick = custom;
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        custom();
      }
    });
    async function checkSolved() {
      if (!log.length || tEnd) return;
      const v = await o.solved();
      if (v && !tEnd) {
        tEnd = performance.now();
        clockEl.textContent = fmtSec(tEnd - t0);
        drawStats();
      }
    }
    return {
      scramble: async function () {
        if (busy) return;
        const moves = await o.gen(len);
        inp.value = moves.map(o.code).join(" ");
        runScramble(moves);
      },
      reset: function () {
        resetRun();
        showSeq([]);
        pl.clear();
        inp.value = "";
      },
      move: async function (m) {
        if (busy || !o.canMove()) return;
        pl.stop();
        if (!pl.start) pl.load([], o.pl.home(), o.pl.tag ? o.pl.tag() : null);
        scrEl.hidden = false;
        if (!pl.moves.length) titEl.textContent = "";
        pl.push(o.norm ? o.norm(m) : m);
        if (!t0) {
          t0 = performance.now();
          tEnd = 0;
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(tick);
        }
        const mm = o.norm ? o.norm(m) : m;
        log.push({ m: mm, t: performance.now() - t0 });
        cntEl.textContent = String(log.length);
        await o.mv(mm, ms());
        checkSolved();
      },
      ms: ms,
      setLen: setLen,
      history: function () {
        return pl.moves.slice(0, pl.idx);
      },
    };
  }

