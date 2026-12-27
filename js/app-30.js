"use strict";
  function miniRem(size) {
    const t = 0.55,
      ink = ' stroke="#050506" stroke-width="0.07" stroke-linejoin="round"';
    let out = "";
    out += isoQuad([2, 0, 0], [2, 2, 0], [2, 2, t], [2, 0, t], "#23262d", ink);
    out += isoQuad([0, 2, 0], [2, 2, 0], [2, 2, t], [0, 2, t], "#121317", ink);
    out += isoQuad([0, 0, t], [2, 0, t], [2, 2, t], [0, 2, t], "#1a1c22", ink);
    out += isoQuad([2, 0, t], [2, 2, t], [2, 2, t - 0.07], [2, 0, t - 0.07], "#4a4e5b");
    out += isoQuad([0, 2, t], [2, 2, t], [2, 2, t - 0.07], [0, 2, t - 0.07], "#383b46");
    const pads = [
      [0.1, 0.1, "#e0312d"],
      [1.1, 0.1, "#62d416"],
      [0.1, 1.1, "#27b3e8"],
      [1.1, 1.1, "#fbbc15"],
    ];
    const lift = 0.16,
      sz = 0.8;
    pads.forEach(function (p) {
      const x0 = p[0],
        y0 = p[1],
        x1 = x0 + sz,
        y1 = y0 + sz,
        z0 = t,
        z1 = t + lift;
      out += isoQuad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], darken(p[2], 0.55), ' stroke="#050506" stroke-width="0.05" stroke-linejoin="round"');
      out += isoQuad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], darken(p[2], 0.7), ' stroke="#050506" stroke-width="0.05" stroke-linejoin="round"');
      out += isoQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], p[2], ' stroke="#050506" stroke-width="0.06" stroke-linejoin="round"');
      out += isoQuad([x0 + 0.1, y0 + 0.1, z1], [x0 + 0.55, y0 + 0.1, z1], [x0 + 0.55, y0 + 0.22, z1], [x0 + 0.1, y0 + 0.22, z1], "rgba(255,255,255,0.5)");
    });
    const c = isoPt(1, 1, t + 0.1).split(",");
    out += '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="0.66" ry="0.42" fill="#0b0b0d" stroke="#f4f4f4" stroke-width="0.09"/>';
    out += '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="0.3" ry="0.19" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="0.05"/>';
    return '<svg class="mini" width="' + size + '" height="' + size + '" viewBox="-1.95 -0.8 3.9 3.2">' + out + "</svg>";
  }
