"use strict";
  function hlCells(N, m) {
    const t = tokInfo(m),
      U = t.U,
      fi = "URFDLB".indexOf(U),
      g = E.geo(N),
      out = [];
    if (fi < 0) {
      const sl = "MES".indexOf(U);
      if (sl < 0) return out;
      const ex = [[1, 4], [0, 3], [2, 5]][sl],
        si = E.moveInfo(N, toEng(m));
      for (let i = 0; i < g.total; i++) if (si && si.test(g.pos[i]) && ex.indexOf(g.fof[i]) < 0) out.push(i);
      return out;
    }
    const info = E.moveInfo(N, toEng(m));
    const spread = t.wide || t.inner;
    for (let i = 0; i < g.total; i++) {
      if (g.fof[i] === fi) {
        if (!t.inner) out.push(i);
      } else if (spread && info && info.test(g.pos[i]) && g.fof[i] !== (fi + 3) % 6) out.push(i);
    }
    return out;
  }
  function pieceGroups(N) {
    const g = E.geo(N),
      mp = new Map();
    for (let i = 0; i < g.total; i++) {
      const k = g.pos[i].join();
      if (!mp.has(k)) mp.set(k, []);
      mp.get(k).push(i);
    }
    return Array.from(mp.values());
  }
  function humanLeft3(s) {
    const g = E.geo(3),
      groups = pieceGroups(3);
    const cen = function (f) {
      return s[f * 9 + 4];
    };
    const homeOk = function (p) {
      return p.every(function (i) {
        return s[i] === cen(g.fof[i]);
      });
    };
    const placed = function (p) {
      const want = p
        .map(function (i) {
          return cen(g.fof[i]);
        })
        .sort()
        .join();
      const have = p
        .map(function (i) {
          return s[i];
        })
        .sort()
        .join();
      return want === have;
    };
    let best = null;
    for (let b = 0; b < 6; b++) {
      const o = (b + 3) % 6;
      const onF = function (p, f) {
        return p.some(function (i) {
          return g.fof[i] === f;
        });
      };
      const edges = groups.filter(function (p) {
        return p.length === 2;
      });
      const corners = groups.filter(function (p) {
        return p.length === 3;
      });
      const cross = edges.filter(function (p) {
        return onF(p, b) && homeOk(p);
      }).length;
      const c1 = corners.filter(function (p) {
        return onF(p, b) && homeOk(p);
      }).length;
      const mid = edges.filter(function (p) {
        return !onF(p, b) && !onF(p, o) && homeOk(p);
      }).length;
      const llEdgesO = edges.filter(function (p) {
        return (
          onF(p, o) &&
          p.some(function (i) {
            return g.fof[i] === o && s[i] === cen(o);
          })
        );
      }).length;
      const llCornersO = corners.filter(function (p) {
        return (
          onF(p, o) &&
          p.some(function (i) {
            return g.fof[i] === o && s[i] === cen(o);
          })
        );
      }).length;
      const llCornersP = corners.filter(function (p) {
        return onF(p, o) && placed(p);
      }).length;
      const llEdgesP = edges.filter(function (p) {
        return onF(p, o) && homeOk(p);
      }).length;
      const score = cross * 100 + c1 * 40 + mid * 30 + llEdgesO * 4 + llCornersO * 3 + llCornersP * 2 + llEdgesP;
      if (!best || score > best.score)
        best = {
          score: score,
          b: b,
          cross: cross,
          c1: c1,
          mid: mid,
          eo: llEdgesO,
          co: llCornersO,
          cp: llCornersP,
          ep: llEdgesP,
        };
    }
    const bc = COLOR_NAMES[cen(best.b)] || "";
    const rows = [["Base colour", bc]];
    const steps = [
      ["First layer cross", best.cross, 4],
      ["First layer corners", best.c1, 4],
      ["Middle layer edges", best.mid, 4],
      ["Last layer cross", best.eo, 4],
      ["Last layer corners placed", best.cp, 4],
      ["Last layer corners turned", best.co, 4],
      ["Last layer edges placed", best.ep, 4],
    ];
    steps.forEach(function (x) {
      rows.push([x[0], x[1] + " / " + x[2]]);
    });
    return rows;
  }
  function humanLeft2(s) {
    let first = 0,
      last = 0;
    for (let f = 0; f < 6; f++) {
      let u = 0;
      for (let i = f * 4; i < f * 4 + 4; i++) if (s[i] === s[f * 4]) u++;
      if (u > first) {
        first = u;
        last = 0;
        const o = (f + 3) % 6;
        for (let i = o * 4; i < o * 4 + 4; i++) if (s[i] === s[o * 4]) last++;
      }
    }
    return [
      ["First layer face", first + " / 4"],
      ["Last layer face", last + " / 4"],
    ];
  }
  function humanLeft4(s) {
    const g = E.geo(4),
      groups = pieceGroups(4);
    let centres = 0;
    for (let f = 0; f < 6; f++) {
      const c = s[f * 16 + 5];
      if (s[f * 16 + 6] === c && s[f * 16 + 9] === c && s[f * 16 + 10] === c) centres++;
    }
    const loc = new Map();
    groups
      .filter(function (p) {
        return p.length === 2;
      })
      .forEach(function (p) {
        const k = p
          .map(function (i) {
            return g.fof[i];
          })
          .sort()
          .join();
        if (!loc.has(k)) loc.set(k, []);
        loc.get(k).push(p);
      });
    let paired = 0;
    loc.forEach(function (list) {
      if (list.length !== 2) return;
      const key = function (p) {
        return p
          .map(function (i) {
            return g.fof[i] + ":" + s[i];
          })
          .sort()
          .join();
      };
      if (key(list[0]) === key(list[1])) paired++;
    });
    return [
      ["Centres done", centres + " / 6"],
      ["Edges paired", paired + " / 12"],
    ];
  }
  function humanLeftBig(N, s) {
    const g = E.geo(N),
      n2 = N * N,
      groups = pieceGroups(N);
    let centres = 0;
    for (let f = 0; f < 6; f++) {
      const c = s[f * n2 + N + 1];
      let ok = true;
      for (let r = 1; r < N - 1 && ok; r++)
        for (let q = 1; q < N - 1; q++)
          if (s[f * n2 + r * N + q] !== c) {
            ok = false;
            break;
          }
      if (ok) centres++;
    }
    const loc = new Map();
    groups
      .filter(function (p) {
        return p.length === 2;
      })
      .forEach(function (p) {
        const k = p
          .map(function (i) {
            return g.fof[i];
          })
          .sort()
          .join();
        if (!loc.has(k)) loc.set(k, []);
        loc.get(k).push(p);
      });
    const key = function (p) {
      return p
        .map(function (i) {
          return g.fof[i] + ":" + s[i];
        })
        .sort()
        .join();
    };
    let paired = 0;
    loc.forEach(function (list) {
      const k0 = key(list[0]);
      if (
        list.every(function (p) {
          return key(p) === k0;
        })
      )
        paired++;
    });
    return [
      ["Centres done", centres + " / 6"],
      ["Edges paired", paired + " / 12"],
    ];
  }
  function simplifyMoves(list) {
    const axisOf = function (L) {
      const u = L.toUpperCase();
      return "UD".indexOf(u) >= 0 ? 0 : "RL".indexOf(u) >= 0 ? 1 : 2;
    };
    const out = [];
    list.forEach(function (m) {
      const L = m[0],
        n = m.length === 1 ? 1 : m[1] === "2" ? 2 : 3;
      let k = out.length - 1;
      while (k >= 0 && out[k].L !== L && axisOf(out[k].L) === axisOf(L)) k--;
      if (k >= 0 && out[k].L === L) {
        out[k].n = (out[k].n + n) % 4;
        if (!out[k].n) out.splice(k, 1);
      } else out.push({ L: L, n: n });
    });
    return out.map(function (x) {
      return x.L + (x.n === 1 ? "" : x.n === 2 ? "2" : "'");
    });
  }
  function humanLeft(N, s) {
    if (s.some(function (v) {
      return v < 0;
    }))
      return [];
    if (N === 3) return humanLeft3(s);
    if (N === 2) return humanLeft2(s);
    if (N === 4) return humanLeft4(s);
    return humanLeftBig(N, s);
  }

