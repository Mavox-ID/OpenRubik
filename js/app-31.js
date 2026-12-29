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
  const KNOB_FACES = [
    { n: [0, 1, 0], a: [1, 0, 0], b: [0, 0, -1], c: 0 },
    { n: [0, -1, 0], a: [1, 0, 0], b: [0, 0, 1], c: 3 },
    { n: [1, 0, 0], a: [0, 0, -1], b: [0, 1, 0], c: 1 },
    { n: [-1, 0, 0], a: [0, 0, 1], b: [0, 1, 0], c: 4 },
    { n: [0, 0, 1], a: [1, 0, 0], b: [0, 1, 0], c: 2 },
    { n: [0, 0, -1], a: [-1, 0, 0], b: [0, 1, 0], c: 5 },
  ];
  function miniBox(N, size, ang) {
    const sw = N <= 3 ? 0.04 : N <= 5 ? 0.03 : 0.022;
    const frame = function (a) {
      const faces = [];
      KNOB_FACES.forEach(function (f) {
        const rn = viewRot(f.n, -35 + a, 26);
        if (rn[2] <= 0.001) return;
        const place = function (u, v) {
          return projectPt(
            viewRot(
              [
                (f.n[0] + f.a[0] * u + f.b[0] * v) * 0.56,
                (f.n[1] + f.a[1] * u + f.b[1] * v) * 0.56,
                (f.n[2] + f.a[2] * u + f.b[2] * v) * 0.56,
              ],
              -35 + a,
              26,
            ),
          );
        };
        faces.push({ f: f, rn: rn, place: place });
      });
      return faces;
    };
    const faces = frame(ang || 0);
    let out = "";
    faces.forEach(function (o) {
      for (let i = 0; i < N; i++)
        for (let j = 0; j < N; j++) {
          const u0 = -1 + (2 * i) / N,
            u1 = -1 + (2 * (i + 1)) / N,
            v0 = -1 + (2 * j) / N,
            v1 = -1 + (2 * (j + 1)) / N;
          out +=
            '<polygon points="' +
            ptsAttr([o.place(u0, v0), o.place(u1, v0), o.place(u1, v1), o.place(u0, v1)]) +
            '" fill="' +
            COLORS[o.f.c] +
            '" stroke="#0c0e12" stroke-opacity=".85" stroke-width="' +
            sw +
            '" stroke-linejoin="round"/>';
        }
      out +=
        '<polygon points="' +
        ptsAttr([o.place(-1, -1), o.place(1, -1), o.place(1, 1), o.place(-1, 1)]) +
        '" fill="#000" fill-opacity="' +
        knobLight(o.rn) +
        '" stroke="#0c0e12" stroke-width="0.05" stroke-linejoin="round"/>';
    });
    const vb = knobFit("c", function (a) {
      return frame(a).map(function (o) {
        return [o.place(-1, -1), o.place(1, -1), o.place(1, 1), o.place(-1, 1)];
      });
    });
    return '<svg class="mini" width="' + size + '" height="' + size + '" viewBox="' + vb + '">' + out + "</svg>";
  }
  function miniCube(N, size, ang) {
    return miniBox(N, size, ang);
  }
