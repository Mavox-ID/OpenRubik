"use strict";
  function hullOf(pts) {
    const p = pts.slice().sort(function (u, v) {
      return u[0] - v[0] || u[1] - v[1];
    });
    function half(list) {
      const h = [];
      list.forEach(function (q) {
        while (h.length >= 2) {
          const o = h[h.length - 2],
            a = h[h.length - 1];
          if ((a[0] - o[0]) * (q[1] - o[1]) - (a[1] - o[1]) * (q[0] - o[0]) <= 0) h.pop();
          else break;
        }
        h.push(q);
      });
      h.pop();
      return h;
    }
    return half(p).concat(half(p.slice().reverse()));
  }
  function miniBox(N, size) {
    const faces = [
      { n: [0, 1, 0], a: [1, 0, 0], b: [0, 0, -1], c: 0 },
      { n: [0, 0, 1], a: [1, 0, 0], b: [0, 1, 0], c: 2 },
      { n: [1, 0, 0], a: [0, 0, -1], b: [0, 1, 0], c: 1 },
    ];
    const sw = N <= 3 ? 0.075 : N <= 5 ? 0.058 : 0.046;
    const place = function (f, u, v) {
      return [
        f.n[0] + f.a[0] * u + f.b[0] * v,
        f.n[1] + f.a[1] * u + f.b[1] * v,
        f.n[2] + f.a[2] * u + f.b[2] * v,
      ].map(function (x) {
        return x * 0.56;
      });
    };
    const proj = function (p) {
      return projectPt(viewRot(p, -35, 26));
    };
    let out = "";
    faces.forEach(function (f) {
      for (let i = 0; i < N; i++)
        for (let j = 0; j < N; j++) {
          const u0 = -1 + (2 * i) / N,
            u1 = -1 + (2 * (i + 1)) / N,
            v0 = -1 + (2 * j) / N,
            v1 = -1 + (2 * (j + 1)) / N;
          const q = [
            [u0, v0],
            [u1, v0],
            [u1, v1],
            [u0, v1],
          ].map(function (t) {
            return proj(place(f, t[0], t[1]));
          });
          const pts = ptsAttr(q);
          out +=
            '<polygon points="' + pts + '" fill="' + COLORS[f.c] + '" stroke="#0c0e12" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        }
    });
    const corners = [];
    [-1, 1].forEach(function (x) {
      [-1, 1].forEach(function (y) {
        [-1, 1].forEach(function (z) {
          corners.push(proj([x * 0.56, y * 0.56, z * 0.56]));
        });
      });
    });
    out += '<polygon points="' + ptsAttr(hullOf(corners)) + '" fill="none" stroke="#0c0e12" stroke-width="0.11" stroke-linejoin="round"/>';
    return '<svg class="mini" width="' + size + '" height="' + size + '" viewBox="-1.05 -1.05 2.1 2.1">' + out + "</svg>";
  }
  function miniCube(N, size) {
    return miniBox(N, size);
  }
