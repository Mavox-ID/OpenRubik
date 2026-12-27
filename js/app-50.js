"use strict";
  const Timer = (function () {
    const root = $("timer");
    root.innerHTML =
      '<h2 class="sec">Timer</h2>' +
      '<div class="tm-card">' +
      '<div class="tm-main">' +
      '<div class="tm-head"><b id="tm-puz">3×3</b><span id="tm-state">Ready</span></div>' +
      '<button class="tm-face" id="tm-face" aria-label="Start or stop the timer"><span class="tm-time" id="tm-time">0.000</span><small id="tm-hint">Click or press Space to start</small></button>' +
      "</div>" +
      '<div class="tm-side">' +
      '<div class="tm-stats" id="tm-stats"></div>' +
      '<div class="tm-list" id="tm-list"></div>' +
      '<div class="row tm-btns"><button class="btn" id="tm-del">Delete last</button><button class="btn" id="tm-copy">Copy times</button><button class="btn" id="tm-reset">Reset records</button></div>' +
      "</div>" +
      "</div>";
    let puz = "3",
      times = [],
      t0 = 0,
      raf = 0,
      running = false,
      flash = "";
    const face = $("tm-face"),
      timeEl = $("tm-time"),
      hint = $("tm-hint"),
      stateEl = $("tm-state");
    function fmt(ms) {
      if (ms == null || !isFinite(ms)) return "-";
      const total = Math.floor(ms),
        msr = total % 1000,
        sec = Math.floor(total / 1000) % 60,
        min = Math.floor(total / 60000) % 60,
        h = Math.floor(total / 3600000);
      const m3 = String(msr).padStart(3, "0");
      if (h > 0)
        return h + ":" + String(min).padStart(2, "0") + ":" + String(sec).padStart(2, "0") + "." + m3;
      if (min > 0) return min + ":" + String(sec).padStart(2, "0") + "." + m3;
      return sec + "." + m3;
    }
    function key() {
      return "ob-times-" + puz;
    }
    function load() {
      times = [];
      const raw = lsGet(key());
      if (raw) {
        try {
          const a = JSON.parse(raw);
          if (Array.isArray(a))
            times = a.filter(function (x) {
              return typeof x === "number" && x > 0;
            });
        } catch (e) {}
      }
    }
    function save() {
      lsSet(key(), JSON.stringify(times.slice(-1000)));
    }
    function avg(list) {
      if (list.length < 3)
        return (
          list.reduce(function (a, b) {
            return a + b;
          }, 0) / list.length
        );
      const s = list.slice().sort(function (a, b) {
        return a - b;
      });
      s.shift();
      s.pop();
      return (
        s.reduce(function (a, b) {
          return a + b;
        }, 0) / s.length
      );
    }
    function lastAvg(n) {
      return times.length >= n ? avg(times.slice(-n)) : null;
    }
    function bestAvg(n) {
      if (times.length < n) return null;
      let b = Infinity;
      for (let i = 0; i + n <= times.length; i++) {
        const v = avg(times.slice(i, i + n));
        if (v < b) b = v;
      }
      return b;
    }
    function render() {
      const has = times.length > 0;
      const best = has ? Math.min.apply(null, times) : null;
      const worst = has ? Math.max.apply(null, times) : null;
      const mean = has
        ? times.reduce(function (a, b) {
            return a + b;
          }, 0) / times.length
        : null;
      const cells = [
        ["Best", fmt(best)],
        ["Worst", fmt(worst)],
        ["Mean", fmt(mean)],
        ["Solves", String(times.length)],
        ["Current ao5", fmt(lastAvg(5))],
        ["Best ao5", fmt(bestAvg(5))],
        ["Current ao12", fmt(lastAvg(12))],
        ["Best ao12", fmt(bestAvg(12))],
      ];
      $("tm-stats").innerHTML = cells
        .map(function (c) {
          return '<div class="tm-cell"><small>' + c[0] + "</small><b>" + c[1] + "</b></div>";
        })
        .join("");
      const recent = times.slice(-14).reverse();
      $("tm-list").innerHTML = recent.length
        ? recent
            .map(function (v, i) {
              const n = times.length - i;
              return (
                '<span class="tm-t' + (v === best ? " best" : "") + '"><i>' + n + "</i>" + fmt(v) + "</span>"
              );
            })
            .join("")
        : '<span class="tm-none">No solves yet for this puzzle</span>';
      ["tm-del", "tm-copy", "tm-reset"].forEach(function (id) {
        $(id).classList.toggle("dis", !has);
      });
      $("tm-puz").textContent = PUZ_LABEL[puz] || puz;
    }
    function tick() {
      timeEl.textContent = fmt(performance.now() - t0);
      if (running) raf = requestAnimationFrame(tick);
    }
    function start() {
      running = true;
      t0 = performance.now();
      flash = "";
      face.classList.add("run");
      stateEl.textContent = "Running";
      hint.textContent = "Click or press Space to stop";
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    }
    function stop() {
      if (!running) return;
      const dt = performance.now() - t0;
      running = false;
      cancelAnimationFrame(raf);
      face.classList.remove("run");
      const prevBest = times.length ? Math.min.apply(null, times) : Infinity;
      times.push(Math.round(dt));
      save();
      timeEl.textContent = fmt(Math.round(dt));
      const rec = Math.round(dt) < prevBest && times.length > 1;
      stateEl.textContent = rec ? "New best" : "Stopped";
      face.classList.toggle("rec", rec);
      hint.textContent = "Click or press Space for the next solve";
      render();
    }
    function abort() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
      face.classList.remove("run");
      timeEl.textContent = "0.000";
      stateEl.textContent = "Ready";
      hint.textContent = "Click or press Space to start";
    }
    function toggle() {
      if (running) stop();
      else {
        face.classList.remove("rec");
        start();
      }
    }
    face.onclick = toggle;
    document.addEventListener("keydown", function (e) {
      if (e.code !== "Space" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (curTab === "rem" || $("timer").hidden) return;
      const t = e.target;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" ||
          t.tagName === "BUTTON")
      )
        return;
      e.preventDefault();
      toggle();
    });
    $("tm-del").onclick = function () {
      if (running || !times.length) return;
      times.pop();
      save();
      render();
    };
    $("tm-reset").onclick = function () {
      if (running || !times.length) return;
      if (!window.confirm("Delete all records for " + (PUZ_LABEL[puz] || puz) + "?")) return;
      times = [];
      save();
      render();
      timeEl.textContent = "0.000";
      stateEl.textContent = "Ready";
    };
    $("tm-copy").onclick = async function () {
      if (!times.length) return;
      const ok = await copyText(times.map(fmt).join("\n"));
      const b = $("tm-copy");
      b.textContent = ok ? "Copied" : "Error";
      setTimeout(function () {
        b.textContent = "Copy times";
      }, 1200);
    };
    load();
    render();
    return {
      setPuzzle: function (p) {
        if (p === puz) return;
        abort();
        puz = p;
        load();
        render();
        face.classList.remove("rec");
        timeEl.textContent = "0.000";
        stateEl.textContent = "Ready";
        hint.textContent = "Click or press Space to start";
      },
    };
  })();

