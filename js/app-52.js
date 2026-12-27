"use strict";
  const Colors = (function () {
    const btn = $("cpill"),
      pop = $("cpop"),
      cc = $("cc");
    const faces = ["f", "r", "b", "l", "t", "d"];
    const POSES = [
      [0, 0],
      [0, -90],
      [0, -180],
      [0, -270],
      [-90, -360],
      [90, -360],
    ];
    let idx = 3,
      cycle = 0;
    function pose() {
      const p = POSES[idx];
      return "rotateX(" + p[0] + "deg) rotateY(" + (p[1] - 360 * cycle) + "deg)";
    }
    function paintFaces() {
      faces.forEach(function (f, i) {
        cc.querySelector("." + f).style.backgroundColor = ACCENTS[i];
      });
    }
    function setPose(animate) {
      if (!animate) cc.style.transition = "none";
      cc.style.transform = pose();
      if (!animate) {
        void cc.offsetWidth;
        cc.style.transition = "";
      }
    }
    function apply() {
      applyAccent(ACCENTS[idx]);
      lsSet("ob-accent", ACCENTS[idx]);
    }
    function init() {
      paintFaces();
      const savedHex = (lsGet("ob-accent") || "").toLowerCase();
      const at = ACCENTS.indexOf(savedHex);
      if (at >= 0) idx = at;
      setPose(false);
      applyAccent(/^#[0-9a-f]{6}$/.test(savedHex) ? savedHex : ACCENTS[idx]);
    }
    function next() {
      idx += 1;
      if (idx > 5) {
        idx = 0;
        cycle += 1;
      }
      setPose(true);
      apply();
    }
    function kind() {
      return curP === "pyra" || BIG_KINDS.indexOf(curP) >= 0 ? curP : "cube";
    }
    function arr(k) {
      return k === "cube" ? COLORS : pzColors(k);
    }
    function refreshViews() {
      updKnob();
      Solver.refresh();
      Scr.refresh();
      if (PzPages.pyra) PzPages.pyra.refresh();
      if (PzPages.skewb) PzPages.skewb.refresh();
      PZK.forEach(function (k) {
        if (PzPages[k]) PzPages[k].refresh();
      });
      updKnob();
    }
    function build() {
      const k = kind();
      const names = FACE_NAMES[k],
        list = arr(k);
      let html =
        '<div class="cp-sec"><b>' +
        (k === "cube" ? (curP === "skewb" ? "Skewb faces" : "Cube faces") : PZ_TITLE[k] + " faces") +
        '</b><div class="cp-faces">';
      list.forEach(function (c, i) {
        html +=
          '<label class="cp-f"><input type="color" data-i="' +
          i +
          '" value="' +
          c +
          '"><span>' +
          names[i] +
          "</span></label>";
      });
      html +=
        '</div></div><div class="row cp-btns"><button class="btn" id="cp-reset">Reset colours</button></div>';
      pop.innerHTML = html;
      Array.prototype.forEach.call(pop.querySelectorAll(".cp-f input"), function (inp) {
        inp.oninput = function () {
          const l = arr(k);
          l[+inp.dataset.i] = inp.value;
          lsSet("ob-pc-" + curP, JSON.stringify(l));
          refreshViews();
        };
      });
      $("cp-reset").onclick = function () {
        const l = arr(k);
        DEFAULT_COLORS[k].forEach(function (c, i) {
          l[i] = c;
        });
        lsSet("ob-pc-" + curP, JSON.stringify(l));
        refreshViews();
        build();
      };
    }
    function openPop(v) {
      pop.hidden = !v;
      if (v) build();
    }
    let pressTimer = 0,
      longDone = false;
    btn.onpointerdown = function () {
      longDone = false;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(function () {
        longDone = true;
        openPop(true);
      }, 550);
    };
    const cancel = function () {
      clearTimeout(pressTimer);
    };
    btn.onpointerup = cancel;
    btn.onpointerleave = cancel;
    btn.onpointercancel = cancel;
    btn.onclick = function (e) {
      e.stopPropagation();
      if (longDone) {
        longDone = false;
        return;
      }
      if (!pop.hidden) openPop(false);
      next();
    };
    btn.oncontextmenu = function (e) {
      e.preventDefault();
      openPop(pop.hidden);
    };
    pop.onclick = function (e) {
      e.stopPropagation();
    };
    document.addEventListener("click", function () {
      if (!pop.hidden) openPop(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !pop.hidden) openPop(false);
    });
    init();
    return {
      icon: function () {},
      rebuild: function () {},
    };
  })();

