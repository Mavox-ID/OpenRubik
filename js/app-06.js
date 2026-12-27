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
    kilo: {
      order: "0.5.11,1.10.16,2.15.21,3.20.26,4.6.25,9.12.31,14.17.36,19.22.41,24.27.46,7.29.51,13.30.37,18.35.42,23.40.47,28.45.52,8.32.50,34.38.56,39.43.55,44.48.59,49.53.58,33.54.57",
      stages: "1:,14:B,33:DB,18:BDB,48:F,32:FDB,36:D,89:CB,85:LCB,76:C,26:MD,137:UCB,10:BB,22:LB,62:KB,96:DD,47:HF,74:JKB,63:HA,4:A,7:AA,51:FA,17:EA,44:GA,55:GFA,126:PFA,40:ED,29:E,78:KC,66:IHA,92:EE,111:ND,94:DFD,114:NED,104:OED,109:FF,100:VMD,139:KBC,153:CC,151:ME,124:HAF,164:MDE,81:JBB,59:IAA,156:UCC,122:SKBB,70:SJBB,159:TLCB,149:ULCB,141:IHAF,107:PFF,119:ONED,129:QGFF,171:VDD,169:OEE,175:VMDD,166:PGFF,134:WULCB,144:WTLCB,178:TVMMD|4:,63:H,29:AEB,59:BIA,76:CBD,7:CAD,44:G,51:DFC,126:EPF,62:JH,14:LJH,139:KJH,66:IH,141:RIH,55:PG,124:HH,107:GG,92:OG,119:QPG,104:NOG,94:MOG,78:JGIH,40:OHPG,81:BKAH,70:IIH,153:BCAJH,26:DFCOG,114:ENFG,129:PPG,36:MOOGG,18:LJJHH,10:LJJH,89:LCBD,151:MAEB,111:MOOG,109:OGG,100:NNOG,22:LLJH,164:WNOG,74:JJH,85:TJJH,137:TKJH,96:MMOG,156:KKJH,122:RHH,134:XPGG,144:SIHH,169:OOG,166:QGG,171:WOOG,47:JHH,178:RIHH,159:XRIIH,175:UKJJH,149:TKJJH,48:CBDH,32:DECG|7:,78:J,44:AGB,74:BKA,59:I,66:FHE,141:GRH,76:LJ,81:KJ,10:IKJ,156:TKJ,70:RI,139:JJ,122:II,107:QI,134:SRI,119:PQI,109:OQI,18:LIKJ,55:QJRI,22:BCAJ,85:KKJ,153:BLAJ,40:FHEQI,129:GPHI,144:RRI,51:OQQII,92:OAGB,126:OQQI,29:BDALJ,26:VLLJ,114:PPQI,124:QII,36:NVLLJ,94:MOAGB,104:WPQI,151:VKTJJ,111:OOQI,89:LLJ,137:TJJ,96:VKTKJ,149:XRII,159:UKJJ,14:LLJJ,166:QQI,178:SII,169:WQQI,62:LJJ,175:TKJJ,100:XTKKJ,171:USRRI,164:MVLLJ,63:ILJJ,47:FGEI|10:,18:L,59:AIB,89:BCA,22:CLD,74:K,81:HJG,156:ITJ,153:LL,137:KK,85:TK,122:SK,149:UTK,134:RSK,124:QSK,14:KCLD,70:SLTK,36:NVKTK,96:VCLD,26:VKTK,55:HJGSK,144:IRJK,159:TTK,66:QSSKK,94:BDAL,107:QAIB,141:QSSK,44:ORWRSK,40:NNVLL,129:RRSK,139:SKK,51:OQQSK,109:OQAIB,119:WRSK,92:NBDAL,126:QQSK,29:NVLL,111:PMUUTK,151:VLL,164:XTKK,100:XTTK,76:AIBK,178:SSK,175:UKK,166:WSSK,171:MVLL,114:MUTKK,169:XMVLL,104:XUTTK,78:LHJG,62:HIGK|13:,23:DVC,135:DUC,38:EDF,87:ECF,73:JKI,98:KVL,86:UDVC,25:VKUL,83:ASITJB,161:TUDVC,162:XTDUC,138:SDUC,148:TDUC,41:BNCMDA,71:ASLTKB,101:MKVL,93:NKVL,28:BCMDNA,150:NVKVL,112:NEDF,120:SJKI,157:SUDUC,56:OWTTDUC,58:QTRSJKI,146:TTDUC,154:JKIDUC,68:QSSDUC,123:QSJKI,133:WTDUC,105:PPNEDF,142:SSDUC,103:MMKVL,108:PNEDF,116:ONEDF,53:PMONEDF,43:PNNKVL,90:NNKVL,127:QQSJKI,168:XVKVL,172:VKVL,174:UDUC,177:WUDUC,131:RWTDUC,165:RTTDUC,118:WTUDUC,20:EDFDVC,75:DUCECF|28:,41:N,150:M,101:CVD,168:FOE,53:PN,103:ON,90:MON,118:XON,162:VM,116:NN,172:MM,154:UM,25:NVM,148:WVM,43:PMON,87:UNVM,86:VWVM,161:VVM,105:OXON,165:OON,56:FPEN,135:CUDM,157:UUM,174:WMM,73:SVWVM,83:SUUM,177:QONN,146:TVMM,112:PNN,108:PPNN,23:UUMM,98:UMM,127:PPN,131:XNN,58:ROXON,123:RPPN,68:ROXNN,133:XONN,138:SVWMM,71:QWVVM,142:TQOON,120:TXOON,38:MPNN,93:NUMM|43:,56:P,90:O,116:ENF,165:HQG,103:NOM,68:RP,118:QP,105:OQP,133:XQP,131:PP,168:OO,41:GOHP,58:ROQP,25:UWPQP,162:WNOM,120:QXQP,177:QQP,71:HRGP,101:WPQP,150:DMCO,87:VSXXQP,23:UUWOO,98:UWOO,172:WOO,127:RPP,174:SQPP,161:SQQP,123:RRPP,142:RRP,146:XPP,73:TQXQP,138:TRRP,112:PWPP,83:TQXPP,148:XQPP,154:UDMCO,157:VSQQP,86:VXQPP,135:VXQQP,53:ORPP,108:OOQP|58:,71:R,105:Q,131:GPH,177:JSI,118:PQO,83:TR,133:SR,120:QSR,148:XSR,146:RR,165:QQ,56:IQJR,73:TQSR,41:FORPQE,103:WPQO,135:SXSR,174:SSR,86:JTIR,116:WRSR,90:GOHQ,112:MWNQQ,168:WQQ,172:USRR,101:USSR,142:TRR,138:TTRR,157:TTR,161:XRR,87:VSXSR,154:VTTR,127:RWRR,23:VSXRR,162:XSRR,25:UXXRR,98:UXSSR,150:UXSRR,68:QTRR,123:QQSR|73:,86:T,120:S,146:IRJ,174:LUK,133:RSQ,23:VT,148:UT,135:SUT,162:XUT,161:TT,177:SS,71:KSLT,87:VSUT,25:LVKT,56:HQTRSG,118:WRSQ,150:UXUT,172:UUT,131:WTUT,105:IQJS,98:VVT,154:VVTT,127:OWPSS,165:WSS,168:XUUT,116:XXTT,157:VTT,101:XTT,142:TWTT,103:XUTT,112:DNCVVT,90:PXOUUT,41:PXOXUT,83:SVTT,138:SSUT|22:,96:V,85:U,164:DMC,175:KTL,100:MVN,159:TUS,171:VV,149:UU,26:UMVN,156:VTUS,40:ENUMVF,114:XMVN,141:JSVTUI,144:WTUS,104:XDMC,178:WKTL,111:DNCV,70:KSLU,92:PXOVV,169:XVV,166:XXVV,137:VWVV,119:WWUU,122:QWRUU,134:WUU,151:UXUU,129:NXMVV,55:OXPWWUU,107:RXQXVV,126:RWQXXVV,153:MUNVV,89:TVSUU|40:,129:MXN,104:MWN,114:PXO,164:PWO,119:XMWN,100:WPXO,178:MPQORN,134:XXMWN,55:FQORPE,126:MWRXQN,175:MVMUNN,107:FOQPRE,26:DMONPC,96:DOMPNC,151:PXUWVO,159:WWPXO,166:NXMPWO,171:NWMMXN,156:VXUXMXN,169:XNWMMXN,85:SXTWPWO,122:QWRWPWO,70:TWSXMXN,149:WPWO,137:SWTPWO,144:XMXN,141:TXSMXN,111:MXNPXO,92:PWOMWN|55:,144:OXP,119:OWP,129:RXQ,104:RWQ,134:XOWP,114:WRXQ,100:WWRXQ,171:NWRXQM,175:ORSQTP,149:XXOWP,70:HSQTRG,141:OWTXSP,122:HQSRTG,178:QXRRWQ,169:QWROXP,166:XQWROXP,137:SWTWRWQ,85:VWUXOXP,164:WRWQ,151:UWVRWQ,96:NXMXOXP,159:XOXP,26:UXVWRWQ,156:VXUOXP,126:OXPRXQ,107:RWQOWP|70:,159:QXR,134:QWR,144:TXS,119:TWS,149:XQWR,129:WTXS,114:WWTXS,169:PWTXSO,171:QTUSVR,164:XXQWR,85:JUSVTI,156:QWVXUR,137:JSUTVI,175:SXTTWS,151:UWVWTWS,26:NWMXQXR,166:SWTQXR,178:XSWTQXR,104:WTWS,100:XQXR,96:NXMQXR,141:QXRTXS,122:TWSQWR|85:,100:SXT,149:SWT,159:VXU,134:VWU,164:XSWT,144:WVXU,171:UXVVWU,151:CTVSUD,26:CVTUSD,169:MXSWTN,104:XXSWT,96:NSXTWM,129:WWVXU,166:RWVXUQ,178:UWVSXT,175:XUWVSXT,114:XSXT,119:WVWU,156:SXTVXU,137:VWUSWT|25:,101:NXM,148:NWM,116:UXV,162:UWV,161:WNXM,103:XUWV,165:NONPMM,177:TWNXMS,146:WWNXM,118:XXUWV,174:XUWVNXM,172:UXVWNWM,168:MVNUNWM,131:XUXV,133:WNWM,98:UXVNXM,150:NWMUWV|103:,118:X,162:W,101:MWUXVN,174:MDVCNDUC,161:OMWNXPW,133:XX,165:OMWNXP,146:PQONPROM,177:NPXOWMX,148:WW,131:NXPWOMXX,172:OWMXNPWW,116:OWMXNPX,168:MUWVXNW|118:,172:ONPQOMPR,177:RXTWSQ,174:SXTQSWTR,161:RISJQITJ,162:RTUSQTVS,133:RTXSWQ,148:NOMVNPMU,101:NPXRWQOM,146:OMUTVNUSVP,165:RXTWSQRXTWSQ,131:RTXSWQRTXSWQ|133:,172:UXVSUWVT,174:SUXVTUWV,101:TKULSKVL,148:UMWNVMXN,162:NQPRSQORTM,161:QNOMVNPMUR,146:KULTKVLSUXVSUWVT,177:MWNUMXNVSUXVTUWV|148:,161:TMLDKNLCKSNVMU,174:SNQORMQPRTMWNX|100:",
    },
  };
  const STAGE_CACHE = {};
  function stagePrep(kind) {
    if (STAGE_CACHE[kind]) return STAGE_CACHE[kind];
    const d = get(kind),
      names = [];
    d.moves.forEach(function (m) {
      if (!m.tip) {
        names.push(m.name);
        names.push(m.name + "'");
      }
    });
    const key = function (p) {
      return p
        .map(function (x) {
          return Math.round(x * 1000);
        })
        .join(",");
    };
    const groups = {},
      grp = new Array(d.stickerCount);
    d.stickers.forEach(function (st, i) {
      const k = key(st.pp);
      (groups[k] = groups[k] || []).push(i);
    });
    const slots = {};
    Object.keys(groups).forEach(function (k) {
      const g = groups[k];
      g.forEach(function (i) {
        grp[i] = g;
      });
      if (g.length > 1) (slots[g.length] = slots[g.length] || []).push(g);
    });
    const P = {};
    names.forEach(function (nm) {
      P[nm] = Int16Array.from(d.perms[nm]);
    });
    const data = STAGE_DATA[kind];
    const order = data.order.split(",").map(function (t) {
      return t.split(".").map(Number);
    });
    const tables = data.stages.split("|").map(function (st) {
      const m = {};
      st.split(",").forEach(function (e) {
        const c = e.indexOf(":");
        m[e.slice(0, c)] = e
          .slice(c + 1)
          .split("")
          .map(function (ch) {
            return names[ch.charCodeAt(0) - 65];
          });
      });
      return m;
    });
    return (STAGE_CACHE[kind] = { d: d, P: P, grp: grp, slots: slots, order: order, tables: tables });
  }
  function stageSolve(kind, state) {
    const S = stagePrep(kind),
      d = S.d,
      n = d.stickerCount,
      home = d.home;
    let s = state.slice();
    const out = [];
    for (let k = 0; k < S.order.length; k++) {
      const T = S.order[k],
        cols = T.map(function (i) {
          return home[i];
        });
      const list = S.slots[T.length];
      let pos = null;
      for (let gi = 0; gi < list.length && !pos; gi++) {
        const g = list[gi],
          p = [];
        for (let j = 0; j < cols.length; j++) {
          let at = -1;
          for (let q = 0; q < g.length; q++) if (s[g[q]] === cols[j]) at = g[q];
          if (at < 0) break;
          p.push(at);
        }
        if (p.length === cols.length && new Set(p).size === p.length) pos = p;
      }
      if (!pos) return { ok: false, error: "This position could not be solved." };
      let same = true;
      for (let j = 0; j < T.length; j++) if (pos[j] !== T[j]) same = false;
      if (same) continue;
      const code = pos[0] * 3 + S.grp[pos[0]].indexOf(pos[1]),
        word = S.tables[k][code];
      if (!word) return { ok: false, error: "This position could not be solved." };
      word.forEach(function (m) {
        const p = S.P[m],
          o = s.slice();
        for (let i = 0; i < n; i++) o[p[i]] = s[i];
        s = o;
        out.push(m);
      });
    }
    for (let i = 0; i < n; i++) if (s[i] !== home[i]) return { ok: false, error: "This position could not be solved." };
    return { ok: true, moves: simplifyGen(out, 5) };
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

