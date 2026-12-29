"use strict";
  function makePlayer(p, view, getN, ad) {
    $(p + "-player").innerHTML =
      '<div class="row parts" id="' +
      p +
      '-parts" hidden>' +
      '<button class="btn sq" id="' +
      p +
      '-pp">&lt;</button>' +
      '<span class="plabel" id="' +
      p +
      '-pl"></span>' +
      '<button class="btn sq" id="' +
      p +
      '-pn">&gt;</button></div>' +
      '<div class="row">' +
      '<div class="frac"><span id="' +
      p +
      '-cur">0</span><i></i><span id="' +
      p +
      '-tot">0</span></div>' +
      '<button class="btn sq" id="' +
      p +
      '-rew" aria-label="To start"></button>' +
      '<button class="btn sq" id="' +
      p +
      '-prev">&lt;</button>' +
      '<button class="btn sq" id="' +
      p +
      '-next">&gt;</button>' +
      '<button class="btn sq" id="' +
      p +
      '-play" aria-label="Play"></button>' +
      '<button class="btn wide" id="' +
      p +
      '-rev">Reverse</button>' +
      '<div class="speed"><input type="range" id="' +
      p +
      '-sp" min="0" max="2" step="0.05" value="0.6"><span id="' +
      p +
      '-spv">0.60 s/move</span></div>' +
      '<button class="btn" id="' +
      p +
      '-copy">Copy</button></div>';
    const c = function (s) {
      return $(p + "-" + s);
    };
    const chipsBox = $(ad ? ad.box : p === "s" ? "s-chips" : "m-chips");
    const PART = 300;
    let moves = [],
      all = [],
      part = 0,
      base = null,
      baseTag = null,
      idx = 0,
      start = null,
      startTag = null,
      dir = 0,
      chips = [];
    c("rew").innerHTML = ICON.rew;
    function ms() {
      return +c("sp").value * 1000;
    }
    function upd() {
      c("cur").textContent = part * PART + idx;
      c("tot").textContent = all.length;
      const np = Math.ceil(all.length / PART);
      c("parts").hidden = np < 2;
      c("pl").textContent = "Part " + (part + 1) + " / " + np;
      c("pp").classList.toggle("dis", part <= 0);
      c("pn").classList.toggle("dis", part >= np - 1);
      chips.forEach(function (ch, i) {
        ch.classList.toggle("done", i < idx);
        ch.classList.toggle("next", i === idx);
      });
      if (matchMedia("(max-width:760px) and (pointer:coarse)").matches) {
        const nx = chips[idx];
        if (nx && nx.scrollIntoView)
          nx.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      }
      c("play").innerHTML = dir > 0 ? ICON.stop : ICON.play;
      c("rev").classList.toggle("on", dir < 0);
      const has = moves.length > 0;
      ["rew", "prev", "next", "play", "rev", "copy"].forEach(function (k) {
        c(k).classList.toggle("dis", !has);
      });
    }
    function build() {
      chipsBox.innerHTML = "";
      chips = [];
      moves.forEach(function (m, i) {
        const ch = el("div", "chip");
        ch.innerHTML = ad ? ad.chip(m) : chipHTML(m, getN());
        ch.title = ad ? ad.words(m) : moveWords(m);
        ch.onclick = function () {
          jump(i);
        };
        chipsBox.appendChild(ch);
        chips.push(ch);
      });
    }
    async function setPart(k) {
      dir = 0;
      await view.idle();
      const pre = all.slice(0, k * PART);
      part = k;
      if (ad) {
        base = ad.apply(start, pre);
        baseTag = null;
      } else {
        base = E.applyMoves(getN(), start, pre);
        baseTag = advanceTag(getN(), startTag, pre);
      }
      moves = all.slice(k * PART, (k + 1) * PART);
      idx = 0;
      await view.setState(base, baseTag);
      build();
      upd();
    }
    async function stepF() {
      if (idx >= moves.length) {
        if (part < Math.ceil(all.length / PART) - 1) await setPart(part + 1);
        return;
      }
      const m = moves[idx];
      idx++;
      upd();
      await view.move(m, ms());
    }
    async function stepB() {
      if (idx <= 0) return;
      const m = moves[idx - 1];
      idx--;
      upd();
      await view.move(ad ? ad.invert(m) : E.invertMove(m), ms());
    }
    async function run(d) {
      if (!moves.length) return;
      if (dir === d) {
        dir = 0;
        upd();
        return;
      }
      if (d > 0 && idx >= moves.length && part >= Math.ceil(all.length / PART) - 1) {
        dir = 0;
        await view.idle();
        if (part > 0) await setPart(0);
        else await view.setState(start, startTag);
        idx = 0;
      }
      if (d < 0 && idx <= 0) return;
      dir = d;
      upd();
      while (dir === d) {
        if (d > 0) {
          if (idx >= moves.length) {
            if (part >= Math.ceil(all.length / PART) - 1) break;
            const keep = dir;
            await setPart(part + 1);
            dir = keep;
            continue;
          }
          await stepF();
        } else {
          if (idx <= 0) {
            if (part <= 0) break;
            const keep = dir;
            await setPart(part - 1);
            dir = keep;
            idx = moves.length;
            upd();
            continue;
          }
          await stepB();
        }
        if (ms() <= 0) await sleep(0);
      }
      if (dir === d) dir = 0;
      upd();
    }
    function jump(i) {
      dir = 0;
      const pm = moves.slice(0, i);
      if (ad) view.setState(ad.apply(base, pm));
      else view.setState(E.applyMoves(getN(), base, pm), advanceTag(getN(), baseTag, pm));
      idx = i;
      upd();
    }
    c("next").onclick = function () {
      if (view.busy || !moves.length) return;
      dir = 0;
      stepF();
    };
    c("prev").onclick = function () {
      if (view.busy || !moves.length) return;
      dir = 0;
      stepB();
    };
    c("play").onclick = function () {
      run(1);
    };
    c("rev").onclick = function () {
      run(-1);
    };
    c("rew").onclick = function () {
      dir = 0;
      view.setState(base, baseTag);
      idx = 0;
      upd();
    };
    c("pp").onclick = function () {
      if (view.busy || part <= 0) return;
      setPart(part - 1);
    };
    c("pn").onclick = function () {
      if (view.busy || part >= Math.ceil(all.length / PART) - 1) return;
      setPart(part + 1);
    };
    c("sp").oninput = function () {
      c("spv").textContent = (+this.value).toFixed(2) + " s/move";
    };
    c("copy").onclick = async function () {
      if (all.length) {
        const ok = await copyText(all.map(disp).join(" "));
        c("copy").textContent = ok ? "Copied" : "Error";
        setTimeout(function () {
          c("copy").textContent = "Copy";
        }, 1200);
      }
    };
    upd();
    return {
      load: function (mv, st, tag) {
        dir = 0;
        all = mv.slice();
        moves = all.slice(0, PART);
        part = 0;
        start = st.slice();
        startTag = tag ? cloneTag(tag) : null;
        base = start;
        baseTag = startTag;
        idx = 0;
        build();
        upd();
      },
      clear: function () {
        dir = 0;
        moves = [];
        all = [];
        part = 0;
        base = null;
        baseTag = null;
        idx = 0;
        start = null;
        chipsBox.innerHTML = "";
        chips = [];
        upd();
      },
      stop: function () {
        dir = 0;
        upd();
      },
      end: function () {
        if (all.length) {
          const np = Math.ceil(all.length / PART);
          if (part < np - 1)
            setPart(np - 1).then(function () {
              jump(moves.length);
            });
          else jump(moves.length);
        }
      },
      push: function (m) {
        dir = 0;
        const at = part * PART + idx;
        if (at < all.length) all = all.slice(0, at);
        all.push(m);
        const k = Math.floor((all.length - 1) / PART);
        if (k === part) {
          moves = all.slice(part * PART);
          idx = moves.length;
        } else {
          const pre = all.slice(0, k * PART);
          if (ad) {
            base = ad.apply(start, pre);
            baseTag = null;
          } else {
            base = E.applyMoves(getN(), start, pre);
            baseTag = advanceTag(getN(), startTag, pre);
          }
          part = k;
          moves = [m];
          idx = 1;
        }
        build();
        upd();
      },
      get start() {
        return start;
      },
      get startTag() {
        return startTag;
      },
      get moves() {
        return all;
      },
      get idx() {
        return part * PART + idx;
      },
    };
  }

