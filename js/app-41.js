"use strict";
  const Solver = (function () {
    let N = 3,
      color = 0,
      mode = "edit",
      solving = false,
      origin = [];
    const hist = [];
    const view = new CubeView({
      netEl: $("s-net"),
      stageEl: $("s-stage"),
      N: 3,
      editable: true,
      onStroke: function () {
        if (view.busy) return;
        view.clearMarks();
        hist.push({ snap: view.state.slice(), tag: cloneTag(view.tag), org: origin ? origin.slice() : null });
        origin = null;
        updUndo();
      },
      onPaint: function (i) {
        if (view.busy || mode !== "edit") return;
        if (N === 3 && i % 9 === 4) return;
        view.state[i] = color;
        view.render();
      },
    });
    view.setEditable(true);
    const msg = $("s-msg");
    const player = makePlayer("s", view, function () {
      return N;
    });
    const prow = $("s-player").querySelector(".row:not(.parts)");
    prow.insertBefore($("s-back"), prow.firstChild);
    const sizeSeg = segmented(
      $("s-size"),
      sizeOptions(),
      3,
      function (v) {
        setN(v);
      },
    );
    const pal = $("s-pal");
    [0, 1, 2, 3, 4, 5].forEach(function (cc) {
      const b = el("div", "pc" + (cc === 0 ? " on" : ""));
      b.style.background = COLORS[cc];
      b.onclick = function () {
        color = cc;
        Array.prototype.forEach.call(pal.children, function (x) {
          x.classList.toggle("on", x === b);
        });
      };
      pal.appendChild(b);
    });
    const lay = { d: 1, wide: false };
    function buildFaces() {
      $("s-mv1").innerHTML = "";
      $("s-mv2").innerHTML = "";
      [false, true].forEach(function (pr, ri) {
        const box = $(ri ? "s-mv2" : "s-mv1");
        ["F", "R", "U", "B", "L", "D"].forEach(function (f) {
          const m = N >= 4 ? layerTok(f, pr, lay) : f + (pr ? "'" : "");
          const b = el("button", "mv");
          b.textContent = m;
          b.onclick = function () {
            doMove(toEng(m));
          };
          box.appendChild(b);
        });
      });
    }
    function buildLayers() {
      if (N >= 4) layerBar($("s-mv3"), N, lay, buildFaces);
      buildFaces();
    }
    function updUndo() {
      $("s-undo").classList.toggle("dis", !hist.length);
    }
    function doMove(m) {
      if (mode !== "edit") return;
      say(msg, "");
      hist.push({ mv: m });
      if (origin) origin.push(m);
      updUndo();
      view.move(m, 190);
    }
    view.dragMove = function (m) {
      if (view.busy) return;
      doMove(m);
    };
    function syncPad() {
      $("s-mv3").hidden = $("s-mv4").hidden = true;
      if (N >= 4) {
        $("s-mv3").hidden = false;
      }
      buildLayers();
      $("s-alg").placeholder = N >= 4 ? "Algorithm, e.g. F Rw2 3R U'" : "Algorithm, e.g. F R2 U'";
    }
    function showLines(lines, head, atEnd) {
      msg.className = "err";
      msg.textContent = "";
      if (head) {
        const t = el("div");
        t.textContent = head;
        msg.appendChild(t);
      }
      lines.forEach(function (segs) {
        const ln = el("div");
        segs.forEach(function (g) {
          if (typeof g === "string") {
            ln.appendChild(document.createTextNode(g));
            return;
          }
          const b = el("button", "pbtn");
          b.type = "button";
          b.textContent = g.l;
          b.onclick = function () {
            Array.prototype.forEach.call(msg.querySelectorAll(".pbtn.on"), function (x) {
              x.classList.remove("on");
            });
            b.classList.add("on");
            if (atEnd) player.end();
            view.pick(g.c);
          };
          ln.appendChild(b);
        });
        msg.appendChild(ln);
      });
    }
    function showProblem(r) {
      showLines(r.items || [], "", false);
      if (r.bad && r.bad.length) view.mark(r.bad);
    }
    function setN(n) {
      if (mode !== "edit") exitSolution(true);
      N = n;
      view.setSize(n);
      hist.length = 0;
      origin = [];
      updUndo();
      $("s-alg").value = "";
      say(msg, "");
      syncPad();
    }
    syncPad();
    $("s-undo").onclick = function () {
      if (mode !== "edit" || view.busy || !hist.length) return;
      const e = hist.pop();
      updUndo();
      say(msg, "");
      if (e.mv) {
        if (origin) origin.pop();
        view.move(E.invertMove(e.mv), 160);
      } else {
        origin = e.org || null;
        view.setState(e.snap, e.tag);
      }
    };
    $("s-reset").onclick = function () {
      if (mode !== "edit" || view.busy) return;
      hist.push({ snap: view.state.slice(), tag: cloneTag(view.tag), org: origin ? origin.slice() : null });
      origin = [];
      updUndo();
      say(msg, "");
      view.setState(E.solvedState(N));
    };
    $("s-blank").onclick = function () {
      if (mode !== "edit" || view.busy) return;
      hist.push({ snap: view.state.slice(), tag: cloneTag(view.tag), org: origin ? origin.slice() : null });
      origin = null;
      updUndo();
      say(msg, "");
      const s = new Array(N * N * 6).fill(-1);
      if (N === 3) for (let f = 0; f < 6; f++) s[f * 9 + 4] = f;
      view.setState(s, view.tag);
    };
    function applyAlgText() {
      if (mode !== "edit") return;
      const r = E.parseAlg(N, $("s-alg").value);
      if (r.error) {
        say(msg, r.error);
        return;
      }
      if (!r.moves.length) return;
      r.moves.forEach(function (m) {
        hist.push({ mv: m });
        if (origin) origin.push(m);
      });
      updUndo();
      say(msg, "");
      view.seq(r.moves, 150);
    }
    $("s-algok").onclick = applyAlgText;
    $("s-alg").addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        applyAlgText();
      }
    });
    $("s-scr").onclick = async function () {
      if (mode !== "edit" || view.busy) return;
      const b = $("s-scr");
      b.disabled = true;
      say(msg, "");
      try {
        hist.push({ snap: view.state.slice(), tag: cloneTag(view.tag), org: origin ? origin.slice() : null });
        updUndo();
        if (
          view.state.some(function (v) {
            return v < 0;
          })
        ) {
          await view.setState(E.solvedState(N));
          origin = [];
        }
        const r = await callEngine("scramble", [N, N >= 4 ? 40 : N === 3 ? 25 : 14]);
        if (origin) r.alg.forEach(function (m) {
          origin.push(m);
        });
        $("s-alg").value = r.alg.map(disp).join(" ");
        await view.seq(r.alg, 60);
      } catch (e) {
        say(msg, "Error: " + e.message);
      }
      b.disabled = false;
    };
    let lastRun = null;
    function showNote(f) {
      const box = $("s-note");
      if (!f) {
        box.hidden = true;
        box.textContent = "";
        return;
      }
      const lines = [];
      if (f.sys.length)
        lines.push("Every quarter turn of " + f.sys.join(" and ") + " was turned the other way.");
      f.devs.forEach(function (d) {
        const k = "Move " + (d.i + 1) + " (" + disp(d.from) + ")";
        if (d.t === "flip") lines.push(k + " was turned the other way.");
        else if (d.t === "skip") lines.push(k + " was skipped.");
        else if (d.t === "face") lines.push(k + " was turned on the opposite face (" + disp(d.to) + ").");
        else lines.push(k + " was turned as " + disp(d.to) + ".");
      });
      box.textContent = "";
      const head = document.createElement("div");
      head.textContent =
        "This cube is not what the previous solution should have given. It matches exactly if:";
      box.appendChild(head);
      lines.forEach(function (t) {
        const e = document.createElement("div");
        e.textContent = t;
        box.appendChild(e);
      });
      box.hidden = false;
    }
    function reverseOf(s) {
      if (!origin || !origin.length) return null;
      const back = simplifyMoves(E.invertAlg(origin));
      return E.isSolvedState(N, E.applyMoves(N, s, back)) ? back : null;
    }
    async function runSolve(s, tag) {
      if (solving) return;
      solving = true;
      const btn = $("s-solve");
      btn.disabled = true;
      say(msg, "Searching for a solution", "plain");
      await view.idle();
      view.clearMarks();
      if (mode === "sol") view.setState(s.slice(), cloneTag(tag));
      try {
        let found = null;
        if (lastRun && lastRun.N === N) {
          try {
            found = await callEngine("explain", [N, lastRun.start, lastRun.moves, s]);
          } catch (e) {
            found = null;
          }
        }
        const rev = reverseOf(s);
        const wt = Wait.start(msg, String(N));
        let r;
        try {
          r = await callEngine("solve", [N, s, "good"], wt.prog);
        } finally {
          wt.stop(r && r.ok);
        }
        if (rev && (!r.ok || !r.moves || rev.length < r.moves.length)) r = { ok: true, moves: rev, back: true };
        if (r.ok && r.moves && r.moves.length) lastRun = { N: N, start: s.slice(), moves: r.moves.slice() };
        showNote(found);
        if (!r.ok) {
          if (r.items && r.items.length) showProblem(r);
          else say(msg, r.error);
        } else if (!r.moves.length) {
          if (r.leftover && r.leftover.length) {
            showLines(
              r.leftover,
              "No moves are needed, but one piece is wrong. Put it in place by hand:",
              false,
            );
          } else say(msg, "The cube is already solved", "ok");
        } else {
          enterSolution(s, tag, r.moves, r.back);
          if (r.leftover && r.leftover.length) {
            showLines(
              r.leftover,
              "After the last move one piece will still be wrong. Put it in place by hand:",
              true,
            );
          }
        }
      } catch (e) {
        say(msg, "Solver error: " + e.message);
      }
      btn.disabled = false;
      solving = false;
    }
    $("s-solve").onclick = async function () {
      if (mode !== "edit" || solving) return;
      await view.idle();
      runSolve(view.state.slice(), cloneTag(view.tag));
    };
    function enterSolution(s, tag, moves, back) {
      mode = "sol";
      $("s-edit").hidden = true;
      $("s-sol").hidden = false;
      view.setEditable(false);
      $("s-soltitle").textContent =
        "Solution: " + moves.length + " " + plural(moves.length) + (back ? " (your moves undone)" : "");
      player.load(moves, s, tag);
      say(msg, "");
    }
    function exitSolution(keepState) {
      player.stop();
      $("s-note").hidden = true;
      const s = player.start,
        t = player.startTag;
      mode = "edit";
      $("s-edit").hidden = false;
      $("s-sol").hidden = true;
      view.setEditable(true);
      if (!keepState && s) view.setState(s, t);
      player.clear();
      updUndo();
    }
    $("s-back").onclick = function () {
      exitSolution(false);
    };
    document.addEventListener("keydown", function (e) {
      if (curTab !== "solver" || mode !== "edit" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      const k = e.key.toUpperCase();
      if ("FRUBLD".indexOf(k) < 0 || k.length !== 1) return;
      doMove(k + (e.shiftKey ? "'" : ""));
    });
    updUndo();
    return {
      pause: function () {
        player.stop();
      },
      setSize: function (n) {
        if (n === N) return;
        Array.prototype.forEach.call($("s-size").children, function (b) {
          if (b.dataset.v === String(n)) b.click();
        });
      },
      refresh: function () {
        Array.prototype.forEach.call(pal.children, function (b, i) {
          b.style.background = COLORS[i];
        });
        view.render();
      },
      load: function (n, state, tag, moves) {
        if (mode !== "edit") exitSolution(true);
        if (n !== N) {
          N = n;
          view.setSize(n);
          sizeSeg.set(n);
          syncPad();
        }
        origin = moves ? moves.slice() : null;
        hist.length = 0;
        updUndo();
        view.setState(state, tag);
        say(msg, "");
      },
    };
  })();


