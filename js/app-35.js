"use strict";
  function ghostSkin() {
    return function (view) {
      let ob = null;
      if (
        view.state.every(function (v) {
          return v >= 0;
        })
      ) {
        try {
          ob = E.mirObs(view.state);
        } catch (e) {
          ob = null;
        }
      }
      for (let i = 0; i < view.g.total; i++) {
        const cell = view.cells[i],
          v = ob ? ob[i] : -1,
          c = view.state[i];
        let mi = cell._mi;
        if (!mi) {
          mi = el("i", "mi");
          cell.appendChild(mi);
          cell._mi = mi;
        }
        if (c < 0) {
          cell.style.background = BLANK;
          mi.style.display = "none";
        } else {
          cell.style.background = "";
          mi.style.display = "";
          mi.style.background = COLORS[c];
          mi.style.inset = v < 0 ? "0" : ((1 - MIR_SIZE[v % 3]) / 2) * 100 + "% " + ((1 - MIR_SIZE[Math.floor(v / 3)]) / 2) * 100 + "%";
        }
      }
      view.mirOb = ob;
      if (view.cv) view.draw();
      view.placeLogo();
    };
  }
  function mirrorSkin(getMode) {
    return function (view) {
      const colour = getMode() === "colour";
      const ob = colour ? E.mirObs(view.state) : view.state;
      for (let i = 0; i < view.g.total; i++) {
        const v = ob[i],
          cell = view.cells[i],
          st = view.sts[i];
        let mi = cell._mi;
        if (!mi) {
          mi = el("i", "mi");
          cell.appendChild(mi);
          cell._mi = mi;
        }
        if (v < 0) {
          cell.style.background = BLANK;
          mi.style.display = "none";
          st.style.background = BLANK;
          st.style.inset = "6%";
        } else {
          const ins =
            ((1 - MIR_SIZE[v % 3]) / 2) * 100 + "% " + ((1 - MIR_SIZE[Math.floor(v / 3)]) / 2) * 100 + "%";
          cell.style.background = "";
          mi.style.display = "";
          mi.style.inset = ins;
          st.style.background = "";
          st.style.inset = ins;
        }
      }
      view.mirOb = ob;
      if (view.cv) view.draw();
      view.placeLogo();
    };
  }

  function buildMirrorPage(kind) {
    const ghost = !!kind,
      pic = kind === "picture",
      key = kind || "mirror";
    const root = $("tab-" + key);
    root.innerHTML =
      '<h2 class="sec">Solver</h2>' +
      '<div class="view"><div class="netbox" id="mir-net"></div><div class="stage" id="mir-stage"></div></div>' +
      '<div class="low">' +
      '<div id="mir-edit">' +
      '<div class="row"><div class="palette mpal" id="mir-pal"></div></div>' +
      '<div class="row"><button class="btn" id="mir-blank">Clear</button><button class="btn" id="mir-reset">Reset</button><button class="btn" id="mir-scr">Scramble</button><button class="btn dis" id="mir-undo">Undo</button><button class="btn primary" id="mir-solve">Solve</button></div>' +
      "</div>" +
      '<div id="mir-sol" hidden><div class="soltitle" id="mir-soltitle"></div><div class="chips" id="mir-chips"></div><div id="mir-player"></div><button class="btn primary" id="mir-back">Back</button></div>' +
      '<div class="err" id="mir-msg"></div>' +
      "</div>" +
      '<h2 class="sec">Play</h2>' +
      '<div class="view"><div class="netbox" id="mp-net"></div><div class="stage" id="mp-stage"></div></div>' +
      '<div class="low">' +
      '<div class="mvpad centered" id="mp-pad"></div>' +
      '<div class="row"><button class="btn primary" id="mp-go">Scramble</button><button class="btn" id="mp-reset">Solved</button><button class="btn" id="mp-send">To solver</button></div>' +
      '<div id="mp-kit"></div>' +
      (pic ? '<div class="row" id="mp-pic"><button class="btn" id="mp-pimg">Image</button><button class="btn" id="mp-pdef">Default</button><span class="pfaces" id="mp-pfaces"></span><input type="file" accept="image/*" id="mp-pfile" hidden></div>' : "") +
      '<div class="row mcols" id="mp-cols"></div>' +
      '<div class="err" id="mp-msg"></div>' +
      "</div>";

    let mode = "edit",
      cls = 0,
      keep = null,
      keepStk = null;
    const hist = [];
    const msg = $("mir-msg");
    const view = new CubeView({
      netEl: $("mir-net"),
      stageEl: $("mir-stage"),
      boxes: true,
      N: 3,
      editable: true,
      onStroke: function () {
        if (view.busy || mode !== "edit") return;
        view.clearMarks();
        if (pic) {
          strokeOn = true;
          return;
        }
        hist.push(snap());
        view.stk = null;
        updUndo();
      },
      onPaint: function (i) {
        if (view.busy || mode !== "edit") return;
        if (pic) {
          if (!strokeOn) return;
          strokeOn = false;
          picPaint(i);
          return;
        }
        if (i % 9 === 4) return;
        view.state[i] = cls;
        view.render();
      },
    });
    view.setEditable(true);
    view.ghost = !!ghost;
    let tileAt = new Array(54).fill(-1),
      crot = [0, 0, 0, 0, 0, 0],
      selTile = -1,
      strokeOn = false;
    const FARTAG = { pos: [9, 9, 9], nor: [1, 0, 0], up: [0, 1, 0] };
    function picRebuild() {
      const g = view.g,
        stk = new Array(54);
      for (let t = 0; t < 54; t++) stk[t] = { pos: FARTAG.pos.slice(), nor: FARTAG.nor.slice(), up: FARTAG.up.slice() };
      const st = new Array(54).fill(-1);
      for (let i = 0; i < 54; i++) {
        const hh = tileAt[i];
        if (hh < 0) continue;
        let up;
        if (i % 9 === 4) {
          const f = g.fof[i];
          let t0 = { pos: g.pos[i].slice(), nor: g.nor[i].slice(), up: UPV[f].slice() };
          for (let q = 0; q < crot[f]; q++) t0 = advanceTag(3, t0, ["URFDLB"[f]]);
          up = t0.up;
        } else up = picUp(g, hh, i);
        stk[hh] = { pos: g.pos[i].slice(), nor: g.nor[i].slice(), up: up };
        st[i] = Math.floor(hh / 9);
      }
      view.stk = stk;
      view.state = st;
      cen = PIC_CI.map(function (i) {
        return stk[i];
      });
    }
    function picLoad() {
      const pm = picMap(view);
      tileAt = pm.h.slice();
      const sg = picOri([advanceTag(3, idStk(view.g)[4], ["U"])])[0] === 1 ? 1 : 3;
      PIC_CI.forEach(function (ci, f) {
        crot[f] = pm.h[ci] >= 0 ? (pm.k[ci] * sg) % 4 : 0;
      });
    }
    function picDq() {
      const base = PIC_CI.map(function (ci) {
        return idStk(view.g)[ci];
      });
      const out = [];
      for (let f = 0; f < 6; f++)
        for (let k = 0; k < 3; k++) {
          const o = picOri(
            base.map(function (t) {
              return advanceTag(3, t, ["URFDLB"[f] + ["", "2", "'"][k]]);
            }),
          );
          out.push(o[f]);
        }
      return out;
    }
    function picCheck() {
      const g = view.g,
        by = {},
        bad = [];
      for (let i = 0; i < 54; i++) {
        if (i % 9 === 4) continue;
        const hh = tileAt[i],
          w = picMove(g, hh, i, [1, 2, 4]),
          key = g.pos[i].join(",");
        const sig = g.pos[hh].join(",") + "|" + (w ? w.map(function (v) {
          return v.toFixed(2);
        }).join(",") : "x");
        (by[key] = by[key] || []).push({ i: i, sig: sig });
      }
      Object.keys(by).forEach(function (k) {
        const list = by[k];
        if (
          list.some(function (e) {
            return e.sig !== list[0].sig;
          })
        )
          list.forEach(function (e) {
            bad.push(e.i);
          });
      });
      return bad;
    }
    function picPaint(i) {
      say(msg, "");
      if (i % 9 === 4) {
        hist.push(snap());
        updUndo();
        const f = Math.floor(i / 9);
        crot[f] = (crot[f] + 1) % 4;
        picRebuild();
        view.render();
        palMark();
        return;
      }
      if (selTile < 0) {
        say(msg, "Pick a piece of the picture first.");
        return;
      }
      if (!picUp(view.g, selTile, i)) {
        say(msg, "This piece does not fit that place.");
        return;
      }
      hist.push(snap());
      updUndo();
      for (let j = 0; j < 54; j++) if (tileAt[j] === selTile) tileAt[j] = -1;
      tileAt[i] = selTile;
      picRebuild();
      view.render();
      palMark();
    }
    function palMark() {
      const used = new Set(tileAt);
      Array.prototype.forEach.call($("mir-pal").querySelectorAll("i"), function (b) {
        const hh = +b.dataset.h;
        b.classList.toggle("on", hh === selTile);
        b.classList.toggle("used", used.has(hh) && hh % 9 !== 4);
      });
    }
    function buildPal() {
      const pal = $("mir-pal");
      pal.innerHTML = "";
      pal.classList.add("tpal");
      for (let f = 0; f < 6; f++) {
        const grp = el("div", "ptg");
        for (let t = 0; t < 9; t++) {
          const hh = f * 9 + t,
            b = el("i", t === 4 ? "ctr" : "");
          b.dataset.h = hh;
          b.style.backgroundColor = COLORS[f];
          b.style.backgroundImage = 'url("' + PIC.urls[f] + '")';
          b.style.backgroundSize = "300% 300%";
          b.style.backgroundPosition = (t % 3) * 50 + "% " + Math.floor(t / 3) * 50 + "%";
          b.onclick = function () {
            if (t === 4) return;
            selTile = hh;
            palMark();
          };
          grp.appendChild(b);
        }
        pal.appendChild(grp);
      }
      palMark();
    }
    function picCentres() {
      for (let f = 0; f < 6; f++) tileAt[PIC_CI[f]] = PIC_CI[f];
    }
    view.skin = pic
      ? picSkin()
      : ghost
      ? ghostSkin()
      : mirrorSkin(function () {
          return mode === "sol" ? "colour" : "edit";
        });
    const solvedObs = ghost ? E.solvedState(3) : E.mirSolvedObs.slice();
    let cen = null;
    function snap() {
      const h = view.state.slice();
      h.stk = view.stk;
      h.cen = cen;
      h.tiles = tileAt.slice();
      h.crot = crot.slice();
      return h;
    }
    if (pic) {
      picBuild();
      view.pic = PIC;
      view.uniform = true;
      view.stk = idStk(view.g);
      cen = PIC_CI.map(function (i) {
        return view.stk[i];
      });
    }
    view.state = solvedObs.slice();
    if (pic) {
      tileAt = [];
      for (let t = 0; t < 54; t++) tileAt.push(t);
      picRebuild();
    }
    view.render();

    function updUndo() {
      $("mir-undo").classList.toggle("dis", !hist.length);
    }
    const pal = $("mir-pal");
    for (let h = 0; h < 3 && !ghost; h++) {
      for (let w = 0; w < 3; w++) {
        const v = w * 3 + h;
        const b = el("div", "pc msw" + (v === cls ? " on" : ""));
        const r = el("i", "");
        r.style.width = MIR_SIZE[w] * 100 + "%";
        r.style.height = MIR_SIZE[h] * 100 + "%";
        b.appendChild(r);
        b.onclick = function () {
          cls = v;
          Array.prototype.forEach.call(pal.children, function (x) {
            x.classList.toggle("on", x === b);
          });
        };
        pal.appendChild(b);
      }
    }

    for (let k = 0; k < 6 && ghost && !pic; k++) {
      const b = el("div", "pc" + (k === cls ? " on" : ""));
      b.style.background = COLORS[k];
      b.onclick = function () {
        cls = k;
        Array.prototype.forEach.call(pal.children, function (x) {
          x.classList.toggle("on", x === b);
        });
      };
      pal.appendChild(b);
    }
    if (pic) buildPal();
    let solStart = null;
    const adapter = {
      apply: function (s, m) {
        if (pic && view.pic && keepStk && solStart && s.join() === solStart.join())
          view.nextStk = keepStk.map(function (t) {
            return advanceTag(3, t, m);
          });
        return E.applyMoves(3, s, m);
      },
      invert: function (m) {
        return E.invertMove(m);
      },
      chip: function (m) {
        return chipHTML(m, 3);
      },
      words: function (m) {
        return moveWords(m);
      },
      box: "mir-chips",
    };
    const player = makePlayer(
      "mir",
      view,
      function () {
        return 3;
      },
      adapter,
    );
    const prow = $("mir-player").querySelector(".row:not(.parts)");
    prow.insertBefore($("mir-back"), prow.firstChild);

    $("mir-blank").onclick = function () {
      if (mode !== "edit" || view.busy) return;
      hist.push(snap());
      updUndo();
      view.clearMarks();
      say(msg, "");
      if (pic) {
        tileAt = new Array(54).fill(-1);
        picCentres();
        picRebuild();
        view.render();
        palMark();
        return;
      }
      view.stk = null;
      view.state = view.state.map(function (v, i) {
        return i % 9 === 4 ? (ghost ? Math.floor(i / 9) : 4) : -1;
      });
      view.render();
    };
    $("mir-reset").onclick = function () {
      if (mode !== "edit" || view.busy) return;
      hist.push(snap());
      updUndo();
      view.clearMarks();
      say(msg, "");
      view.state = solvedObs.slice();
      if (pic) {
        tileAt = [];
        for (let t = 0; t < 54; t++) tileAt.push(t);
        crot = [0, 0, 0, 0, 0, 0];
        picRebuild();
        palMark();
      }
      view.render();
    };
    $("mir-scr").onclick = async function () {
      if (mode !== "edit" || view.busy) return;
      const r = await callEngine("scramble", [3, 25]);
      hist.push(snap());
      updUndo();
      view.clearMarks();
      say(msg, "");
      view.state = ghost ? E.applyMoves(3, E.solvedState(3), r.alg) : E.mirObs(E.applyMoves(3, E.solvedState(3), r.alg));
      if (pic) {
        view.stk = idStk(view.g).map(function (t) {
          return advanceTag(3, t, r.alg);
        });
        picLoad();
        picRebuild();
        palMark();
      }
      view.render();
    };
    $("mir-undo").onclick = function () {
      if (mode !== "edit" || view.busy || !hist.length) return;
      view.clearMarks();
      say(msg, "");
      const hv = hist.pop();
      view.state = hv.slice();
      if (pic) {
        tileAt = hv.tiles.slice();
        crot = hv.crot.slice();
        picRebuild();
        palMark();
      }
      updUndo();
      view.render();
    };
    function leave() {
      mode = "edit";
      player.stop();
      player.clear();
      $("mir-sol").hidden = true;
      $("mir-edit").hidden = false;
      if (keep) {
        view.state = keep.slice();
        if (pic) {
          view.stk = keepStk;
          picLoad();
          picRebuild();
          palMark();
        }
        view.render();
      }
    }
    $("mir-back").onclick = leave;
    $("mir-solve").onclick = async function () {
      if (mode !== "edit" || view.busy) return;
      say(msg, "");
      view.clearMarks();
      const ob = view.state.slice();
      if (
        ob.some(function (v) {
          return v < 0;
        })
      ) {
        say(msg, "Fill in every sticker first.");
        return;
      }
      const isSolved = ob.join() === solvedObs.join();
      let need = null;
      if (pic) {
        const badP = picCheck();
        if (badP.length) {
          say(msg, "These pieces do not fit together. Check the marked stickers.", "bad");
          view.mark(badP);
          return;
        }
        cen = PIC_CI.map(function (i) {
          return view.stk[i];
        });
        need = picOri(cen).map(function (v) {
          return (4 - v) % 4;
        });
      }
      if (isSolved && (!pic || need.every(function (v) {
        return !v;
      }))) {
        say(msg, "The cube is already solved", "ok");
        return;
      }
      const btn = $("mir-solve");
      btn.disabled = true;
      try {
        const wt = Wait.start(msg, pic ? "picture" : "mirror");
        let r;
        try {
          if (pic) {
            r = await callEngine("picSolve", [ob, need, picDq()]);
            if (!r.ok) {
              r = await callEngine("solve", [3, ob]);
              if (r.ok) {
                const fx = picFix(cen, r.moves);
                if (fx) r.moves = r.moves.concat(fx);
              }
            }
          } else r = isSolved ? { ok: true, moves: [] } : ghost ? await callEngine("solve", [3, ob]) : await callEngine("mirSolve", [ob]);
        } finally {
          wt.stop(r && r.ok);
        }
        if (ghost && r.ok) r.start = ob.slice();
        if (!r.ok) {
          if (ghost) {
            say(msg, r.error || "This cube can not be solved. Check the colours.", "bad");
            if (r.bad) view.mark(r.bad);
          } else if (r.kind === "shape") {
            say(msg, "These sizes do not fit those places on the cube. Check the marked stickers.", "bad");
            view.mark(r.bad);
          } else if (r.kind === "limit") {
            say(msg, "This cube took too long to work out. Check the sizes and try again.", "bad");
          } else {
            say(msg, "These sizes cannot come from a real cube. Check the sizes again.", "bad");
          }
        } else if (!r.moves.length) {
          say(msg, "The cube is already solved", "ok");
        } else {
          keep = ob.slice();
          keepStk = view.stk;
          mode = "sol";
          $("mir-edit").hidden = true;
          $("mir-sol").hidden = false;
          $("mir-soltitle").textContent = r.moves.length + " " + plural(r.moves.length);
          view.state = r.start.slice();
          solStart = r.start.slice();
          view.render();
          player.load(r.moves, r.start, null);
        }
      } catch (e) {
        say(msg, "Error: " + e.message, "bad");
      }
      btn.disabled = false;
    };

    const pview = new CubeView({ netEl: $("mp-net"), stageEl: $("mp-stage"), boxes: true, N: 3, editable: false });
    pview.ghost = !!ghost;
    if (pic) {
      pview.pic = PIC;
      pview.uniform = true;
      pview.stk = idStk(pview.g);
    }
    pview.skin = pic
      ? picSkin()
      : ghost
      ? ghostSkin()
      : mirrorSkin(function () {
          return "colour";
        });
    pview.render();
    const pmsg = $("mp-msg");
    const mkit = playKit({
      box: $("mp-kit"),
      chip: adapter.chip,
      words: adapter.words,
      code: disp,
      norm: toEng,
      pl: {
        pfx: "mpm",
        view: pview,
        ad: {
          apply: function (s, m) {
            if (pic && pview.pic && s.join() === E.solvedState(3).join())
              pview.nextStk = idStk(pview.g).map(function (t) {
                return advanceTag(3, t, m);
              });
            return E.applyMoves(3, s, m);
          },
          invert: function (m) {
            return E.invertMove(m);
          },
          chip: adapter.chip,
          words: adapter.words,
        },
        home: function () {
          return E.solvedState(3);
        },
      },
      canMove: function () {
        return !pview.busy;
      },
      mv: function (m, ms) {
        return pview.move(m, ms);
      },
      gen: function (len) {
        return callEngine("scramble", [3, len]).then(function (r) {
          return r.alg;
        });
      },
      parse: function (t) {
        return E.parseAlg(3, t);
      },
      setSolved: function () {
        return pview.setState(E.solvedState(3));
      },
      play: function (moves, ms) {
        return pview.seq(moves, ms);
      },
      solved: function () {
        return Promise.resolve(
          ghost ? pview.state.join() === E.solvedState(3).join() : E.mirObs(pview.state).join() === E.mirSolvedObs.join(),
        );
      },
      left: function () {
        return humanLeft(3, pview.state);
      },
      say: function (t) {
        say(pmsg, t);
      },
    });
    mkit.setLen(key, 5, 25, 50);
    function cellsOf(m) {
      return hlCells(3, m);
    }
    const pad = $("mp-pad");
    [
      ["F", "R", "U", "B", "L", "D"],
      ["F'", "R'", "U'", "B'", "L'", "D'"],
    ].forEach(function (row) {
      const r = el("div", "mvrow");
      row.forEach(function (m) {
        const b = el("button", "mv");
        b.textContent = m;
        const on = function () {
          if (!pview.busy) pview.hl(cellsOf(m));
        };
        const off = function () {
          if (!pview.busy) pview.clearPick();
        };
        b.onmouseenter = on;
        b.onmouseleave = off;
        b.onfocus = on;
        b.onblur = off;
        b.onclick = function () {
          if (pview.busy) return;
          say(pmsg, "");
          if (mkit.ms() > 0) pview.hl(cellsOf(m));
          mkit.move(m);
          pview.idle().then(function () {
            pview.clearPick();
          });
        };
        r.appendChild(b);
      });
      pad.appendChild(r);
    });
    $("mp-go").onclick = async function () {
      if (pview.busy) return;
      say(pmsg, "");
      await mkit.scramble();
    };
    $("mp-reset").onclick = function () {
      if (pview.busy) return;
      mkit.reset();
      pview.setState(E.solvedState(3));
    };
    $("mp-send").onclick = async function () {
      await pview.idle();
      Handoff.set(key, { state: Array.prototype.slice.call(pview.state), stk: pic ? pview.stk : null });
      location.href = pageUrl(key, "solver");
    };
    function receive(d) {
      if (mode !== "edit") leave();
      view.clearMarks();
      view.state = ghost ? d.state.slice() : E.mirObs(d.state);
      if (pic) {
        view.stk = d.stk || idStk(view.g);
        picLoad();
        picRebuild();
        palMark();
      }
      hist.length = 0;
      updUndo();
      view.render();
      say(msg, "");
    }

    const cols = $("mp-cols");
    if (ghost) cols.hidden = true;
    if (pic) {
      const file = $("mp-pfile");
      const refresh = function () {
        picBuild();
        buildPal();
        view.render();
        pview.render();
      };
      $("mp-pimg").onclick = function () {
        PIC.target = -1;
        file.click();
      };
      PIC.def = new Image();
      PIC.def.onload = function () {
        if (!PIC.img && !PIC.each.some(Boolean)) PIC.img = PIC.def;
        refresh();
      };
      PIC.def.src = ROOT + "assets/world-map.jpg";
      $("mp-pdef").onclick = function () {
        PIC.img = PIC.def.complete ? PIC.def : null;
        PIC.each = [null, null, null, null, null, null];
        refresh();
      };
      ["U", "R", "F", "D", "L", "B"].forEach(function (n, f) {
        const b = el("button", "btn pf");
        b.textContent = n;
        b.title = "Image for face " + n;
        b.onclick = function () {
          PIC.target = f;
          file.click();
        };
        $("mp-pfaces").appendChild(b);
      });
      file.onchange = function () {
        const f = file.files && file.files[0];
        if (!f) return;
        const im = new Image();
        const tg = PIC.target;
        im.onload = function () {
          if (tg < 0) {
            PIC.img = im;
            PIC.each = [null, null, null, null, null, null];
          } else PIC.each[tg] = im;
          refresh();
          URL.revokeObjectURL(im.src);
        };
        im.src = URL.createObjectURL(f);
        file.value = "";
      };
    }
    const sw = el("div", "msws");
    MIR_COLORS.forEach(function (c) {
      const b = el("button", "msw2");
      b.style.setProperty("--c", c[1]);
      b.title = c[0];
      b.setAttribute("aria-label", c[0]);
      b.onclick = function () {
        applyMirrorColor(c[1]);
        lsSet("ob-mirror", c[1]);
        custom.value = c[1];
        view.render();
        pview.render();
      };
      sw.appendChild(b);
    });
    const lab = el("label", "mcustom");
    lab.title = "Custom colour";
    const custom = document.createElement("input");
    custom.type = "color";
    custom.value = (lsGet("ob-mirror") || MIR_COLORS[0][1]).toLowerCase();
    custom.oninput = function () {
      applyMirrorColor(custom.value);
      lsSet("ob-mirror", custom.value);
      view.render();
      pview.render();
    };
    lab.appendChild(custom);
    const title = el("span", "mtitle");
    title.textContent = "Cube colour";
    cols.appendChild(title);
    cols.appendChild(sw);
    cols.appendChild(lab);

    return {
      pause: function () {
        player.stop();
      },
      refresh: function () {
        view.render();
        pview.render();
      },
      receive: receive,
    };
  }

