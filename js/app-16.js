function createMirrorEngine(cube) {
  const HN = [
    [0, 1, 0],
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
    [-1, 0, 0],
    [0, 0, -1],
  ];
  const UPV = [
    [0, 0, -1],
    [0, 1, 0],
    [0, 1, 0],
    [0, 0, 1],
    [0, 1, 0],
    [0, 1, 0],
  ];
  const RIGHTV = [
    [1, 0, 0],
    [0, 0, -1],
    [1, 0, 0],
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
  ];
  const g = cube.geo(3);
  const solved = cube.solvedState(3);
  const byCell = new Map();
  for (let i = 0; i < g.total; i++) {
    const key = g.pos[i].join(",");
    if (!byCell.has(key)) byCell.set(key, []);
    byCell.get(key).push(i);
  }
  const cellList = Array.from(byCell.values());
  const corners = cellList.filter(function (c) {
    return c.length === 3;
  });
  const edges = cellList.filter(function (c) {
    return c.length === 2;
  });
  const centres = cellList.filter(function (c) {
    return c.length === 1;
  });
  const positions = corners.concat(edges);

  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function rotationOf(idxs, cols) {
    const R = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
    const bodies = [],
      worlds = [];
    for (let k = 0; k < idxs.length; k++) {
      bodies.push(HN[cols[k]]);
      worlds.push(g.nor[idxs[k]]);
    }
    if (idxs.length === 2) {
      bodies.push(cross(bodies[0], bodies[1]));
      worlds.push(cross(worlds[0], worlds[1]));
    }
    for (let k = 0; k < bodies.length; k++)
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i][j] += worlds[k][i] * bodies[k][j];
    return R;
  }
  function det(R) {
    return (
      R[0][0] * (R[1][1] * R[2][2] - R[1][2] * R[2][1]) -
      R[0][1] * (R[1][0] * R[2][2] - R[1][2] * R[2][0]) +
      R[0][2] * (R[1][0] * R[2][1] - R[1][1] * R[2][0])
    );
  }
  function bodyAxis(R, v) {
    let best = 0,
      bv = -1;
    for (let j = 0; j < 3; j++) {
      const d = Math.abs(R[0][j] * v[0] + R[1][j] * v[1] + R[2][j] * v[2]);
      if (d > bv) {
        bv = d;
        best = j;
      }
    }
    return best;
  }
  function cellObs(idxs, cols) {
    if (idxs.length === 1) return [4];
    const home = [0, 0, 0];
    for (let k = 0; k < cols.length; k++) for (let a = 0; a < 3; a++) home[a] += HN[cols[k]][a];
    const R = rotationOf(idxs, cols);
    return idxs.map(function (i) {
      const f = g.fof[i];
      return (home[bodyAxis(R, RIGHTV[f])] + 1) * 3 + (home[bodyAxis(R, UPV[f])] + 1);
    });
  }
  function obsOf(state) {
    const out = new Array(g.total).fill(4);
    for (const idxs of cellList) {
      const o = cellObs(
        idxs,
        idxs.map(function (i) {
          return state[i];
        }),
      );
      idxs.forEach(function (i, k) {
        out[i] = o[k];
      });
    }
    return out;
  }
  function permutations(a) {
    if (a.length <= 1) return [a.slice()];
    const out = [];
    for (let i = 0; i < a.length; i++) {
      const rest = a.slice(0, i).concat(a.slice(i + 1));
      for (const p of permutations(rest)) out.push([a[i]].concat(p));
    }
    return out;
  }
  const pieces = positions.map(function (idxs) {
    return idxs.map(function (i) {
      return solved[i];
    });
  });
  function placements(idxs, cols) {
    const out = [];
    for (const arr of permutations(cols)) {
      if (idxs.length === 3 && det(rotationOf(idxs, arr)) < 0) continue;
      out.push({ cols: arr, obs: cellObs(idxs, arr) });
    }
    return out;
  }
  const table = positions.map(function (idxs) {
    const per = [];
    pieces.forEach(function (cols, p) {
      if (cols.length !== idxs.length) return;
      for (const pl of placements(idxs, cols)) per.push({ p: p, cols: pl.cols, obs: pl.obs });
    });
    return per;
  });

  function reconstruct(obsIn) {
    const cand = positions.map(function (idxs, pos) {
      return table[pos].filter(function (c) {
        for (let k = 0; k < idxs.length; k++) if (c.obs[k] !== obsIn[idxs[k]]) return false;
        return true;
      });
    });
    const bad = [];
    positions.forEach(function (idxs, pos) {
      if (cand[pos].length) return;
      idxs.forEach(function (i, k) {
        const ok = table[pos].some(function (c) {
          return c.obs[k] === obsIn[i];
        });
        if (!ok) bad.push(i);
      });
      if (
        !idxs.some(function (i) {
          return bad.indexOf(i) >= 0;
        })
      )
        idxs.forEach(function (i) {
          bad.push(i);
        });
    });
    if (bad.length) return { ok: false, kind: "shape", bad: bad };
    const rank = [2, 0, 1];
    function axisOfNormal(n) {
      return n[0] !== 0 ? 0 : n[1] !== 0 ? 1 : 2;
    }
    function cornerTwist(idxs, arr) {
      let r = 0,
        kk = 0;
      idxs.forEach(function (i, k) {
        if (g.nor[i][1] !== 0) r = k;
        if (arr[k] === 0 || arr[k] === 3) kk = k;
      });
      const n = idxs.map(function (i) {
        return g.nor[i];
      });
      const sign = det([n[0], n[1], n[2]]) > 0 ? 1 : -1;
      return (((sign > 0 ? kk - r : r - kk) % 3) + 3) % 3;
    }
    function edgeFlip(idxs, arr, pieceCols) {
      const a0 = axisOfNormal(g.nor[idxs[0]]),
        a1 = axisOfNormal(g.nor[idxs[1]]);
      const refK = rank[a0] <= rank[a1] ? 0 : 1;
      const goodAxis = rank[axisOfNormal(HN[pieceCols[0]])] <= rank[axisOfNormal(HN[pieceCols[1]])] ? 0 : 1;
      return arr[refK] === pieceCols[goodAxis] ? 0 : 1;
    }
    cand.forEach(function (list, pos) {
      const idxs = positions[pos];
      list.forEach(function (c) {
        c.tw = idxs.length === 3 ? cornerTwist(idxs, c.cols) : edgeFlip(idxs, c.cols, pieces[c.p]);
      });
    });
    const order = positions
      .map(function (_, i) {
        return i;
      })
      .sort(function (a, b) {
        const ca = positions[a].length === 3 ? 0 : 1,
          cb = positions[b].length === 3 ? 0 : 1;
        if (ca !== cb) return ca - cb;
        return cand[a].length - cand[b].length;
      });
    const used = new Array(pieces.length).fill(false);
    const chosen = new Array(positions.length).fill(null);
    let nodes = 0,
      best = null,
      bestCost = Infinity,
      leaves = 0,
      twistSum = 0,
      flipSum = 0,
      cost = 0;
    function leaf() {
      const st = solved.slice();
      positions.forEach(function (idxs, pos) {
        idxs.forEach(function (i, k) {
          st[i] = chosen[pos].cols[k];
        });
      });
      return cube.diagnose(3, st) ? null : st;
    }
    function homeCost(pos, c) {
      const idxs = positions[pos];
      if (c.p !== pos) return 3;
      for (let k = 0; k < idxs.length; k++) if (c.cols[k] !== solved[idxs[k]]) return 1;
      return 0;
    }
    function dfs(d) {
      if (nodes > 300000 || leaves >= 600 || cost >= bestCost) return;
      nodes++;
      if (d === order.length) {
        const st = leaf();
        if (st) {
          leaves++;
          if (cost < bestCost) {
            bestCost = cost;
            best = st;
          }
        }
        return;
      }
      const pos = order[d];
      const isCorner = positions[pos].length === 3;
      for (const c of cand[pos]) {
        if (used[c.p]) continue;
        used[c.p] = true;
        chosen[pos] = c;
        cost += c.hc;
        if (isCorner) twistSum += c.tw;
        else flipSum += c.tw;
        const lastCorner = d === 7,
          lastEdge = d === order.length - 1;
        const ok = (!lastCorner || twistSum % 3 === 0) && (!lastEdge || flipSum % 2 === 0);
        if (ok) dfs(d + 1);
        cost -= c.hc;
        if (isCorner) twistSum -= c.tw;
        else flipSum -= c.tw;
        used[c.p] = false;
      }
    }
    cand.forEach(function (list, pos) {
      list.forEach(function (c) {
        c.hc = homeCost(pos, c);
      });
      list.sort(function (a, b) {
        return a.hc - b.hc;
      });
    });
    dfs(0);
    if (!best) return { ok: false, kind: nodes > 300000 ? "limit" : "state", bad: [] };
    return { ok: true, state: best };
  }

  const faceMoves = [];
  "URFDLB".split("").forEach(function (f, fi) {
    ["", "'", "2"].forEach(function (q) {
      faceMoves.push({ name: f + q, face: fi, perm: cube.movePerm(3, f + q) });
    });
  });
  const opposite = [3, 4, 5, 0, 1, 2];
  function quick(obsIn, maxDepth) {
    const target = obsIn.join();
    for (let depth = 1; depth <= maxDepth; depth++) {
      const seq = [];
      let hit = null;
      const walk = function (state, last, left) {
        if (hit) return;
        if (left === 0) {
          if (obsOf(state).join() === target) hit = { state: state, seq: seq.slice() };
          return;
        }
        for (const m of faceMoves) {
          if (m.face === last) continue;
          if (last >= 0 && opposite[last] === m.face && m.face < last) continue;
          seq.push(m.name);
          walk(cube.applyPerm(state, m.perm), m.face, left - 1);
          seq.pop();
          if (hit) return;
        }
      };
      walk(solved.slice(), -1, depth);
      if (hit) return hit;
    }
    return null;
  }
  function solve(obsIn) {
    const q = quick(obsIn, 4);
    if (q) {
      return {
        ok: true,
        start: q.state,
        moves: cube.invertAlg(q.seq),
      };
    }
    const r = reconstruct(obsIn);
    if (!r.ok) return r;
    const s = cube.solve(3, r.state, "good");
    if (!s.ok) return { ok: false, kind: "state", bad: [] };
    return { ok: true, start: r.state, moves: s.moves };
  }
  function isSolvedObs(state) {
    const a = obsOf(state),
      b = obsOf(solved);
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  return {
    obs: obsOf,
    reconstruct: reconstruct,
    solve: solve,
    isSolved: isSolvedObs,
    solvedObs: obsOf(solved),
  };
}

function createEngines() {
  const cube = createCubeEngine();
  const mir = createMirrorEngine(cube);
  const extra = {
    mirObs: mir.obs,
    mirReconstruct: mir.reconstruct,
    mirSolve: mir.solve,
    mirIsSolved: mir.isSolved,
    mirSolvedObs: mir.solvedObs,
  };
  return Object.assign({}, cube, extra);
}

const ENGINE_SRC =
  [
    createCubeEngine,
    createMirrorEngine,
    createEngines,
  ]
    .map(function (f) {
      return f.toString();
    })
    .join("\n") + "\nvar API = createEngines();";

