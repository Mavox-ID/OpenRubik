"use strict";
  function miniMirror(size) {
    const xs = [0, 0.8, 2.1, 3],
      ys = [0, 1.1, 1.9, 3],
      zs = [0, 0.9, 2.2, 3],
      bump = [0.4, 0, 0.25, 0, 0.45, 0.2, 0.3, 0, 0.35, 0.15, 0, 0.4, 0.25, 0.1, 0, 0.3, 0.2, 0.45, 0, 0.35];
    const boxes = [];
    let n = 0;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 3; k++) {
          if (i < 2 && j < 2 && k < 2) continue;
          boxes.push({ i: i, j: j, k: k, p: bump[n++ % bump.length] });
        }
    boxes.sort(function (a, b) {
      return a.i + a.j + a.k - (b.i + b.j + b.k);
    });
    const ink = ' stroke="#07080a" stroke-width="0.09" stroke-linejoin="round"';
    let out = "";
    boxes.forEach(function (o) {
      const x0 = xs[o.i],
        y0 = ys[o.j],
        z0 = zs[o.k],
        x1 = xs[o.i + 1] + (o.i === 2 ? o.p : 0),
        y1 = ys[o.j + 1] + (o.j === 2 ? o.p : 0),
        z1 = zs[o.k + 1] + (o.k === 2 ? o.p : 0);
      out += isoQuad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], "var(--mir-b)", ink);
      out += isoQuad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], "rgba(0,0,0,0.2)");
      out += isoQuad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], "var(--mir-b)", ink);
      out += isoQuad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], "rgba(0,0,0,0.42)");
      out += isoQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], "var(--mir-b)", ink);
      out += isoQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], "rgba(255,255,255," + (0.3 + o.p * 0.6).toFixed(2) + ")");
    });
    return '<svg class="mini" width="' + size + '" height="' + size + '" viewBox="-2.95 -3.75 5.9 7.3">' + out + "</svg>";
  }
  function miniRem(size) {
    const t = 0.45,
      ink = ' stroke="#07080a" stroke-width="0.08" stroke-linejoin="round"';
    let out = "";
    out += isoQuad([2, 0, 0], [2, 2, 0], [2, 2, t], [2, 0, t], "#17181c", ink);
    out += isoQuad([0, 2, 0], [2, 2, 0], [2, 2, t], [0, 2, t], "#0b0b0d", ink);
    out += isoQuad([0, 0, t], [2, 0, t], [2, 2, t], [0, 2, t], "#101114", ink);
    const pads = [
      [0.12, 0.12, "#e0312d"],
      [1.06, 0.12, "#62d416"],
      [0.12, 1.06, "#27b3e8"],
      [1.06, 1.06, "#fbbc15"],
    ];
    pads.forEach(function (p) {
      const x0 = p[0],
        y0 = p[1],
        x1 = x0 + 0.82,
        y1 = y0 + 0.82,
        z = t + 0.08;
      out += isoQuad([x0, y0, t], [x1, y0, t], [x1, y1, t], [x0, y1, t], "#07080a");
      out += isoQuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], p[2], ' stroke="rgba(0,0,0,0.5)" stroke-width="0.05"');
      out += isoQuad([x0 + 0.08, y0 + 0.08, z], [x0 + 0.5, y0 + 0.08, z], [x0 + 0.5, y0 + 0.2, z], [x0 + 0.08, y0 + 0.2, z], "rgba(255,255,255,0.4)");
    });
    const c = isoPt(1, 1, t + 0.12).split(",");
    out += '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="0.62" ry="0.4" fill="#0b0b0d" stroke="#f4f4f4" stroke-width="0.08"/>';
    return '<svg class="mini" width="' + size + '" height="' + size + '" viewBox="-1.95 -0.75 3.9 3.1">' + out + "</svg>";
  }
