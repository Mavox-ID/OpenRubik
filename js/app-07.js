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
    mega: {
      order: "1.23,2.34,3.45,4.56,5.12,6.17.29,7.28.40,8.39.51,9.50.62,10.18.61,16.24,27.35,38.46,49.57,13.60,21.30.73,32.41.84,43.52.95,54.63.106,19.65.117,15.68,25.67,26.79,36.78,37.90,47.89,48.101,58.100,59.112,14.111,31.72.85,42.83.96,53.94.107,64.105.118,20.74.116,71.80,82.91,93.102,104.113,69.115,70.123,81.122,92.126,103.125,114.124,76.86.128,87.97.127,98.108.131,109.119.130,75.120.129",
      stages: "4:,16:B,72:DB,69:FDB,76:EDB,180:CB,178:LCB,168:KCB,13:BB,7:A,10:AA,138:HA,82:GA,135:JHA,142:IHA,79:FGA,105:F,102:HF,109:GF,49:E,46:DE,36:CE,237:FF,273:PGF,201:EE,345:MDE,313:ULCB,306:RIHA,277:QPGF,343:VMDE,333:CCB,300:KKBB,240:OFF,214:NEE,303:JJAA,270:HHA,244:OOFF,148:KBB,112:GGF,211:NNEE,43:DDE,171:JAA,40:LBB,145:JKBB,280:SJKBB,310:TULCB,208:MDDB,267:RHHA,115:IAA,175:KJAA,339:TKJAA,247:PGGA,336:UCCB,204:MEE,234:PFF,369:NOFF,372:VMDDB,366:ONEE,378:QPGGA,375:TULLBB|7:,105:AFB,49:AEB,171:BJA,115:BIA,138:H,135:JH,142:IH,82:G,10:EAF,79:FGE,270:HH,306:RIH,112:QIH,234:GG,175:TIIH,36:BEAG,46:DAEB,168:AJBH,214:EOFG,109:OQHH,345:MDAEB,339:TKBJA,310:SRIH,211:NOFGE,201:FOEGG,333:UMDAEB,273:QHH,247:PGG,336:KKJJH,303:IRHH,180:BLAJH,277:QQHH,145:IIH,76:NDAEB,244:PPGG,40:CBEAG,178:KTIIH,313:TKJJH,343:XSRIH,300:KJJH,72:BEABEAG,240:OOGG,43:DDAEB,148:JJH,208:NWPPGG,280:SIIH,204:FMEAEB,16:BEAAFB,237:OGG,267:RHH,366:PQHH,369:WPQHH,378:QPGG,375:XQPGG,13:LJJH,372:UTKJJH,102:BJAH|10:,138:AHB,82:AGB,40:BLA,148:BKA,171:J,168:LJ,175:KJ,115:I,112:HIG,303:JJ,339:TKJ,145:SKJ,267:II,13:AIBJ,43:VKKJ,36:ALBJ,79:AHFGEB,247:GQHI,142:QSJJ,214:EOFAGB,208:VCBLA,343:UTKJ,244:PQHIG,234:HQGII,201:NCCLLJ,306:SJJ,280:RII,204:CCLLJ,336:KTJJ,72:DDLLJ,277:RRII,49:BDALJ,310:SSJJ,178:KKJ,109:OQQII,46:CVKKJ,345:VCLLJ,211:XUTKJ,333:CLLJ,105:HOGQQII,273:QQII,180:LLJ,76:NCVKKJ,240:PWRRII,237:HOGAGB,313:UKKJ,16:DLLJ,270:QII,300:TJJ,378:RSJJ,366:WRSJJ,375:SRII,372:XSRII,369:MVCLLJ,135:BLAJ|13:,171:AJB,115:AIB,72:BDA,180:BCA,40:L,36:DL,43:CL,148:K,145:JKI,208:VCL,178:UCL,336:LL,300:KK,16:AKBL,76:NCCL,112:AJHIGB,280:ISJK,175:LUCL,247:GQHAIB,240:NNCCL,211:MVCL,277:RSJKI,339:ULL,234:ORWTULL,267:JSIKK,204:NVCL,237:PNNCCL,313:TKK,310:TTKK,105:BBFAEA,82:BFADL,343:UULL,46:CCL,142:QSSKK,79:ENFCCL,214:MMVCL,244:XMVCL,201:EDFDL,138:JQISSKK,306:SSKK,49:DDL,109:FPENCCL,273:RWTTKK,270:JQIAIB,345:MCCL,333:VLL,303:SKK,375:TULL,378:WTULL,372:UTKK,369:XUTKK,366:XMVVLL,168:BDAL|16:,40:ALB,148:AKB,105:BFA,49:BEA,72:D,204:DD,180:C,333:CC,76:EDF,178:LCK,240:FNED,313:KULC,109:BEGFHA,145:ALJKIB,46:FMED,43:UMDD,280:ISJAKB,273:HPGBFA,244:ONEDF,310:TULCK,208:MDD,267:QTWVMDD,300:LUKCC,237:ENFDD,270:ROXMVCC,345:VCC,79:PNNDD,211:MMDD,343:VVCC,175:SUUCC,138:BHAEBFGA,115:AIIAJBJB,112:ROXMMDD,247:OXMMDD,277:XONEDF,339:UUCC,234:EPFBFA,171:LSKUUCC,82:EPFNNDD,142:QTWVVCC,306:TWVVCC,214:NNDD,303:LSKAKB,201:NDD,372:VMDD,375:WVMDD,336:UCC,369:MVCC,366:XMVCC,378:XONNDD,36:BFAD|19:,255:CND,65:CMD,90:FNE,349:FME,94:NCMD,62:MFNE,22:ACMDBCND,32:DUCADVCB,317:ADUCVB,58:ALCKDB,197:UMFNE,222:UMFME,98:BEOFPA,288:BEPFOA,218:PNCND,123:PNCMD,184:KVLUFME,120:HOGPCND,119:EHFCEGFD,230:ONCMD,253:PCND,258:OCND,226:WOCND,186:DAIBCAJB,164:SVWVFME,25:DLIKCLJK,152:DLJKCLIK,156:ROXOCND,153:EGIHFGJH,28:EGJHFGIH,351:UFME,362:VFME,286:ROXNCND,319:SVWMFME,127:BPEOFA,193:AUDVCB,251:PPCND,357:VVFME,189:SUUFME,220:MPNCND,263:OOCND,354:UUFME,131:RPPCND,291:ONCND,86:HPGCND,387:MFME,321:QTVVFME,385:NCND,284:TQOOCND,54:KULFME,329:VMFME,382:XNCND,160:TXOOCND,391:WMFME,324:XONCND,296:QONCND,394:QOOCND,87:CNDFNE,53:FMECMD|22:,288:EPF,98:EOF,123:HPG,218:HOG,127:PEOF,94:OHPG,25:AEOFBEPF,131:BGQHRA,321:BGRHQA,251:RPEPF,156:RPEOF,263:QPEOF,258:WQEPF,286:REPF,291:QEPF,153:JQIREPF,152:GJHFGIHE,90:AMCNDB,189:TQXQEPF,54:FCEGFDEH,186:GIKJHILJ,32:GILJHIKJ,65:MOHPG,220:MHOG,230:NHOG,28:CFDKCEDL,319:TQXPEPF,351:UNWOHOG,349:AFMENB,62:AMFNEB,255:MOHOG,160:BRGQHA,253:ORPEPF,184:BCNDMAHOG,284:RREPF,226:NNHOG,296:QQEPF,164:TRREPF,193:VXQQEPF,119:JRIEPF,58:UMMHOG,354:SVNNHOG,197:UNWNHOG,387:WOHOG,222:MMHOG,324:QPEPF,385:OHOG,382:PEPF,317:VSQQEPF,362:WNHOG,394:XPEPF,357:XQPEPF,329:SQPEPF,391:SQQEPF,120:EPFHPG,86:HOGEOF|25:,321:GRH,131:GQH,156:JRI,251:JQI,160:RGQH,127:QJRI,28:AGQHBGRH,164:BISJTA,354:BITJSA,284:TRGRH,189:TRGQH,351:VSXRGRH,184:CLIKDLJK,296:SRGQH,291:WSGRH,319:TGRH,324:SGRH,186:LSKTGRH,123:AOEPFB,58:VSXSGRH,54:IKCLJKDL,98:OQJRI,253:OJQI,263:PJQI,218:AHOGPB,94:AOHPGB,288:OQJQI,193:BTISJA,286:QTRGRH,317:TTGRH,258:PPJQI,220:MPWQJQI,197:VTTGRH,329:SSGRH,65:MPWPJQI,385:WQJQI,255:OOJQI,357:SRGRH,382:QJQI,152:LTKGRH,394:RGRH,349:NUSSGRH,32:DVCTTGRH,230:WPJQI,391:XRGRH,62:NXSSGRH,90:MOOJQI,226:XSRGRH,387:USSGRH,222:UNPPJQI,362:USRGRH,153:GRHJRI,119:JQIGQH|28:,354:ITJ,164:ISJ,189:LTK,284:LSK,193:TISJ,160:SLTK,32:AISJBITJ,317:VTITJ,58:VTISJ,197:BCLDKA,222:BKVLUA,54:DUCVITJ,329:UTISJ,324:WUITJ,351:VITJ,357:UITJ,156:AQGRHB,90:NUXUITJ,131:QSLTK,286:QLSK,296:RLSK,251:AJQIRB,127:AQJRIB,321:QSLSK,62:BVKULA,319:SVTITJ,220:NUXTITJ,349:VVITJ,291:RRLSK,253:ORWSLSK,65:NVVITJ,362:UUITJ,387:XTITJ,184:DVCITJ,382:WSLSK,98:ORWRLSK,288:QQLSK,226:UTITJ,394:SLSK,391:TITJ,263:WRLSK,123:OQQLSK,218:PMUUITJ,94:PXUUITJ,258:XUTITJ,385:MUUITJ,255:MPRRLSK,230:MUTITJ,186:ITJLTK,152:LSKISJ|31:,59:DVC,315:DUC,224:KVL,195:KUL,194:UDVC,61:VKUL,191:ASITJB,359:TUDVC,360:XTDUC,163:SUDVC,318:SDUC,328:TDUC,227:MKVL,92:NVKUL,219:NKVL,64:BCMDNA,348:NVKVL,256:BCNDMA,95:BNCMDA,282:ALSKTB,161:ASLTKB,355:SUDUC,352:VSUDUC,326:TTDUC,285:QTWUDUC,229:MMKVL,252:PMXVKVL,390:UDUC,295:WTDUC,388:VKVL,384:XVKVL,216:NNKVL,125:PMXMKVL,393:WUDUC,130:QTWTDUC,322:SSDUC,260:XMKVL,158:QSSDUC,249:ROMMKVL,128:OWTTDUC,293:RWTDUC,381:RTTDUC,97:PNNKVL,289:ORTTDUC,262:WTUDUC,56:KVLDVC,183:DUCKUL|49:,46:EMFCENFD,345:CEMFDENF,79:CENFDEMF,201:AEBDAFBC,333:FDMCEDNC,214:FDNCEDMC,366:FMEOFNEP,343:CNDVCMDU,310:WCNDVCMDU,378:XFMEOFNEP,180:ELADBKACBF,313:UCECUDVFD,171:DSJTALBSITAKBC,204:CENUMVFD,82:DGBEAHBFAC,142:QTWCNDVCMDU,138:ERIQBGARJQBHAF,303:TQXFMEOFNEP,76:FDMPNOCE,247:PFDFPEOCE,369:MCEMFDENF,300:SUCECUDVFD,234:FDFPEOCE,112:RPFDFPEOCE,178:CECUDVFD,211:NFDNCEDMC,109:PCENFDEMF,336:UFDMCEDNC,175:CCVDLCUDKD,208:CECVDUFD,145:KSLCECUDVFD,306:QXFMEOFNEP,244:OFDFOEPCE,148:EAJALBIAKBBF,105:CFHAGDECHBGDFCED,339:VCNDVCMDU,375:TVCNDVCMDU,237:OFDFPEOCE,372:VCECVDUFD,115:DBIBGAJBHAAC,277:QOFMEOFNEP,270:FFOEGFPEHE,273:OFMEOFNEP,43:VCECUDVFD,240:FDFOEPCE,267:HRGFDFPEOCE,40:FCCFDONPCEDOMPDE,280:TWVCECVDUFD,72:CEUNVMFDEMFCENFD|82:,79:GOHEGPHF,214:EGOHFGPH,112:EGPHFGOH,234:AGBFAHBE,201:HFOEGFPE,247:HFPEGFOE,211:EPFNEOFM,378:HOGQHPGR,343:WEPFNEOFM,375:XHOGQHPGR,40:CBEAPGOBFAPHOD,237:DBHOGPAC,115:FIBGAJBHAE,175:SVWEPFNEOFM,171:GTKSBIATLSBJAH,336:VSXHOGQHPGR,109:DBEPFOAC,280:RHFHRGQEG,204:MHFOEGFPE,333:UMEGEMFNHF,366:OEGOHFGPH,345:MEGEMFNHF,267:HFHRGQEG,145:TRHFHRGQEG,46:EGEMFNHF,244:PHFPEGFOE,43:EENFDEMFCF,180:GALADBKACBBH,142:REGPHFGOH,240:EGENFMHF,178:CUDEGEMFNHF,339:VWEPFNEOFM,277:QHFHQGREG,138:EHJAIFGEJBIFHEGF,208:NEPFNEOFM,372:VNEPFNEOFM,270:QHFHRGQEG,369:NEGENFMHF,148:FBKBIALBJAAE,310:SQHOGQHPGR,303:HHQGIHRGJG,306:QHOGQHPGR,76:NEGEMFNHF,273:HFHQGREG,300:JTIHFHRGQEG,313:VWNEGENFMHF,105:DBOHPGACGOHEGPHF|115:,112:IQJGIRJH,247:GIQJHIRJ,145:GIRJHIQJ,267:AIBHAJBG,234:JHQGIHRG,280:JHRGIHQG,244:GRHPGQHO,375:JQISJRIT,211:WGRHPGQHO,372:XJQISJRIT,43:UNWGRHPGQHO,40:IVCUBKAVDUBLAJ,270:FBJQIRAE,148:HKBIALBJAG,204:NUXJQISJRIT,142:FBGRHQAE,313:TJHJTISGI,201:MOGIGOHPJH,237:OJHQGIHRG,378:QGIQJHIRJ,214:OGIGOHPJH,300:JHJTISGI,178:VTJHJTISGI,79:GIGOHPJH,277:RJHRGIHQG,46:EMFGIGOHPJH,180:CAAJBHAIBGBD,333:LVKJHJTISGI,76:GGPHFGOHEH,175:TGIRJHIQJ,273:GIGPHOJH,208:NWGRHPGQHO,310:SJHJSITGI,171:GJLAKHIGLBKHJGIH,240:PGRHPGQHO,369:NPGRHPGQHO,303:SJHJTISGI,366:PGIGPHOJH,343:USJQISJRIT,336:JJSIKJTILI,339:SJQISJRIT,109:PGIGOHPJH,306:JHJSITGI,345:NWPGIGPHOJH,138:FBQJRIAEIQJGIRJH|148:,145:KSLIKTLJ,280:IKSLJKTL,178:IKTLJKSL,300:AKBJALBI,267:LJSIKJTI,313:LJTIKJSI,277:ITJRISJQ,372:LSKULTKV,244:WITJRISJQ,369:XLSKULTKV,303:CALSKTBD,180:CALBJAKBID,76:MPWITJRISJQ,237:PMXLSKULTKV,175:CAITJSBD,345:VLJLVKUIK,46:NVLJLVKUIK,234:OQIKIQJRLJ,270:QLJSIKJTI,375:SIKSLJKTL,247:QIKIQJRLJ,333:LJLVKUIK,112:IKIQJRLJ,310:TLJTIKJSI,204:LLUKCLVKDK,43:VIKTLJKSL,79:GOHIKIQJRLJ,201:DNCLJLVKUIK,109:IIRJHIQJGJ,306:IKIRJQLJ,240:PWITJRISJQ,343:ULJLUKVIK,273:RITJRISJQ,366:PRITJRISJQ,378:RIKIRJQLJ,336:ULJLVKUIK,211:MULSKULTKV,208:ULSKULTKV,142:RIKIQJRLJ,339:LJLUKVIK,40:DKMVNKDLMUNKCLLC,214:PWRIKIRJQLJ,171:CASLTKBDKSLIKTLJ|40:,336:BLACBKAD,43:CBLADBKA,175:DLUKCLVK,208:DLVKCLUK,339:KCUDLCVD,204:KCVDLCUD,211:DUCMDVCN,375:KVLTKULS,244:XDUCMDVCN,378:WKVLTKULS,178:EADUCVBF,234:ORWKVLTKULS,112:ROXDUCMDVCN,333:DLUNVMKC,237:PNDLDNCMKC,303:KCKSLTDL,240:NDLDNCMKC,372:VDLVKCLUK,142:QSKCKSLTDL,343:UKCUDLCVD,306:SKCKSLTDL,76:DLDNCMKC,201:NKCVDLCUD,366:OMDUCMDVCN,79:DDMCEDNCFC,247:OXDUCMDVCN,369:MDLDMCNKC,214:MDUCMDVCN,300:TKCKSLTDL,345:DLDMCNKC,109:FPEDLDNCMKC,145:SDLUKCLVK,310:TKCKTLSDL,270:IQJKCKSLTDL,267:KKTLJKSLIL,313:KCKTLSDL,280:TKVLTKULS,277:RTKVLTKULS,46:MDLDNCMKC,273:OXMDLDMCNKC,180:EAUDVCBFBLACBKAD|64:,95:N,348:M,227:CVD,384:FOE,125:PN,229:ON,216:MON,262:XON,360:VM,260:NN,388:MM,352:UM,61:NVM,328:WVM,97:PMON,195:UNVM,194:VWVM,359:VVM,249:OXON,381:OON,128:FPEN,315:CUDM,355:UUM,393:QONN,256:PNN,390:WMM,293:XNN,289:PPN,326:TVMM,224:UMM,59:UUMM,158:ROXNN,318:SVWMM,252:PPNN,295:XONN,285:RPPN,191:SUUM,163:SVWVM,322:TQOON,282:TXOON,161:QWVVM,130:ROXON,92:MPNN,219:NUMM|97:,128:P,216:O,260:ENF,381:HQG,229:NOM,158:RP,262:QP,249:OQP,295:XQP,293:PP,384:OO,95:GOHP,130:ROQP,61:UWPQP,360:WNOM,282:QXQP,393:QQP,161:HRGP,348:DMCO,227:WPQP,224:UWOO,289:RPP,390:SQPP,388:WOO,326:XPP,322:RRP,359:SQQP,256:PWPP,328:XQPP,191:TQXPP,285:RRPP,318:TRRP,195:VSXXQP,59:UUWOO,352:UDMCO,315:VXQQP,355:VSQQP,194:VXQPP,163:TQXQP,125:ORPP,252:OOQP|130:,161:R,249:Q,293:GPH,393:JSI,262:PQO,191:TR,295:SR,282:QSR,328:XSR,326:RR,381:QQ,128:IQJR,163:TQSR,95:FORPQE,229:WPQO,315:SXSR,390:SSR,194:JTIR,216:GOHQ,260:WRSR,256:MWNQQ,322:TRR,388:USRR,384:WQQ,359:XRR,355:TTR,227:USSR,289:RWRR,360:XSRR,59:VSXRR,318:TTRR,352:VTTR,195:VSXSR,61:UXXRR,224:UXSSR,348:UXSRR,158:QTRR,285:QQSR|163:,194:T,282:S,326:IRJ,390:LUK,295:RSQ,59:VT,328:UT,315:SUT,360:XUT,359:TT,393:SS,161:KSLT,195:VSUT,61:LVKT,128:HQTRSG,262:WRSQ,348:UXUT,388:UUT,249:IQJS,293:WTUT,224:VVT,289:OWPSS,355:VTT,384:XUUT,381:WSS,227:XTT,260:XXTT,322:TWTT,229:XUTT,352:VVTT,95:PXOXUT,256:DNCVVT,216:PXOUUT,191:SVTT,318:SSUT|58:,222:V,193:U,362:DMC,391:KTL,226:MVN,357:TUS,387:VV,329:UU,62:UMVN,354:VTUS,94:ENUMVF,258:XMVN,321:JSVTUI,324:WTUS,255:DNCV,160:KSLU,394:WKTL,230:XDMC,385:XVV,218:PXOVV,317:VWVV,382:XXVV,284:QWRUU,349:UXUU,263:WWUU,296:WUU,291:NXMVV,251:RXQXVV,288:RWQXXVV,127:OXPWWUU,351:MUNVV,197:TVSUU|46:,345:EVNUMF,343:ENVMUF,310:WENVMUF,211:XENVMUF,79:DFMEPFNEOC,76:CEDOMPCFDONP,178:JLCVDKCUDI,145:CVDSLTCUDSKT,43:ELVCUDKF,214:CMUMVNND,112:MFNGPHMENGOH,306:TWSENVMUF,201:DDNCFDMCEC,378:XENNXMWMF,109:EPPMFNOMENOF,244:MOOMPNPN,208:ECMUNVDF,333:ELNUMVKF,313:SWTENVMUF,175:ECLUKDLVKF,366:ENNXMWMF,247:MOMONPPN,339:EVNVMUUF,142:HSQTRGWENVMUF,336:CLDMVNCMUNKD,375:WENNWMXMF,240:PXOXENVMUF,303:TNUMTWSNVMTXSS,369:WENNXMWMF,300:NSNVWUMVXUTM,234:DFFNPMENOMEC,237:EDONPFOMPECF,270:NNWMROQNXMRPQM,280:QWRWENVMUF,277:WWENVMUF,372:ENNWMXMF,273:NNWMONXMPM,267:HQXQWRRGWENVMUF,204:ECUMVNDFEVNUMF|76:,240:DOMPNC,244:DMONPC,211:WDMONPC,277:XDMONPC,79:DGENFMHC,109:GMEPFNEOFH,43:ECNDUCMDVF,142:FOERGQFPERHQ,175:NCMLUKNDMLVK,208:FNPNOMME,280:QXRDMONPC,375:WDMMWNXNC,178:CNUDVNUCVMMD,214:DFNPMOEC,112:DFGPHEGOHC,237:DGMPNOHC,372:DMMWNXNC,273:RXQDMONPC,339:NVNVMUUM,247:DOMONPPC,343:NVVNUMUM,333:DEVMUCVNUDFC,267:QMPNQXRMONQWRR,145:KRTQSLXDMONPC,270:MRMOXPNOWPQN,369:XDMMWNXNC,336:ECKCVDLCUDDF,234:DFFAGBEAHBEC,345:UWVWDMONPC,378:XDMMXNWNC,300:MMXNSVTMWNSUTN,313:MMXNVMWNUN,366:DMMXNWNC,310:XXDMONPC,306:TXSXDMONPC,303:KRRIQJQLXDMONPC,201:DFPNOMECDOMPNC|79:,211:GPNOMH,214:GNPMOH,343:WGPNOMH,244:XGPNOMH,112:FHOGRHPGQE,109:EGFQOREHFQPR,247:EOMONPPF,145:OHPIRJOGPIQJ,339:VWUGPNOMH,234:FFPEHFOEGE,375:XGPPXOWOH,280:OQOQPRRP,240:GEOMPNFH,178:EUUNCMVNDMVF,43:DGMFNOMENPHC,142:GRROHPQOGPQH,277:OQQORPRP,345:UWVGPNOMH,378:GPPXOWOH,208:GNPNOMMH,333:PUPNWMONXMVO,175:JUSVTIWGPNOMH,372:WGNENFMMH,273:RXQXGPNOMH,336:VPMOVWUPNOVXUU,366:WGPPXOWOH,267:FHHPROGPQOGE,270:GFQPRHQORGEH,303:PPWOTQSPXOTRSO,369:GNENFMMH,313:SWTWGPNOMH,310:WWGPNOMH,306:PPWOQPXORO,300:JSXSWTTIWGPNOMH,237:GNNEMFMHGPNOMH|109:,273:FQORPE,277:FOQPRE,244:WFOQPRE,310:XFOQPRE,112:FIGPHOJE,142:IOGRHPGQHJ,175:HQGTISHRGTJS,313:SXTFOQPRE,372:WFOOWPXPE,240:HPRPQOOG,43:DPMFNPMENOOC,247:FHPROQGE,145:FHIRJGIQJE,270:FIORPQJE,369:FOOWPXPE,306:TXSFOQPRE,208:PNPNOMMO,280:FQOQPRRE,333:OOXPUNVOWPUMVP,300:SORPSXTOQPSWTT,178:CTVSUDXFOQPRE,303:OTOQXRPQWRSP,366:XFOOWPXPE,267:FHHAIBGAJBGE,211:PNNPMOMO,375:XFOOXPWPE,345:OOXPNOWPMP,378:FOOXPWPE,343:XXFOQPRE,339:VXUXFOQPRE,214:MWNWFOQPRE,336:CTTKSLSDXFOQPRE,234:FHRPQOGEFQORPE|112:,244:IRPQOJ,247:IPROQJ,211:WIRPQOJ,277:XIRPQOJ,145:HJQITJRISG,142:GIHSQTGJHSRT,280:GQOQPRRH,178:QJRKTLQIRKSL,208:NWMIRPQOJ,267:HHRGJHQGIG,372:XIRRXQWQJ,313:QSQSRTTR,273:IGQORPHJ,175:ITTQJRSQIRSJ,310:QSSQTRTR,375:IRRXQWQJ,240:IPRPQOOJ,43:LMUNVKWIRPQOJ,214:MWNIRPQOJ,369:WIPGPHOOJ,306:TXSXIRPQOJ,378:WIRRXQWQJ,300:HJJRTQIRSQIG,303:IHSRTJSQTIGJ,336:RRWQVSURXQVTUQ,345:UWVWIRPQOJ,366:IPGPHOOJ,343:WWIRPQOJ,339:RRWQSRXQTQ,333:LMMDNCNKWIRPQOJ,270:IPPGOHOJIRPQOJ|142:,306:HSQTRG,310:HQSRTG,277:WHQSRTG,343:XHQSRTG,145:HKIRJQLG,175:CKJSILJTID,43:JSIVKUJTIVLU,345:UXVHQSRTG,369:WHQQWRXRG,273:JRTRSQQI,178:CJSIKJTILD,280:HJRTQSIG,303:HKQTRSLG,366:HQQWRXRG,339:VXUHQSRTG,240:RPRPQOOQ,313:HSQSRTTG,333:UQTRUXVQSRUWVV,336:QVQSXTRSWTUR,378:XHQQWRXRG,300:HJJAKBIALBIG,244:RPPROQOQ,372:XHQQXRWRG,214:QQXRPQWROR,375:HQQXRWRG,211:XXHQSRTG,208:NXMXHQSRTG,247:OWPWHQSRTG,267:HJTRSQIGHSQTRG|145:,277:KTRSQL,280:KRTQSL,244:WKTRSQL,310:XKTRSQL,313:ISQSRTTJ,178:JLSKVLTKUI,175:IKJUSVILJUTV,240:PWOKTRSQL,300:JJTILJSIKI,369:XKTTXSWSL,43:KVVSLTUSKTUL,345:SUSUTVVT,306:KISQTRJL,343:SUUSVTVT,372:KTTXSWSL,273:KRTRSQQL,333:CKKTLIKSLJLD,366:WKRIRJQQL,339:VXUXKTRSQL,375:WKTTXSWSL,247:OWPKTRSQL,336:CKJAKBIALBLD,214:MWNWKTRSQL,378:KRIRJQQL,211:WWKTRSQL,208:TTWSUTXSVS,303:KRRIQJQLKTRSQL|175:,339:JUSVTI,343:JSUTVI,310:WJSUTVI,211:XJSUTVI,178:CJKTLSID,43:CSKVLTKULD,214:MXNJSUTVI,366:WJSSWTXTI,306:LTVTUSSK,336:CJSVTUID,273:TRTRSQQS,313:CJLUKVID,378:JSSWTXTI,345:JUSUTVVI,208:NXMJSUTVI,375:XJSSWTXTI,333:JLBLACBKADKI,277:TRRTQSQS,369:XJSSXTWTI,240:PXOXJSUTVI,247:SSXTRSWTQT,372:JSSXTWTI,244:XXJSUTVI,280:QWRWJSUTVI,300:CJULVKIDJUSVTI|178:,310:CVTUSD,313:CTVSUD,277:WCVTUSD,343:XCVTUSD,273:RWQCVTUSD,333:CKCUDLCVDD,345:KUSUTVVL,366:XCVVXUWUD,43:CUBLACBKADVD,214:UMUMVNNV,339:CKUSVTLD,211:UMMUNVNV,369:CVVXUWUD,306:CTVTUSSD,378:WCTKTLSSD,208:NXMXCVTUSD,372:WCVVXUWUD,280:QWRCVTUSD,240:VVWUMVXUNU,247:OWPWCVTUSD,375:CTKTLSSD,244:WWCVTUSD,336:CTTKSLSDCVTUSD|43:,211:LUMVNK,208:LMUNVK,343:WLUMVNK,244:XLUMVNK,247:OXPLUMVNK,378:WLUUWVXVK,339:DVNVMUUC,375:LUUWVXVK,345:LDVNUMCK,306:VTVTUSSU,214:LMUMVNNK,240:PXOLUMVNK,372:XLUUWVXVK,310:VTTVSUSU,366:XLMDMCNNK,369:LMDMCNNK,273:RXQXLUMVNK,280:UUXVTUWVSV,277:XXLUMVNK,313:SWTWLUMVNK,333:LMMDNCNKLUMVNK|94:,291:MXN,230:MWN,258:PXO,362:PWO,263:XMWN,226:WPXO,394:MPQORN,296:XXMWN,127:MRWQXN,288:MWRXQN,391:MVMUNN,251:RWQXMWN,222:UXVWPXO,62:PUXVWO,349:PXUWVO,357:WWPXO,382:NXMPWO,387:NWMMXN,317:SWTPWO,354:VXUXMXN,385:XNWMMXN,284:QWRWPWO,321:TXSMXN,160:TWSXMXN,329:WPWO,324:XMXN,193:SXTWPWO,255:MXNPXO,218:PWOMWN|127:,324:OXP,263:OWP,291:RXQ,230:RWQ,296:XOWP,258:WRXQ,226:WWRXQ,387:NWRXQM,391:ORSQTP,329:XXOWP,160:OTWSXP,321:OWTXSP,284:TWSXOWP,394:QXRRWQ,382:XQWROXP,317:SWTWRWQ,354:VXUOXP,362:WRWQ,193:VWUXOXP,357:XOXP,385:QWROXP,62:UXVWRWQ,349:UWVRWQ,222:NXMXOXP,288:OXPRXQ,251:RWQOWP|160:,357:QXR,296:QWR,324:TXS,263:TWS,329:XQWR,291:WTXS,258:WWTXS,385:PWTXSO,387:QTUSVR,362:XXQWR,193:QVWUXR,354:QWVXUR,317:VWUXQWR,391:SXTTWS,349:UWVWTWS,394:XSWTQXR,222:NXMQXR,62:NWMXQXR,230:WTWS,226:XQXR,382:SWTQXR,321:QXRTXS,284:TWSQWR|193:,226:SXT,329:SWT,357:VXU,296:VWU,362:XSWT,324:WVXU,387:UXVVWU,349:NWMXSWT,385:MXSWTN,230:XXSWT,222:NSXTWM,62:NXSWTM,291:WWVXU,382:RWVXUQ,391:XUWVSXT,258:XSXT,263:WVWU,394:UWVSXT,354:SXTVXU,317:VWUSWT|61:,227:NXM,328:NWM,260:UXV,360:UWV,359:WNXM,229:XUWV,381:NONPMM,393:TWNXMS,326:WWNXM,262:XXUWV,295:WNWM,390:XUWVNXM,293:XUXV,384:MVNUNWM,388:UXVWNWM,224:UXVNXM,348:NWMUWV|214:,211:OWPMOXPN,343:MOWPNOXP,247:MOXPNOWP,366:EOFNEPFM,345:PNWMONXM,378:PNXMONWM,369:MOXUWVPN,306:PNQXROQWRPMO,339:MOVWUNVXUMPN,244:PNWRXQMO,310:WMOWPNOXP,375:XPNXMONWM,372:MOMVNUPN,280:MTMWVXNWUXSN,313:PSPXQWOXRWTO,273:NOONPCEDOMPCFDPM,208:ONXPWFNEXOWFMEMP,277:PNPQORMO,240:MOUXVWPNOWPMOXPN|247:,244:QWROQXRP,211:OQWRPQXR,280:OQXRPQWR,378:GQHPGRHO,375:RPXOQPWO,208:NVMOXPNOWPUM,366:OQXMWNRP,339:RPSXTQSWTROQ,277:RPWTXSOQ,372:XRPXOQPWO,343:WOQWRPQXR,369:OQONPMRP,313:OVOWNXPWMXUP,306:PQQPREGFQOREHFRO,310:RPRSQTOQ,345:RURXSWQXTWVQ,273:OQMXNWRPQWROQXRP|280:,277:SWTQSXTR,244:QSWTRSXT,313:QSXTRSWT,375:ISJRITJQ,372:TRXQSRWQ,208:TRUXVSUWVTQS,378:QSXOWPTR,310:TRWVXUQS,211:WQSWTRSXT,369:XTRXQSRWQ,345:NQXOWNXPWMRM,366:QSQPROTR,339:RSSRTGIHSQTGJHTQ,343:TRTUSVQS,306:QSOXPWTRSWTQSXTR|313:,345:VWUNVXUM,369:NVWUMVXU,310:UWVSUXVT,277:SUWVTUXV,372:KULTKVLS,375:SUXQWRVT,343:VTWNXMSU,244:WSUWVTUXV,366:XNVWUMVXU,208:MVDVCXNWDUCXMWUN,378:SUSRTQVT,211:VTVMUNSU,339:VTMVNUSUNVWUMVXU|208:,372:DVCMDUCN,211:MDVCNDUC,244:NVXUMVWU,375:UMWNVMXN,343:UMXSWTNV,369:NVWPXOUM,378:WUMWNVMXN,277:XNVXUMVWU,366:NVNOMPUM,310:UMUTVSNV,345:UMSXTWNVDVCMDUCN|211:,244:X,343:W,372:MWUXVN,375:MUWVXN,366:NXPWOM,378:NPXOWM,277:XX,310:WW,369:NPXOWMX|244:,378:PXRWQO,375:PRXQWO,277:SQWRXT,372:OWWMXNXP,310:PRRSQTQO,343:PRRXSWQXTWQO,366:SWQXRTPXRWQO|277:,375:RXTWSQ,372:RTXSWQ,310:USWTXV,343:RTTUSVSQ,378:UWSXTVRXTWSQ|310:,375:UTUSVVWNWMXX|343:|229:,227:USVMUTVN,359:MUSVNUTV,295:MUTVNUSV,390:MXTWNXSW,326:PQONPROM,262:PRONPQOM,381:WQXNWRXM,360:MUNOMVNP,328:PRSQORTQ,393:PRTQORSQ,293:MTUSRTVSQN,388:PRTUSQTVSO,260:OMUNPMVNUSVMUTVN,384:XTWMXSWNMUSVNUTV|262:,388:ONPQOMPR,393:QONPROMP,360:RTUSQTVS,390:RTVSQTUS,359:RWUXQWVX,295:SQORTQPR,328:NOMVNPMU,326:OMUTVNUSVP,227:NOMPQONPRM,381:TUSRTVSQONPQOMPR,293:QONPROMPRTUSQTVS|295:,390:VNUTVMUS,388:TVNUSVMU,227:TWMXSWNX,328:USQTVSRT,360:NQPRSQORTM,359:QNOMVNPMUR,393:SQTUSRTVVNUTVMUS,326:WMXTWNXSTVNUSVMU|328:,359:VNPMUNOMMUSVNUTV,390:MUSVNUTVXTWMXSWN|226:",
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

