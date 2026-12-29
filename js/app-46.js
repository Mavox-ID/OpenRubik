"use strict";
  const Scr = (function () {
    let N = 3;
    const SCRAMBLE_LEN = { 2: [4, 14, 30], 3: [5, 25, 50], 4: [10, 40, 80], 5: [15, 60, 120], 6: [20, 80, 160], 7: [25, 80, 200] };
    const view = new CubeView({ netEl: $("m-net"), stageEl: $("m-stage"), N: 3, editable: false });
    const msg = $("m-msg");
    const kit = playKit({
      box: $("m-kit"),
      chip: function (m) {
        return chipHTML(m, N);
      },
      words: moveWords,
      code: disp,
      norm: toEng,
      pl: {
        pfx: "m",
        view: view,
        getN: function () {
          return N;
        },
        home: function () {
          return E.solvedState(N);
        },
        tag: function () {
          return view.defaultTag();
        },
      },
      canMove: function () {
        return !view.busy;
      },
      mv: function (m, ms) {
        return view.move(m, ms);
      },
      gen: function (len) {
        return callEngine("scramble", [N, len]).then(function (r) {
          return r.alg;
        });
      },
      parse: function (t) {
        return E.parseAlg(N, t);
      },
      setSolved: function () {
        return view.setState(E.solvedState(N));
      },
      play: function (moves, ms) {
        return view.seq(moves, ms);
      },
      solved: function () {
        return Promise.resolve(E.isSolvedState(N, view.state));
      },
      left: function () {
        return humanLeft(N, view.state);
      },
      say: function (t) {
        say(msg, t);
      },
    });
    const sizeSeg = segmented(
      $("m-size"),
      sizeOptions(),
      3,
      function (v) {
        N = v;
        view.setSize(v);
        buildPad();
        kit.reset();
        kit.setLen("n" + N, SCRAMBLE_LEN[N][0], SCRAMBLE_LEN[N][1], SCRAMBLE_LEN[N][2]);
      },
    );
    const pad = $("m-pad");
    function cellsOf(m) {
      return hlCells(N, m);
    }
    const lay = { d: 1, wide: false };
    function buildPad() {
      pad.innerHTML = "";
      const rows = [
        ["F", "R", "U", "B", "L", "D"].map(function (f) {
          return N >= 4 ? layerTok(f, false, lay) : f;
        }),
        ["F", "R", "U", "B", "L", "D"].map(function (f) {
          return N >= 4 ? layerTok(f, true, lay) : f + "'";
        }),
      ];
      if (N >= 4) {
        const bar = el("div", "mvrow");
        layerBar(bar, N, lay, buildPad);
        pad.insertBefore(bar, pad.firstChild);
      }
      rows.forEach(function (row) {
        const r = el("div", "mvrow");
        row.forEach(function (m) {
          const b = el("button", "mv");
          b.textContent = m;
          const on = function () {
            if (!view.busy) view.hl(cellsOf(m));
          };
          const off = function () {
            if (!view.busy) view.clearPick();
          };
          b.onmouseenter = on;
          b.onmouseleave = off;
          b.onfocus = on;
          b.onblur = off;
          b.onclick = function () {
            if (view.busy) return;
            say(msg, "");
            if (kit.ms() > 0) view.hl(cellsOf(m));
            kit.move(m);
            view.idle().then(function () {
              view.clearPick();
            });
          };
          r.appendChild(b);
        });
        pad.appendChild(r);
      });
    }
    buildPad();
    view.dragMove = function (m) {
      if (view.busy) return;
      say(msg, "");
      kit.move(m);
    };
    kit.setLen("n" + N, SCRAMBLE_LEN[N][0], SCRAMBLE_LEN[N][1], SCRAMBLE_LEN[N][2]);
    $("m-go").onclick = async function () {
      if (view.busy) return;
      $("m-go").disabled = true;
      say(msg, "");
      try {
        await kit.scramble();
      } catch (e) {
        say(msg, "Error: " + e.message);
      }
      $("m-go").disabled = false;
    };
    $("m-reset").onclick = function () {
      if (view.busy) return;
      kit.reset();
      view.setState(E.solvedState(N));
    };
    $("m-send").onclick = async function () {
      await view.idle();
      Handoff.set(PAGE_P, {
        state: Array.prototype.slice.call(view.state),
        tag: cloneTag(view.tag),
        hist: kit.history(),
      });
      location.href = pageUrl(PAGE_P, "solver");
    };
    return {
      pause: function () {},
      refresh: function () {
        view.render();
      },
      setSize: function (n) {
        if (n === N) return;
        Array.prototype.forEach.call($("m-size").children, function (b) {
          if (b.dataset.v === String(n)) b.click();
        });
      },
    };
  })();
