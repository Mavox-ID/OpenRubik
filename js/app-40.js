"use strict";
  const PzPages = { clock: null, hring: null, slide: null, curvy: null, heli: null, diamond: null, mpyra: null, redi: null, crystal: null, starminx: null, skewbult: null, pmorph: null, dino: null, pyra: null, skewb: null, mirror: null, kilo: null, mega: null, fto: null, floppy: null, domino: null, tower3: null, tower4: null, cuboid4: null, void: null, ghost: null, picture: null };
  function showPuzzle(p) {
    curP = p;
    curTab = p === "rem" ? "rem" : p === "slide" ? "slide" : p === "hring" ? "hring" : p === "clock" ? "clock" : p === "pyra" || p === "skewb" || p === "mirror" || p === "ghost" || p === "picture" || PZK.indexOf(p) >= 0 ? "pz" : "solver";
    Array.prototype.forEach.call($("tabs").children, function (b) {
      b.classList.toggle("on", b.dataset.p === p);
    });
    const cube = curTab === "solver";
    const wantTab = cube ? (PAGE_VIEW === "solver" ? "tab-solver" : "tab-scrambler") : "tab-" + p;
    Array.prototype.forEach.call(document.querySelectorAll("section.tab"), function (t) {
      t.classList.toggle("on", t.id === wantTab || (cube && PAGE_VIEW === "solver" && t.id === "tab-scrambler"));
    });
    if ($("timer")) $("timer").hidden = p === "rem" || p === "slide" || p === "hring" || p === "clock";
    TabNav.reveal();
    Solver.pause();
    Scr.pause();
    Rem.pause();
    if (PzPages[p]) PzPages[p].pause();
    if (p !== "rem" && p !== "slide" && p !== "hring" && p !== "clock" && p !== "mirror") applyPuzzleColors(p);
    if (cube) {
      Solver.setSize(+p);
      Scr.setSize(+p);
      Solver.refresh();
      Scr.refresh();
    }
    if (PzPages[p] && PzPages[p].refresh) PzPages[p].refresh();
    Timer.setPuzzle(p);
    updKnob();
  }
  $("tabs").onclick = function (e) {
    const b = e.target.closest("button");
    if (!b || !PAGE_PATH.hasOwnProperty(b.dataset.p)) return;
    if (b.dataset.p === PAGE_P) {
      showPuzzle(b.dataset.p);
      return;
    }
    location.href = pageUrl(b.dataset.p, PAGE_VIEW);
  };

