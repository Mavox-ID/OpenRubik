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
  function buildFto() {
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
    const D = S / (3 * Math.sqrt(3));
    const planes = normals.map(function (n) {
      return { n: n, d: D };
    });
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
      let pieces = [vs];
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
        stickers.push({ face: fi, full: full, centre: centroid(full), normal: n, piece: 0 });
      });
    });
    stickers.forEach(function (s) {
      s.poly = shrink(s.full, 0.92);
    });
    const moves = [];
    normals.forEach(function (n, fi) {
      const members = [];
      stickers.forEach(function (s, i) {
        if (dot(s.centre, n) > D) members.push(i);
      });
      moves.push({
        name: names[fi],
        axis: mul(n, -1),
        angle: (2 * Math.PI) / 3,
        members: members,
        tip: false,
        vertex: n,
      });
    });
    return { kind: "fto", colorCount: 8, faces: names, stickers: stickers, moves: moves, net: null };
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
  const FTO_BASE = {
    c0: "ABAGHGabaghg,ABAghgabaGHG,ABAHGHabahgh,ABAhghabaHGH,ABabHBAbabhB,ABabhBAbabHB,ABaCGcAbaCgc,ABaCgcAbaCGc,ABadHDAbadhD,ABadhDAbadHD,ABaecEAbaeCE,ABagcGAbagCG,AbabHBABabhB,AbabhBABabHB,AbaCGcABaCgc,AbaCgcABaCGc,AbaecEABaeCE,ACAFHFacafhf,ACAfhfacaFHF,ACAHFHacahfh,ACAhfhacaHFH,ACabEBAcabeB,ACabeBAcabEB,ACacHCAcachC,ACaEFeAcaEfe,ACaEfeAcaEFe,ACafEFAcafeF,ACafeFAcafEF,ACagHGAcaghG,AcabEBACabeB,AcabeBACabEB,AcacHCACachC,AcaEFeACaEfe,AcaEfeACaEFe,ADaBEbAdaBeb,ADaBebAdaBEb,ADacGCAdacgC,ADacgCAdacGC,ADaeAEAdaeaE,ADaeaEAdaeAE,AdaBEbADaBeb,AdaBebADaBEb,AdacGCADacgC,AdacgCADacGC,AdaeAEADaeaE,AdaeaEADaeAE,AEADHDaeadhd,AEAdhdaeaDHD,AEAHDHaeahdh,AEAhdhaeaHDH,AEaBDbAeaBdb,AEaBdbAeaBDb,AEacBCAeacbC,AEacbCAeacBC,AEadBDAeadbD,AEadbDAeadBD,AEaeHEAeaehE,AEafHFAeafhF,AeaBDbAEaBdb,AeaBdbAEaBDb,AeacBCAEacbC,AeacbCAEacBC,AeaeHEAEaehE,AFabDBAfabdB,AFabdBAfabDB,AFacACAfacaC,AFacaCAfacAC,AFaECeAfaEce,AFaEceAfaECe,AfabDBAFabdB,AfabdBAFabDB,AfacACAFacaC,AfacaCAFacAC,AfaECeAFaEce,AfaEceAFaECe,AGabABAgabaB,AGabaBAgabAB,AGaCBcAgaCbc,AGaCbcAgaCBc,AGaeFEAgaefE,AGaefEAgaeFE,AgabABAGabaB,AgabaBAGabAB,AgaCBcAGaCbc,AgaCbcAGaCBc,AgaeFEAGaefE,AgaefEAGaeFE,aBABHbabABhb,aBABhbabABHb,aBACEcabACec,aBAeGEabAegE,aBAegEabAeGE,aBAFHfabAFhf,aBAFhfabAFHf,aBAGEgabAGeg,abABHbaBABhb,abABhbaBABHb,abACEcaBACec,abAeGEaBAegE,abAegEaBAeGE,abaGHGABAghg,abaghgABAGHG,abaHGHABAhgh,abahghABAHGH,aCAbFBacAbfB,aCAbfBacAbFB,aCACHcacAChc,aCAChcacACHc,aCADHdacADhd,aCADhdacADHd,aCAEBeacAEbe,aCAFBfacAFbf,acAbFBaCAbfB,acAbfBaCAbFB,acACHcaCAChc,acAChcaCACHc,acAEBeaCAEbe,acaFHFACAfhf,acafhfACAFHF,acaHFHACAhfh,acahfhACAHFH,aDABFbadABfb,aDABfbadABFb,aDAcECadAceC,aDAceCadAcEC,aDAEAeadAEae,aDAEaeadAEAe,adABFbaDABfb,adABfbaDABFb,adAcECaDAceC,adAceCaDAcEC,adAEAeaDAEae,adAEaeaDAEAe,aEABCbaeABcb,aEABcbaeABCb,aEAcDCaeAcdC,aEAcdCaeAcDC,aEADCdaeADcd,aEADcdaeADCd,aEAEheaeAEHe,aEAGhgaeAGHg,aeABCbaEABcb,aeABcbaEABCb,aeAcDCaEAcdC,aeAcdCaEAcDC,aeAEheaEAEHe,aeaDHDAEAdhd,aeadhdAEADHD,aeaHDHAEAhdh,aeahdhAEAHDH,aFAbCBafAbcB,aFAbcBafAbCB,aFACAcafACac,aFACacafACAc,aFAEGeafAEge,aFAEgeafAEGe,afAbCBaFAbcB,afAbcBaFAbCB,afACAcaFACac,afACacaFACAc,afAEGeaFAEge,afAEgeaFAEGe,aGABAbagABab,aGABabagABAb,aGACDcagACdc,aGACdcagACDc,aGAeBEagAebE,aGAebEagAeBE,agABAbaGABab,agABabaGABAb,agACDcaGACdc,agACdcaGACDc,agAeBEaGAebE,agAebEaGAeBE,BABGHGbabghg,BABghgbabGHG,BABHGHbabhgh,BABhghbabHGH,BAbaGABabagA,BAbdfDBabdFD,BAbeGEBabegE,BAbegEBabeGE,BAbFHfBabFhf,BAbFhfBabFHf,BAbhfHBabhFH,BabaGABAbagA,BabdfDBAbdFD,BabFHfBAbFhf,BabFhfBAbFHf,BCbaEABcbaeA,BCbDFdBcbDfd,BCbDfdBcbDFd,BcbaEABCbaeA,BcbaeABCbaEA,BcbDFdBCbDfd,BcbDfdBCbDFd,BcbfBFBCbfbF,BcbfbFBCbfBF,BDBEGEbdbege,BDBegebdbEGE,BDBGEGbdbgeg,BDBgegbdbGEG,BDbAEaBdbAea,BDbAeaBdbAEa,BDbcGCBdbcgC,BDbcgCBdbcGC,BDbdGDBdbdgD,BDbdgDBdbdGD,BDbeaEBdbeAE,BDbfaFBdbfAF,BdbAEaBDbAea,BdbAeaBDbAEa,BdbdGDBDbdgD,BdbdgDBDbdGD,BdbfaFBDbfAF,BEbADaBebAda,BEbAdaBebADa,BEbdBDBebdbD,BEbdbDBebdBD,BEbfHFBebfhF,BEbfhFBebfHF,BebADaBEbAda,BebAdaBEbADa,BebdBDBEbdbD,BebdbDBEbdBD,BebfHFBEbfhF,BebfhFBEbfHF,BFBCGCbfbcgc,BFBcgcbfbCGC,BFBGCGbfbgcg,BFBgcgbfbGCG,BFbcDCBfbcdC,BFbcdCBfbcDC,BFbDCdBfbDcd,BFbDcdBfbDCd,BFbfGFBfbfgF,BFbhGHBfbhgH,BfbadABFbaDA,BfbDCdBFbDcd,BfbDcdBFbDCd,BfbfGFBFbfgF,BHbaBABhbabA,BHbabABhbaBA,BHbdCDBhbdcD,BHbdcDBhbdCD,BHbFAfBhbFaf,BHbFafBhbFAf,BhbaBABHbabA,BhbabABHbaBA,BhbFAfBHbFaf,BhbFafBHbFAf,bABAgabaBAGa,bABCGcbaBCgc,bABCgcbaBCGc,bABdHDbaBdhD,bABdhDbaBdHD,bABFDfbaBFdf,bABHDhbaBHdh,baBAgabABAGa,baBdHDbABdhD,baBdhDbABdHD,baBFDfbABFdf,babGHGBABghg,babghgBABGHG,babHGHBABhgh,babhghBABHGH,bCBaFAbcBafA,bCBafAbcBaFA,bCBDHdbcBDhd,bCBDhdbcBDHd,bCBFBfbcBFbf,bCBFbfbcBFBf,bcBaFAbCBafA,bcBafAbCBaFA,bcBDHdbCBDhd,bcBDhdbCBDHd,bcBFBfbCBFbf,bcBFbfbCBFBf,bDBAFabdBAfa,bDBDgdbdBDGd,bDBEFebdBEfe,bDBEfebdBEFe,bDBfEFbdBfeF,bDBfeFbdBfEF,bDBHghbdBHGh,bdBDgdbDBDGd,bdBfEFbDBfeF,bdBfeFbDBfEF,bdbEGEBDBege,bdbegeBDBEGE,bdbGEGBDBgeg,bdbgegBDBGEG,bEBACabeBAca,bEBAcabeBACa,bEBDBdbeBDbd,bEBDbdbeBDBd,bEBfDFbeBfdF,bEBfdFbeBfDF,beBAcabEBACa,beBfDFbEBfdF,beBfdFbEBfDF,bFBaCAbfBacA,bFBacAbfBaCA,bFBCAcbfBCac,bFBCacbfBCAc,bFBDAdbfBDad,bFBDadbfBDAd,bFBEgebfBEGe,bFBFgfbfBFGf,bfBaCAbFBacA,bfBacAbFBaCA,bfBDAdbFBDad,bfBDadbFBDAd,bfBFgfbFBFGf,bfbCGCBFBcgc,bfbcgcBFBCGC,bfbGCGBFBgcg,bfbgcgBFBGCG,bHBABabhBAba,bHBAbabhBABa,bHBdADbhBdaD,bHBdaDbhBdAD,bhBABabHBAba,bhBAbabHBABa,bhBdADbHBdaD,bhBdaDbHBdAD,bhBFEfbHBFef,bhBFefbHBFEf,CACFHFcacfhf,CACfhfcacFHF,CACHFHcachfh,CAChfhcacHFH,CAcaFACacafA,CAcDHdCacDhd,CAcDhdCacDHd,CAcgdGCacgDG,CacaFACAcafA,CacDHdCAcDhd,CacDhdCAcDHd,CBcAGaCbcAga,CBcAgaCbcAGa,CBcdHDCbcdhD,CBcdhDCbcdHD,CBcgCGCbcgcG,CBcgcGCbcgCG,CbcAGaCBcAga,CbcAgaCBcAGa,CbcdHDCBcdhD,CbcdhDCBcdHD,CbcgCGCBcgcG,CbcgcGCBcgCG,CDCEFEcdcefe,CDCefecdcEFE,CDCFEFcdcfef,CDCfefcdcFEF,CDcdFDCdcdfD,CDcGEgCdcGeg,CDcGegCdcGEg,CdcagACDcaGA,CdcdFDCDcdfD,CdcGEgCDcGeg,CdcGegCDcGEg,CEcGDgCecGdg,CEcGdgCecGDg,CecdCDCEcdcD,CecdcDCEcdCD,CecGDgCEcGdg,CecGdgCEcGDg,CGCBFBcgcbfb,CGCbfbcgcBFB,CGCFBFcgcfbf,CGCfbfcgcFBF,CGcABaCgcAba,CGcAbaCgcABa,CGcdADCgcdaD,CGcdaDCgcdAD,CGcgFGCgcgfG,CgcABaCGcAba,CgcAbaCGcABa,CgcdADCGcdaD,CgcgFGCGcgfG,CHcaCAChcacA,CHcacAChcaCA,CHcDAdChcDad,CHcDadChcDAd,CHcgeGChcgEG,ChcaCACHcacA,ChcacACHcaCA,ChcDAdCHcDad,ChcDadCHcDAd,cACAfacaCAFa,cACDGdcaCDgd,cACgHGcaCghG,cACghGcaCgHG,caCAfacACAFa,caCDGdcACDgd,caCgHGcACghG,caCghGcACgHG,cacFHFCACfhf,cacfhfCACFHF",
    c1: "ABaBabAb,ABhCacHb,AbAbaBaB,AbHeaEhB,ACaCacAc,AChEaeHc,AcAcaCaC,AcHbaBhC,AEaEaeAe,AEhBabHe,AeAeaEaE,AeHcaChE,aBaBAbAb,aBhCAcHb,abAbABaB,abHeAEhB,aCaCAcAc,aChEAeHc,acAcACaC,acHbABhC,aEaEAeAe,aEhBAbHe,aeAeAEaE,aeHcAChE,BAbAbaBa,BAgFbfGa,BaBabAbA,BaGdbDgA,BDbDbdBd,BDgAbaGd,BdBdbDbD,BdGfbFgD,BFbFbfBf,BFgDbdGf,BfBfbFbF,BfGabAgF,bAbABaBa,bAgFBfGa,baBaBAbA,baGdBDgA,bDbDBdBd,bDgABaGd,bdBdBDbD,bdGfBFgD,bFbFBfBf,bFgDBdGf,bfBfBFbF,bfGaBAgF,CAcAcaCa,CAfDcdFa,CaCacAcA,CaFgcGfA,CDcDcdCd,CDfGcgFd,CdCdcDcD,CdFacAfD,CGcGcgCg,CGfAcaFg,CgCgcGcG,CgFdcDfG,cAcACaCa,cAfDCdFa,caCaCAcA,caFgCGfA,cDcDCdCd,cDfGCgFd,cdCdCDcD,cdFaCAfD,cGcGCgCg,cGfACaFg,cgCgCGcG,cgFdCDfG,DBdBdbDb,DBeHdhEb,DbDbdBdB,DbEcdCeB,DCdCdcDc,DCeBdbEc,DcDcdCdC,DcEhdHeC,DHdHdhDh,DHeCdcEh,DhDhdHdH,DhEbdBeH,dBdBDbDb,dBeHDhEb,dbDbDBdB,dbEcDCeB,dCdCDcDc,dCeBDbEc,dcDcDCdC,dcEhDHeC,dHdHDhDh,dHeCDcEh,dhDhDHdH,dhEbDBeH,EAdGegDa,EAeAeaEa,EaDfeFdA,EaEaeAeA,EFdAeaDf,EFeFefEf,EfDgeGdF,EfEfeFeF,EGdFefDg,EGeGegEg,EgDaeAdG,EgEgeGeG,eAdGEgDa,eAeAEaEa,eaDfEFdA,eaEaEAeA,eFdAEaDf,eFeFEfEf,efDgEGdF,efEfEFeF,eGdFEfDg,eGeGEgEg,egDaEAdG,egEgEGeG,FBcEfeCb,FBfBfbFb,FbChfHcB,FbFbfBfB,FEcHfhCe,FEfEfeFe,FeCbfBcE,FeFefEfE,FHcBfbCh,FHfHfhFh,FhCefEcH,FhFhfHfH,fBcEFeCb,fBfBFbFb,fbChFHcB,fbFbFBfB,fEcHFhCe,fEfEFeFe,feCbFBcE,feFeFEfE,fHcBFbCh,fHfHFhFh,fhCeFEcH,fhFhFHfH,GCbHghBc,GCgCgcGc,GcBegEbC,GcGcgCgC,GEbCgcBe,GEgEgeGe,GeBhgHbE,GeGegEgE,GHbEgeBh,GHgHghGh,GhBcgCbH,GhGhgHgH,gCbHGhBc,gCgCGcGc,gcBeGEbC,gcGcGCgC,gEbCGcBe,gEgEGeGe,geBhGHbE,geGeGEgE,gHbEGeBh,gHgHGhGh,ghBcGCbH,ghGhGHgH,HDaFhfAd,HDhDhdHd,HdAghGaD,HdHdhDhD,HFaGhgAf,HFhFhfHf,HfAdhDaF,HfHfhFhF,HGaDhdAg,HGhGhgHg,HgAfhFaG,HgHghGhG,hDaFHfAd,hDhDHdHd,hdAgHGaD,hdHdHDhD,hFaGHgAf,hFhFHfHf,hfAdHDaF,hfHfHFhF,hGaDHdAg,hGhGHgHg,hgAfHFaG,hgHgHGhG,AbCgBaGc,aBdHbAhD,aBhDbAdH,AbGcBaCg,AbFhBaHf,AbHfBaFh,AcEfCaFe,aChGcAgH,aCgHcAhG,AcFeCaEf,AcDhCaHd,AcHdCaDh,AeBdEaDb,aEhFeAfH,aEfHeAhF,AeDbEaBd,AeGhEaHg,AeHgEaGh,aBeGbAgE,aBgEbAeG,aCbFcAfB,aCfBcAbF,aEcDeAdC,aEdCeAcD,BaFhAbHf,BaHfAbFh,BdAeDbEa,bDcGdBgC,bDgCdBcG,BdEaDbAe,BdGhDbHg,BdHgDbGh,bFgHfBhG,bFhGfBgH,BfEgFbGe,BfGeFbEg,bAdHaBhD,bAhDaBdH,bFaCfBcA,bFcAfBaC,CaDhAcHd,CaHdAcDh,cDfHdChF,cDhFdCfH,CdBfDcFb,CdFbDcBf,CgAbGcBa,cGfEgCeF,cGeFgCfE,CgBaGcAb,CgFhGcHf,CgHfGcFh,cAgHaChG,cAhGaCgH,cDaEdCeA,cDeAdCaE,DcBfCdFb,DcFbCdBf,dHeGhDgE,dHgEhDeG,DhEfHdFe,DhFeHdEf,dBcGbDgC,dBgCbDcG,EaGhAeHg,EaHgAeGh,EfAcFeCa,eFbDfEdB,eFdBfEbD,EfCaFeAc,EfDhFeHd,EfHdFeDh,eGdHgEhD,eGhDgEdH,EgCdGeDc,EgDcGeCd,eAfHaEhF,eAhFaEfH,eGaBgEbA,eGbAgEaB,FbEgBfGe,FbGeBfEg,fHcDhFdC,fHdChFcD,FhCgHfGc,FhGcHfCg,fEbDeFdB,fEdBeFbD,GeCdEgDc,GeDcEgCd,gHbFhGfB,gHfBhGbF,GhBdHgDb,GhDbHgBd,gCeFcGfE,gCfEcGeF,bChfHcBF,cEhdHeCD,DgABaGdb,DgAbaGdB,FdAEaDfe,FdAeaDfE,AfDCdFac,AfDcdFaC,AdGEgDae,AdGegDaE,dAgHGaDh,eBhgHbEG,GfACaFgc,GfAcaFgC,AgFBfGab,AgFbfGaB,fAdHDaFh,gAfHFaGh,BeHDhEbd,CbHGhBcg,DaFhfAdH,aDfEFdAe,aDfeFdAE,dFaCAfDc,dFacAfDC,aGdbDgAB,gDaEAdGe,gDaeAdGE,aGdBDgAb,EcHFhCef,FaGhgAfH,aFgCGfAc,aFgcGfAC,fGaBAgFb,fGabAgFB,GaDhdAgH,CeBDbEcd,CeBdbEcD,BhCacHbA,HcBFbChf,HcBfbChF,BhCAcHba,BcEFeCbf,BcEfeCbF,cBeGEbCg,dAghGaDH,EhBAbHea,EhBabHeA,BeHdhEbD,eBhGHbEg,fDgeGdFE,hBcGCbHg,CbHghBcG,bChFHcBf,cHbABhCa,cHbaBhCA,bEcdCeBD,eCbFBcEf,eCbfBcEF,bEcDCeBd,DfGCgFdc,EbCgcBeG,bHeAEhBa,bHeaEhBA,hEbDBeHd,hEbdBeHD,FaGHgAfh,HbEgeBhG,EbCGcBeg,dGfbFgDB,ChEaeHcA,HeCDcEhd,HeCdcEhD,ChEAeHca,gAfhFaGH,hCeFEcHf,cBegEbCG,hBcgCbHG,DaFHfAdh,EcHfhCeF,cEhDHeCd,eHcAChEa,eHcaChEA,GdFEfDge,GaDHdAgh,FgDBdGfb,FgDbdGfB,DfGcgFdC,fDgEGdFe,hCefEcHF,fAdhDaFH,dGfBFgDb,gFdCDfGc,gFdcDfGC,GdFefDgE,HbEGeBhg,ABabAbaaBA,ABBabbaBAb,AbadHBahDA,AbagEBaeGA,AbbhDBadHB,AbcbDBadBC,AbDAgBaGad,AbdBCBacbD,AbdCHBahcD,AbdHBBabhD,AbeAFBafaE,AbeFGBagfE,AbeGABaagE,AbfaEBaeAF,AbgfEBaeFG,AbhcDBadCH,ACacAcaaCA,ACCaccaCAc,AcafBCabFA,AcagHCahGA,AcbADCadaB,AcbDFCafdB,AcbFACaafB,AcchGCagHC,AcdaBCabAD,AcecGCagCE,AcfdBCabDF,AcGAfCaFag,AcgCECaecG,AcgEHCaheG,AcgHCCachG,AcheGCagEH,AEaeAeaaEA,AEEaeeaEAe,AeadCEacDA,AeafHEahFA,AebeFEafEB,AecAGEagaC,AecDAEaadC,AecGDEadgC,AedgCEacGD,AeehFEafHE,AeFAdEaDaf,AefBHEahbF,AefEBEabeF,AefHEEaehF,AegaCEacAG,AehbFEafBH,aBAFhbAHfa,aBBHfbAFhb,aBCadbADAc,aBCdgbAGDc,aBCgabAAGc,aBDAcbACad,aBEBfbAFbe,aBFbebAEBf,aBFehbAHEf,aBFhbbABHf,aBfaGbAgAF,aBGDcbACdg,aBHEfbAFeh,aCADhcAHda,aCBCdcADcb,aCCHdcADhc,aCDbhcAHBd,aCDcbcABCd,aCDhccACHd,aCdaFcAfAD,aCEagcAGAe,aCEfacAAFe,aCEgfcAFGe,aCFGecAEgf,aCGAecAEag,aCHBdcADbh,aEAGheAHga,aEBafeAFAb,aEBdaeAADb,aEBfdeADFb,aECEgeAGec,aEDFbeABfd,aEEHgeAGhe,aEFAbeABaf,aEGcheAHCg,aEGeceACEg,aEGheeAEHg,aEgaDeAdAG,aEHCgeAGch,BAAbaabABa,BAbaBabbAB,BabeGAbgEB,BabhDAbdHB,BacbDAbdBC,BadBCAbcbD,BadHBAbbhD,BaEBhAbHbe,BaeAFAbfaE,BaeFGAbgfE,BaeGAAbagE,BafaEAbeAF,BagfEAbeFG,BahcDAbdCH,BDbdBdbbDB,BDDbddbDBd,BdadCDbcDA,BdbcGDbgCB,BdbeFDbfEB,BdCBeDbEbc,BdcAGDbgaC,BdcDADbadC,BdcGDDbdgC,BddgCDbcGD,BdehFDbfHE,BdfBHDbhbF,BdfEBDbbeF,BdfHEDbehF,BdgaCDbcAG,BdhbFDbfBH,BFbfBfbbFB,BFFbffbFBf,BfaBEFbebA,BfaECFbceA,BfbcAFbaCB,BfbhGFbgHB,BfceAFbaEC,BfdfHFbhFD,BfebAFbaBE,BffgHFbhGF,BfgdHFbhDG,BfgHBFbbhG,BfhDGFbgdH,BfhFDFbdfH,BfhGFFbfgH,bABCgaBGcb,bACadaBDAc,bACdgaBGDc,bACgaaBAGc,bAcbHaBhBC,bADAcaBCad,bAEBfaBFbe,bAFbeaBEBf,bAFhbaBBHf,bAGDcaBCdg,bAHEfaBFeh,bDAbcdBCBa,bDAcedBECa,bDBHgdBGhb,bDCBadBAbc,bDDGhdBHgd,bDECadBAce,bDFDhdBHdf,bDGFhdBHfg,bDGhbdBBHg,bDHdfdBFDh,bDHfgdBGFh,bDHgddBDGh,bFAFefBEfa,bFBEgfBGeb,bFCHdfBDhc,bFDbhfBHBd,bFDcbfBBCd,bFDhcfBCHd,bFEagfBGAe,bFEfafBAFe,bFEgffBFGe,bFebCfBcBE,bFFGefBEgf,bFGAefBEag,bFHBdfBDbh,CAAcaacACa,CAcaCaccAC,CaBChAcHcb,CabADAcdaB,CabDFAcfdB,CacbFAcfBC,CachGAcgHC,CadaBAcbAD,CaecGAcgCE,CafdBAcbDF,CagCEAcecG,CagHCAcchG,CaheGAcgEH,CDcdCdccDC,CDDcddcDCd,CdaBEDcebA,CdaCBDcbcA,CdbcADcaCB,CdchFDcfHC,CddfHDchFD,CdebADcaBE,CdfgHDchGF,CdfHCDcchF,CdgdHDchDG,CdhDGDcgdH,CdhFDDcdfH,CdhGFDcfgH,CGcgCgccGC,CGGcggcGCg,CgagEGceGA,CgBceGcECb,CgbhDGcdHB,CgcbDGcdBC,CgdBCGccbD,CgdCHGchcD,CgdHBGcbhD,CgECbGcBce,CgeAFGcfaE,CgeFGGcgfE,CgeGAGcagE,CgfaEGceAF,CggfEGceFG,CghcDGcdCH,cABCdaCDcb,cACEfaCFec,cADcbaCBCd,cADhcaCCHd,cAEagaCGAe",
    c2: "ADad,AdaD,AFaf,AfaF,AGag,AgaG,DadA,daDA,FafA,faFA,GagA,gaGA,aDAd,adAD,aFAf,afAF,aGAg,agAG,DAda,dADa,FAfa,fAFa,GAga,gAGa,BCbc,BcbC,BEbe,BebE,BHbh,BhbH,CbcB,cbCB,EbeB,ebEB,HbhB,hbHB,bCBc,bcBC,bEBe,beBE,bHBh,bhBH,CBcb,cBCb,EBeb,eBEb,HBhb,hBHb,CEce,CecE,CHch,ChcH,EceC,ecEC,HchC,hcHC,cECe,ceCE,cHCh,chCH,ECec,eCEc,HChc,hCHc,DFdf,DfdF,DGdg,DgdG,FdfD,fdFD,GdgD,gdGD,dFDf,dfDF,dGDg,dgDG,FDfd,fDFd,GDgd,gDGd,EHeh,EheH,HehE,heHE,eHEh,ehEH,HEhe,hEHe,FGfg,FgfG,GfgF,gfGF,fGFg,fgFG,GFgf,gFGf,AADada,AAdaDa,AAFafa,AAfaFa,AAGaga,AAgaGa,aaDAdA,aadADA,aaFAfA,aafAFA,aaGAgA,aagAGA,BBcbCb,BBEbeb,BBHbhb,BBhbHb,bbcBCB,bbEBeB,bbHBhB,bbhBHB,CCBcbc,CCecEc,CCHchc,CChcHc,ccBCbC,cceCEC,ccHChC,cchCHC,DDFdfd,DDgdGd,ddFDfD,ddgDGD,EDBebd,EDCecd,EDceCd,EDheHd,edBEbD,edbEBD,edcECD,edHEhD,FCAfac,FCgfGc,fcaFAC,fcDFdC,GBAgab,GBdgDb,gbaGAB,gbFGfB,ADaFafAd,AFaGagAf,AGaDadAg,BCbHbhBc,BHbEbeBh,CEcHchCe,CHcBcbCh,DGdFdfDg,EBdBebDb,EHdHehDh,FDcDfdCd,GFbFgfBf,ABagAbaaGA,AbAbgBaGBa,ACafAcaaFA,AcAcfCaFCa,AEadAeaaDA,AeAdaEaADa,aBaBGbAgbA,aCaCFcAfcA,aEaDAeAadA,BaBahAbHAb,BdBdeDbEDb,BfBcbFbBCb,bAbAHaBhaB,bDbDEdBedB,bFbCBfBbcB,CdCdeDcEDc,cAcAHaChaC,DbDbgBdGBd,dCdCFcDfcD",
  };
  let ftoCache = null;
  function ftoPrep() {
    if (ftoCache) return ftoCache;
    const d = get("fto"),
      n = d.stickers.length,
      names = d.moves.map(function (m) {
        return m.name;
      }),
      ids = [];
    for (let i = 0; i < n; i++) ids.push(i);
    const toks = [],
      P = {};
    names.forEach(function (nm) {
      [nm, nm + "'"].forEach(function (t) {
        const o = apply("fto", ids, [t]),
          dd = new Int16Array(n);
        o.forEach(function (v, i) {
          dd[v] = i;
        });
        P[t] = dd;
        toks.push(t);
      });
    });
    const comp = function (p, q) {
      const r = new Int16Array(n);
      for (let i = 0; i < n; i++) r[i] = q[p[i]];
      return r;
    };
    const inv = function (t) {
      return t[t.length - 1] === "'" ? t.slice(0, -1) : t + "'";
    };
    const sig = d.stickers.map(function (_, i) {
      return d.moves
        .map(function (m) {
          return m.members.indexOf(i) >= 0 ? 1 : 0;
        })
        .join("");
    });
    let cur = new Set();
    for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) if (sig[p] === sig[q]) cur.add(p * n + q);
    for (;;) {
      const nx = new Set();
      cur.forEach(function (k) {
        const p = (k / n) | 0,
          q = k % n;
        if (
          toks.every(function (t) {
            return cur.has(P[t][p] * n + P[t][q]);
          })
        )
          nx.add(k);
      });
      if (nx.size === cur.size) break;
      cur = nx;
    }
    const grp = new Int16Array(n).fill(-1),
      gsz = [];
    let ng = 0;
    for (let p = 0; p < n; p++)
      if (grp[p] < 0) {
        let c = 0;
        for (let q = 0; q < n; q++)
          if (cur.has(p * n + q)) {
            grp[q] = ng;
            c++;
          }
        gsz[ng++] = c;
      }
    const cls = new Int8Array(n);
    for (let p = 0; p < n; p++) cls[p] = gsz[grp[p]] === 1 ? 0 : gsz[grp[p]] === 2 ? 1 : 2;
    const dec = function (s) {
      return s.split("").map(function (ch) {
        return ch >= "a" ? names[ch.charCodeAt(0) - 97] + "'" : names[ch.charCodeAt(0) - 65];
      });
    };
    const setups = [""].concat(toks),
      libs = {};
    ["c0", "c1", "c2"].forEach(function (key) {
      const c = +key[1],
        L = { perms: [], idx: [], dst: [], len: [], algs: [], byDst: [] };
      for (let i = 0; i < n; i++) L.byDst.push([]);
      FTO_BASE[key].split(",").forEach(function (s) {
        const alg = dec(s);
        setups.forEach(function (a) {
          const full = a ? [a].concat(alg, [inv(a)]) : alg;
          let M = new Int16Array(n);
          for (let i = 0; i < n; i++) M[i] = i;
          full.forEach(function (t) {
            M = comp(M, P[t]);
          });
          const idx = [],
            dst = [];
          for (let i = 0; i < n; i++)
            if (M[i] !== i && cls[i] === c) {
              idx.push(i);
              dst.push(M[i]);
            }
          if (!idx.length) return;
          const id = L.perms.length;
          L.perms.push(M);
          L.idx.push(idx);
          L.dst.push(dst);
          L.len.push(full.length);
          L.algs.push(full);
          dst.forEach(function (t, k) {
            L.byDst[t].push(id * 16 + k);
          });
        });
      });
      libs[c] = L;
    });
    const groups = [];
    for (let p = 0; p < n; p++) (groups[grp[p]] = groups[grp[p]] || []).push(p);
    return (ftoCache = { n, cls, libs, toks, home: d.home, groups: groups });
  }
  function ftoRun(L, n, s, tgt, cells, out, limit, maxKicks) {
    let kicks = 0;
    const gain = function (id) {
      let g = 0;
      const ix = L.idx[id],
        ds = L.dst[id];
      for (let k = 0; k < ix.length; k++) {
        const w = tgt[ds[k]];
        if (s[ix[k]] === w) g++;
        if (s[ds[k]] === w) g--;
      }
      return g;
    };
    const put = function (id) {
      const M = L.perms[id],
        o = s.slice();
      for (let i = 0; i < n; i++) s[M[i]] = o[i];
      L.algs[id].forEach(function (t) {
        out.push(t);
      });
    };
    for (let it = 0; it < limit; it++) {
      const wrong = cells.filter(function (c) {
        return s[c] !== tgt[c];
      });
      if (!wrong.length) return true;
      let best = -1,
        bs = -1;
      for (let pass = 0; pass < 2 && best < 0; pass++) {
        let pool = wrong;
        if (pass === 0 && wrong.length > 10) {
          pool = [];
          for (let k = 0; k < 10; k++) pool.push(wrong[(Math.random() * wrong.length) | 0]);
        }
        for (const t of pool)
          for (const e of L.byDst[t]) {
            const id = e >> 4,
              k = e & 15;
            if (s[L.idx[id][k]] !== tgt[t]) continue;
            const g = gain(id);
            if (g < 1) continue;
            const sc = (g * 1000) / L.len[id] + Math.random();
            if (sc > bs) {
              bs = sc;
              best = id;
            }
          }
      }
      if (best >= 0) {
        put(best);
        continue;
      }
      if (kicks++ > maxKicks) return false;
      let pick = -1,
        pg = -9;
      for (let tr = 0; tr < 300; tr++) {
        const t = wrong[(Math.random() * wrong.length) | 0],
          lst = L.byDst[t];
        if (!lst.length) continue;
        const id = lst[(Math.random() * lst.length) | 0] >> 4,
          g = gain(id);
        if (g > pg) {
          pg = g;
          pick = id;
        }
      }
      if (pick >= 0) put(pick);
    }
    return false;
  }
  function ftoSolveOnce(state) {
    const F = ftoPrep(),
      n = F.n,
      home = F.home,
      s = state.slice(),
      out = [];
    for (let attempt = 0; attempt < 6; attempt++) {
      const snap = s.slice(),
        olen = out.length;
      let ok = true;
      for (const c of [2, 1, 0]) {
        const tgt = new Int16Array(n).fill(-1),
          cells = [];
        for (let i = 0; i < n; i++)
          if (F.cls[i] === c) {
            tgt[i] = home[i];
            cells.push(i);
          }
        if (!ftoRun(F.libs[c], n, s, tgt, cells, out, 3000, 60)) {
          ok = false;
          break;
        }
      }
      if (ok) {
        const moves = simplify(out);
        if (apply("fto", state, moves).every(function (v, i) {
          return v === home[i];
        }))
          return { ok: true, moves: moves };
      }
      for (let i = 0; i < n; i++) s[i] = snap[i];
      out.length = olen;
      const t = F.toks[(Math.random() * F.toks.length) | 0],
        o = apply("fto", s, [t]);
      for (let i = 0; i < n; i++) s[i] = o[i];
      out.push(t);
    }
    return { ok: false, error: "This position could not be solved. It may not be reachable with legal turns." };
  }
  function ftoSolve(state) {
    let best = null,
      last = null;
    for (let k = 0; k < 8; k++) {
      const r = ftoSolveOnce(state);
      last = r;
      if (r.ok && (!best || r.moves.length < best.moves.length)) best = r;
      if (best && !best.moves.length) break;
    }
    return best || last;
  }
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

