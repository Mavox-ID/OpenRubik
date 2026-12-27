"use strict";
  const COLOR_NAMES = ["White", "Red", "Green", "Yellow", "Orange", "Blue"];
  function fmtSec(ms) {
    ms = Math.max(0, Math.floor(ms));
    const m = Math.floor(ms / 60000),
      sec = Math.floor(ms / 1000) % 60,
      t = String(ms % 1000).padStart(3, "0");
    return m > 0 ? m + ":" + String(sec).padStart(2, "0") + "." + t : sec + "." + t;
  }
