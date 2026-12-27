"use strict";
  function isoPt(x, y, z) {
    return ((x - y) * 0.866).toFixed(2) + "," + ((x + y) * 0.5 - z).toFixed(2);
  }
  function isoQuad(a, b, c, d, fill, extra) {
    return '<polygon points="' + [a, b, c, d].map(function (p) { return isoPt(p[0], p[1], p[2]); }).join(" ") + '" fill="' + fill + '"' + (extra || "") + "/>";
  }
