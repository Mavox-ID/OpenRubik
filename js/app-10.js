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

  function clipPoly(poly, n, d) {
    const pos = [],
      neg = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length],
        da = dot(a, n) - d,
        db = dot(b, n) - d;
      if (da >= -1e-9) pos.push(a);
      if (da <= 1e-9) neg.push(a);
      if ((da > 1e-9 && db < -1e-9) || (da < -1e-9 && db > 1e-9)) {
        const t = da / (da - db),
          p = add(a, mul(sub(b, a), t));
        pos.push(p);
        neg.push(p);
      }
    }
    return [pos.length >= 3 ? pos : null, neg.length >= 3 ? neg : null];
  }
  function polyArea(poly) {
    const c = centroid(poly);
    let s = 0;
    for (let i = 0; i < poly.length; i++) {
      const x = cross(sub(poly[i], c), sub(poly[(i + 1) % poly.length], c));
      s += norm(x);
    }
    return s / 2;
  }
  function icosaDirs() {
    const rr = 2 / Math.sqrt(5),
      yy = 1 / Math.sqrt(5),
      v = [[0, 1, 0]];
    for (let k = 0; k < 5; k++) {
      const a = (2 * Math.PI * k) / 5;
      v.push([rr * Math.sin(a), yy, rr * Math.cos(a)]);
    }
    for (let k = 0; k < 5; k++) {
      const a = (2 * Math.PI * k) / 5 + Math.PI / 5;
      v.push([rr * Math.sin(a), -yy, rr * Math.cos(a)]);
    }
    v.push([0, -1, 0]);
    return v;
  }
  const DODE_NAMES = ["U", "F", "R", "BR", "BL", "L", "DR", "DBR", "DB", "DBL", "DL", "D"];
  function dodecaFaces() {
    const dirs = icosaDirs(),
      ri = 0.9,
      R = ri * 1.2584;
    let edge = 9;
    for (let i = 1; i < dirs.length; i++) edge = Math.min(edge, norm(sub(dirs[0], dirs[i])));
    const verts = [];
    for (let a = 0; a < 12; a++)
      for (let b = a + 1; b < 12; b++)
        for (let c = b + 1; c < 12; c++) {
          if (
            Math.abs(norm(sub(dirs[a], dirs[b])) - edge) < 1e-6 &&
            Math.abs(norm(sub(dirs[b], dirs[c])) - edge) < 1e-6 &&
            Math.abs(norm(sub(dirs[a], dirs[c])) - edge) < 1e-6
          )
            verts.push(mul(unit(add(add(dirs[a], dirs[b]), dirs[c])), R));
        }
    return dirs.map(function (n, fi) {
      const e1 = unit(cross(n, Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
        e2 = cross(n, e1);
      const vs = verts
        .filter(function (v) {
          return dot(unit(v), n) > 0.7;
        })
        .sort(function (p, q) {
          return Math.atan2(dot(p, e2), dot(p, e1)) - Math.atan2(dot(q, e2), dot(q, e1));
        });
      return { name: DODE_NAMES[fi], normal: n, verts: vs, ri: ri };
    });
  }
  function lerp3(a, b, t) {
    return add(a, mul(sub(b, a), t));
  }
  function buildDodeca(kind) {
    const faces = dodecaFaces(),
      stickers = [];
    faces.forEach(function (f, fi) {
      const v = f.verts,
        c = centroid(v),
        n = v.length;
      const mid = function (i) {
        return lerp3(v[i], v[(i + 1) % n], 0.5);
      };
      const add1 = function (full, pp) {
        stickers.push({ face: fi, full: full, centre: centroid(full), normal: f.normal, pp: pp, piece: 0 });
      };
      if (kind === "kilo") {
        for (let i = 0; i < n; i++) add1([v[i], mid(i), c, mid((i + n - 1) % n)], v[i]);
      } else {
        const q = v.map(function (p) {
          return lerp3(c, p, 0.52);
        });
        const ea = function (i) {
          return lerp3(v[i], v[(i + 1) % n], 0.28);
        };
        const eb = function (i) {
          return lerp3(v[i], v[(i + 1) % n], 0.72);
        };
        add1(q.slice(), c);
        for (let i = 0; i < n; i++) add1([ea(i), eb(i), q[(i + 1) % n], q[i]], mid(i));
        for (let i = 0; i < n; i++) add1([v[i], ea(i), q[i], eb((i + n - 1) % n)], v[i]);
      }
    });
    stickers.forEach(function (s) {
      s.poly = shrink(s.full, 0.9);
    });
    const moves = [];
    faces.forEach(function (f, fi) {
      const a = unit(f.normal),
        members = [];
      stickers.forEach(function (s, i) {
        if (dot(s.pp, a) > f.ri * 0.86) members.push(i);
      });
      moves.push({
        name: f.name,
        axis: mul(a, -1),
        angle: (2 * Math.PI) / 5,
        members: members,
        tip: false,
        vertex: a,
      });
    });
    return {
      kind: kind,
      colorCount: 12,
      faces: faces.map(function (f) {
        return f.name;
      }),
      stickers: stickers,
      moves: moves,
      net: null,
    };
  }
  function buildSkewbUlt() {
    const faces = dodecaFaces(),
      vs = [];
    faces.forEach(function (f) {
      f.verts.forEach(function (v) {
        const u = unit(v);
        if (
          !vs.some(function (w) {
            return closeTo(w, u);
          })
        )
          vs.push(u);
      });
    });
    const lines = vs.filter(function (u, i) {
      for (let j = 0; j < i; j++) if (closeTo(vs[j], mul(u, -1))) return false;
      return true;
    });
    let axes = null;
    for (let a = 0; a < lines.length && !axes; a++)
      for (let b = a + 1; b < lines.length && !axes; b++)
        for (let c = b + 1; c < lines.length && !axes; c++)
          for (let d = c + 1; d < lines.length && !axes; d++) {
            const L = [lines[a], lines[b], lines[c], lines[d]];
            let good = true;
            for (let i = 0; i < 4 && good; i++)
              for (let j = i + 1; j < 4; j++) if (Math.abs(Math.abs(dot(L[i], L[j])) - 1 / 3) > 1e-4) good = false;
            if (good) axes = L;
          }
    const c0 = axes[0],
      ns = axes.map(function (a, i) {
        return i === 0 ? mul(a, -1) : dot(a, c0) < 0 ? a : mul(a, -1);
      });
    const planes = ns.map(function (n) {
      return { n: n, d: 0 };
    });
    const stickers = [];
    faces.forEach(function (f, fi) {
      let pieces = [f.verts];
      planes.forEach(function (pl) {
        const next = [];
        pieces.forEach(function (pc) {
          const r = clipPoly(pc, pl.n, pl.d);
          if (r[0] && polyArea(r[0]) > 1e-6) next.push(r[0]);
          if (r[1] && polyArea(r[1]) > 1e-6) next.push(r[1]);
        });
        pieces = next;
      });
      pieces.forEach(function (full) {
        stickers.push({ face: fi, full: full, centre: centroid(full), normal: f.normal, piece: 0 });
      });
    });
    stickers.forEach(function (s) {
      s.poly = shrink(s.full, 0.92);
    });
    const moves = ns.map(function (n, mi) {
      const members = [];
      stickers.forEach(function (s, i) {
        if (dot(s.centre, n) > 1e-6) members.push(i);
      });
      return { name: "ABCD".charAt(mi), axis: mul(n, -1), angle: (2 * Math.PI) / 3, members: members, tip: false, vertex: n, half: false };
    });
    return {
      kind: "skewbult",
      colorCount: 12,
      faces: faces.map(function (f) {
        return f.name;
      }),
      stickers: stickers,
      moves: moves,
      net: null,
    };
  }
  const USK = {};
  function usKey(a) {
    const map = USK.map || (USK.map = new Int8Array(12));
    map.fill(-1);
    let n = 0,
      k = "";
    for (let i = 0; i < a.length; i++) {
      let v = map[a[i]];
      if (v < 0) {
        v = n++;
        map[a[i]] = v;
      }
      k += String.fromCharCode(97 + v);
    }
    return k;
  }
  function usModel() {
    if (USK.m) return USK.m;
    const d = get("skewbult"),
      names = [],
      perms = [];
    d.moves.forEach(function (m) {
      [m.name, m.name + "'"].forEach(function (nm) {
        names.push(nm);
        perms.push(d.perms[nm]);
      });
    });
    return (USK.m = { names: names, perms: perms });
  }
  function usStep(a, p) {
    const t = new Uint8Array(a.length);
    for (let i = 0; i < a.length; i++) t[p[i]] = a[i];
    return t;
  }
  function usTable() {
    if (USK.tab) return USK.tab;
    const M = usModel(),
      home = Uint8Array.from(get("skewbult").home),
      tab = new Map();
    tab.set(usKey(home), -1);
    USK.homeKey = usKey(home);
    let front = [home];
    for (let depth = 0; depth < 6; depth++) {
      const next = [];
      for (let q = 0; q < front.length; q++)
        for (let m = 0; m < M.names.length; m++) {
          const t = usStep(front[q], M.perms[m]),
            k = usKey(t);
          if (!tab.has(k)) {
            tab.set(k, m ^ 1);
            next.push(t);
          }
        }
      front = next;
    }
    return (USK.tab = tab);
  }
  function usSolve(state) {
    const M = usModel(),
      tab = usTable(),
      bad = { ok: false, error: "This position can not be solved. Check the colours." };
    function back(a) {
      const out = [];
      let cur = a,
        k = usKey(cur);
      while (tab.get(k) !== -1) {
        const m = tab.get(k);
        out.push(M.names[m]);
        cur = usStep(cur, M.perms[m]);
        k = usKey(cur);
      }
      return out;
    }
    const st = Uint8Array.from(state),
      k0 = usKey(st);
    if (tab.has(k0)) return { ok: true, moves: back(st) };
    const par = new Map();
    par.set(k0, null);
    let front = [{ a: st, k: k0 }];
    for (let depth = 0; depth < 6 && front.length; depth++) {
      const next = [];
      for (let q = 0; q < front.length; q++) {
        const cur = front[q];
        for (let m = 0; m < M.names.length; m++) {
          const t = usStep(cur.a, M.perms[m]),
            k = usKey(t);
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
            return { ok: true, moves: path.concat(back(t)) };
          }
          next.push({ a: t, k: k });
        }
      }
      front = next;
    }
    return bad;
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

