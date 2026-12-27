function createPuzzleEngine() {
  const cache = {};
  const tableCache = {};

  function sub(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }
  function add(a, b) {
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  }
  function mul(a, k) {
    return [a[0] * k, a[1] * k, a[2] * k];
  }
  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function norm(a) {
    return Math.sqrt(dot(a, a));
  }
  function unit(a) {
    return mul(a, 1 / norm(a));
  }

  function centroid(poly) {
    const s = [0, 0, 0];
    poly.forEach(function (p) {
      s[0] += p[0];
      s[1] += p[1];
      s[2] += p[2];
    });
    return mul(s, 1 / poly.length);
  }

  function shrink(poly, k) {
    const c = centroid(poly);
    return poly.map(function (p) {
      return add(c, mul(sub(p, c), k));
    });
  }

  function rotate(v, axis, angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const d = dot(axis, v);
    const x = cross(axis, v);
    return [
      v[0] * c + x[0] * s + axis[0] * d * (1 - c),
      v[1] * c + x[1] * s + axis[1] * d * (1 - c),
      v[2] * c + x[2] * s + axis[2] * d * (1 - c),
    ];
  }

  function closeTo(a, b) {
    return Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6 && Math.abs(a[2] - b[2]) < 1e-6;
  }

  function buildVoid() {
    const cs = 0.5,
      names = ["U", "R", "F", "D", "L", "B"],
      normals = [
        [0, 1, 0],
        [1, 0, 0],
        [0, 0, 1],
        [0, -1, 0],
        [-1, 0, 0],
        [0, 0, -1],
      ],
      ec = [
        [1, 0, 0],
        [0, 0, -1],
        [1, 0, 0],
        [1, 0, 0],
        [0, 0, 1],
        [-1, 0, 0],
      ],
      er = [
        [0, 0, 1],
        [0, -1, 0],
        [0, -1, 0],
        [0, 0, -1],
        [0, -1, 0],
        [0, -1, 0],
      ];
    const stickers = [];
    for (let f = 0; f < 6; f++) {
      const n = normals[f],
        flip = dot(cross(ec[f], er[f]), n) < 0;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (r === 1 && c === 1) continue;
          const ctr = add(add(mul(n, cs * 1.5), mul(ec[f], (c - 1) * cs)), mul(er[f], (r - 1) * cs)),
            h = cs / 2;
          const q = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ];
          if (flip) q.reverse();
          const full = q.map(function (p) {
            return add(ctr, add(mul(ec[f], p[0] * h), mul(er[f], p[1] * h)));
          });
          stickers.push({ face: f, full: full, centre: ctr, normal: n, piece: 0, cube: f * 9 + r * 3 + c });
        }
      }
    }
    stickers.forEach(function (s) {
      s.poly = shrink(s.full, 0.92);
    });
    const moves = names.map(function (nm, f) {
      const n = normals[f],
        members = [];
      stickers.forEach(function (s, i) {
        if (dot(s.centre, n) > cs * 0.5 + 1e-6) members.push(i);
      });
      return { name: nm, axis: mul(n, -1), angle: Math.PI / 2, members: members, tip: false, vertex: n, half: false };
    });
    return { kind: "void", colorCount: 6, faces: names, stickers: stickers, moves: moves, net: null };
  }
  function buildDino() {
    const names = ["U", "R", "F", "D", "L", "B"],
      normals = [
        [0, 1, 0],
        [1, 0, 0],
        [0, 0, 1],
        [0, -1, 0],
        [-1, 0, 0],
        [0, 0, -1],
      ],
      as = [
        [1, 0, 0],
        [0, 0, -1],
        [1, 0, 0],
        [1, 0, 0],
        [0, 0, 1],
        [-1, 0, 0],
      ],
      bs = [
        [0, 0, -1],
        [0, 1, 0],
        [0, 1, 0],
        [0, 0, 1],
        [0, 1, 0],
        [0, 1, 0],
      ];
    const sc = 0.62,
      stickers = [];
    normals.forEach(function (n, f) {
      function p3(ta, tb) {
        return add(n, add(mul(as[f], ta), mul(bs[f], tb)));
      }
      const tris = [
        [p3(1, 1), p3(1, -1), p3(0, 0)],
        [p3(1, 1), p3(-1, 1), p3(0, 0)],
        [p3(-1, 1), p3(-1, -1), p3(0, 0)],
        [p3(1, -1), p3(-1, -1), p3(0, 0)],
      ];
      tris.forEach(function (t) {
        const full = t.map(function (p) {
          return mul(p, sc);
        });
        stickers.push({ face: f, full: full, centre: centroid(full), normal: n, piece: 0 });
      });
    });
    stickers.forEach(function (s) {
      s.poly = shrink(s.full, 0.9);
    });
    const corners = [
      ["URF", [1, 1, 1]],
      ["ULF", [-1, 1, 1]],
      ["URB", [1, 1, -1]],
      ["ULB", [-1, 1, -1]],
      ["DRF", [1, -1, 1]],
      ["DLF", [-1, -1, 1]],
      ["DRB", [1, -1, -1]],
      ["DLB", [-1, -1, -1]],
    ];
    const moves = corners.map(function (c) {
      const members = [];
      stickers.forEach(function (s, i) {
        if (dot(mul(s.centre, 1 / sc), c[1]) > 1.0) members.push(i);
      });
      return { name: c[0], axis: unit(mul(c[1], -1)), angle: (2 * Math.PI) / 3, members: members, tip: false, vertex: unit(c[1]), half: false };
    });
    return { kind: "dino", colorCount: 6, faces: names, stickers: stickers, moves: moves, net: null };
  }
  function buildPmorph() {
    const sc = 0.55,
      A = [
        [1, 1, 1],
        [1, -1, -1],
        [-1, 1, -1],
        [-1, -1, 1],
      ],
      P = A.concat(
        A.map(function (v) {
          return [-v[0], -v[1], -v[2]];
        }),
      );
    function idxA(w) {
      for (let i = 0; i < 4; i++) if (A[i][0] === w[0] && A[i][1] === w[1] && A[i][2] === w[2]) return i;
      return -1;
    }
    const stickers = [];
    P.forEach(function (p, q) {
      for (let a = 0; a < 3; a++) {
        const b = (a + 1) % 3,
          c = (a + 2) % 3,
          pb = [0, 0, 0],
          pc = [0, 0, 0];
        pb[b] = p[b];
        pc[c] = p[c];
        const full = [p, pb, pc].map(function (v) {
          return mul(v, sc);
        });
        const n = p.slice();
        n[a] = -n[a];
        const face = q < 4 ? idxA([-n[0], -n[1], -n[2]]) : idxA([-p[0], -p[1], -p[2]]);
        stickers.push({ face: face, full: full, centre: centroid(full), normal: unit(n), piece: q, pos: p, ax: a });
      }
    });
    stickers.forEach(function (s) {
      s.poly = shrink(s.full, 0.9);
    });
    const dirs = [
      ["R", [1, 0, 0]],
      ["U", [0, 1, 0]],
      ["F", [0, 0, 1]],
    ];
    const moves = [];
    [false, true].forEach(function (half) {
      dirs.forEach(function (dv) {
        const members = [];
        stickers.forEach(function (s, i) {
          if (dot(s.pos, dv[1]) > 0) members.push(i);
        });
        moves.push({ name: dv[0] + (half ? "2" : ""), axis: mul(dv[1], -1), angle: half ? Math.PI : Math.PI / 2, members: members, tip: false, vertex: dv[1], half: half });
      });
    });
    const side = 64,
      h = side * 0.866,
      gap = 18,
      m = 8,
      lab = 14,
      nets = [],
      labels = [];
    P.forEach(function (p, q) {
      const col = q % 4,
        row = Math.floor(q / 4),
        cx = m + side / 2 + col * (side + gap),
        top = m + row * (h + gap + lab),
        v0 = [cx, top],
        v1 = [cx + side / 2, top + h],
        v2 = [cx - side / 2, top + h],
        cc = [cx, top + (2 * h) / 3];
      const left = [v2, v0, cc],
        bottom = [v1, v2, cc],
        right = [v0, v1, cc];
      const odd = p[0] * p[1] * p[2] < 0;
      nets.push(left, odd ? right : bottom, odd ? bottom : right);
      labels.push({ x: cx, y: top + h + 13, text: (p[1] > 0 ? "U" : "D") + (p[0] > 0 ? "R" : "L") + (p[2] > 0 ? "F" : "B") });
    });
    const net = { width: 2 * m + 4 * side + 3 * gap, height: 2 * m + 2 * h + gap + 2 * lab, labels: labels, stickers: nets };
    return { kind: "pmorph", colorCount: 4, faces: ["A", "B", "C", "D"], stickers: stickers, moves: moves, net: net };
  }
  function buildDiamond() {
    const names = [],
      normals = [];
    [1, -1].forEach(function (sy) {
      [1, -1].forEach(function (sz) {
        [1, -1].forEach(function (sx) {
          names.push((sy > 0 ? "U" : "D") + (sz > 0 ? "F" : "B") + (sx > 0 ? "R" : "L"));
          normals.push(unit([sx, sy, sz]));
        });
      });
    });
    const axesV = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ];
    const S = 1.05,
      stickers = [];
    normals.forEach(function (n, fi) {
      const vs = axesV
        .filter(function (v) {
          return dot(v, n) > 0.5;
        })
        .map(function (v) {
          return mul(v, S);
        });
      const e1 = unit(sub(vs[1], vs[0])),
        e2 = cross(n, e1);
      vs.sort(function (p, q) {
        return Math.atan2(dot(p, e2), dot(p, e1)) - Math.atan2(dot(q, e2), dot(q, e1));
      });
      const mid = function (a, b) {
        return mul(add(a, b), 0.5);
      };
      const m01 = mid(vs[0], vs[1]),
        m12 = mid(vs[1], vs[2]),
        m20 = mid(vs[2], vs[0]);
      [
        [vs[0], m01, m20],
        [vs[1], m01, m12],
        [vs[2], m12, m20],
        [m01, m12, m20],
      ].forEach(function (full) {
        stickers.push({ face: fi, full: full, centre: centroid(full), normal: n, piece: 0 });
      });
    });
    stickers.forEach(function (s) {
      s.poly = shrink(s.full, 0.92);
    });
    const moves = [];
    for (let fi = 0; fi < 4; fi++) {
      const n = normals[fi],
        members = [];
      stickers.forEach(function (s, i) {
        if (dot(s.centre, n) > 1e-6) members.push(i);
      });
      moves.push({ name: names[fi], axis: mul(n, -1), angle: (2 * Math.PI) / 3, members: members, tip: false, vertex: n, half: false });
    }
    return { kind: "diamond", colorCount: 8, faces: names, stickers: stickers, moves: moves, net: null };
  }
  function buildCuboid(kind) {
    const D = CUB_DIM[kind],
      c = 0.5,
      half = D.map(function (v) {
        return (v * c) / 2;
      });
    const names = ["U", "R", "F", "D", "L", "B"],
      normals = [
        [0, 1, 0],
        [1, 0, 0],
        [0, 0, 1],
        [0, -1, 0],
        [-1, 0, 0],
        [0, 0, -1],
      ],
      units = [
        [1, 0, 0],
        [0, 0, 1],
        [1, 0, 0],
        [1, 0, 0],
        [0, 0, 1],
        [1, 0, 0],
      ];
    const stickers = [];
    function axisOf(v) {
      return Math.abs(v[0]) > 0.5 ? 0 : Math.abs(v[1]) > 0.5 ? 1 : 2;
    }
    normals.forEach(function (n, fi) {
      const e1 = units[fi],
        e2 = cross(n, e1),
        a1 = axisOf(e1),
        a2 = axisOf(e2),
        an = axisOf(n);
      for (let i = 0; i < D[a1]; i++) {
        for (let j = 0; j < D[a2]; j++) {
          const t1 = (-D[a1] / 2 + i + 0.5) * c,
            t2 = (-D[a2] / 2 + j + 0.5) * c;
          const ctr = add(add(mul(n, half[an]), mul(e1, t1)), mul(e2, t2)),
            h = c / 2;
          const full = [
            add(ctr, add(mul(e1, -h), mul(e2, -h))),
            add(ctr, add(mul(e1, h), mul(e2, -h))),
            add(ctr, add(mul(e1, h), mul(e2, h))),
            add(ctr, add(mul(e1, -h), mul(e2, h))),
          ];
          stickers.push({ face: fi, full: full, centre: ctr, normal: n, piece: 0 });
        }
      }
    });
    stickers.forEach(function (s) {
      s.poly = shrink(s.full, 0.92);
    });
    const defs =
      kind === "floppy"
        ? [
            ["R2", 0, 1, 2],
            ["L2", 0, -1, 2],
            ["U2", 1, 1, 2],
            ["D2", 1, -1, 2],
          ]
        : kind === "domino"
          ? [
              ["U", 1, 1, 1],
              ["D", 1, -1, 1],
              ["R2", 0, 1, 2],
              ["L2", 0, -1, 2],
              ["F2", 2, 1, 2],
              ["B2", 2, -1, 2],
            ]
          : kind === "cuboid4"
            ? [
                ["U", 1, 1, 1],
                ["Eu", 1, 2, 1],
                ["Ed", 1, -2, 1],
                ["D", 1, -1, 1],
                ["R2", 0, 1, 2],
                ["L2", 0, -1, 2],
                ["M2", 0, 0, 2],
                ["F2", 2, 1, 2],
                ["B2", 2, -1, 2],
                ["S2", 2, 0, 2],
              ]
          : kind === "tower3"
            ? [
                ["U", 1, 1, 1],
                ["E", 1, 0, 1],
                ["D", 1, -1, 1],
                ["R2", 0, 1, 2],
                ["L2", 0, -1, 2],
                ["F2", 2, 1, 2],
                ["B2", 2, -1, 2],
              ]
            : [
                ["U", 1, 1, 1],
                ["Eu", 1, 2, 1],
                ["Ed", 1, -2, 1],
                ["D", 1, -1, 1],
                ["R2", 0, 1, 2],
                ["L2", 0, -1, 2],
                ["F2", 2, 1, 2],
                ["B2", 2, -1, 2],
              ];
    const moves = defs.map(function (m) {
      const ax = m[1],
        sg = m[2],
        thr = half[ax] - c;
      const members = [];
      stickers.forEach(function (s, i) {
        const t = s.centre[ax];
        let on;
        if (Math.abs(sg) === 2) on = sg > 0 ? t < thr - 1e-6 && t > thr - c - 1e-6 : t > -thr + 1e-6 && t < -thr + c + 1e-6;
        else if (sg === 0) on = Math.abs(t) < c * 0.51;
        else on = sg > 0 ? t > thr + 1e-6 : t < -thr - 1e-6;
        if (on) members.push(i);
      });
      const v = [0, 0, 0];
      v[ax] = Math.sign(sg) || 1;
      return {
        name: m[0],
        axis: mul(v, -1),
        angle: (Math.PI * 2) / (m[3] === 2 ? 2 : 4),
        members: members,
        tip: false,
        vertex: v,
        half: m[3] === 2,
      };
    });
    return { kind: kind, colorCount: 6, faces: names, stickers: stickers, moves: moves, net: null };
  }
  const CUB_DIM = { diamond: [3, 3, 3], dino: [3, 3, 3], floppy: [3, 3, 1], domino: [3, 2, 3], tower3: [2, 3, 2], tower4: [2, 4, 2], cuboid4: [3, 4, 3] };
  function finish(def) {
    const stickers = def.stickers;
    const perms = {};
    def.moves.forEach(function (m) {
      const perm = [];
      for (let i = 0; i < stickers.length; i++) perm.push(i);
      m.members.forEach(function (i) {
        const c = rotate(stickers[i].centre, m.axis, m.angle);
        const n = rotate(stickers[i].normal, m.axis, m.angle);
        let found = -1;
        for (let j = 0; j < stickers.length; j++) {
          if (
            closeTo(stickers[j].centre, c) &&
            closeTo(stickers[j].normal, n) &&
            stickers[j].full.length === stickers[i].full.length
          ) {
            found = j;
            break;
          }
        }
        perm[i] = found;
      });
      perms[m.name] = perm;
      const inv = [];
      for (let i = 0; i < perm.length; i++) inv[perm[i]] = i;
      perms[m.name + "'"] = inv;
    });
    def.perms = perms;
    def.home = stickers.map(function (s) {
      return s.face;
    });
    def.stickerCount = stickers.length;
    return def;
  }

  const NET_PARENTS = {
    kilo: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 2, 7: 3, 8: 3, 9: 4, 10: 5, 11: 7 },
    mega: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 2, 7: 3, 8: 3, 9: 4, 10: 5, 11: 7 },
    fto: { 1: 0, 2: 0, 3: 1, 4: 0, 5: 1, 6: 4, 7: 6 },
    floppy: { 1: 0, 2: 0, 3: 2, 4: 0, 5: 0 },
    domino: { 1: 0, 2: 0, 3: 2, 4: 0, 5: 0 },
    tower3: { 1: 0, 2: 0, 3: 2, 4: 0, 5: 0 },
    tower4: { 1: 0, 2: 0, 3: 2, 4: 0, 5: 0 },
    cuboid4: { 1: 0, 2: 0, 3: 2, 4: 0, 5: 0 },
    void: { 1: 0, 2: 0, 3: 2, 4: 0, 5: 0 },
    dino: { 1: 0, 2: 0, 3: 2, 4: 0, 5: 0 },
    redi: { 1: 0, 2: 0, 3: 2, 4: 0, 5: 0 },
    heli: { 1: 0, 2: 0, 3: 2, 4: 0, 5: 0 },
    curvy: { 1: 0, 2: 0, 3: 2, 4: 0, 5: 0 },
    mpyra: { 1: 0, 2: 0, 3: 0 },
    diamond: { 1: 0, 2: 0, 3: 1, 4: 0, 5: 1, 6: 4, 7: 6 },
    skewbult: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 2, 7: 3, 8: 3, 9: 4, 10: 5, 11: 7 },
    crystal: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 2, 7: 3, 8: 3, 9: 4, 10: 5, 11: 7 },
    starminx: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 2, 7: 3, 8: 3, 9: 4, 10: 5, 11: 7 },
  };
  function buildNet(d) {
    const par = NET_PARENTS[d.kind],
      F = d.faces.length,
      nrm = [],
      ri = [];
    d.stickers.forEach(function (st) {
      if (!nrm[st.face]) {
        nrm[st.face] = unit(st.normal);
        ri[st.face] = dot(st.centre, nrm[st.face]);
      }
    });
    const n0 = nrm[0],
      n1 = nrm[1],
      u0 = unit(sub(n1, mul(n0, dot(n1, n0)))),
      v0 = cross(n0, u0);
    function turn(p, a, e, th) {
      const q = sub(p, a),
        c = Math.cos(th),
        sn = Math.sin(th);
      return add(a, add(add(mul(q, c), mul(cross(e, q), sn)), mul(e, dot(e, q) * (1 - c))));
    }
    function map(f, p) {
      let cur = p,
        g = f;
      while (g !== 0) {
        const q = par[g],
          nf = nrm[g],
          nq = nrm[q],
          e = unit(cross(nf, nq)),
          c = dot(nf, nq),
          a = mul(add(mul(sub(nf, mul(nq, c)), ri[g]), mul(sub(nq, mul(nf, c)), ri[q])), 1 / (1 - c * c)),
          th = Math.atan2(dot(cross(nf, nq), e), c);
        cur = turn(cur, a, e, th);
        g = q;
      }
      return [dot(cur, u0), -dot(cur, v0)];
    }
    const raw = d.stickers.map(function (st) {
      return st.poly.map(function (p) {
        return map(st.face, p);
      });
    });
    const labs = [];
    for (let f = 0; f < F; f++) labs.push(map(f, mul(nrm[f], ri[f])));
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    raw.forEach(function (poly) {
      poly.forEach(function (p) {
        x0 = Math.min(x0, p[0]);
        x1 = Math.max(x1, p[0]);
        y0 = Math.min(y0, p[1]);
        y1 = Math.max(y1, p[1]);
      });
    });
    const k = 100,
      m = 6;
    return {
      width: (x1 - x0) * k + 2 * m,
      height: (y1 - y0) * k + 2 * m,
      labels: labs.map(function (p, f) {
        return { x: (p[0] - x0) * k + m, y: (p[1] - y0) * k + m + 4, text: d.faces[f] };
      }),
      stickers: raw.map(function (poly) {
        return poly.map(function (p) {
          return [(p[0] - x0) * k + m, (p[1] - y0) * k + m];
        });
      }),
    };
  }

  function get(kind) {
    if (!cache[kind]) {
      cache[kind] = finish(
        kind === "skewb"
          ? buildSkewb()
          : kind === "kilo" || kind === "mega"
            ? buildDodeca(kind)
            : kind === "fto"
              ? buildFto()
              : kind === "starminx"
                ? buildStarminx()
                : kind === "crystal"
                ? buildCrystal()
                : kind === "skewbult"
                ? buildSkewbUlt()
                : kind === "pmorph"
                ? buildPmorph()
                : kind === "diamond"
                ? buildDiamond()
                : kind === "mpyra"
                ? buildMPyra()
                : kind === "dino"
                ? buildDino()
                : kind === "redi"
                ? buildRedi()
                : kind === "heli"
                ? buildHeli(false)
                : kind === "curvy"
                ? buildHeli(true)
                : kind === "void"
                ? buildVoid()
                : CUB_DIM[kind]
                  ? buildCuboid(kind)
                : buildPyra(),
      );
      if (NET_PARENTS[kind]) cache[kind].net = buildNet(cache[kind]);
    }
    return cache[kind];
  }

  function info(kind) {
    const d = get(kind);
    return {
      kind: d.kind,
      colorCount: d.colorCount,
      stickerCount: d.stickerCount,
      faces: d.faces,
      stickers: d.stickers.map(function (s) {
        return {
          face: s.face,
          poly: s.poly,
          full: s.full,
          centre: s.centre,
          normal: s.normal,
          piece: s.piece,
          pos: s.pos,
        };
      }),
      home: d.home,
      moves: d.moves.map(function (m) {
        return {
          name: m.name,
          axis: m.axis,
          angle: m.angle,
          members: m.members,
          tip: m.tip,
          vertex: m.vertex,
          half: m.half,
        };
      }),
      net: d.net,
    };
  }

  function invert(name) {
    if (/2$/.test(name)) return name;
    return name.charAt(name.length - 1) === "'" ? name.slice(0, -1) : name + "'";
  }

  function apply(kind, state, moves) {
    const d = get(kind);
    let s = state.slice();
    moves.forEach(function (m) {
      const p = d.perms[m];
      const o = s.slice();
      for (let i = 0; i < p.length; i++) o[p[i]] = s[i];
      s = o;
    });
    return s;
  }

  function solved(kind) {
    return get(kind).home.slice();
  }

  function layerNames(kind) {
    const d = get(kind);
    const out = [];
    d.moves.forEach(function (m) {
      if (!m.tip) {
        out.push(m.name);
        out.push(m.name + "'");
      }
    });
    return out;
  }

  function tipMask(kind) {
    const d = get(kind);
    const mask = {};
    if (kind === "pyra")
      d.groups.tips.forEach(function (g) {
        g.forEach(function (i) {
          mask[i] = true;
        });
      });
    return mask;
  }

  function keyOf(state, mask) {
    let s = "";
    for (let i = 0; i < state.length; i++) s += mask[i] ? "0" : state[i];
    return s;
  }

  function table(kind) {
    if (tableCache[kind]) return tableCache[kind];
    const d = get(kind);
    const mask = tipMask(kind);
    const names = layerNames(kind);
    const map = {};
    let frontier = [{ s: d.home.slice(), path: [], last: "" }];
    map[keyOf(d.home, mask)] = [];
    for (let depth = 1; depth <= 6; depth++) {
      const next = [];
      frontier.forEach(function (node) {
        names.forEach(function (m) {
          if (node.last && m.charAt(0) === node.last) return;
          const s = apply(kind, node.s, [m]);
          const k = keyOf(s, mask);
          if (map[k] === undefined) {
            const path = node.path.concat([m]);
            map[k] = path;
            next.push({ s: s, path: path, last: m.charAt(0) });
          }
        });
      });
      frontier = next;
    }
    tableCache[kind] = { map: map, mask: mask, names: names };
    return tableCache[kind];
  }

  function warmup(kind) {
    table(kind);
    return true;
  }

  function pieceGroups(kind) {
    const g = get(kind).groups;
    return g;
  }

  function sameCycle(a, b) {
    if (a.length !== b.length) return false;
    for (let r = 0; r < a.length; r++) {
      let ok = true;
      for (let i = 0; i < a.length; i++) {
        if (a[(i + r) % a.length] !== b[i]) {
          ok = false;
          break;
        }
      }
      if (ok) return true;
    }
    return false;
  }

  function dodecaGroups(d) {
    if (d.dg) return d.dg;
    const map = {};
    d.stickers.forEach(function (st, i) {
      const k = st.pp
        .map(function (v) {
          return Math.round(v * 400) || 0;
        })
        .join();
      (map[k] = map[k] || []).push(i);
    });
    const out = { corners: [], edges: [], centres: [] };
    Object.keys(map).forEach(function (k) {
      const list = map[k];
      if (list.length === 3) {
        const a = unit(d.stickers[list[0]].pp),
          c0 = d.stickers[list[0]].centre,
          e1 = unit(sub(c0, mul(a, dot(c0, a)))),
          e2 = cross(a, e1);
        list.sort(function (p, q) {
          const cp = d.stickers[p].centre,
            cq = d.stickers[q].centre;
          return Math.atan2(dot(cp, e2), dot(cp, e1)) - Math.atan2(dot(cq, e2), dot(cq, e1));
        });
        out.corners.push(list);
      } else if (list.length === 2) out.edges.push(list);
      else out.centres.push(list);
    });
    d.dg = out;
    return out;
  }
  function diagnose(kind, state) {
    const d = get(kind);
    if (!Array.isArray(state) || state.length !== d.stickerCount) {
      return { msg: "The colours are incomplete.", bad: [] };
    }
    if (kind === "pmorph") return pmDiag(state);
    if (CUB_DIM[kind] || kind === "void") return cubDiag(kind, state);
    const per = d.stickerCount / d.colorCount;
    const count = [];
    for (let i = 0; i < d.colorCount; i++) count.push(0);
    for (let i = 0; i < state.length; i++) {
      if (!(state[i] >= 0 && state[i] < d.colorCount)) {
        return { msg: "Some stickers have no colour yet.", bad: [i] };
      }
      count[state[i]]++;
    }
    for (let c = 0; c < d.colorCount; c++) {
      if (count[c] !== per) {
        return {
          msg: "Each colour must appear exactly " + per + " times, but one appears " + count[c] + " times.",
          bad: [],
        };
      }
    }
    if (kind === "skewbult" || kind === "crystal" || kind === "starminx" || kind === "redi" || kind === "mpyra" || kind === "heli" || kind === "curvy") return null;
    const dod = kind === "kilo" || kind === "mega";
    const home = d.home;
    if (kind === "fto") {
      const F = ftoPrep();
      const names = ["corner", "edge"];
      for (let size = 4; size >= 2; size -= 2) {
        const list = F.groups.filter(function (x) {
          return x.length === size;
        });
        const homeKeys = {};
        list.forEach(function (x, hi) {
          homeKeys[
            x
              .map(function (i) {
                return home[i];
              })
              .sort()
              .join()
          ] = hi;
        });
        const seen = {};
        for (let gi = 0; gi < list.length; gi++) {
          const key = list[gi]
            .map(function (i) {
              return state[i];
            })
            .sort()
            .join();
          if (homeKeys[key] === undefined)
            return { msg: "A " + names[size === 4 ? 0 : 1] + " shows colours that do not exist together on this puzzle.", bad: list[gi] };
          if (seen[key] !== undefined)
            return { msg: "Two " + names[size === 4 ? 0 : 1] + "s have the same colours, so one is entered wrongly.", bad: list[gi].concat(list[seen[key]]) };
          seen[key] = gi;
        }
      }
      return null;
    }
    const g = dod ? dodecaGroups(d) : pieceGroups(kind);
    function check(list, label, cyclic) {
      const seen = {};
      for (let gi = 0; gi < list.length; gi++) {
        const cols = list[gi].map(function (i) {
          return state[i];
        });
        let match = -1;
        for (let hi = 0; hi < list.length; hi++) {
          const hc = list[hi].map(function (i) {
            return home[i];
          });
          if (cyclic ? sameCycle(cols, hc) : cols.slice().sort().join() === hc.slice().sort().join()) {
            match = hi;
            break;
          }
        }
        if (match < 0) {
          return {
            msg: "A " + label + " shows colours that do not exist together on this puzzle.",
            bad: list[gi],
          };
        }
        if (seen[match] !== undefined) {
          return {
            msg: "Two " + label + "s have the same colours, so one is entered wrongly.",
            bad: list[gi].concat(list[seen[match]]),
          };
        }
        seen[match] = gi;
      }
      return null;
    }
    let r = null;
    if (dod) {
      r = check(g.corners, "corner", true) || (kind === "mega" ? check(g.edges, "edge", false) : null) || check(g.centres, "centre", false);
      return r;
    }
    if (kind === "skewb") {
      r = check(g.corners, "corner", true);
      if (!r) {
        const seen = {};
        for (let i = 0; i < g.centres.length; i++) {
          const c = state[g.centres[i][0]];
          if (seen[c])
            return { msg: "Two centres have the same colour.", bad: [g.centres[i][0], seen[c] - 1] };
          seen[c] = g.centres[i][0] + 1;
        }
      }
    } else {
      r = check(g.tips, "tip", true) || check(g.axes, "axis piece", true) || check(g.edges, "edge", false);
    }
    if (r) return r;
    const res = search(kind, state);
    if (!res) {
      return {
        msg: "This arrangement cannot be reached with legal turns. A piece is twisted, flipped or swapped.",
        bad: [],
      };
    }
    return null;
  }

  const CUB_BACK = {};
  const CUB_LIM = { diamond: [99, 0], floppy: [99, 0], domino: [7, 9], tower3: [8, 9], tower4: [6, 7], cuboid4: [5, 5] };
  function cubMoves(kind) {
    const out = [];
    get(kind).moves.forEach(function (m) {
      out.push(m.name);
      if (!m.half) out.push(m.name + "'");
    });
    return out;
  }
  function cubDiag(kind, state) {
    const d = get(kind),
      want = {},
      have = {};
    d.home.forEach(function (c) {
      want[c] = (want[c] || 0) + 1;
    });
    for (let i = 0; i < state.length; i++) {
      if (!(state[i] >= 0 && state[i] < d.colorCount)) return { msg: "Some stickers have no colour yet.", bad: [i] };
      have[state[i]] = (have[state[i]] || 0) + 1;
    }
    for (let c = 0; c < d.colorCount; c++) {
      if (have[c] !== want[c]) return { msg: "A colour appears " + (have[c] || 0) + " times, but it must appear " + want[c] + " times.", bad: [] };
    }
    return null;
  }
  function cubTable(kind) {
    if (CUB_BACK[kind]) return CUB_BACK[kind];
    const d = get(kind),
      names = cubMoves(kind),
      limit = CUB_LIM[kind][0],
      map = new Map();
    map.set(d.home.join(""), "");
    let front = [d.home];
    for (let depth = 0; depth < limit && front.length; depth++) {
      const next = [];
      front.forEach(function (s) {
        names.forEach(function (n) {
          const t = apply(kind, s, [n]),
            k = t.join("");
          if (!map.has(k)) {
            map.set(k, n);
            next.push(t);
          }
        });
      });
      front = next;
    }
    return (CUB_BACK[kind] = map);
  }
  function cubBack(kind, map, state) {
    const out = [];
    let s = state,
      k = s.join("");
    while (map.get(k)) {
      const m = invert(map.get(k));
      out.push(m);
      s = apply(kind, s, [m]);
      k = s.join("");
    }
    return out;
  }
  const DINO = {};
  function dinoModel() {
    if (DINO.m) return DINO.m;
    const d = get("dino"),
      nf = d.faces.length,
      slotOf = {},
      slots = [],
      stSlot = [];
    d.stickers.forEach(function (s, i) {
      let best = -1,
        bv = -9;
      for (let g = 0; g < nf; g++) {
        if (g === s.face) continue;
        const v = dot(s.centre, d.stickers[g * 4].normal);
        if (v > bv) {
          bv = v;
          best = g;
        }
      }
      const key = Math.min(s.face, best) + "," + Math.max(s.face, best);
      if (slotOf[key] === undefined) {
        slotOf[key] = slots.length;
        slots.push([-1, -1]);
      }
      slots[slotOf[key]][s.face < best ? 0 : 1] = i;
      stSlot[i] = slotOf[key];
    });
    const names = [],
      mv = [];
    d.moves.forEach(function (m) {
      [m.name, m.name + "'"].forEach(function (nm) {
        const p = d.perms[nm],
          to = [];
        for (let j = 0; j < slots.length; j++) {
          const a = slots[j][0],
            b = slots[j][1],
            ta = stSlot[p[a]],
            tb = stSlot[p[b]];
          if (ta !== tb) {
            to.push(-1);
            continue;
          }
          to.push(ta);
        }
        names.push(nm);
        mv.push(to);
      });
    });
    const homePair = slots.map(function (sl) {
      return [d.home[sl[0]], d.home[sl[1]]];
    });
    return (DINO.m = { slots: slots, names: names, mv: mv, homePair: homePair, ok: mv.every(function (t) { return t.indexOf(-1) < 0; }) });
  }
  function dinoKey(a) {
    let k = 0;
    for (let i = 11; i >= 0; i--) k = k * 12 + a[i];
    return k;
  }
  function dinoStep(a, to) {
    const r = new Uint8Array(12);
    for (let j = 0; j < 12; j++) r[to[j]] = a[j];
    return r;
  }
  function dinoTable() {
    if (DINO.tab) return DINO.tab;
    const M = dinoModel(),
      n = M.names.length,
      inv = [];
    for (let i = 0; i < n; i++) inv.push(i ^ 1);
    const home = new Uint8Array(12);
    for (let i = 0; i < 12; i++) home[i] = i;
    const map = new Map();
    map.set(dinoKey(home), -1);
    let front = [home];
    for (let depth = 0; depth < 6; depth++) {
      const next = [];
      for (let q = 0; q < front.length; q++)
        for (let m = 0; m < n; m++) {
          const t = dinoStep(front[q], M.mv[m]),
            k = dinoKey(t);
          if (!map.has(k)) {
            map.set(k, inv[m]);
            next.push(t);
          }
        }
      front = next;
    }
    return (DINO.tab = map);
  }
  function dinoSolve(state) {
    const M = dinoModel(),
      n = M.names.length,
      pairId = {};
    M.homePair.forEach(function (p, i) {
      pairId[Math.min(p[0], p[1]) + "," + Math.max(p[0], p[1])] = i;
    });
    const st = new Uint8Array(12);
    for (let j = 0; j < 12; j++) {
      const c0 = state[M.slots[j][0]],
        c1 = state[M.slots[j][1]],
        id = pairId[Math.min(c0, c1) + "," + Math.max(c0, c1)];
      if (id === undefined) return { ok: false, error: "This position can not be solved. Check the colours." };
      st[j] = id;
    }
    const seen = new Set();
    for (let j = 0; j < 12; j++) seen.add(st[j]);
    if (seen.size !== 12) return { ok: false, error: "This position can not be solved. Check the colours." };
    const tab = dinoTable(),
      inv = [];
    for (let i = 0; i < n; i++) inv.push(i ^ 1);
    function back(a) {
      const out = [];
      let cur = a,
        k = dinoKey(cur);
      while (tab.get(k) !== -1) {
        const m = tab.get(k);
        out.push(M.names[m]);
        cur = dinoStep(cur, M.mv[m]);
        k = dinoKey(cur);
      }
      return out;
    }
    const fin = function (moves) {
      const e = apply("dino", state, moves),
        h = get("dino").home;
      for (let i = 0; i < h.length; i++) if (e[i] !== h[i]) return { ok: false, error: "This position can not be solved. Check the colours." };
      return { ok: true, moves: moves };
    };
    if (tab.has(dinoKey(st))) return fin(back(st));
    const par = new Map();
    par.set(dinoKey(st), null);
    let front = [{ a: st, k: dinoKey(st) }];
    for (let depth = 0; depth < 6 && front.length; depth++) {
      const next = [];
      for (let q = 0; q < front.length; q++) {
        const cur = front[q];
        for (let m = 0; m < n; m++) {
          const t = dinoStep(cur.a, M.mv[m]),
            k = dinoKey(t);
          if (par.has(k)) continue;
          par.set(k, { p: cur.k, m: m });
          if (tab.has(k)) {
            const path = [];
            let c = k;
            while (par.get(c)) {
              path.push(M.names[par.get(c).m]);
              c = par.get(c).p;
            }
            path.reverse();
            return fin(path.concat(back(t)));
          }
          next.push({ a: t, k: k });
        }
      }
      front = next;
    }
    return { ok: false, error: "This position needs a longer search than this page can do. Check the colours or scramble with fewer moves." };
  }
  const PM = {};
  function pmKey(a) {
    let m0 = -1,
      m1 = -1,
      m2 = -1,
      m3 = -1,
      n = 0,
      k = 0;
    for (let i = 0; i < 24; i++) {
      const c = a[i];
      let v;
      if (c === 0) v = m0 < 0 ? (m0 = n++) : m0;
      else if (c === 1) v = m1 < 0 ? (m1 = n++) : m1;
      else if (c === 2) v = m2 < 0 ? (m2 = n++) : m2;
      else v = m3 < 0 ? (m3 = n++) : m3;
      k = k * 4 + v;
    }
    return k;
  }
  const PM_NAMES = ["R", "R'", "R2", "U", "U'", "U2", "F", "F'", "F2"];
  function pmTable() {
    if (PM.tab) return PM.tab;
    const d = get("pmorph"),
      perms = PM_NAMES.map(function (n) {
        return d.perms[n];
      }),
      inv = [1, 0, 2, 4, 3, 5, 7, 6, 8],
      slot = {};
    d.stickers.forEach(function (s, i) {
      slot[s.pos.join(",") + "/" + s.ax] = i;
    });
    const tab = new Map();
    let front = [];
    [
      [0, 1, 2],
      [0, 2, 1],
      [1, 0, 2],
      [1, 2, 0],
      [2, 0, 1],
      [2, 1, 0],
    ].forEach(function (pm) {
      const par = (pm[0] > pm[1] ? 1 : 0) + (pm[0] > pm[2] ? 1 : 0) + (pm[1] > pm[2] ? 1 : 0);
      for (let b = 0; b < 8; b++) {
        const sg = [b & 1 ? -1 : 1, b & 2 ? -1 : 1, b & 4 ? -1 : 1];
        if ((par % 2 ? -1 : 1) * sg[0] * sg[1] * sg[2] !== 1) continue;
        const st = new Uint8Array(24);
        d.stickers.forEach(function (s, i) {
          const p2 = [0, 0, 0];
          for (let j = 0; j < 3; j++) p2[pm[j]] = sg[j] * s.pos[j];
          st[slot[p2.join(",") + "/" + pm[s.ax]]] = d.home[i];
        });
        const k = pmKey(st);
        if (!tab.has(k)) {
          tab.set(k, -1);
          front.push(st);
        }
      }
    });
    while (front.length) {
      const next = [];
      for (let q = 0; q < front.length; q++)
        for (let m = 0; m < 9; m++) {
          const t = new Uint8Array(24),
            p = perms[m];
          for (let i = 0; i < 24; i++) t[p[i]] = front[q][i];
          const k = pmKey(t);
          if (!tab.has(k)) {
            tab.set(k, inv[m]);
            next.push(t);
          }
        }
      front = next;
    }
    return (PM.tab = tab);
  }
  function pmDiag(state) {
    const bad = [];
    for (let i = 0; i < 24; i++) if (!(state[i] >= 0 && state[i] < 4)) bad.push(i);
    if (bad.length) return { msg: "Some stickers have no colour yet.", bad: bad };
    const have = [0, 0, 0, 0];
    for (let i = 0; i < 24; i++) have[state[i]]++;
    for (let c = 0; c < 4; c++)
      if (have[c] !== 6) return { msg: "A colour appears " + have[c] + " times, but it must appear 6 times.", bad: [] };
    for (let q = 0; q < 8; q++) {
      const a = state[q * 3],
        b = state[q * 3 + 1],
        c = state[q * 3 + 2];
      if (!((a === b && b === c) || (a !== b && b !== c && a !== c)))
        return { msg: "Each piece must show three different colours or one colour on all three stickers.", bad: [q * 3, q * 3 + 1, q * 3 + 2] };
    }
    return null;
  }
  function pmSolve(state) {
    const tab = pmTable();
    let cur = state.slice();
    const moves = [];
    if (!tab.has(pmKey(cur))) return { ok: false, error: "This position can not be solved. Check the colours." };
    for (let g = 0; g < 40; g++) {
      const m = tab.get(pmKey(cur));
      if (m === -1) return { ok: true, moves: moves };
      moves.push(PM_NAMES[m]);
      cur = apply("pmorph", cur, [PM_NAMES[m]]);
    }
    return { ok: false, error: "This position can not be solved. Check the colours." };
  }
  function cubSolve(kind, state) {
    if (kind === "dino") return dinoSolve(state);
    const map = cubTable(kind),
      names = cubMoves(kind),
      k0 = state.join("");
    if (map.has(k0)) return { ok: true, moves: cubBack(kind, map, state) };
    if (kind === "floppy" || kind === "diamond") return { ok: false, error: "This position can not be solved. Check the colours." };
    const seen = new Map();
    seen.set(k0, null);
    let front = [{ s: state, k: k0 }];
    for (let depth = 0; depth < CUB_LIM[kind][1] && front.length; depth++) {
      const next = [];
      for (let a = 0; a < front.length; a++) {
        const cur = front[a];
        for (let b = 0; b < names.length; b++) {
          const t = apply(kind, cur.s, [names[b]]),
            k = t.join("");
          if (seen.has(k)) continue;
          seen.set(k, { p: cur.k, m: names[b] });
          if (map.has(k)) {
            const path = [];
            let q = k;
            while (seen.get(q)) {
              path.push(seen.get(q).m);
              q = seen.get(q).p;
            }
            path.reverse();
            return { ok: true, moves: simplify(path.concat(cubBack(kind, map, t))) };
          }
          next.push({ s: t, k: k });
        }
      }
      front = next;
    }
    return { ok: false, error: "This position needs a longer search than this page can do. Check the colours or scramble with fewer moves." };
  }
  function simplify(moves) {
    const out = [];
    moves.forEach(function (m) {
      if (out.length && out[out.length - 1] === invert(m)) out.pop();
      else out.push(m);
    });
    return out;
  }

  function simplifyGen(list, order) {
    const out = [];
    list.forEach(function (m) {
      const pr = m.charAt(m.length - 1) === "'",
        b = pr ? m.slice(0, -1) : m,
        e = pr ? order - 1 : 1;
      const l = out[out.length - 1];
      if (l && l.b === b) {
        l.e = (l.e + e) % order;
        if (!l.e) out.pop();
      } else out.push({ b: b, e: e });
    });
    const res = [];
    out.forEach(function (x) {
      if (x.e * 2 <= order) for (let i = 0; i < x.e; i++) res.push(x.b);
      else for (let i = 0; i < order - x.e; i++) res.push(x.b + "'");
    });
    return res;
  }
  const STAGE_DATA = {
  };
  function solve(kind, state) {
    if (kind === "heli" || kind === "curvy") return heliSolve(kind, state);
    if (kind === "starminx" || kind === "crystal" || kind === "redi" || kind === "mpyra") return pcSolve(kind, state);
    if (kind === "skewbult") {
      const bad = diagnose(kind, state);
      return bad ? { ok: false, error: bad.msg } : usSolve(state);
    }
    if (kind === "pmorph") {
      const bad = diagnose(kind, state);
      return bad ? { ok: false, error: bad.msg } : pmSolve(state);
    }
    if (CUB_DIM[kind]) {
      const bad = diagnose(kind, state);
      return bad ? { ok: false, error: bad.msg } : cubSolve(kind, state);
    }
    if (kind === "fto") {
      const bad = diagnose(kind, state);
      return bad ? { ok: false, error: bad.msg } : ftoSolve(state);
    }
    if (kind === "kilo" || kind === "mega") return stageSolve(kind, state);
    const bad = diagnose(kind, state);
    if (bad) return { ok: false, error: bad.msg };
    const d = get(kind);
    let moves = simplify(search(kind, state) || []);
    let s = apply(kind, state, moves);
    if (kind === "pyra") {
      ["u", "l", "r", "b"].forEach(function (t) {
        const one = apply(kind, s, [t]);
        const two = apply(kind, s, [t, t]);
        const tipIdx = d.moves.filter(function (m) {
          return m.name === t;
        })[0].members;
        function ok(arr) {
          return tipIdx.every(function (i) {
            return arr[i] === d.home[i];
          });
        }
        if (ok(s)) return;
        if (ok(one)) {
          moves.push(t);
          s = one;
        } else if (ok(two)) {
          moves.push(t + "'");
          s = apply(kind, s, [t + "'"]);
        }
      });
    }
    return { ok: true, moves: moves };
  }

  function scramble(kind, len) {
    const d = get(kind);
    const n = len || 11;
    const names = d.moves
      .filter(function (m) {
        return !m.tip;
      })
      .map(function (m) {
        return m.name;
      });
    const alg = [];
    let last = "";
    while (alg.length < n) {
      const pool = names.filter(function (x) {
        return x !== last;
      });
      const m = pool[Math.floor(Math.random() * pool.length)];
      last = m;
      alg.push(/2$/.test(m) || Math.random() < 0.5 ? m : m + "'");
    }
    if (kind === "pyra") {
      ["u", "l", "r", "b"].forEach(function (t) {
        if (Math.random() < 0.6) alg.push(Math.random() < 0.5 ? t : t + "'");
      });
    }
    return { alg: alg, state: apply(kind, d.home, alg) };
  }

  return {
    info: info,
    apply: apply,
    solved: solved,
    scramble: scramble,
    diagnose: diagnose,
    solve: solve,
    warmup: warmup,
    invert: invert,
  };
}

