"use strict";
  function miniMirror(size, ang) {
    const xs = [0, 0.8, 2.1, 3],
      ys = [0, 1.1, 1.9, 3],
      zs = [0, 0.9, 2.2, 3],
      bump = [0.4, 0, 0.25, 0, 0.45, 0.2, 0.3, 0, 0.35, 0.15, 0, 0.4, 0.25, 0.1, 0, 0.3, 0.2, 0.45, 0, 0.35];
    const boxes = [];
    let n = 0;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 3; k++) {
          if (i === 1 && j === 1 && k === 1) continue;
          const p = bump[n++ % bump.length];
          boxes.push({
            x: [xs[i], xs[i + 1] + (i === 2 ? p : 0)],
            y: [ys[j], ys[j + 1] + (j === 2 ? p : 0)],
            z: [zs[k], zs[k + 1] + (k === 2 ? p : 0)],
          });
        }
    const NR = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ];
    const frame = function (a) {
      const out = [];
      const pr = function (x, y, z) {
        return viewRot([(x - 1.65) * 0.6, (z - 1.65) * 0.6, (y - 1.65) * 0.6], -35 + a, 26);
      };
      boxes.forEach(function (o) {
        NR.forEach(function (nv) {
          const rn = viewRot([nv[0], nv[2], nv[1]], -35 + a, 26);
          if (rn[2] <= 0.001) return;
          const fx = nv[0] ? [nv[0] > 0 ? o.x[1] : o.x[0]] : o.x,
            fy = nv[1] ? [nv[1] > 0 ? o.y[1] : o.y[0]] : o.y,
            fz = nv[2] ? [nv[2] > 0 ? o.z[1] : o.z[0]] : o.z;
          let c;
          if (nv[0]) c = [[fx[0], fy[0], fz[0]], [fx[0], fy[1], fz[0]], [fx[0], fy[1], fz[1]], [fx[0], fy[0], fz[1]]];
          else if (nv[1]) c = [[fx[0], fy[0], fz[0]], [fx[1], fy[0], fz[0]], [fx[1], fy[0], fz[1]], [fx[0], fy[0], fz[1]]];
          else c = [[fx[0], fy[0], fz[0]], [fx[1], fy[0], fz[0]], [fx[1], fy[1], fz[0]], [fx[0], fy[1], fz[0]]];
          const rp = c.map(function (q) {
            return pr(q[0], q[1], q[2]);
          });
          let z = 0;
          rp.forEach(function (q) {
            z += q[2];
          });
          out.push({ z: z / 4, rn: rn, pts: rp.map(projectPt) });
        });
      });
      out.sort(function (p, q) {
        return p.z - q.z;
      });
      return out;
    };
    let g = "";
    frame(ang || 0).forEach(function (q) {
      g +=
        '<polygon points="' +
        ptsAttr(q.pts) +
        '" fill="var(--mir-b)" stroke="#07080a" stroke-width="0.035" stroke-linejoin="round"/><polygon points="' +
        ptsAttr(q.pts) +
        '" fill="#000" fill-opacity="' +
        knobLight(q.rn) +
        '"/>';
    });
    const vb = knobFit("m", function (a) {
      return frame(a).map(function (q) {
        return q.pts;
      });
    });
    return '<svg class="mini" width="' + size + '" height="' + size + '" viewBox="' + vb + '">' + g + "</svg>";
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
