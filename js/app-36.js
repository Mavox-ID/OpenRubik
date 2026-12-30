"use strict";
  function saveTheme(t) {
    try {
      document.cookie = "theme=" + t + "; max-age=31536000; path=/; SameSite=Lax";
    } catch (e) {}
    try {
      localStorage.setItem("theme", t);
    } catch (e) {}
  }
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    $("theme").setAttribute("aria-checked", t === "dark" ? "true" : "false");
  }
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
  $("theme").onclick = function () {
    const t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(t);
    if (SETTINGS.theme !== "system") saveTheme(t);
    spinKnob(t === "dark" ? 1 : -1);
  };
  if (window.matchMedia) {
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
      if (SETTINGS.theme === "system") applyTheme(e.matches ? "dark" : "light");
    });
  }

  let curTab = "solver",
    curP = "3";
  const ICONS = {
    mirror: "6-icon.png",
    2: "icon.png",
    3: "1-icon.png",
    4: "2-icon.png",
    5: "7-icon.png",
    6: "8-icon.png",
    7: "9-icon.png",
    pyra: "4-icon.png",
    skewb: "5-icon.png",
    kilo: "10-icon.png",
    mega: "11-icon.png",
    fto: "12-icon.png",
    floppy: "13-icon.png",
    domino: "14-icon.png",
    tower3: "15-icon.png",
    tower4: "16-icon.png",
    cuboid4: "17-icon.png",
    void: "18-icon.png",
    dino: "21-icon.png",
    redi: "27-icon.png",
    heli: "29-icon.png",
    curvy: "30-icon.png",
    mpyra: "28-icon.png",
    pmorph: "23-icon.png",
    skewbult: "24-icon.png",
    crystal: "25-icon.png",
    starminx: "26-icon.png",
    diamond: "22-icon.png",
    ghost: "19-icon.png",
    picture: "20-icon.png",
    rem: "3-icon.png",
    slide: "31-icon.png",
    hring: "32-icon.png",
    clock: "33-icon.png",
  };
  const KNOB_R = {};
  function knobFit(key, frame) {
    if (!KNOB_R[key]) {
      let r = 0;
      for (let a = 0; a < 360; a += 30)
        frame(a).forEach(function (pts) {
          pts.forEach(function (p) {
            r = Math.max(r, Math.abs(p[0]), Math.abs(p[1]));
          });
        });
      KNOB_R[key] = r * 1.07;
    }
    const r = KNOB_R[key];
    return -r.toFixed(3) + " " + -r.toFixed(3) + " " + (2 * r).toFixed(3) + " " + (2 * r).toFixed(3);
  }
  function knobLight(rn) {
    const l = Math.max(0, rn[0] * -0.35 + rn[1] * 0.75 + rn[2] * 0.55);
    return (0.34 * (1 - Math.min(1, l))).toFixed(2);
  }
  const KNOB_FLAT = { clock: 1, slide: 1, hring: 1, rem: 1 };
  function knobIcon(p, ang) {
    return p === "mirror" || p === "ghost"
      ? miniMirror(32, ang)
      : p === "picture"
        ? miniCube(3, 32, ang)
        : p === "clock"
          ? miniClock(32)
          : p === "slide"
            ? miniSlide(32)
            : p === "hring"
              ? miniRings(32)
              : p === "rem"
                ? miniRem(32)
                : /^\d$/.test(p)
                  ? miniCube(+p, 32, ang)
                  : miniPuzzle(p, null, 32, null, null, ang, true);
  }
  function drawKnob(ang) {
    const ms = $("theme").querySelector(".mc .ms");
    if (ms) ms.innerHTML = knobIcon(curP, ang);
  }
  let knobRaf = 0;
  function spinKnob(dir) {
    if (KNOB_FLAT[curP]) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(knobRaf);
    const p = curP,
      t0 = performance.now(),
      D = 640;
    (function f(t) {
      if (p !== curP) return;
      const k = Math.min(1, (t - t0) / D),
        e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      drawKnob(k < 1 ? dir * 360 * e : 0);
      if (k < 1) knobRaf = requestAnimationFrame(f);
    })(t0);
  }
  function updKnob() {
    $("theme").setAttribute("data-n", curP);
    const mc = $("theme").querySelector(".mc");
    cancelAnimationFrame(knobRaf);
    mc.dataset.k = KNOB_FLAT[curP] ? "flat" : "spin";
    mc.innerHTML = '<span class="ms">' + knobIcon(curP, 0) + "</span>";
    const f = $("fav");
    if (f) {
      const file = ROOT + "assets/" + ICONS[curP];
      if (f.getAttribute("href") !== file) {
        f.setAttribute("href", file);
        f.setAttribute("type", "image/png");
      }
    }
    Colors.icon();
  }
  const NOP = {
    pause: function () {},
    refresh: function () {},
    setSize: function () {},
    load: function () {},
    setPuzzle: function () {},
  };
