"use strict";
  (function () {
    const isCube = /^\d$/.test(PAGE_P);
    if (!isCube && PAGE_P !== "rem" && PAGE_P !== "fto" && PAGE_P !== "slide" && PAGE_P !== "hring" && PAGE_P !== "clock") {
      const root = $("tab-" + PAGE_P);
      const kids = Array.prototype.slice.call(root.children);
      const cut = kids.indexOf(root.querySelectorAll(":scope > h2.sec")[1]);
      if (PAGE_VIEW === "mix")
        kids.forEach(function (n, i) {
          if (i < cut) n.hidden = true;
        });
      else
        kids.slice(cut).forEach(function (n) {
          root.insertBefore(n, kids[0]);
        });
    }
    if (isCube && PAGE_VIEW === "solver") $("tab-solver").parentNode.insertBefore($("tab-scrambler"), $("tab-solver"));
    if (PAGE_VIEW === "mix")
      Array.prototype.forEach.call(document.querySelectorAll("h2.sec"), function (h) {
        if (h.textContent === "Play") h.textContent = "Scramble";
      });
    if (!NO_MIX[PAGE_P]) {
      const bar = el("div", "pgsw");
      const sw = el("div", "seg");
      [
        ["solver", "Solver"],
        ["mix", "Scramble"],
      ].forEach(function (v) {
        const a = el("a");
        a.href = pageUrl(PAGE_P, v[0]);
        a.textContent = v[1];
        if (v[0] === PAGE_VIEW) a.className = "on";
        sw.appendChild(a);
      });
      bar.appendChild(sw);
      const main = document.querySelector("main");
      main.insertBefore(bar, main.firstChild);
    }
    showPuzzle(PAGE_P);
    const hand = PAGE_VIEW === "solver" ? Handoff.take(PAGE_P) : null;
    if (hand) {
      if (isCube) Solver.load(+PAGE_P, hand.state, hand.tag, hand.hist);
      else if (PzPages[PAGE_P] && PzPages[PAGE_P].receive) PzPages[PAGE_P].receive(hand);
    }
  })();
