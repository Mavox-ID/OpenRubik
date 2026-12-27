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

  function buildHeli(curvy) {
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
        return mul(add(n, add(mul(as[f], ta), mul(bs[f], tb))), sc);
      }
      const ee = 0.38;
      [1, -1].forEach(function (su) {
        [1, -1].forEach(function (sv) {
          const parts = curvy
            ? [
                [p3(su, ee * sv), p3(su, sv), p3(ee * su, sv)],
                [p3(0, 0), p3(su * (1 - ee), 0), p3(su, ee * sv), p3(ee * su, sv), p3(0, sv * (1 - ee))],
              ]
            : [
                [p3(su, 0), p3(su, sv), p3(0, sv)],
                [p3(0, 0), p3(su, 0), p3(0, sv)],
              ];
          parts.forEach(function (full, k) {
            stickers.push({ face: f, full: full, centre: centroid(full), normal: n, piece: k, corner: k === 0 });
          });
        });
      });
      if (curvy)
        [1, -1].forEach(function (su) {
          stickers.push({
            face: f,
            full: [p3(su, -ee), p3(su, ee), p3(su * (1 - ee), 0)],
            centre: centroid([p3(su, -ee), p3(su, ee), p3(su * (1 - ee), 0)]),
            normal: n,
            piece: 2,
            corner: false,
            edge: true,
          });
          stickers.push({
            face: f,
            full: [p3(-ee, su), p3(ee, su), p3(0, su * (1 - ee))],
            centre: centroid([p3(-ee, su), p3(ee, su), p3(0, su * (1 - ee))]),
            normal: n,
            piece: 2,
            corner: false,
            edge: true,
          });
        });
    });
    stickers.forEach(function (s) {
      s.poly = shrink(s.full, 0.9);
    });
    const pri = { U: 0, D: 1, F: 2, B: 3, R: 4, L: 5 },
      moves = [];
    for (let i = 0; i < 3; i++)
      for (let j = i + 1; j < 3; j++)
        [1, -1].forEach(function (si) {
          [1, -1].forEach(function (sj) {
            const a = [0, 0, 0];
            a[i] = si;
            a[j] = sj;
            const letters = [];
            if (a[1]) letters.push(a[1] > 0 ? "U" : "D");
            if (a[2]) letters.push(a[2] > 0 ? "F" : "B");
            if (a[0]) letters.push(a[0] > 0 ? "R" : "L");
            letters.sort(function (x, y) {
              return pri[x] - pri[y];
            });
            const members = [];
            stickers.forEach(function (s, q) {
              if (dot(mul(s.centre, 1 / sc), a) > 1 + 1e-6) members.push(q);
            });
            moves.push({ name: letters.join(""), axis: unit(a), angle: Math.PI, members: members, tip: false, vertex: unit(a), half: true });
          });
        });
    const order = ["UF", "UB", "UR", "UL", "DF", "DB", "DR", "DL", "FR", "FL", "BR", "BL"];
    moves.sort(function (x, y) {
      return order.indexOf(x.name) - order.indexOf(y.name);
    });
    return { kind: curvy ? "curvy" : "heli", colorCount: 6, faces: names, stickers: stickers, moves: moves, net: null };
  }
  const HLKS = {};
  function hl(kind) {
    return HLKS[kind] || (HLKS[kind] = {});
  }
  function heliModel(kind) {
    const HLK = hl(kind);
    if (HLK.m) return HLK.m;
    const d = get(kind),
      N = d.stickers.length,
      names = d.moves.map(function (m) {
        return m.name;
      }),
      P = names.map(function (nm) {
        return Uint8Array.from(d.perms[nm]);
      });
    const cor = [],
      cen = [],
      cidx = new Int16Array(N).fill(-1);
    d.stickers.forEach(function (s, i) {
      if (s.corner) {
        cidx[i] = cor.length;
        cor.push(i);
      } else if (!s.edge) cen.push(i);
    });
    const ring = new Int16Array(N).fill(-1);
    let nr = 0;
    cen.forEach(function (s) {
      if (ring[s] >= 0) return;
      ring[s] = nr;
      const q = [s];
      while (q.length) {
        const x = q.pop();
        P.forEach(function (p) {
          const y = p[x];
          if (!d.stickers[y].corner && !d.stickers[y].edge && ring[y] < 0) {
            ring[y] = nr;
            q.push(y);
          }
        });
      }
      nr++;
    });
    const cp = P.map(function (p) {
      const r = new Uint8Array(cor.length);
      cor.forEach(function (s, i) {
        r[i] = cidx[p[s]];
      });
      return r;
    });
    return (HLK.m = { d: d, N: N, names: names, P: P, cor: cor, cen: cen, cidx: cidx, ring: ring, nr: nr, cp: cp });
  }
  function heliMul(a, b) {
    const r = new Uint8Array(a.length);
    for (let i = 0; i < a.length; i++) r[i] = b[a[i]];
    return r;
  }
  function heliInv(a) {
    const r = new Uint8Array(a.length);
    for (let i = 0; i < a.length; i++) r[a[i]] = i;
    return r;
  }
  function heliKernel(kind) {
    const HLK = hl(kind);
    if (HLK.k) return HLK.k;
    const M = heliModel(kind),
      N = M.N,
      id = Uint8Array.from(Array.from({ length: N }, function (_, i) {
        return i;
      })),
      seen = new Map(),
      cornerKey = function (p) {
        let s = "";
        for (let i = 0; i < M.cor.length; i++) s += String.fromCharCode(48 + p[M.cor[i]]);
        return s;
      },
      found = new Map();
    seen.set(cornerKey(id), [{ p: id, w: [] }]);
    let fr = [{ p: id, w: [] }];
    for (let dp = 1; dp <= 4; dp++) {
      const nx = [];
      fr.forEach(function (it) {
        for (let x = 0; x < M.P.length; x++) {
          if (it.w.length && it.w[it.w.length - 1] === x) continue;
          const p = heliMul(it.p, M.P[x]),
            w = it.w.concat([x]),
            k = cornerKey(p),
            lst = seen.get(k);
          if (lst) {
            lst.forEach(function (o) {
              const e = heliMul(p, heliInv(o.p));
              let sup = 0;
              for (let i = 0; i < N; i++) if (e[i] !== i && !M.d.stickers[i].edge) sup++;
              if (sup !== 3 && sup !== 4) return;
              const word = w.concat(o.w.slice().reverse()),
                kk = e.join();
              if (!found.has(kk) || found.get(kk).w.length > word.length) found.set(kk, { e: e, w: word, s: sup });
            });
            lst.push({ p: p, w: w });
          } else seen.set(k, [{ p: p, w: w }]);
          nx.push({ p: p, w: w });
        }
      });
      fr = nx;
    }
    const queue = [];
    found.forEach(function (v) {
      if (v.s === 3) queue.push(v);
    });
    for (let q = 0; q < queue.length; q++) {
      const it = queue[q];
      for (let x = 0; x < M.P.length; x++) {
        const e = heliMul(heliMul(M.P[x], it.e), M.P[x]),
          kk = e.join(),
          word = [x].concat(it.w, [x]);
        if (!found.has(kk)) {
          const v = { e: e, w: word, s: 3 };
          found.set(kk, v);
          queue.push(v);
        } else if (found.get(kk).w.length > word.length) found.get(kk).w = word;
      }
    }
    const cyc = new Map(),
      ds = {};
    function addCyc(e, w) {
      for (let a = 0; a < N; a++) {
        if (e[a] === a || M.d.stickers[a].edge) continue;
        const b = e[a],
          c = e[b];
        cyc.set(a + "," + b + "," + c, { e: e, w: w });
      }
    }
    found.forEach(function (v) {
      if (v.s === 3) {
        addCyc(v.e, v.w);
        addCyc(heliInv(v.e), v.w.slice().reverse());
      } else {
        const mv = [];
        for (let i = 0; i < N; i++) if (v.e[i] !== i && i < v.e[i] && !M.d.stickers[i].edge) mv.push(i);
        if (mv.length !== 2 || v.e[v.e[mv[0]]] !== mv[0] || v.e[v.e[mv[1]]] !== mv[1]) return;
        const r1 = M.ring[mv[0]],
          r2 = M.ring[mv[1]];
        if (r1 === r2) return;
        const key = Math.min(r1, r2) + "," + Math.max(r1, r2);
        if (!ds[key] || ds[key].w.length > v.w.length) ds[key] = { e: v.e, w: v.w, a: mv[0], b: mv[1] };
      }
    });
    return (HLK.k = { cyc: cyc, ds: ds });
  }
  function heliCorners(kind) {
    const HLK = hl(kind);
    if (HLK.c) return HLK.c;
    const M = heliModel(kind),
      n = M.cor.length,
      locOf = new Int8Array(M.N).fill(-1),
      axisOf = new Int8Array(M.N).fill(-1);
    M.cor.forEach(function (s) {
      const c = M.d.stickers[s].centre;
      locOf[s] = (c[0] > 0 ? 1 : 0) + (c[1] > 0 ? 2 : 0) + (c[2] > 0 ? 4 : 0);
      const nm = M.d.stickers[s].normal;
      axisOf[s] = nm[0] ? 0 : nm[1] ? 1 : 2;
    });
    const mapL = M.P.map(function (p) {
      const r = new Int8Array(8);
      M.cor.forEach(function (s) {
        r[locOf[s]] = locOf[p[s]];
      });
      return r;
    });
    const home = M.cor.map(function (s) {
      return M.d.home[s];
    });
    const triple = {};
    for (let L = 0; L < 8; L++)
      triple[
        M.cor
          .filter(function (s) {
            return locOf[s] === L;
          })
          .map(function (s) {
            return M.d.home[s];
          })
          .sort()
          .join(",")
      ] = L;
    const refCol = [];
    for (let L = 0; L < 8; L++)
      M.cor.forEach(function (s) {
        if (locOf[s] === L && axisOf[s] === 1) refCol[L] = M.d.home[s];
      });
    const back = new Map();
    const idp = [0, 1, 2, 3, 4, 5, 6, 7];
    back.set(idp.join(""), { to: null, x: -1 });
    let fr = [idp];
    while (fr.length) {
      const nx = [];
      fr.forEach(function (p) {
        const kp = p.join("");
        for (let x = 0; x < M.P.length; x++) {
          const t = new Array(8);
          for (let L = 0; L < 8; L++) t[mapL[x][L]] = p[L];
          const kt = t.join("");
          if (back.has(kt)) continue;
          back.set(kt, { to: kp, x: x });
          nx.push(t);
        }
      });
      fr = nx;
    }
    function posOf(cs) {
      const p = new Array(8);
      for (let L = 0; L < 8; L++) {
        const k = M.cor
          .map(function (s, i) {
            return locOf[s] === L ? cs[i] : -1;
          })
          .filter(function (v) {
            return v >= 0;
          })
          .sort()
          .join(",");
        if (triple[k] === undefined) return null;
        p[L] = triple[k];
      }
      return p;
    }
    function oriKey(cs) {
      const p = posOf(cs);
      if (!p) return null;
      let k = "";
      for (let L = 0; L < 8; L++) {
        let ax = -1;
        M.cor.forEach(function (s, i) {
          if (locOf[s] === L && cs[i] === refCol[p[L]]) ax = axisOf[s];
        });
        k += ax;
      }
      return k;
    }
    return (HLK.c = { n: n, back: back, posOf: posOf, oriKey: oriKey, locOf: locOf, home: home });
  }
  function heliOri(kind) {
    const HLK = hl(kind);
    if (HLK.o) return HLK.o;
    const M = heliModel(kind),
      C = heliCorners(kind),
      N = M.N,
      id = Uint8Array.from(
        Array.from({ length: N }, function (_, i) {
          return i;
        })
      ),
      seen = new Map(),
      lib = new Map();
    const pkey = function (p) {
      const r = new Array(8);
      M.cor.forEach(function (s) {
        r[C.locOf[s]] = C.locOf[p[s]];
      });
      return r.join("");
    };
    seen.set(pkey(id), [{ p: id, w: [] }]);
    let fr = [{ p: id, w: [] }];
    function addEn(e, w) {
      let same = true;
      for (let i = 0; i < M.cor.length; i++) if (e[M.cor[i]] !== M.cor[i]) same = false;
      if (same) return;
      const kk = M.cor
        .map(function (s) {
          return e[s];
        })
        .join();
      if (!lib.has(kk) || lib.get(kk).w.length > w.length) lib.set(kk, { e: e, w: w });
    }
    for (let dp = 1; dp <= 4; dp++) {
      const nx = [];
      fr.forEach(function (it) {
        for (let x = 0; x < M.P.length; x++) {
          if (it.w.length && it.w[it.w.length - 1] === x) continue;
          const p = heliMul(it.p, M.P[x]),
            w = it.w.concat([x]),
            k = pkey(p),
            lst = seen.get(k);
          if (lst) {
            lst.forEach(function (o) {
              addEn(heliMul(p, heliInv(o.p)), w.concat(o.w.slice().reverse()));
            });
            lst.push({ p: p, w: w });
          } else seen.set(k, [{ p: p, w: w }]);
          nx.push({ p: p, w: w });
        }
      });
      fr = nx;
    }
    const arr = [];
    lib.forEach(function (v) {
      arr.push(v);
    });
    return (HLK.o = arr);
  }
  function curvyEdges() {
    const HLK = hl("curvy");
    if (HLK.ed) return HLK.ed;
    const M = heliModel("curvy"),
      N = M.N,
      G = M.P.length,
      isE = new Uint8Array(N);
    M.d.stickers.forEach(function (s, i) {
      if (s.edge) isE[i] = 1;
    });
    const seen = new Uint8Array(N),
      best = new Map(),
      word = [];
    function gcd(a, b) {
      while (b) {
        const t = a % b;
        a = b;
        b = t;
      }
      return a;
    }
    function ord(p) {
      seen.fill(0);
      let l = 1;
      for (let i = 0; i < N; i++) {
        if (isE[i] || seen[i]) continue;
        let c = 0,
          x = i;
        while (!seen[x]) {
          seen[x] = 1;
          x = p[x];
          c++;
        }
        l = (l / gcd(l, c)) * c;
        if (l > 45) return l;
      }
      return l;
    }
    function rec(perm, mask, last) {
      if (word.length && mask) {
        const k = ord(perm);
        if (k % 2 === 1 && k > 1 && k <= 45) {
          const len = k * word.length,
            cur = best.get(mask);
          if (!cur || cur.len > len) best.set(mask, { len: len, k: k, w: word.slice() });
        }
      }
      if (word.length === 6) return;
      for (let m = 0; m < G; m++) {
        if (m === last) continue;
        const p = M.P[m],
          o = new Uint8Array(N);
        for (let i = 0; i < N; i++) o[i] = p[perm[i]];
        word.push(m);
        rec(o, mask ^ (1 << m), m);
        word.pop();
      }
    }
    const idp = new Uint8Array(N);
    for (let i = 0; i < N; i++) idp[i] = i;
    rec(idp, 0, -1);
    const lib = [];
    best.forEach(function (v, mk) {
      let w = [];
      for (let t = 0; t < v.k; t++) w = w.concat(v.w);
      lib.push({ mask: mk, w: w });
    });
    const dist = new Array(4096).fill(Infinity),
      from = new Array(4096).fill(null),
      done = new Array(4096).fill(false);
    dist[0] = 0;
    for (let it = 0; it < 4096; it++) {
      let u = -1;
      for (let x = 0; x < 4096; x++) if (!done[x] && dist[x] < Infinity && (u < 0 || dist[x] < dist[u])) u = x;
      if (u < 0) break;
      done[u] = true;
      for (let j = 0; j < lib.length; j++) {
        const v = u ^ lib[j].mask,
          nd = dist[u] + lib[j].w.length;
        if (nd < dist[v]) {
          dist[v] = nd;
          from[v] = { u: u, j: j };
        }
      }
    }
    const pairs = [];
    for (let m = 0; m < G; m++) {
      const pr = [];
      for (let i = 0; i < N; i++) if (isE[i] && M.P[m][i] !== i) pr.push(i);
      pairs.push(pr);
    }
    return (HLK.ed = { lib: lib, from: from, dist: dist, pairs: pairs });
  }
  function heliSolve(kind, state) {
    const M = heliModel(kind),
      N = M.N,
      d = M.d,
      bad = { ok: false, error: "This position can not be solved. Check the colours." },
      C = heliCorners(kind),
      word = [];
    const cnt = {};
    state.forEach(function (c) {
      cnt[c] = (cnt[c] || 0) + 1;
    });
    const need = {};
    d.home.forEach(function (c) {
      need[c] = (need[c] || 0) + 1;
    });
    for (let c = 0; c < 6; c++) if (cnt[c] !== need[c]) return bad;
    let cs = M.cor.map(function (s) {
      return state[s];
    });
    const p0 = C.posOf(cs);
    if (!p0) return bad;
    let at = p0.join("");
    while (C.back.has(at) && C.back.get(at).to !== null) {
      word.push(C.back.get(at).x);
      at = C.back.get(at).to;
    }
    let st = state.slice();
    word.forEach(function (x) {
      const o = st.slice(),
        p = M.P[x];
      for (let i = 0; i < N; i++) o[p[i]] = st[i];
      st = o;
    });
    const lib = heliOri(kind);
    function corn(s) {
      return M.cor.map(function (q) {
        return s[q];
      });
    }
    const goal = "11111111";
    let k0 = C.oriKey(corn(st));
    if (k0 === null) return bad;
    if (k0 !== goal) {
      const prev = new Map();
      prev.set(k0, null);
      let fr = [st];
      let found = false;
      while (fr.length && !found) {
        const nx = [];
        for (let q = 0; q < fr.length && !found; q++) {
          const cur = fr[q],
            kc = C.oriKey(corn(cur));
          for (let j = 0; j < lib.length; j++) {
            const e = lib[j].e,
              o = cur.slice();
            for (let i = 0; i < N; i++) o[e[i]] = cur[i];
            const kn = C.oriKey(corn(o));
            if (prev.has(kn)) continue;
            prev.set(kn, { from: kc, j: j });
            nx.push(o);
            if (kn === goal) {
              found = true;
              st = o;
              break;
            }
          }
        }
        fr = nx;
      }
      if (!found) return bad;
      const ms = [];
      let kk = goal;
      while (prev.get(kk)) {
        ms.push(prev.get(kk).j);
        kk = prev.get(kk).from;
      }
      ms.reverse().forEach(function (j) {
        lib[j].w.forEach(function (x) {
          word.push(x);
        });
      });
    }
    function put(en) {
      const o = st.slice();
      for (let i = 0; i < N; i++) o[en.e[i]] = st[i];
      st = o;
      en.w.forEach(function (x) {
        word.push(x);
      });
    }
    for (let i = 0; i < M.cor.length; i++) if (st[M.cor[i]] !== d.home[M.cor[i]]) return bad;
    const K = heliKernel(kind),
      rings = [];
    for (let r = 0; r < M.nr; r++) rings.push([]);
    M.cen.forEach(function (s) {
      rings[M.ring[s]].push(s);
    });
    function parity(r) {
      const sl = rings[r],
        tgt = {};
      sl.forEach(function (s) {
        tgt[s] = -1;
      });
      for (let a = 0; a < sl.length; a++) {
        const t = sl.filter(function (u) {
          return d.home[u] === st[sl[a]];
        })[0];
        if (t === undefined) return -1;
        tgt[sl[a]] = t;
      }
      let par = 0;
      const sn = {};
      sl.forEach(function (s) {
        if (sn[s]) return;
        let x = s,
          c = 0;
        while (!sn[x]) {
          sn[x] = 1;
          x = tgt[x];
          c++;
        }
        par += c - 1;
      });
      return par % 2;
    }
    for (let guard = 0; guard < 8; guard++) {
      const odd = [];
      for (let r = 0; r < M.nr; r++) {
        const p = parity(r);
        if (p < 0) return bad;
        if (p) odd.push(r);
      }
      if (odd.length < 2) {
        if (odd.length === 1) return bad;
        break;
      }
      const e = K.ds[Math.min(odd[0], odd[1]) + "," + Math.max(odd[0], odd[1])];
      if (!e) return bad;
      put(e);
    }
    for (let r = 0; r < M.nr; r++) {
      const sl = rings[r];
      for (let guard = 0; guard < 12; guard++) {
        const s = sl.filter(function (u) {
          return st[u] !== d.home[u];
        })[0];
        if (s === undefined) break;
        const t = sl.filter(function (u) {
          return st[u] === d.home[s];
        })[0];
        let best = null;
        const cands = sl.filter(function (u) {
          return u !== s && u !== t;
        });
        cands.sort(function (a, b) {
          return (st[b] !== d.home[b] ? 1 : 0) - (st[a] !== d.home[a] ? 1 : 0);
        });
        for (let q = 0; q < cands.length && !best; q++) best = K.cyc.get(t + "," + s + "," + cands[q]);
        if (!best) return bad;
        put(best);
      }
    }
    if (kind === "curvy") {
      const ED = curvyEdges();
      let mask = 0;
      for (let m = 0; m < ED.pairs.length; m++) {
        const pr = ED.pairs[m];
        const a = pr[0],
          b = pr[1];
        if (st[a] === d.home[a] && st[b] === d.home[b]) continue;
        if (st[a] === d.home[b] && st[b] === d.home[a]) mask |= 1 << m;
        else return bad;
      }
      if (ED.dist[mask] === Infinity) return bad;
      let x = mask;
      while (x) {
        const f = ED.from[x],
          mw = ED.lib[f.j].w;
        mw.forEach(function (q) {
          const o = st.slice(),
            p = M.P[q];
          for (let i = 0; i < N; i++) o[p[i]] = st[i];
          st = o;
          word.push(q);
        });
        x = f.u;
      }
    }
    for (let i = 0; i < N; i++) if (st[i] !== d.home[i]) return bad;
    const moves = simplifyGen(
      word.map(function (x) {
        return M.names[x];
      }),
      2
    );
    const fin = apply(kind, state, moves);
    for (let i = 0; i < N; i++) if (fin[i] !== d.home[i]) return bad;
    return { ok: true, moves: moves };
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

