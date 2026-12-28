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
  function updKnob() {
    $("theme").setAttribute("data-n", curP);
    const mc = $("theme").querySelector(".mc");
    const icon =
      curP === "mirror" || curP === "ghost"
        ? miniMirror(32)
        : curP === "picture"
          ? miniCube(3, 32)
        : curP === "clock"
          ? miniClock(32)
        : curP === "slide"
          ? miniSlide(32)
          : curP === "hring"
          ? miniRings(32)
          : curP === "rem"
          ? miniRem(32)
          : /^\d$/.test(curP)
            ? miniCube(+curP, 32)
            : miniPuzzle(curP, null, 32, null, curP === "pyra" ? "-1.02 -1.02 2.04 2.04" : "-1.12 -1.12 2.24 2.24");
    mc.dataset.k = "svg";
    mc.innerHTML = '<span class="ms">' + icon + "</span>";
    const f = $("fav");
    if (f) {
      const file = ROOT + "icons/" + ICONS[curP];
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
