function createCubeEngine() {
  "use strict";
  const FACES = "URFDLB";
  const FACE_NORMALS = [
    [0, 1, 0],
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
    [-1, 0, 0],
    [0, 0, -1],
  ];
  const SUF = ["", "2", "'"];
  const AX = {
    U: [0, 1, 0],
    D: [0, -1, 0],
    R: [1, 0, 0],
    L: [-1, 0, 0],
    F: [0, 0, 1],
    B: [0, 0, -1],
    M: [-1, 0, 0],
    E: [0, -1, 0],
    S: [0, 0, 1],
    x: [1, 0, 0],
    y: [0, 1, 0],
    z: [0, 0, 1],
  };
  const GEO = {},
    PERM = {},
    INFO = {};
  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function geo(N) {
    if (GEO[N]) return GEO[N];
    const m = N - 1,
      n2 = N * N,
      pos = [],
      nor = [],
      fof = [],
      map = new Map();
    for (let f = 0; f < 6; f++)
      for (let r = 0; r < N; r++)
        for (let c = 0; c < N; c++) {
          let x, y, z;
          if (f === 0) {
            x = -m + 2 * c;
            y = m;
            z = -m + 2 * r;
          } else if (f === 1) {
            x = m;
            y = m - 2 * r;
            z = m - 2 * c;
          } else if (f === 2) {
            x = -m + 2 * c;
            y = m - 2 * r;
            z = m;
          } else if (f === 3) {
            x = -m + 2 * c;
            y = -m;
            z = m - 2 * r;
          } else if (f === 4) {
            x = -m;
            y = m - 2 * r;
            z = -m + 2 * c;
          } else {
            x = m - 2 * c;
            y = m - 2 * r;
            z = -m;
          }
          const i = f * n2 + r * N + c;
          pos[i] = [x, y, z];
          nor[i] = FACE_NORMALS[f];
          fof[i] = f;
          map.set(x + "," + y + "," + z + "|" + f, i);
        }
    return (GEO[N] = { N, n2, total: 6 * n2, pos, nor, fof, map });
  }
  function normalFace(v) {
    for (let f = 0; f < 6; f++) {
      const n = FACE_NORMALS[f];
      if (n[0] === v[0] && n[1] === v[1] && n[2] === v[2]) return f;
    }
    return -1;
  }
  function rotClockwise(v, k, q) {
    let x = v[0],
      y = v[1],
      z = v[2];
    for (let i = 0; i < q; i++) {
      const cx = k[1] * z - k[2] * y,
        cy = k[2] * x - k[0] * z,
        cz = k[0] * y - k[1] * x;
      const d = k[0] * x + k[1] * y + k[2] * z;
      x = -cx + k[0] * d;
      y = -cy + k[1] * d;
      z = -cz + k[2] * d;
    }
    return [x + 0, y + 0, z + 0];
  }
  function moveInfo(N, tok) {
    const key = N + "|" + tok;
    if (key in INFO) return INFO[key];
    let res = null;
    const mt = /^([UDRLFBudrlfbMESxyz])(2|')?$/.exec(tok);
    if (mt) {
      const L = mt[1],
        q = mt[2] === undefined ? 1 : mt[2] === "2" ? 2 : 3;
      let k = null,
        kind = "";
      if ("UDRLFB".indexOf(L) >= 0) {
        k = AX[L];
        kind = "face";
      } else if ("udrlfb".indexOf(L) >= 0) {
        if (N >= 3) {
          k = AX[L.toUpperCase()];
          kind = "wide";
        }
      } else if ("MES".indexOf(L) >= 0) {
        if (N % 2 === 1) {
          k = AX[L];
          kind = "slice";
        }
      } else {
        k = AX[L];
        kind = "all";
      }
      if (k) {
        const m = N - 1;
        const test =
          kind === "face"
            ? function (p) {
                return dot(p, k) === m;
              }
            : kind === "wide"
              ? function (p) {
                  return dot(p, k) >= m - 2;
                }
              : kind === "slice"
                ? function (p) {
                    return dot(p, k) === 0;
                  }
                : function () {
                    return true;
                  };
        res = { name: L + SUF[q - 1], k: k, q: q, kind: kind, test: test };
      }
    }
    if (!res) {
      const m2 = /^(\d+)([UDRLFB])(w)?(2|')?$/.exec(tok);
      if (m2) {
        const d = +m2[1],
          L = m2[2],
          w = !!m2[3],
          q = m2[4] === undefined ? 1 : m2[4] === "2" ? 2 : 3;
        if (d >= 2 && d <= N - 1) {
          const k = AX[L],
            lim = N - 1 - 2 * (d - 1);
          res = {
            name: d + L + (w ? "w" : "") + SUF[q - 1],
            k: k,
            q: q,
            kind: w ? "wide" : "layer",
            test: w
              ? function (p) {
                  return dot(p, k) >= lim;
                }
              : function (p) {
                  return dot(p, k) === lim;
                },
          };
        }
      }
    }
    INFO[key] = res;
    return res;
  }
  function movePerm(N, tok) {
    const info = moveInfo(N, tok);
    if (!info) throw new Error("Unknown move: " + tok);
    const key = N + "|" + info.name;
    if (PERM[key]) return PERM[key];
    const g = geo(N),
      dest = new Array(g.total);
    for (let i = 0; i < g.total; i++) {
      const p = g.pos[i];
      if (!info.test(p)) {
        dest[i] = i;
        continue;
      }
      const np = rotClockwise(p, info.k, info.q);
      const nf = normalFace(rotClockwise(g.nor[i], info.k, info.q));
      dest[i] = g.map.get(np[0] + "," + np[1] + "," + np[2] + "|" + nf);
    }
    return (PERM[key] = dest);
  }
  function applyPerm(s, dest) {
    const o = s.slice();
    for (let i = 0; i < dest.length; i++) o[dest[i]] = s[i];
    return o;
  }
  function applyMoves(N, s, moves) {
    for (const m of moves) s = applyPerm(s, movePerm(N, m));
    return s;
  }
  function solvedState(N) {
    const n2 = N * N,
      a = [];
    for (let i = 0; i < 6 * n2; i++) a.push((i / n2) | 0);
    return a;
  }
  function isSolvedState(N, s) {
    const n2 = N * N,
      seen = new Set();
    for (let f = 0; f < 6; f++) {
      const c = s[f * n2];
      if (c < 0 || seen.has(c)) return false;
      seen.add(c);
      for (let i = 1; i < n2; i++) if (s[f * n2 + i] !== c) return false;
    }
    return true;
  }
  function invertMove(n) {
    const l = n[n.length - 1];
    return l === "'" ? n.slice(0, -1) : l === "2" ? n : n + "'";
  }
  function invertAlg(a) {
    return a.slice().reverse().map(invertMove);
  }
  function parseAlg(N, str) {
    const toks = String(str)
      .replace(/[’‘`´]/g, "'")
      .replace(/[(),]/g, " ")
      .split(/\s+/)
      .filter(Boolean);
    const moves = [];
    for (const t of toks) {
      const t1 = t.replace(/2'|'2/, "2"),
        t2 = /^[URFDLB]w/.test(t1) ? t1[0].toLowerCase() + t1.slice(2) : t1,
        info = moveInfo(N, t2);
      if (!info) return { error: "Unknown move: " + t };
      moves.push(info.name);
    }
    return { moves: moves };
  }
  function nameOfId(m) {
    return FACES[(m / 3) | 0] + SUF[m % 3];
  }

  const CF = [
    [8, 9, 20],
    [6, 18, 38],
    [0, 36, 47],
    [2, 45, 11],
    [29, 26, 15],
    [27, 44, 24],
    [33, 53, 42],
    [35, 17, 51],
  ];
  const CC = [
    [0, 1, 2],
    [0, 2, 4],
    [0, 4, 5],
    [0, 5, 1],
    [3, 2, 1],
    [3, 4, 2],
    [3, 5, 4],
    [3, 1, 5],
  ];
  const EF = [
    [5, 10],
    [7, 19],
    [3, 37],
    [1, 46],
    [32, 16],
    [28, 25],
    [30, 43],
    [34, 52],
    [23, 12],
    [21, 41],
    [50, 39],
    [48, 14],
  ];
  const EC = [
    [0, 1],
    [0, 2],
    [0, 4],
    [0, 5],
    [3, 1],
    [3, 2],
    [3, 4],
    [3, 5],
    [2, 1],
    [2, 4],
    [5, 4],
    [5, 1],
  ];
  function idc() {
    return {
      cp: [0, 1, 2, 3, 4, 5, 6, 7],
      co: [0, 0, 0, 0, 0, 0, 0, 0],
      ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    };
  }
  function parity(a) {
    let p = 0;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[j] < a[i]) p ^= 1;
    return p;
  }
  function parseCorners(f) {
    const cp = [],
      co = [];
    for (let i = 0; i < 8; i++) {
      let ori = 0;
      for (; ori < 3; ori++) {
        const v = f[CF[i][ori]];
        if (v === 0 || v === 3) break;
      }
      if (ori === 3) return { err: "One of the corners has no white or yellow sticker." };
      const c0 = f[CF[i][ori]],
        c1 = f[CF[i][(ori + 1) % 3]],
        c2 = f[CF[i][(ori + 2) % 3]];
      let j = 0;
      for (; j < 8; j++) if (CC[j][0] === c0 && CC[j][1] === c1 && CC[j][2] === c2) break;
      if (j === 8) return { err: "One of the corners has an impossible color combination." };
      cp[i] = j;
      co[i] = ori;
    }
    if (new Set(cp).size !== 8) return { err: "Two corners came out identical. Check the colors." };
    let s = 0;
    for (const o of co) s += o;
    if (s % 3)
      return {
        err: "One corner is colored with the wrong twist: its colors go in the reverse order. Check the corners.",
        cp: cp,
        co: co,
        tw: s % 3,
      };
    return { cp: cp, co: co };
  }
  function toCubie(f) {
    const c = parseCorners(f);
    if (c.err) return c;
    const ep = [],
      eo = [];
    for (let i = 0; i < 12; i++) {
      let j = 0,
        ok = false;
      for (; j < 12; j++) {
        if (f[EF[i][0]] === EC[j][0] && f[EF[i][1]] === EC[j][1]) {
          ep[i] = j;
          eo[i] = 0;
          ok = true;
          break;
        }
        if (f[EF[i][0]] === EC[j][1] && f[EF[i][1]] === EC[j][0]) {
          ep[i] = j;
          eo[i] = 1;
          ok = true;
          break;
        }
      }
      if (!ok) return { err: "One of the edges has an impossible color combination." };
    }
    if (new Set(ep).size !== 12) return { err: "Two edges came out identical. Check the colors." };
    let s = 0;
    for (const o of eo) s += o;
    if (s % 2) return { err: "One edge is colored backwards: its two colors are swapped. Check the edges." };
    if (parity(c.cp) !== parity(ep))
      return { err: "Two corners or two edges are swapped (parity). Check whether two pieces got mixed up." };
    return { cp: c.cp, co: c.co, ep: ep, eo: eo };
  }
  function fromCubie(c) {
    const f = new Array(54);
    for (let k = 0; k < 6; k++) f[k * 9 + 4] = k;
    for (let i = 0; i < 8; i++) {
      const j = c.cp[i],
        o = c.co[i];
      for (let n = 0; n < 3; n++) f[CF[i][(n + o) % 3]] = CC[j][n];
    }
    for (let i = 0; i < 12; i++) {
      const j = c.ep[i],
        o = c.eo[i];
      for (let n = 0; n < 2; n++) f[EF[i][(n + o) % 2]] = EC[j][n];
    }
    return f;
  }
  function cmul(A, B) {
    const r = { cp: [], co: [], ep: [], eo: [] };
    for (let i = 0; i < 8; i++) {
      r.cp[i] = A.cp[B.cp[i]];
      r.co[i] = (A.co[B.cp[i]] + B.co[i]) % 3;
    }
    for (let i = 0; i < 12; i++) {
      r.ep[i] = A.ep[B.ep[i]];
      r.eo[i] = (A.eo[B.ep[i]] + B.eo[i]) & 1;
    }
    return r;
  }
  let MC = null;
  function getMoveCubes() {
    if (MC) return MC;
    MC = [];
    for (let f = 0; f < 6; f++) {
      let s = solvedState(3);
      const p = movePerm(3, FACES[f]);
      for (let q = 1; q <= 3; q++) {
        s = applyPerm(s, p);
        MC.push(toCubie(s));
      }
    }
    return MC;
  }
  function isSolvedCubie(c) {
    for (let i = 0; i < 8; i++) if (c.cp[i] !== i || c.co[i] !== 0) return false;
    for (let i = 0; i < 12; i++) if (c.ep[i] !== i || c.eo[i] !== 0) return false;
    return true;
  }
  function Cnk(n, k) {
    if (n < k) return 0;
    if (k > n / 2) k = n - k;
    let s = 1;
    for (let i = n, j = 1; i > n - k; i--, j++) {
      s *= i;
      s = (s / j) | 0;
    }
    return s;
  }
  function twistOf(c) {
    let t = 0;
    for (let i = 0; i < 7; i++) t = 3 * t + c.co[i];
    return t;
  }
  function setTwist(c, t) {
    let p = 0;
    for (let i = 6; i >= 0; i--) {
      c.co[i] = t % 3;
      p += c.co[i];
      t = (t / 3) | 0;
    }
    c.co[7] = (3 - (p % 3)) % 3;
  }
  function flipOf(c) {
    let t = 0;
    for (let i = 0; i < 11; i++) t = 2 * t + c.eo[i];
    return t;
  }
  function setFlip(c, t) {
    let p = 0;
    for (let i = 10; i >= 0; i--) {
      c.eo[i] = t & 1;
      p += c.eo[i];
      t >>= 1;
    }
    c.eo[11] = p & 1;
  }
  function sliceOf(c) {
    let a = 0,
      x = 0;
    for (let j = 11; j >= 0; j--)
      if (c.ep[j] >= 8) {
        a += Cnk(11 - j, x + 1);
        x++;
      }
    return a;
  }
  function permIndex(a) {
    const n = a.length;
    let r = 0;
    for (let i = 0; i < n; i++) {
      let c = 0;
      for (let j = i + 1; j < n; j++) if (a[j] < a[i]) c++;
      r = r * (n - i) + c;
    }
    return r;
  }
  function permFromIndex(r, n) {
    const d = new Array(n);
    for (let i = n - 1; i >= 0; i--) {
      const b = n - i;
      d[i] = r % b;
      r = (r / b) | 0;
    }
    const av = [];
    for (let i = 0; i < n; i++) av.push(i);
    const a = [];
    for (let i = 0; i < n; i++) a.push(av.splice(d[i], 1)[0]);
    return a;
  }
  function epFromSlice(pos) {
    const ep = [];
    let s = 8,
      o = 0;
    for (let i = 0; i < 12; i++) ep[i] = pos.indexOf(i) >= 0 ? s++ : o++;
    return ep;
  }
  function buildPrune(nA, nB, mvA, mvB, nm) {
    const size = nA * nB,
      d = new Int8Array(size).fill(-1);
    d[0] = 0;
    let depth = 0;
    for (;;) {
      let prog = 0;
      for (let i = 0; i < size; i++) {
        if (d[i] !== depth) continue;
        const a = (i / nB) | 0,
          b = i - a * nB;
        for (let m = 0; m < nm; m++) {
          const j = mvA[a * nm + m] * nB + mvB[b * nm + m];
          if (d[j] < 0) {
            d[j] = depth + 1;
            prog++;
          }
        }
      }
      if (!prog) break;
      depth++;
    }
    return d;
  }
  let T3 = null;
  const P2M = [0, 1, 2, 9, 10, 11, 4, 7, 13, 16];
  function initTables3() {
    if (T3) return T3;
    const mc = getMoveCubes();
    const tw = new Int16Array(2187 * 18),
      fl = new Int16Array(2048 * 18),
      sl = new Int16Array(495 * 18);
    for (let t = 0; t < 2187; t++) {
      const a = idc();
      setTwist(a, t);
      for (let m = 0; m < 18; m++) tw[t * 18 + m] = twistOf(cmul(a, mc[m]));
    }
    for (let t = 0; t < 2048; t++) {
      const a = idc();
      setFlip(a, t);
      for (let m = 0; m < 18; m++) fl[t * 18 + m] = flipOf(cmul(a, mc[m]));
    }
    const slicePos = new Array(495);
    for (let a = 0; a < 12; a++)
      for (let b = a + 1; b < 12; b++)
        for (let c = b + 1; c < 12; c++)
          for (let d = c + 1; d < 12; d++) {
            const p = [a, b, c, d];
            slicePos[sliceOf({ ep: epFromSlice(p) })] = p;
          }
    for (let s = 0; s < 495; s++) {
      const a = idc();
      a.ep = epFromSlice(slicePos[s]);
      for (let m = 0; m < 18; m++) sl[s * 18 + m] = sliceOf(cmul(a, mc[m]));
    }
    const cpM = new Uint16Array(40320 * 10),
      epM = new Uint16Array(40320 * 10),
      slM = new Uint16Array(24 * 10);
    for (let i = 0; i < 40320; i++) {
      const a = permFromIndex(i, 8);
      const c1 = idc();
      c1.cp = a;
      const c2 = idc();
      c2.ep = a.concat([8, 9, 10, 11]);
      for (let k = 0; k < 10; k++) {
        cpM[i * 10 + k] = permIndex(cmul(c1, mc[P2M[k]]).cp);
        epM[i * 10 + k] = permIndex(cmul(c2, mc[P2M[k]]).ep.slice(0, 8));
      }
    }
    for (let i = 0; i < 24; i++) {
      const a = permFromIndex(i, 4);
      const c = idc();
      c.ep = [0, 1, 2, 3, 4, 5, 6, 7].concat(
        a.map(function (v) {
          return v + 8;
        }),
      );
      for (let k = 0; k < 10; k++)
        slM[i * 10 + k] = permIndex(
          cmul(c, mc[P2M[k]])
            .ep.slice(8)
            .map(function (v) {
              return v - 8;
            }),
        );
    }
    const p2set = new Uint8Array(18);
    for (const m of P2M) p2set[m] = 1;
    T3 = {
      mc: mc,
      twM: tw,
      flM: fl,
      slM: sl,
      cpM: cpM,
      epM: epM,
      slM2: slM,
      p2set: p2set,
      pST: buildPrune(495, 2187, sl, tw, 18),
      pSF: buildPrune(495, 2048, sl, fl, 18),
      pSC: buildPrune(24, 40320, slM, cpM, 10),
      pSE: buildPrune(24, 40320, slM, epM, 10),
    };
    return T3;
  }
  function solve3Cubie(c, timeMs, stopAt) {
    const T = initTables3(),
      t0 = Date.now();
    const tw0 = twistOf(c),
      fl0 = flipOf(c),
      sl0 = sliceOf(c);
    const path = [],
      path2 = [];
    let best = null,
      limit = 31,
      nodes = 0;
    function p2(cp, ep, sl, depth, last) {
      if (depth === 0) return cp === 0 && ep === 0 && sl === 0;
      const h = Math.max(T.pSC[sl * 40320 + cp], T.pSE[sl * 40320 + ep]);
      if (h > depth) return false;
      for (let k = 0; k < 10; k++) {
        const m = P2M[k],
          f = (m / 3) | 0;
        if (last >= 0) {
          const lf = (last / 3) | 0;
          if (f === lf || (f % 3 === lf % 3 && f < lf)) continue;
        }
        path2.push(m);
        if (p2(T.cpM[cp * 10 + k], T.epM[ep * 10 + k], T.slM2[sl * 10 + k], depth - 1, m)) return true;
        path2.pop();
      }
      return false;
    }
    function tryP2() {
      if (best && Date.now() - t0 > timeMs) return true;
      const room = Math.min(limit - path.length, 18);
      if (room < 0) return false;
      let cc = c;
      for (const m of path) cc = cmul(cc, T.mc[m]);
      const cp = permIndex(cc.cp),
        ep = permIndex(cc.ep.slice(0, 8)),
        sl = permIndex(
          cc.ep.slice(8).map(function (v) {
            return v - 8;
          }),
        );
      const last = path.length ? path[path.length - 1] : -1;
      for (let d2 = 0; d2 <= room; d2++) {
        path2.length = 0;
        if (p2(cp, ep, sl, d2, last)) {
          best = path.concat(path2);
          limit = best.length - 1;
          return best.length <= stopAt;
        }
      }
      return false;
    }
    function p1(tw, fl, sl, depth, last) {
      if (depth === 0) {
        if (tw || fl || sl) return false;
        if (path.length && T.p2set[path[path.length - 1]]) return false;
        return tryP2();
      }
      if ((++nodes & 4095) === 0 && best && Date.now() - t0 > timeMs) return true;
      const h = Math.max(T.pST[sl * 2187 + tw], T.pSF[sl * 2048 + fl]);
      if (h > depth) return false;
      for (let m = 0; m < 18; m++) {
        const f = (m / 3) | 0;
        if (last >= 0) {
          const lf = (last / 3) | 0;
          if (f === lf || (f % 3 === lf % 3 && f < lf)) continue;
        }
        path.push(m);
        if (p1(T.twM[tw * 18 + m], T.flM[fl * 18 + m], T.slM[sl * 18 + m], depth - 1, m)) return true;
        path.pop();
      }
      return false;
    }
    for (let d1 = 0; d1 <= Math.min(limit, 20); d1++) {
      path.length = 0;
      if (p1(tw0, fl0, sl0, d1, -1)) break;
    }
    if (!best) throw new Error("No solution found");
    return best;
  }
  function solve3CubieCen(c, timeMs, need, dq, lim0, cap2) {
    const T = initTables3(),
      t0 = Date.now();
    const tw0 = twistOf(c),
      fl0 = flipOf(c),
      sl0 = sliceOf(c);
    const path = [],
      path2 = [],
      rem = need.slice();
    let best = null,
      limit = lim0,
      nodes = 0,
      dead = false;
    function nz() {
      let n = 0;
      for (let i = 0; i < 6; i++) if (rem[i]) n++;
      return n;
    }
    function p2(cp, ep, sl, depth, last) {
      if (depth === 0) return cp === 0 && ep === 0 && sl === 0 && nz() === 0;
      if (nz() > depth) return false;
      if ((++nodes & 4095) === 0 && Date.now() - t0 > timeMs) dead = true;
      if (dead) return false;
      const h = Math.max(T.pSC[sl * 40320 + cp], T.pSE[sl * 40320 + ep]);
      if (h > depth) return false;
      for (let k = 0; k < 10; k++) {
        const m = P2M[k],
          f = (m / 3) | 0;
        if (last >= 0) {
          const lf = (last / 3) | 0;
          if (f === lf || (f % 3 === lf % 3 && f < lf)) continue;
        }
        const d = dq[m];
        rem[f] = (rem[f] - d + 4) & 3;
        path2.push(m);
        if (p2(T.cpM[cp * 10 + k], T.epM[ep * 10 + k], T.slM2[sl * 10 + k], depth - 1, m)) return true;
        path2.pop();
        rem[f] = (rem[f] + d) & 3;
      }
      return false;
    }
    function tryP2() {
      if (dead || Date.now() - t0 > timeMs) {
        dead = true;
        return true;
      }
      const room = Math.min(limit - path.length, cap2);
      if (room < 0) return false;
      let cc = c;
      for (const m of path) cc = cmul(cc, T.mc[m]);
      const cp = permIndex(cc.cp),
        ep = permIndex(cc.ep.slice(0, 8)),
        sl = permIndex(
          cc.ep.slice(8).map(function (v) {
            return v - 8;
          }),
        );
      const last = path.length ? path[path.length - 1] : -1;
      const snap = rem.slice();
      for (let d2 = 0; d2 <= room && !dead; d2++) {
        path2.length = 0;
        if (p2(cp, ep, sl, d2, last)) {
          best = path.concat(path2);
          for (let i = 0; i < 6; i++) rem[i] = snap[i];
          return true;
        }
      }
      return dead;
    }
    function p1(tw, fl, sl, depth, last) {
      if (dead) return true;
      if (depth === 0) {
        if (tw || fl || sl) return false;
        if (path.length && T.p2set[path[path.length - 1]]) return false;
        if ((rem[1] | rem[2] | rem[4] | rem[5]) & 1) return false;
        return tryP2();
      }
      if ((++nodes & 1023) === 0 && Date.now() - t0 > timeMs) {
        dead = true;
        return true;
      }
      const h = Math.max(T.pST[sl * 2187 + tw], T.pSF[sl * 2048 + fl]);
      if (h > depth) return false;
      for (let m = 0; m < 18; m++) {
        const f = (m / 3) | 0;
        if (last >= 0) {
          const lf = (last / 3) | 0;
          if (f === lf || (f % 3 === lf % 3 && f < lf)) continue;
        }
        const d = dq[m];
        rem[f] = (rem[f] - d + 4) & 3;
        path.push(m);
        if (p1(T.twM[tw * 18 + m], T.flM[fl * 18 + m], T.slM[sl * 18 + m], depth - 1, m)) return true;
        path.pop();
        rem[f] = (rem[f] + d) & 3;
      }
      return false;
    }
    for (let d1 = 0; d1 <= Math.min(limit, 14) && !best && !dead; d1++) {
      path.length = 0;
      if (p1(tw0, fl0, sl0, d1, -1)) break;
    }
    return best;
  }
  let T2 = null;
  const P7 = [0, 1, 2, 3, 4, 5, 7];
  function init2() {
    if (T2) return T2;
    const mc = getMoveCubes(),
      inv7 = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 7: 6 };
    const pm = new Uint16Array(5040 * 9),
      tm = new Uint16Array(729 * 9);
    for (let p = 0; p < 5040; p++) {
      const a = permFromIndex(p, 7),
        cp = [0, 1, 2, 3, 4, 5, 6, 7];
      for (let i = 0; i < 7; i++) cp[P7[i]] = P7[a[i]];
      const c = idc();
      c.cp = cp;
      for (let m = 0; m < 9; m++) {
        const r = cmul(c, mc[m]),
          na = [];
        for (let i = 0; i < 7; i++) na.push(inv7[r.cp[P7[i]]]);
        pm[p * 9 + m] = permIndex(na);
      }
    }
    for (let t = 0; t < 729; t++) {
      const c = idc();
      let x = t,
        s = 0;
      for (let i = 5; i >= 0; i--) {
        c.co[P7[i]] = x % 3;
        s += c.co[P7[i]];
        x = (x / 3) | 0;
      }
      c.co[7] = (3 - (s % 3)) % 3;
      for (let m = 0; m < 9; m++) {
        const r = cmul(c, mc[m]);
        let nt = 0;
        for (let i = 0; i < 6; i++) nt = nt * 3 + r.co[P7[i]];
        tm[t * 9 + m] = nt;
      }
    }
    const dist = new Int8Array(5040 * 729).fill(-1);
    dist[0] = 0;
    for (let d = 0; ; d++) {
      let nf = 0;
      for (let i = 0; i < dist.length; i++) {
        if (dist[i] !== d) continue;
        const p = (i / 729) | 0,
          t = i - p * 729;
        for (let m = 0; m < 9; m++) {
          const j = pm[p * 9 + m] * 729 + tm[t * 9 + m];
          if (dist[j] < 0) {
            dist[j] = d + 1;
            nf++;
          }
        }
      }
      if (!nf) break;
    }
    return (T2 = { pm: pm, tm: tm, dist: dist, inv7: inv7 });
  }
  function descend2(T, p, t) {
    const ids = [];
    let idx = p * 729 + t;
    while (idx !== 0) {
      const d = T.dist[idx];
      let moved = false;
      for (let m = 0; m < 9; m++) {
        const np = T.pm[p * 9 + m],
          nt = T.tm[t * 9 + m],
          j = np * 729 + nt;
        if (T.dist[j] === d - 1) {
          ids.push(m);
          p = np;
          t = nt;
          idx = j;
          moved = true;
          break;
        }
      }
      if (!moved) throw new Error("2×2: path not found");
    }
    return ids;
  }
  let ROT2 = null;
  function rotations2() {
    if (ROT2) return ROT2;
    const ident = [];
    for (let i = 0; i < 24; i++) ident.push(i);
    const gens = ["x", "x'", "x2", "y", "y'", "y2", "z", "z'", "z2"];
    const seen = new Map();
    seen.set(ident.join(), { seq: [], perm: ident });
    let frontier = [{ seq: [], perm: ident }];
    for (let depth = 0; depth < 2; depth++) {
      const next = [];
      for (const node of frontier)
        for (const g of gens) {
          const p = movePerm(2, g),
            comp = node.perm.map(function (d) {
              return p[d];
            }),
            key = comp.join();
          if (!seen.has(key)) {
            const o = { seq: node.seq.concat(g), perm: comp };
            seen.set(key, o);
            next.push(o);
          }
        }
      frontier = next;
    }
    ROT2 = Array.from(seen.values());
    for (const r of ROT2) {
      let nors = FACE_NORMALS.map(function (v) {
        return v;
      });
      for (const tok of r.seq) {
        const info = moveInfo(2, tok);
        nors = nors.map(function (v) {
          return rotClockwise(v, info.k, info.q);
        });
      }
      r.faceMap = nors.map(normalFace);
    }
    return ROT2;
  }
  function lift2(s) {
    const f = new Array(54);
    for (let k = 0; k < 6; k++) for (let i = 0; i < 9; i++) f[k * 9 + i] = k;
    for (let k = 0; k < 6; k++)
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) f[k * 9 + r * 6 + c * 2] = s[k * 4 + r * 2 + c];
    return f;
  }
  function solve2(state) {
    const T = init2(),
      rots = rotations2();
    let best = null;
    for (const rot of rots) {
      const ps = applyPerm(state, rot.perm);
      const a = ps[14],
        b = ps[23],
        c = ps[18];
      let fm = null;
      for (const r2 of rots) {
        const m = r2.faceMap;
        if (m[a] === 3 && m[b] === 5 && m[c] === 4) {
          fm = m;
          break;
        }
      }
      if (!fm) continue;
      const cc = parseCorners(
        lift2(
          ps.map(function (v) {
            return fm[v];
          }),
        ),
      );
      if (cc.err || !(cc.cp[6] === 6 && cc.co[6] === 0)) continue;
      const arr = P7.map(function (pos) {
        return T.inv7[cc.cp[pos]];
      });
      const p = permIndex(arr);
      let tt = 0;
      for (let i = 0; i < 6; i++) tt = tt * 3 + cc.co[P7[i]];
      const ids = descend2(T, p, tt);
      if (best && ids.length >= best.length) continue;
      const real = [];
      for (const id of ids) {
        const g = (id / 3) | 0;
        let f = 0;
        for (; f < 6; f++) if (rot.faceMap[f] === g) break;
        real.push(FACES[f] + SUF[id % 3]);
      }
      best = real;
    }
    if (!best) return { ok: false, error: "Could not determine the cube position." };
    return { ok: true, moves: best };
  }
  const QUALITY = { fast: [150, 24], good: [1200, 21], deep: [6000, 19] };
  const CN = ["white", "red", "green", "yellow", "orange", "blue"];
  const FN = ["up", "right", "front", "down", "left", "back"];
  function liftBack(N, i) {
    if (N === 3) return i;
    const k = (i / 9) | 0,
      p = i % 9,
      r = (p / 3) | 0,
      c = p % 3;
    return k * 4 + (r >> 1) * 2 + (c >> 1);
  }
  function m34(x) {
    const k = (x / 9) | 0,
      p = x % 9,
      r = (p / 3) | 0,
      c = p % 3;
    return k * 16 + (r === 1 ? 1 : r === 0 ? 0 : 3) * 4 + (c === 1 ? 1 : c === 0 ? 0 : 3);
  }
  function cellOf(N, x) {
    return N === 3 ? x : N === 2 ? liftBack(2, x) : m34(x);
  }
  function lift3(N, s) {
    if (N === 3) return s;
    if (N === 2) return lift2(s);
    const f = new Array(54);
    for (let x = 0; x < 54; x++) f[x] = s[m34(x)];
    return f;
  }
  function cubieOf(N, i) {
    const g = geo(N),
      p = g.pos[i],
      cells = [],
      lab = [];
    for (let f = 0; f < 6; f++) {
      const j = g.map.get(p[0] + "," + p[1] + "," + p[2] + "|" + f);
      if (j !== undefined) {
        cells.push(j);
        lab.push(FACES[f]);
      }
    }
    return { l: lab.join(""), c: cells };
  }
  function labOf(idx) {
    return idx
      .map(function (x) {
        return FACES[(x / 9) | 0];
      })
      .join("");
  }
  function lineText(segs) {
    return segs
      .map(function (g) {
        return typeof g === "string" ? g : g.l;
      })
      .join("");
  }
  function edgeSlots3(f) {
    const ep = [],
      eo = [];
    for (let i = 0; i < 12; i++) {
      ep[i] = -1;
      for (let j = 0; j < 12; j++) {
        if (f[EF[i][0]] === EC[j][0] && f[EF[i][1]] === EC[j][1]) {
          ep[i] = j;
          eo[i] = 0;
          break;
        }
        if (f[EF[i][0]] === EC[j][1] && f[EF[i][1]] === EC[j][0]) {
          ep[i] = j;
          eo[i] = 1;
          break;
        }
      }
    }
    return { ep: ep, eo: eo };
  }
  function diagnose(N, s) {
    if (N >= 5) return bigDiagnose(N, s);
    const n2 = N * N,
      bad = new Set(),
      lines = [];
    const add = function (segs, cells) {
      lines.push(segs);
      if (cells)
        cells.forEach(function (i) {
          bad.add(i);
        });
    };
    const done = function (soft) {
      return { items: lines, msg: lines.map(lineText).join("\n"), bad: Array.from(bad), soft: !!soft };
    };
    const blank = [];
    for (let i = 0; i < s.length; i++) if (s[i] < 0) blank.push(i);
    if (blank.length) {
      add(
        [
          blank.length === 1
            ? "1 sticker is not painted yet."
            : blank.length + " stickers are not painted yet.",
        ],
        blank,
      );
      return done();
    }
    const cnt = [0, 0, 0, 0, 0, 0];
    for (const v of s) cnt[v]++;
    const cm = [];
    for (let k = 0; k < 6; k++)
      if (cnt[k] !== n2) {
        if (cnt[k] < n2) {
          cm.push([["Too few " + CN[k] + " stickers: " + cnt[k] + " of " + n2 + "."], []]);
          continue;
        }
        const off = [],
          all = [];
        for (let i = 0; i < s.length; i++)
          if (s[i] === k) {
            all.push(i);
            if (((i / n2) | 0) !== k) off.push(i);
          }
        const cells = off.length ? off : all,
          segs = ["Too many " + CN[k] + " stickers: " + cnt[k] + " of " + n2 + ". Check these pieces: "],
          seen = {};
        cells.forEach(function (i) {
          const cb = cubieOf(N, i),
            key = cb.c.join();
          if (seen[key]) return;
          seen[key] = 1;
          if (Object.keys(seen).length > 1) segs.push(" ");
          segs.push(cb);
        });
        segs.push(".");
        cm.push([segs, cells]);
      }
    if (cm.length) {
      cm.forEach(function (e) {
        add(e[0], e[1]);
      });
      return done();
    }
    if (N === 3) {
      for (let k = 0; k < 6; k++)
        if (s[k * 9 + 4] !== k)
          add(["Center ", { l: FACES[k], c: [k * 9 + 4] }, " must be " + CN[k] + "."], [k * 9 + 4]);
      if (lines.length) return done();
    }
    const f = lift3(N, s),
      seenC = {};
    for (let i = 0; i < 8; i++) {
      const idx = CF[i],
        cols = idx.map(function (x) {
          return f[x];
        }),
        cells = idx.map(function (x) {
          return cellOf(N, x);
        });
      const pc = { l: labOf(idx), c: cells };
      let ori = 0,
        n = 0;
      for (let t = 0; t < 3; t++)
        if (cols[t] === 0 || cols[t] === 3) {
          n++;
          ori = t;
        }
      let j = -1;
      if (n === 1) {
        const a = cols[ori],
          b = cols[(ori + 1) % 3],
          c = cols[(ori + 2) % 3];
        for (let q = 0; q < 8; q++)
          if (CC[q][0] === a && CC[q][1] === b && CC[q][2] === c) {
            j = q;
            break;
          }
      }
      if (j < 0) {
        let why = "this combination of colors does not exist.";
        let opp = null;
        for (let u = 0; u < 3; u++)
          for (let w = u + 1; w < 3; w++) if (Math.abs(cols[u] - cols[w]) === 3) opp = [cols[u], cols[w]];
        if (opp) why = CN[opp[0]] + " and " + CN[opp[1]] + " are opposite colors and never share a corner.";
        else if (n === 0) why = "it has no white or yellow sticker.";
        else if (n > 1) why = "it has more than one white or yellow sticker.";
        else {
          const a = cols[ori],
            b = cols[(ori + 1) % 3],
            c = cols[(ori + 2) % 3],
            key = [a, b, c].slice().sort().join();
          for (let q = 0; q < 8; q++)
            if (CC[q].slice().sort().join() === key) {
              const s1 = (ori + 1) % 3,
                s2 = (ori + 2) % 3;
              why =
                "these colors form a real corner, but in mirrored order. Swap the " +
                CN[b] +
                " sticker on the " +
                FN[(idx[s1] / 9) | 0] +
                " face with the " +
                CN[c] +
                " sticker on the " +
                FN[(idx[s2] / 9) | 0] +
                " face.";
              break;
            }
        }
        add(
          [
            "Corner ",
            pc,
            " (" +
              cols
                .map(function (c) {
                  return CN[c];
                })
                .join(", ") +
              "): " +
              why,
          ],
          cells,
        );
        continue;
      }
      (seenC[j] = seenC[j] || []).push(pc);
    }
    for (const j in seenC)
      if (seenC[j].length > 1) {
        const segs = [
            "Corner " +
              CC[j]
                .map(function (c) {
                  return CN[c];
                })
                .join("-") +
              " appears " +
              seenC[j].length +
              " times: ",
          ],
          cells = [];
        seenC[j].forEach(function (p, i) {
          if (i) segs.push(i === seenC[j].length - 1 ? " and " : ", ");
          segs.push(p);
          p.c.forEach(function (x) {
            cells.push(x);
          });
        });
        segs.push(".");
        add(segs, cells);
      }
    if (N === 3) {
      const seenE = {};
      for (let i = 0; i < 12; i++) {
        const idx = EF[i],
          a = f[idx[0]],
          b = f[idx[1]],
          pe = { l: labOf(idx), c: idx.slice() };
        let j = -1;
        for (let q = 0; q < 12; q++)
          if ((EC[q][0] === a && EC[q][1] === b) || (EC[q][0] === b && EC[q][1] === a)) {
            j = q;
            break;
          }
        if (j < 0) {
          let why = "this combination of colors does not exist.";
          if (a === b) why = "both stickers have the same color.";
          else if (Math.abs(a - b) === 3)
            why = CN[a] + " and " + CN[b] + " are opposite colors and never share an edge.";
          add(["Edge ", pe, " (" + CN[a] + ", " + CN[b] + "): " + why], idx);
          continue;
        }
        (seenE[j] = seenE[j] || []).push(pe);
      }
      for (const j in seenE)
        if (seenE[j].length > 1) {
          const segs = [
              "Edge " +
                EC[j]
                  .map(function (c) {
                    return CN[c];
                  })
                  .join("-") +
                " appears " +
                seenE[j].length +
                " times: ",
            ],
            cells = [];
          seenE[j].forEach(function (p, i) {
            if (i) segs.push(i === seenE[j].length - 1 ? " and " : ", ");
            segs.push(p);
            p.c.forEach(function (x) {
              cells.push(x);
            });
          });
          segs.push(".");
          add(segs, cells);
        }
    }
    if (N === 4) {
      const T = g4(),
        byPair = {};
      T.ws.forEach(function (sl, k) {
        const a = s[sl[0]],
          b = s[sl[1]],
          pw = {
            l: FACES[T.g.fof[sl[0]]] + FACES[T.g.fof[sl[1]]] + (T.dedges[T.dOf[k]].indexOf(k) + 1),
            c: [sl[0], sl[1]],
          };
        if (a === b || Math.abs(a - b) === 3) {
          add(
            [
              "Edge piece ",
              pw,
              " (" +
                CN[a] +
                ", " +
                CN[b] +
                "): " +
                (a === b
                  ? "both stickers have the same color."
                  : CN[a] + " and " + CN[b] + " are opposite colors and never share an edge."),
            ],
            pw.c,
          );
          return;
        }
        const key = Math.min(a, b) + "-" + Math.max(a, b),
          h = (T.wbit[k] + (a < b ? 0 : 1)) % 2;
        (byPair[key] = byPair[key] || []).push({ p: pw, h: h });
      });
      for (const key in byPair) {
        const list = byPair[key],
          nm = key
            .split("-")
            .map(function (v) {
              return CN[+v];
            })
            .join("-"),
          cells = [];
        list.forEach(function (w) {
          w.p.c.forEach(function (x) {
            cells.push(x);
          });
        });
        const segs = [];
        list.forEach(function (w, i) {
          if (i) segs.push(i === list.length - 1 ? " and " : ", ");
          segs.push(w.p);
        });
        if (list.length !== 2)
          add(["Edge pieces " + nm + " appear " + list.length + " times: "].concat(segs, ["."]), cells);
        else if (list[0].h === list[1].h)
          add(
            [
              "The two " + nm + " edge pieces ",
              list[0].p,
              " and ",
              list[1].p,
              " are colored the same way round. One of them has its two colors swapped.",
            ],
            cells,
          );
      }
    }
    if (lines.length) return done();
    const cc = parseCorners(f),
      cornerChips = [];
    for (let i = 0; i < 8; i++) {
      if (i) cornerChips.push(" ");
      cornerChips.push({
        l: labOf(CF[i]),
        c: CF[i].map(function (x) {
          return cellOf(N, x);
        }),
      });
    }
    if (cc.tw)
      add(
        [
          "The corner twists do not add up: one corner is turned 120 degrees the wrong way. Check the corners: ",
        ].concat(cornerChips, ["."]),
      );
    if (N === 3) {
      const e = edgeSlots3(f);
      let so = 0;
      for (const o of e.eo) so += o;
      if (so % 2) {
        const chips = [];
        for (let i = 0; i < 12; i++) {
          if (i) chips.push(" ");
          chips.push({ l: labOf(EF[i]), c: EF[i].slice() });
        }
        add(
          ["The edge flips do not add up: one edge is flipped the wrong way. Check the edges: "].concat(
            chips,
            ["."],
          ),
        );
      }
      if (cc.cp && parity(cc.cp) !== parity(e.ep))
        add([
          "Two pieces are swapped: two edges or two corners are in each other's place. This cannot happen on a real cube, so one of them is painted wrong.",
        ]);
    }
    if (lines.length) return done(true);
    return null;
  }
  let BT = null;
  function stKey(c) {
    let s = "";
    for (let i = 0; i < 8; i++) s += c.cp[i] + "" + c.co[i];
    for (let i = 0; i < 12; i++) s += c.ep[i].toString(16) + c.eo[i];
    return s;
  }
  function invIds(p) {
    const r = [];
    for (let i = p.length - 1; i >= 0; i--) {
      const m = p[i];
      r.push(((m / 3) | 0) * 3 + (2 - (m % 3)));
    }
    return r;
  }
  function pruneMove(last, m) {
    if (last < 0) return false;
    const f = (m / 3) | 0,
      lf = (last / 3) | 0;
    return f === lf || (f % 3 === lf % 3 && f < lf);
  }
  function getBT() {
    if (BT) return BT;
    const mc = getMoveCubes(),
      map = new Map();
    let frontier = [{ c: idc(), p: [] }];
    map.set(stKey(idc()), []);
    for (let d = 1; d <= 4; d++) {
      const nf = [];
      for (const n of frontier) {
        const last = n.p.length ? n.p[n.p.length - 1] : -1;
        for (let m = 0; m < 18; m++) {
          if (pruneMove(last, m)) continue;
          const c2 = cmul(n.c, mc[m]),
            k = stKey(c2);
          if (map.has(k)) continue;
          const p = n.p.concat(m);
          map.set(k, p);
          nf.push({ c: c2, p: p });
        }
      }
      frontier = nf;
    }
    return (BT = map);
  }
  function biSolve(c) {
    const mc = getMoveCubes(),
      T = getBT();
    let best = null,
      frontier = [{ c: c, p: [] }];
    const seen = new Set([stKey(c)]);
    for (let d = 0; d <= 4; d++) {
      if (best && best.length <= d) break;
      for (const n of frontier) {
        const P = T.get(stKey(n.c));
        if (P !== undefined) {
          const tot = n.p.length + P.length;
          if (!best || tot < best.length) best = n.p.concat(invIds(P));
        }
      }
      if (d === 4) break;
      const nf = [];
      for (const n of frontier) {
        const last = n.p.length ? n.p[n.p.length - 1] : -1;
        for (let m = 0; m < 18; m++) {
          if (pruneMove(last, m)) continue;
          const c2 = cmul(n.c, mc[m]),
            k = stKey(c2);
          if (seen.has(k)) continue;
          seen.add(k);
          nf.push({ c: c2, p: n.p.concat(m) });
        }
      }
      frontier = nf;
    }
    return best;
  }
  function picSolve3(state, need, dq, planIn) {
    const c = toCubie(state);
    if (c.err) return { ok: false };
    const zero = need.every(function (v) {
      return !v;
    });
    if (zero && isSolvedCubie(c)) return { ok: true, moves: [] };
    const plan = planIn || [[1500, 24, 13], [2000, 26, 13], [2500, 28, 13], [4000, 31, 14]];
    for (let i = 0; i < plan.length; i++) {
      const r = solve3CubieCen(c, plan[i][0], need, dq, plan[i][1], plan[i][2] || 18);
      if (r) return { ok: true, moves: r.map(nameOfId) };
    }
    return { ok: false };
  }
  function solveValid(N, state, quality) {
    const q = QUALITY[quality] || QUALITY.good;
    if (N === 3) {
      const c = toCubie(state);
      if (isSolvedCubie(c)) return { ok: true, moves: [] };
      const bs = biSolve(c);
      if (bs) return { ok: true, moves: bs.map(nameOfId) };
      return { ok: true, moves: solve3Cubie(c, q[0], q[1]).map(nameOfId) };
    }
    if (isSolvedState(2, state)) return { ok: true, moves: [] };
    return solve2(state);
  }
  function mism(N, f) {
    let n = 0;
    if (N === 3) {
      for (let k = 0; k < 54; k++) if (k % 9 !== 4 && f[k] !== ((k / 9) | 0)) n++;
      return n;
    }
    for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) if (f[CF[i][k]] !== ((CF[i][k] / 9) | 0)) n++;
    return n;
  }
  function defectsOf(N, f) {
    const cc = parseCorners(f),
      tw = cc.tw || 0;
    let fl = 0,
      par = 0;
    if (N === 3) {
      const e = edgeSlots3(f);
      let so = 0;
      for (const o of e.eo) so += o;
      fl = so % 2;
      if (cc.cp) par = parity(cc.cp) !== parity(e.ep) ? 1 : 0;
    }
    return { tw: tw, fl: fl, par: par };
  }
  function candTw(f, tw) {
    const ccw = tw === 1,
      out = [];
    for (let i = 0; i < 8; i++) {
      const idx = CF[i],
        g = f.slice();
      for (let k = 0; k < 3; k++) g[idx[k]] = f[idx[ccw ? (k + 1) % 3 : (k + 2) % 3]];
      out.push(g);
    }
    return out;
  }
  function candFl(f) {
    const out = [];
    for (let i = 0; i < 12; i++) {
      const g = f.slice(),
        a = EF[i][0],
        b = EF[i][1];
      g[a] = f[b];
      g[b] = f[a];
      out.push(g);
    }
    return out;
  }
  function candPar(f) {
    const out = [];
    for (let i = 0; i < 8; i++)
      for (let j = i + 1; j < 8; j++) {
        const g = f.slice();
        for (let k = 0; k < 3; k++) {
          g[CF[i][k]] = f[CF[j][k]];
          g[CF[j][k]] = f[CF[i][k]];
        }
        out.push(g);
      }
    for (let i = 0; i < 12; i++)
      for (let j = i + 1; j < 12; j++) {
        const g = f.slice();
        for (let k = 0; k < 2; k++) {
          g[EF[i][k]] = f[EF[j][k]];
          g[EF[j][k]] = f[EF[i][k]];
        }
        out.push(g);
      }
    return out;
  }
  function downFrom(N, g, s) {
    if (N === 3) return g;
    const o = s.slice();
    for (let i = 0; i < 8; i++)
      for (let k = 0; k < 3; k++) {
        const x = CF[i][k];
        o[cellOf(N, x)] = g[x];
      }
    return o;
  }
  function quickSolve(N, st, m) {
    if (N === 3) {
      const c = toCubie(st);
      if (c.err) return null;
      if (isSolvedCubie(c)) return [];
      if (m <= 16) {
        const bs = biSolve(c);
        if (bs) return bs.map(nameOfId);
      }
      try {
        return solve3Cubie(c, 20, 23).map(nameOfId);
      } catch (e) {
        return null;
      }
    }
    const r = N === 4 ? solve4(st, "fast") : solve2(st);
    return r.ok ? r.moves : null;
  }
  function describeLeft(N, fin) {
    const f = lift3(N, fin),
      out = [],
      tc = [];
    for (let k = 0; k < 6; k++) {
      if (N !== 2) {
        tc[k] = f[k * 9 + 4];
        continue;
      }
      const cn = [0, 0, 0, 0, 0, 0];
      for (let i = 0; i < 8; i++)
        for (let q = 0; q < 3; q++) if (((CF[i][q] / 9) | 0) === k) cn[f[CF[i][q]]]++;
      let b = 0;
      for (let c = 1; c < 6; c++) if (cn[c] > cn[b]) b = c;
      tc[k] = b;
    }
    const tg = function (idx) {
      return idx.map(function (x) {
        return tc[(x / 9) | 0];
      });
    };
    const cols = function (idx) {
      return idx.map(function (x) {
        return f[x];
      });
    };
    const key = function (a) {
      return a.slice().sort().join();
    };
    const pc = function (idx) {
      return {
        l: labOf(idx),
        c: idx.map(function (x) {
          return cellOf(N, x);
        }),
      };
    };
    const dc = [];
    for (let i = 0; i < 8; i++) {
      const idx = CF[i],
        c = cols(idx),
        t = tg(idx);
      if (c[0] === t[0] && c[1] === t[1] && c[2] === t[2]) continue;
      let rot = 0;
      for (let r = 1; r < 3; r++)
        if (
          c.every(function (v, k) {
            return v === t[(k + r) % 3];
          })
        )
          rot = r;
      if (rot)
        out.push([
          "Corner ",
          pc(idx),
          " is twisted: turn it 120 degrees " +
            (rot === 1 ? "clockwise" : "counterclockwise") +
            " to put it in place.",
        ]);
      else dc.push(i);
    }
    if (
      dc.length === 2 &&
      key(cols(CF[dc[0]])) === key(tg(CF[dc[1]])) &&
      key(cols(CF[dc[1]])) === key(tg(CF[dc[0]]))
    )
      out.push(["Corners ", pc(CF[dc[0]]), " and ", pc(CF[dc[1]]), " are swapped: swap them back."]);
    else
      dc.forEach(function (i) {
        out.push(["Corner ", pc(CF[i]), " is in the wrong place."]);
      });
    if (N === 3) {
      const de = [];
      for (let i = 0; i < 12; i++) {
        const idx = EF[i],
          c = cols(idx),
          t = tg(idx);
        if (c[0] === t[0] && c[1] === t[1]) continue;
        if (c[0] === t[1] && c[1] === t[0])
          out.push(["Edge ", pc(idx), " is flipped: flip it over to put it in place."]);
        else de.push(i);
      }
      if (
        de.length === 2 &&
        key(cols(EF[de[0]])) === key(tg(EF[de[1]])) &&
        key(cols(EF[de[1]])) === key(tg(EF[de[0]]))
      )
        out.push(["Edges ", pc(EF[de[0]]), " and ", pc(EF[de[1]]), " are swapped: swap them back."]);
      else
        de.forEach(function (i) {
          out.push(["Edge ", pc(EF[i]), " is in the wrong place."]);
        });
    }
    return out;
  }
  function forgive(N, s, quality) {
    const f = lift3(N, s),
      df = defectsOf(N, f),
      stages = [];
    if (df.tw)
      stages.push(function (g) {
        return candTw(g, df.tw);
      });
    if (N === 3 && df.fl) stages.push(candFl);
    if (N === 3 && df.par) stages.push(candPar);
    if (!stages.length) return null;
    let cur = f;
    for (let k = 0; k < stages.length - 1; k++) {
      const list = stages[k](cur);
      let b = list[0],
        bm = mism(N, b);
      for (let i = 1; i < list.length; i++) {
        const m = mism(N, list[i]);
        if (m < bm) {
          bm = m;
          b = list[i];
        }
      }
      cur = b;
    }
    const list = stages[stages.length - 1](cur).map(function (g) {
      return { g: g, m: mism(N, g) };
    });
    list.sort(function (a, b) {
      return a.m - b.m;
    });
    const t0 = Date.now();
    let best = null,
      bestG = null;
    for (const it of list) {
      if (best && Date.now() - t0 > 3000) break;
      const mv = quickSolve(N, downFrom(N, it.g, s), it.m);
      if (mv && (!best || mv.length < best.length)) {
        best = mv;
        bestG = it.g;
      }
      if (best && (best.length <= 8 || N === 4)) break;
    }
    if (!best) return null;
    let moves = best;
    if (N !== 4) {
      try {
        const r = solveValid(N, downFrom(N, bestG, s), quality);
        if (r.ok && r.moves.length <= moves.length) moves = r.moves;
      } catch (e) {}
    }
    return { ok: true, moves: moves, leftover: describeLeft(N, applyMoves(N, s, moves)) };
  }
  function apiSolve(N, state, quality) {
    const d = diagnose(N, state);
    if (d) {
      if (d.soft) {
        const r = forgive(N, state, quality);
        if (r) return r;
      }
      return { ok: false, error: d.msg, bad: d.bad, items: d.items };
    }
    const r = N === 4 ? solve4(state, "fast") : N >= 5 ? solveBig(N, state) : solveValid(N, state, quality);
    if (!r.ok) return r;
    if (!isSolvedState(N, applyMoves(N, state, r.moves)))
      return { ok: false, error: "The solution did not pass the final check. Try the solve again." };
    return r;
  }
  function scramble4(len) {
    const out = [];
    let pf = -1,
      pa = -1,
      pa2 = -1;
    while (out.length < len) {
      const f = (Math.random() * 6) | 0,
        ax = f % 3;
      if (f === pf) continue;
      if (ax === pa && ax === pa2) continue;
      const wide = Math.random() < 0.4;
      out.push((wide ? FACES[f].toLowerCase() : FACES[f]) + SUF[(Math.random() * 3) | 0]);
      pf = f;
      pa2 = pa;
      pa = ax;
    }
    return out;
  }
  function apiScramble(N, len) {
    len = Math.max(4, Math.min(200, len | 0));
    if (N >= 4) return { alg: scramble4(len) };
    const faces = N === 2 ? [0, 1, 2] : [0, 1, 2, 3, 4, 5],
      solved = solvedState(N);
    let best = null,
      bestScore = 1e9;
    for (let attempt = 0; attempt < 300; attempt++) {
      const ids = [],
        out = [];
      while (ids.length < len) {
        const cand = [];
        for (const f of faces) {
          const n = ids.length;
          if (n > 0 && f % 3 === ids[n - 1] % 3) continue;
          if (N === 3 && n > 1 && f === ids[n - 2]) continue;
          cand.push(f);
        }
        const f = cand[(Math.random() * cand.length) | 0];
        ids.push(f);
        out.push(FACES[f] + SUF[(Math.random() * 3) | 0]);
      }
      const st = applyMoves(N, solved, out);
      let score;
      if (N === 2) {
        const d = solve2(st).moves.length;
        score = Math.max(0, Math.min(len - 1, 9) - d);
      } else {
        let same = 0;
        for (let i = 0; i < 54; i++) if (i % 9 !== 4 && st[i] === ((i / 9) | 0)) same++;
        score = Math.max(0, same - (len >= 15 ? 18 : 28));
      }
      if (score < bestScore) {
        bestScore = score;
        best = out;
      }
      if (score === 0) break;
    }
    return { alg: best };
  }
  function apiWarmup() {
    initTables3();
    init2();
    rotations2();
    getBT();
    return true;
  }
  const OPPF = { U: "D", D: "U", L: "R", R: "L", F: "B", B: "F" };
  function explainRun(N, start, alg, obs) {
    const n = alg.length;
    if (n > 60 || n < 1) return null;
    const eq = function (a, b) {
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
      return true;
    };
    if (eq(obs, start) || isSolvedState(N, obs) || eq(obs, applyMoves(N, start, alg))) return null;
    const faceOf = function (m) {
      return m[0].toUpperCase();
    };
    const sufOf = function (m) {
      return m.slice(1);
    };
    const build = function (m, f, s) {
      return (m[0] !== m[0].toUpperCase() ? f.toLowerCase() : f) + s;
    };
    function alts(m) {
      const f = faceOf(m),
        s = sufOf(m),
        o = [];
      if (s === "") o.push({ m: build(m, f, "'"), t: "flip" }, { m: build(m, f, "2"), t: "amount" });
      else if (s === "'") o.push({ m: build(m, f, ""), t: "flip" }, { m: build(m, f, "2"), t: "amount" });
      else o.push({ m: build(m, f, ""), t: "amount" }, { m: build(m, f, "'"), t: "amount" });
      o.push({ m: build(m, OPPF[f], s), t: "face" });
      o.push({ m: "", t: "skip" });
      return o;
    }
    function baseMove(i, sys) {
      const m = alg[i],
        s = sufOf(m);
      if (s !== "2" && sys.indexOf(faceOf(m)) >= 0) return build(m, faceOf(m), s === "" ? "'" : "");
      return m;
    }
    function dfs(i, s, devs, sys, list) {
      if (i === n) return eq(s, obs) ? list : null;
      const bm = baseMove(i, sys);
      const r = dfs(i + 1, applyPerm(s, movePerm(N, bm)), devs, sys, list);
      if (r) return r;
      if (devs > 0) {
        const a = alts(bm);
        for (let j = 0; j < a.length; j++) {
          if (a[j].m === alg[i] && bm !== alg[i]) {
            continue;
          }
          const ns = a[j].m ? applyPerm(s, movePerm(N, a[j].m)) : s;
          const r2 = dfs(
            i + 1,
            ns,
            devs - 1,
            sys,
            list.concat([{ i: i, from: alg[i], to: a[j].m, t: a[j].t }]),
          );
          if (r2) return r2;
        }
      }
      return null;
    }
    const faces = ["U", "R", "F", "D", "L", "B"];
    const subsets = [];
    for (let mask = 1; mask < 64; mask++) {
      const f = [];
      for (let b = 0; b < 6; b++) if ((mask >> b) & 1) f.push(faces[b]);
      subsets.push(f);
    }
    subsets.sort(function (a, b) {
      return a.length - b.length;
    });
    for (let q = 0; q < subsets.length; q++) {
      const r = dfs(0, start, 0, subsets[q], []);
      if (r) return { sys: subsets[q], devs: r };
    }
    const maxDev = N === 4 ? 2 : n <= 30 ? 3 : 2;
    for (let k = 1; k <= maxDev; k++) {
      let r = dfs(0, start, k, [], []);
      if (r) return { sys: [], devs: r };
      if (k < 3) {
        for (let b = 0; b < 6; b++) {
          r = dfs(0, start, k, [faces[b]], []);
          if (r) return { sys: [faces[b]], devs: r };
        }
      }
    }
    return null;
  }
  const BIGC = {};
  const BIG_AX = { U: 0, D: 0, R: 1, L: 1, F: 2, B: 2 };
  function bcomp(p, q) {
    const r = new Int16Array(p.length);
    for (let i = 0; i < p.length; i++) r[i] = q[p[i]];
    return r;
  }
  function binv(p) {
    const r = new Int16Array(p.length);
    for (let i = 0; i < p.length; i++) r[p[i]] = i;
    return r;
  }
  function bigAxis(n) {
    return BIG_AX[n.replace(/[0-9'w]/g, "")];
  }
  function bigPrep(N) {
    if (BIGC[N]) return BIGC[N];
    const g = geo(N),
      n2 = N * N,
      total = 6 * n2,
      m = (N - 1) / 2,
      cls = new Uint8Array(total),
      mid = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      const r = ((i % n2) / N) | 0,
        c = i % N,
        er = r === 0 || r === N - 1,
        ec = c === 0 || c === N - 1;
      cls[i] = er && ec ? 0 : er || ec ? 1 : 2;
      if (N % 2 === 1 && cls[i] > 0 && (cls[i] === 2 ? r === m && c === m : r === m || c === m)) mid[i] = 1;
    }
    const names = [],
      outer = [];
    for (const L of "UDRLFB")
      for (const s of ["", "2", "'"]) {
        names.push(L + s);
        outer.push(L + s);
      }
    for (const L of "URF") for (let d = 2; d <= N - 1; d++) for (const s of ["", "2", "'"]) names.push(d + L + s);
    const P = {},
      PI = {};
    names.forEach(function (n) {
      P[n] = Int16Array.from(movePerm(N, n));
      PI[n] = binv(P[n]);
    });
    const piece = new Int16Array(total).fill(-1);
    for (let i = 0; i < total; i++)
      if (cls[i] === 1) {
        const p = g.pos[i];
        for (let f = 0; f < 6; f++) {
          if (f === g.fof[i]) continue;
          const j = g.map.get(p[0] + "," + p[1] + "," + p[2] + "|" + f);
          if (j !== undefined) piece[i] = j;
        }
      }
    return (BIGC[N] = { g, n2, total, m, cls, mid, names, outer, P, PI, piece, cen: null, wing: null });
  }
  function bigBases(B, kind) {
    const { names, outer, P, PI, total, cls, mid } = B,
      seen = new Map();
    const pure = function (M) {
      const idx = [],
        dst = [];
      for (let i = 0; i < total; i++)
        if (M[i] !== i) {
          if (cls[i] !== kind || mid[i] || idx.length >= 12) return null;
          idx.push(i);
          dst.push(M[i]);
        }
      return idx.length ? { idx, dst } : null;
    };
    const add = function (alg, M) {
      const r = pure(M);
      if (!r) return;
      const key = r.idx.join() + "|" + r.dst.join(),
        o = seen.get(key);
      if (!o || o.alg.length > alg.length) seen.set(key, { alg, idx: r.idx, dst: r.dst });
    };
    if (kind === 2) {
      names.forEach(function (x) {
        names.forEach(function (y) {
          if (bigAxis(x) === bigAxis(y)) return;
          add([x, y, invertMove(x), invertMove(y)], bcomp(bcomp(bcomp(P[x], P[y]), PI[x]), PI[y]));
        });
      });
    }
    const Q = [];
    outer.forEach(function (a) {
      names.forEach(function (x) {
        if (!/^\d/.test(x) || bigAxis(a) === bigAxis(x)) return;
        Q.push({ alg: [a, x, invertMove(a)], M: bcomp(bcomp(P[a], P[x]), PI[a]) });
      });
    });
    names.forEach(function (y) {
      Q.forEach(function (q) {
        const M = bcomp(bcomp(bcomp(P[y], q.M), PI[y]), binv(q.M));
        add([y].concat(q.alg, [invertMove(y)], q.alg.slice().reverse().map(invertMove)), M);
      });
    });
    return Array.from(seen.values());
  }
  function bigLib(N, kind) {
    const B = bigPrep(N),
      key = kind === 2 ? "cen" : "wing";
    if (B[key]) return B[key];
    const bases = bigBases(B, kind),
      setups = [""].concat(B.names),
      off = [0],
      IDX = [],
      DST = [],
      baseOf = [],
      setOf = [],
      lenOf = [];
    bases.forEach(function (b, bi) {
      setups.forEach(function (a, ai) {
        let idx, dst;
        if (!a) {
          idx = b.idx;
          dst = b.dst;
        } else {
          const pi = B.PI[a];
          idx = b.idx.map(function (v) {
            return pi[v];
          });
          dst = b.dst.map(function (v) {
            return pi[v];
          });
          for (let k = 0; k < idx.length; k++) if (B.mid[idx[k]] || B.cls[idx[k]] !== kind) return;
        }
        for (let k = 0; k < idx.length; k++) {
          IDX.push(idx[k]);
          DST.push(dst[k]);
        }
        off.push(IDX.length);
        baseOf.push(bi);
        setOf.push(ai);
        lenOf.push(b.alg.length + (a ? 2 : 0));
      });
    });
    const cnt = new Int32Array(B.total + 1);
    for (let i = 0; i < DST.length; i++) cnt[DST[i] + 1]++;
    for (let i = 0; i < B.total; i++) cnt[i + 1] += cnt[i];
    const ent = new Int32Array(DST.length),
      fill = cnt.slice();
    for (let id = 0; id < baseOf.length; id++)
      for (let k = 0; k < off[id + 1] - off[id]; k++) ent[fill[DST[off[id] + k]]++] = id * 16 + k;
    return (B[key] = {
      off: Int32Array.from(off),
      idx: Int16Array.from(IDX),
      dst: Int16Array.from(DST),
      len: Uint8Array.from(lenOf),
      ent,
      start: cnt,
      algOf: function (id) {
        const a = setups[setOf[id]],
          b = bases[baseOf[id]].alg;
        return a ? [a].concat(b, [invertMove(a)]) : b.slice();
      },
      count: baseOf.length,
    });
  }
  let bigProg = null;
  function bigReport(f) {
    if (typeof REPORT === "function") REPORT(Math.max(0, Math.min(1, f)));
  }
  function bigRun(L, s, tgt, cells, out, limit, maxKicks) {
    const { off, idx, dst, len, ent, start } = L;
    let iter = 0,
      kicks = 0,
      n0 = -1;
    const gainOf = function (id) {
      let gn = 0;
      for (let p = off[id]; p < off[id + 1]; p++) {
        const w = tgt[dst[p]];
        if (s[idx[p]] === w) gn++;
        if (s[dst[p]] === w) gn--;
      }
      return gn;
    };
    const apply = function (id) {
      const vals = [];
      for (let p = off[id]; p < off[id + 1]; p++) vals.push(s[idx[p]]);
      for (let p = off[id], k = 0; p < off[id + 1]; p++, k++) s[dst[p]] = vals[k];
      L.algOf(id).forEach(function (t) {
        out.push(t);
      });
    };
    while (iter++ < limit) {
      const wrong = [];
      for (const c of cells) if (s[c] !== tgt[c]) wrong.push(c);
      if (n0 < 0) n0 = wrong.length || 1;
      if (bigProg) bigReport(bigProg.base + bigProg.span * (1 - wrong.length / n0));
      if (!wrong.length) return true;
      let best = -1,
        bestScore = -1,
        pool = wrong;
      for (let pass = 0; pass < 2 && best < 0; pass++) {
        if (pass === 0 && wrong.length > 14) {
          pool = [];
          for (let k = 0; k < 14; k++) pool.push(wrong[(Math.random() * wrong.length) | 0]);
        } else pool = wrong;
        for (const t of pool)
          for (let q = start[t]; q < start[t + 1]; q++) {
            const e = ent[q],
              id = e >> 4,
              k = e & 15;
            if (s[idx[off[id] + k]] !== tgt[t]) continue;
            const gn = gainOf(id);
            if (gn < 1) continue;
            const sc = (gn * 1000) / len[id] + Math.random();
            if (sc > bestScore) {
              bestScore = sc;
              best = id;
            }
          }
      }
      if (best >= 0) {
        apply(best);
        continue;
      }
      if (kicks++ > maxKicks) {
        return false;
      }
      let tries = 0,
        pick = -1,
        pickGain = -9;
      while (tries++ < 400) {
        const t = wrong[(Math.random() * wrong.length) | 0],
          n = start[t + 1] - start[t];
        if (!n) continue;
        const e = ent[start[t] + ((Math.random() * n) | 0)],
          id = e >> 4;
        if (s[idx[off[id] + (e & 15)]] !== tgt[t] && Math.random() < 0.7) continue;
        const gn = gainOf(id);
        if (gn > pickGain || (gn === pickGain && Math.random() < 0.3)) {
          pickGain = gn;
          pick = id;
        }
        if (pickGain >= 0 && tries > 60) break;
      }
      if (pick >= 0) apply(pick);
    }
    return false;
  }
  function bigWingTargets(N, s, B) {
    const { g, total, cls, mid, piece } = B,
      tgt = new Int8Array(total).fill(-1),
      cells = [];
    if (N % 2 === 1) {
      for (let i = 0; i < total; i++) {
        if (cls[i] !== 1 || mid[i]) continue;
        const p = g.pos[i].slice();
        for (let a = 0; a < 3; a++) if (Math.abs(p[a]) !== N - 1) p[a] = 0;
        tgt[i] = s[g.map.get(p[0] + "," + p[1] + "," + p[2] + "|" + g.fof[i])];
        cells.push(i);
      }
      return { tgt, cells };
    }
    const locs = new Map();
    for (let i = 0; i < total; i++)
      if (cls[i] === 1 && g.fof[i] < g.fof[piece[i]]) {
        const key = g.fof[i] * 6 + g.fof[piece[i]];
        if (!locs.has(key)) locs.set(key, []);
        locs.get(key).push(i);
      }
    const entries = [],
      locKeys = Array.from(locs.keys());
    locKeys.forEach(function (lk) {
      const cnt = {};
      locs.get(lk).forEach(function (i) {
        const c = s[i] * 6 + s[piece[i]];
        cnt[c] = (cnt[c] || 0) + 1;
      });
      for (const c in cnt) entries.push({ lk, c: +c, n: cnt[c] + Math.random() * 0.5 });
    });
    entries.sort(function (a, b) {
      return b.n - a.n;
    });
    const usedL = {},
      usedP = {},
      assign = {};
    const pk = function (c) {
      const a = (c / 6) | 0,
        b = c % 6;
      return Math.min(a, b) * 6 + Math.max(a, b);
    };
    entries.forEach(function (e) {
      if (usedL[e.lk] || usedP[pk(e.c)]) return;
      usedL[e.lk] = 1;
      usedP[pk(e.c)] = 1;
      assign[e.lk] = e.c;
    });
    const freeP = [];
    for (let a = 0; a < 6; a++)
      for (let b = a + 1; b < 6; b++) if (b - a !== 3 && !usedP[a * 6 + b]) freeP.push(a * 6 + b);
    locKeys.forEach(function (lk) {
      if (!usedL[lk]) assign[lk] = freeP.shift();
    });
    locKeys.forEach(function (lk) {
      const c = assign[lk],
        a = (c / 6) | 0,
        b = c % 6;
      locs.get(lk).forEach(function (i) {
        tgt[i] = a;
        tgt[piece[i]] = b;
        cells.push(i, piece[i]);
      });
    });
    return { tgt, cells };
  }
  function bigLift3(N, s, B) {
    const f = new Array(54),
      m = N % 2 ? (N - 1) / 2 : 1;
    for (let x = 0; x < 54; x++) {
      const fc = (x / 9) | 0,
        r = ((x % 9) / 3) | 0,
        c = x % 3;
      f[x] = s[fc * B.n2 + (r === 1 ? m : r ? N - 1 : 0) * N + (c === 1 ? m : c ? N - 1 : 0)];
    }
    return f;
  }
  function bigFlags(f) {
    const cc = parseCorners(f);
    if (cc.err) return null;
    const e = edgeSlots3(f);
    let so = 0;
    for (let i = 0; i < 12; i++) {
      if (e.ep[i] < 0) return null;
      so += e.eo[i];
    }
    if (new Set(e.ep).size !== 12) return null;
    return { flip: so % 2 === 1, swap: parity(cc.cp) !== parity(e.ep) };
  }
  function simplifyBig(list) {
    const o = [];
    const qOf = function (t) {
      const l = t[t.length - 1];
      return l === "'" ? 3 : l === "2" ? 2 : 1;
    };
    const bOf = function (t) {
      const l = t[t.length - 1];
      return l === "'" || l === "2" ? t.slice(0, -1) : t;
    };
    for (const t of list) {
      if (o.length && bOf(o[o.length - 1]) === bOf(t)) {
        const q = (qOf(o.pop()) + qOf(t)) % 4;
        if (q) o.push(bOf(t) + (q === 1 ? "" : q === 2 ? "2" : "'"));
      } else o.push(t);
    }
    return o;
  }
  function bigDiagnose(N, s) {
    const B = bigPrep(N),
      { g, n2, total, m, piece, cls } = B,
      lines = [],
      bad = new Set();
    const add = function (text, cells) {
      lines.push([text]);
      (cells || []).forEach(function (i) {
        bad.add(i);
      });
    };
    const done = function (soft) {
      return { items: lines, msg: lines.map(lineText).join("\n"), bad: Array.from(bad), soft: !!soft };
    };
    const blank = [];
    for (let i = 0; i < total; i++) if (s[i] < 0) blank.push(i);
    if (blank.length) {
      add(blank.length === 1 ? "1 sticker is not painted yet." : blank.length + " stickers are not painted yet.", blank);
      return done();
    }
    const cnt = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < total; i++) cnt[s[i]]++;
    for (let k = 0; k < 6; k++)
      if (cnt[k] !== n2) {
        const cells = [];
        for (let i = 0; i < total; i++) if (s[i] === k) cells.push(i);
        add((cnt[k] < n2 ? "Too few " : "Too many ") + CN[k] + " stickers: " + cnt[k] + " of " + n2 + ".", cnt[k] < n2 ? [] : cells);
      }
    if (lines.length) return done();
    let sc = null;
    if (N % 2 === 1) {
      sc = [];
      const cs = [];
      for (let k = 0; k < 6; k++) {
        sc.push(s[k * n2 + m * N + m]);
        cs.push(k * n2 + m * N + m);
      }
      if (new Set(sc).size !== 6) {
        add("The six center pieces must have six different colors.", cs);
        return done();
      }
      const inv = [];
      sc.forEach(function (c, k) {
        inv[c] = k;
      });
      s = s.map(function (v) {
        return inv[v];
      });
    }
    const CNx = sc
      ? sc.map(function (c) {
          return CN[c];
        })
      : CN;
    const f = new Array(54).fill(0);
    for (let i = 0; i < 8; i++)
      for (const x of CF[i]) f[x] = s[((x / 9) | 0) * n2 + (((x % 9) / 3) | 0 ? N - 1 : 0) * N + (x % 3 ? N - 1 : 0)];
    const cells3 = function (i) {
      return CF[i].map(function (x) {
        return ((x / 9) | 0) * n2 + (((x % 9) / 3) | 0 ? N - 1 : 0) * N + (x % 3 ? N - 1 : 0);
      });
    };
    const seenC = {};
    for (let i = 0; i < 8; i++) {
      const cols = CF[i].map(function (x) {
          return f[x];
        }),
        cells = cells3(i);
      let ori = -1,
        n = 0;
      for (let t = 0; t < 3; t++)
        if (cols[t] === 0 || cols[t] === 3) {
          n++;
          ori = t;
        }
      let j = -1;
      if (n === 1)
        for (let q = 0; q < 8; q++)
          if (CC[q][0] === cols[ori] && CC[q][1] === cols[(ori + 1) % 3] && CC[q][2] === cols[(ori + 2) % 3]) j = q;
      if (j < 0) {
        add(
          "Corner " +
            CF[i].map(function (x) {
              return FACES[(x / 9) | 0];
            }).join("") +
            " (" +
            cols.map(function (c) {
              return CNx[c];
            }).join(", ") +
            "): this combination of colors does not exist.",
          cells,
        );
        continue;
      }
      (seenC[j] = seenC[j] || []).push(cells);
    }
    for (const j in seenC)
      if (seenC[j].length > 1) {
        const cells = [];
        seenC[j].forEach(function (c) {
          c.forEach(function (x) {
            cells.push(x);
          });
        });
        add(
          "Corner " +
            CC[j].map(function (c) {
              return CNx[c];
            }).join("-") +
            " appears " +
            seenC[j].length +
            " times.",
          cells,
        );
      }
    if (lines.length) return done();
    const cc = parseCorners(f);
    if (cc.tw) {
      const cells = [];
      for (let i = 0; i < 8; i++) cells3(i).forEach(function (x) {
        cells.push(x);
      });
      add("The corner twists do not add up: one corner is turned 120 degrees the wrong way.", cells);
      return done();
    }
    const byPair = {};
    for (let i = 0; i < total; i++)
      if (cls[i] === 1 && g.fof[i] < g.fof[piece[i]]) {
        const a = s[i],
          b = s[piece[i]];
        if (a === b || Math.abs(a - b) === 3) {
          add(
            "Edge piece (" + CNx[a] + ", " + CNx[b] + "): " + (a === b ? "both stickers have the same color." : CNx[a] + " and " + CNx[b] + " are opposite colors and never share an edge."),
            [i, piece[i]],
          );
          continue;
        }
        const key = Math.min(a, b) + "-" + Math.max(a, b);
        (byPair[key] = byPair[key] || []).push(i, piece[i]);
      }
    for (const key in byPair)
      if (byPair[key].length !== 2 * (N - 2))
        add(
          "Edge pieces " + key.split("-").map(function (v) {
            return CNx[+v];
          }).join("-") + " appear " + byPair[key].length / 2 + " times, but must appear " + (N - 2) + ".",
          byPair[key],
        );
    if (lines.length) return done();
    if (N % 2 === 1) {
      const seenM = {};
      for (let i = 0; i < total; i++)
        if (cls[i] === 1 && B.mid[i] && g.fof[i] < g.fof[piece[i]]) {
          const key = Math.min(s[i], s[piece[i]]) + "-" + Math.max(s[i], s[piece[i]]);
          (seenM[key] = seenM[key] || []).push(i, piece[i]);
        }
      for (const key in seenM)
        if (seenM[key].length > 2)
          add("The middle edge piece " + key.split("-").map(function (v) {
            return CNx[+v];
          }).join("-") + " appears more than once.", seenM[key]);
    }
    if (lines.length) return done();
    return null;
  }
  function solveBig(N, state) {
    const B = bigPrep(N),
      { g, total, cls, mid } = B,
      fail = function (t) {
        return { ok: false, error: t };
      };
    const t0 = Date.now();
    if (N % 2 === 1) {
      const inv = [];
      for (let k = 0; k < 6; k++) inv[state[k * B.n2 + B.m * N + B.m]] = k;
      state = state.map(function (v) {
        return inv[v];
      });
    }
    const s = state.slice(),
      out = [];
    let kc = 0;
    for (let attempt = 0; attempt < 12; attempt++) {
      const ctgt = new Int8Array(total).fill(-1),
        ccells = [];
      for (let i = 0; i < total; i++)
        if (cls[i] === 2 && !mid[i]) {
          ctgt[i] = g.fof[i];
          ccells.push(i);
        }
      bigProg = { base: 0, span: 0.45 };
      if (!bigRun(bigLib(N, 2), s, ctgt, ccells, out, 4000, 400)) continue;
      const wt = bigWingTargets(N, s, B);
      const snap = s.slice(),
        olen = out.length;
      bigProg = { base: 0.45, span: 0.45 };
      if (!bigRun(bigLib(N, 1), s, wt.tgt, wt.cells, out, 4000, 150)) {
        for (let i = 0; i < total; i++) s[i] = snap[i];
        out.length = olen;
        const kick = N >= 6 ? (kc++ % 2 ? "3R" : "2R") : "2R";
        out.push(kick);
        const np = applyPerm(s, movePerm(N, kick));
        for (let i = 0; i < total; i++) s[i] = np[i];
        continue;
      }
      bigProg = null;
      bigReport(0.93);
      let f = bigLift3(N, s, B);
      let fl = bigFlags(f);
      if (!fl) return fail("This cube cannot be solved. Check the colors of the edge pieces.");
      if (fl.flip || fl.swap) {
        const fix = bigParityFix(N, s, fl, out, B);
        if (!fix) continue;
        f = bigLift3(N, s, B);
        fl = bigFlags(f);
        if (!fl || fl.flip || fl.swap) continue;
      }
      const r = solveValid(3, f, "good");
      if (!r.ok) return r;
      for (const t of r.moves) out.push(t);
      const all = simplifyBig(out);
      return { ok: true, moves: all, ms: Date.now() - t0 };
    }
    return fail("This cube could not be solved. One of the pieces may be painted wrong.");
  }
  const BIG_OLL = "3Rw U2 3Rw 3Lw' 3Rw U2 3Rw U2 3Rw' U2 3Lw U2 3Rw' U2 3Rw U2 3Rw' U2 3Rw'";
  const BIG_PLL = "2R2 U2 2R2 3Uw2 2R2 3Uw2 3R2 U2 3R2 3Uw2 3R2 3Uw2";
  function bigApply(N, s, str, out) {
    const mv = parseAlg(N, str).moves;
    for (const t of mv) {
      const np = applyPerm(s, movePerm(N, t));
      for (let i = 0; i < s.length; i++) s[i] = np[i];
      out.push(t);
    }
  }
  function bigParityFix(N, s, fl, out, B) {
    if (N !== 6) return false;
    if (fl.flip) bigApply(N, s, BIG_OLL, out);
    let f2 = bigFlags(bigLift3(N, s, B));
    if (f2 && f2.swap) bigApply(N, s, BIG_PLL, out);
    return true;
  }
  const API = {
    FACES: FACES,
    geo: geo,
    moveInfo: moveInfo,
    movePerm: movePerm,
    applyPerm: applyPerm,
    applyMoves: applyMoves,
    parseAlg: parseAlg,
    invertMove: invertMove,
    invertAlg: invertAlg,
    solvedState: solvedState,
    isSolvedState: isSolvedState,
    normalFace: normalFace,
    rotClockwise: rotClockwise,
    diagnose: diagnose,
    solve: apiSolve,
    picSolve: picSolve3,
    solveBig: solveBig,
    explain: explainRun,
    scramble: apiScramble,
    warmup: apiWarmup,
  };
  return API;
}

