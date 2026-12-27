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

  const PCK = {};
  function pcModel(kind) {
    if (PCK[kind] && PCK[kind].m) return PCK[kind].m;
    const d = get(kind),
      ns = d.stickers.length,
      groups = {},
      order = [],
      names = [],
      perms = [];
    for (let i = 0; i < ns; i++) {
      let sig = "";
      d.moves.forEach(function (m) {
        sig += m.members.indexOf(i) >= 0 ? "1" : "0";
      });
      if (sig.indexOf("1") < 0) continue;
      if (!groups[sig]) {
        groups[sig] = [];
        order.push(sig);
      }
      groups[sig].push(i);
    }
    const slots = order.map(function (sig) {
      const g = groups[sig];
      if (g.length < 3) return g;
      let w = [0, 0, 0];
      g.forEach(function (i) {
        w = add(w, d.stickers[i].centre);
      });
      const wu = unit(w),
        u0 = unit(sub(d.stickers[g[0]].centre, mul(wu, dot(d.stickers[g[0]].centre, wu)))),
        v0 = cross(wu, u0);
      return g.slice().sort(function (x, y) {
        const cx = sub(d.stickers[x].centre, mul(wu, dot(d.stickers[x].centre, wu))),
          cy = sub(d.stickers[y].centre, mul(wu, dot(d.stickers[y].centre, wu)));
        return Math.atan2(dot(cx, v0), dot(cx, u0)) - Math.atan2(dot(cy, v0), dot(cy, u0));
      });
    });
    const n = slots.length,
      slotOf = new Int16Array(ns),
      idxIn = new Int16Array(ns),
      fixedSt = [];
    for (let i = 0; i < ns; i++)
      if (
        !d.moves.some(function (m) {
          return m.members.indexOf(i) >= 0;
        })
      )
        fixedSt.push(i);
    slots.forEach(function (g, k) {
      g.forEach(function (i, j) {
        slotOf[i] = k;
        idxIn[i] = j;
      });
    });
    d.moves.forEach(function (m) {
      [m.name, m.name + "'"].forEach(function (nm) {
        names.push(nm);
        perms.push(d.perms[nm]);
      });
    });
    const size = slots.map(function (g) {
      return g.length;
    });
    const eff = perms.map(function (p) {
      const dst = new Uint8Array(n),
        tw = new Uint8Array(n);
      for (let k = 0; k < n; k++) {
        const t = p[slots[k][0]];
        dst[k] = slotOf[t];
        tw[k] = idxIn[t];
      }
      return { d: dst, t: tw };
    });
    const inv = names.map(function (nm) {
      return names.indexOf(nm.charAt(nm.length - 1) === "'" ? nm.slice(0, -1) : nm + "'");
    });
    return ((PCK[kind] = PCK[kind] || {}).m = { fixedSt: fixedSt, d: d, n: n, slots: slots, size: size, names: names, eff: eff, inv: inv });
  }
  function pcCompose(M, a, b) {
    const n = M.n,
      dst = new Uint8Array(n),
      tw = new Uint8Array(n);
    for (let k = 0; k < n; k++) {
      const m = a.d[k];
      dst[k] = b.d[m];
      tw[k] = (a.t[k] + b.t[m]) % M.size[k];
    }
    return { d: dst, t: tw };
  }
  function pcChanged(e) {
    const c = [];
    for (let k = 0; k < e.d.length; k++) if (e.d[k] !== k || e.t[k]) c.push(k);
    return c;
  }
  function pcKey(e, c) {
    let s = "";
    for (let i = 0; i < c.length; i++) s += c[i] + ">" + e.d[c[i]] + "/" + e.t[c[i]] + ",";
    return s;
  }
  function pcCyc(t, s, c) {
    const lo = Math.min(t, s, c);
    if (lo === t) return t + "," + s + "," + c;
    if (lo === s) return s + "," + c + "," + t;
    return c + "," + t + "," + s;
  }
  function pcLib(kind, m) {
    const M = pcModel(kind);
    PCK[kind].libs = PCK[kind].libs || {};
    if (PCK[kind].libs[m]) return PCK[kind].libs[m];
    const N = M.names.length,
      seen = new Map(),
      cyc = new Map(),
      queue = [];
    function sup(e) {
      const c = [];
      for (let k = 0; k < M.n; k++) if (M.size[k] === m && (e.d[k] !== k || e.t[k])) c.push(k);
      return c;
    }
    function addEn(w, e) {
      const c = sup(e);
      if (c.length !== 3) return;
      if (m === 2 && pcChanged(e).length !== 3) return;
      const key = pcKey(e, c);
      if (seen.has(key)) return;
      const en = { w: w, e: e, c: c };
      seen.set(key, en);
      queue.push(en);
      let k0 = c[0];
      c.forEach(function (k) {
        if (k < k0) k0 = k;
      });
      const ck = pcCyc(k0, e.d[k0], e.d[e.d[k0]]);
      if (!cyc.has(ck)) cyc.set(ck, []);
      cyc.get(ck).push(en);
    }
    function wordEff(w) {
      let e = { d: new Uint8Array(M.n), t: new Uint8Array(M.n) };
      for (let k = 0; k < M.n; k++) e.d[k] = k;
      w.forEach(function (x) {
        e = pcCompose(M, e, M.eff[x]);
      });
      return e;
    }
    function invWord(w) {
      return w
        .slice()
        .reverse()
        .map(function (x) {
          return M.inv[x];
        });
    }
    if (m === 2) {
      for (let a = 0; a < N; a++)
        for (let b = a + 1; b < N; b++) {
          const w = [a, b, M.inv[a], M.inv[b]];
          addEn(w, wordEff(w));
        }
    } else {
      PC_QUADS.forEach(function (q) {
        const w1 = [q[0], q[1], M.inv[q[0]], M.inv[q[1]]],
          w2 = [q[2], q[3], M.inv[q[2]], M.inv[q[3]]],
          w = w1.concat(w2, invWord(w1), invWord(w2));
        addEn(w, wordEff(w));
      });
    }
    for (let q = 0; q < queue.length; q++) {
      const en = queue[q];
      for (let x = 0; x < N; x++) {
        if (en.w[0] === M.inv[x]) continue;
        addEn([x].concat(en.w, [M.inv[x]]), pcCompose(M, pcCompose(M, M.eff[x], en.e), M.eff[M.inv[x]]));
      }
    }
    return (PCK[kind].libs[m] = { cyc: cyc });
  }
  function pcTwists(M) {
    if (M.tw) return M.tw;
    const N = M.names.length,
      out = {};
    for (let a = 0; a < N; a++)
      for (let b = 0; b < N; b++) {
        if (a === b || M.inv[a] === b) continue;
        const w = [a, b, a, M.inv[b], a, b, a, M.inv[b]];
        let e = { d: new Uint8Array(M.n), t: new Uint8Array(M.n) };
        for (let k = 0; k < M.n; k++) e.d[k] = k;
        w.forEach(function (x) {
          e = pcCompose(M, e, M.eff[x]);
        });
        const ch = pcChanged(e);
        if (ch.length !== 1 || M.size[ch[0]] !== 3) continue;
        const key = ch[0] + "," + e.t[ch[0]];
        if (!out[key] || out[key].w.length > w.length) out[key] = { w: w, e: e };
      }
    return (M.tw = out);
  }
  function pcApply(M, S, e) {
    const pc = S.pc.slice(),
      o = S.o.slice();
    for (let k = 0; k < pc.length; k++) {
      const m = e.d[k];
      pc[m] = S.pc[k];
      o[m] = (S.o[k] + e.t[k]) % M.size[k];
    }
    return { pc: pc, o: o };
  }
  function mpOrbits(M) {
    if (M.orb) return M.orb;
    const orb = new Int16Array(M.n).fill(-1);
    let c = 0;
    for (let k = 0; k < M.n; k++) {
      if (orb[k] >= 0) continue;
      orb[k] = c;
      const q = [k];
      while (q.length) {
        const x = q.pop();
        M.eff.forEach(function (e) {
          const y = e.d[x];
          if (orb[y] < 0) {
            orb[y] = c;
            q.push(y);
          }
        });
      }
      c++;
    }
    return (M.orb = orb);
  }
  function mpTwistMacros(M) {
    if (M.mtw) return M.mtw;
    const out = {};
    const base = pcTwists(M);
    Object.keys(base).forEach(function (k) {
      out[k] = base[k];
    });
    const tips = {};
    for (let x = 0; x < M.names.length; x++) {
      const ch = pcChanged(M.eff[x]);
      if (ch.length !== 1 || M.size[ch[0]] !== 3) continue;
      tips[ch[0]] = 1;
      const key = ch[0] + "," + M.eff[x].t[ch[0]];
      if (!out[key] || out[key].w.length > 1) out[key] = { w: [x], e: M.eff[x] };
    }
    ["Uc Lb' Uc' Lb' Uc Lb' Uc' Lb'","Uc Lb Uc' Lb Uc Lb Uc' Lb","Uc Rb' Uc' Rb' Uc Rb' Uc' Rb'","Uc Rb Uc' Rb Uc Rb Uc' Rb","Ub' Lc Ub' Lc' Ub' Lc Ub' Lc'","Ub Lc Ub Lc' Ub Lc Ub Lc'","Uc Bb' Uc' Bb' Uc Bb' Uc' Bb'","Uc Bb Uc' Bb Uc Bb Uc' Bb"].forEach(function (str) {
      const w = str.split(" ").map(function (nm) {
        return M.names.indexOf(nm);
      });
      let e = { d: new Uint8Array(M.n), t: new Uint8Array(M.n) };
      for (let k = 0; k < M.n; k++) e.d[k] = k;
      w.forEach(function (x) {
        e = pcCompose(M, e, M.eff[x]);
      });
      const ch = pcChanged(e);
      for (let q = 0; q < ch.length; q++) if (!tips[ch[q]]) out[ch[q] + "," + e.t[ch[q]]] = { w: w, e: e };
    });
    return (M.mtw = out);
  }
  function mpRank(p) {
    let r = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      let c = 0;
      for (let j = i + 1; j < n; j++) if (p[j] < p[i]) c++;
      r = r * (n - i) + c;
    }
    return r;
  }
  function mpUnrank(r, n) {
    const c = new Array(n);
    for (let i = n - 1; i >= 0; i--) {
      const base = n - i;
      c[i] = r % base;
      r = (r - c[i]) / base;
    }
    const avail = [];
    for (let i = 0; i < n; i++) avail.push(i);
    const p = new Array(n);
    for (let i = 0; i < n; i++) p[i] = avail.splice(c[i], 1)[0];
    return p;
  }
  function mpJoint(M, state, home, hk, key) {
    const orb = mpOrbits(M),
      NM = M.names.length;
    let bOrb = -1;
    for (let k = 0; k < M.n; k++) if (M.size[k] === 2 && M.slots.length) {
      let cnt = 0;
      for (let j = 0; j < M.n; j++) if (orb[j] === orb[k]) cnt++;
      if (cnt === 6) bOrb = orb[k];
    }
    const bs = [],
      cen = [];
    for (let k = 0; k < M.n; k++) {
      if (M.size[k] === 1) cen.push(k);
      if (orb[k] === bOrb && M.size[k] === 2) bs.push(k);
    }
    let J = M.jt;
    if (!J) {
      const NB = 720 * 64,
        bi = {},
        cj = {};
      bs.forEach(function (k, i) {
        bi[k] = i;
      });
      cen.forEach(function (k, i) {
        cj[k] = i;
      });
      const btab = new Int32Array(NB * NM),
        ctab = new Int32Array(24 * NM);
      for (let x = 0; x < NM; x++) {
        const e = M.eff[x],
          dB = bs.map(function (k) {
            return bi[e.d[k]];
          }),
          tB = bs.map(function (k) {
            return e.t[k];
          }),
          dC = cen.map(function (k) {
            return cj[e.d[k]];
          });
        for (let r = 0; r < 24; r++) {
          const p = mpUnrank(r, 4),
            q = new Array(4);
          for (let i = 0; i < 4; i++) q[dC[i]] = p[i];
          ctab[r * NM + x] = mpRank(q);
        }
        for (let r = 0; r < 720; r++) {
          const p = mpUnrank(r, 6);
          for (let ob = 0; ob < 64; ob++) {
            const q = new Array(6);
            let nb = 0;
            for (let i = 0; i < 6; i++) {
              q[dB[i]] = p[i];
              if ((((ob >> i) & 1) + tB[i]) & 1) nb |= 1 << dB[i];
            }
            btab[(r * 64 + ob) * NM + x] = mpRank(q) * 64 + nb;
          }
        }
      }
      J = M.jt = { btab: btab, ctab: ctab, NB: NB };
    }
    const hb = bs.map(function (k) {
      return hk[k];
    });
    const pb = [],
      ob = [],
      pc = [];
    for (let i = 0; i < 6; i++) {
      const k = bs[i],
        cs = M.slots[k].map(function (t) {
          return state[t];
        }),
        kk = cs.slice().sort().join(","),
        h = hb.indexOf(kk);
      if (h < 0) return null;
      const hs = M.slots[bs[h]];
      let o = -1;
      for (let j = 0; j < 2; j++) if (cs[j] === home[hs[0]] && cs[(j + 1) % 2] === home[hs[1]]) o = j;
      if (o < 0) return null;
      pb.push(h);
      ob.push(o);
    }
    if (
      pb.slice().sort().join() !== "0,1,2,3,4,5"
    )
      return null;
    let obits = 0;
    ob.forEach(function (v, i) {
      if (v) obits |= 1 << i;
    });
    const hc = cen.map(function (k) {
      return home[M.slots[k][0]];
    });
    for (let i = 0; i < 4; i++) {
      const c = hc.indexOf(state[M.slots[cen[i]][0]]);
      if (c < 0) return null;
      pc.push(c);
    }
    if (pc.slice().sort().join() !== "0,1,2,3") return null;
    const startB = mpRank(pb) * 64 + obits,
      startC = mpRank(pc),
      NB = J.NB,
      total = 24 * NB,
      start = startC * NB + startB;
    if (start === 0) return [];
    const prev = new Int32Array(total).fill(-1),
      pm = new Int8Array(total);
    prev[start] = start;
    let fr = [start],
      goalFound = false;
    while (fr.length && !goalFound) {
      const nx = [];
      for (let q = 0; q < fr.length && !goalFound; q++) {
        const cur = fr[q],
          c = (cur / NB) | 0,
          b = cur - c * NB;
        for (let x = 0; x < NM; x++) {
          const nc = J.ctab[c * NM + x],
            nb = J.btab[b * NM + x],
            ns = nc * NB + nb;
          if (prev[ns] >= 0) continue;
          prev[ns] = cur;
          pm[ns] = x;
          nx.push(ns);
          if (ns === 0) {
            goalFound = true;
            break;
          }
        }
      }
      fr = nx;
    }
    if (!goalFound) return null;
    const path = [];
    let at = 0;
    while (at !== start) {
      path.push(pm[at]);
      at = prev[at];
    }
    path.reverse();
    return path;
  }
  function mpPrepare(M, state, home, variant) {
    const n = M.n,
      orb = mpOrbits(M),
      key = function (g, st) {
        return g
          .map(function (i) {
            return st[i];
          })
          .sort()
          .join(",");
      },
      hk = M.slots.map(function (g) {
        return key(g, home);
      });
    const word = [];
    const path = mpJoint(M, state, home, hk, key);
    if (!path) return null;
    path.forEach(function (x) {
      word.push(x);
    });
    const st = apply(
      "mpyra",
      state,
      path.map(function (x) {
        return M.names[x];
      })
    );
    const S = { pc: new Array(n), o: new Array(n).fill(0) };
    const ck = M.slots.map(function (g) {
      return key(g, st);
    });
    for (let k = 0; k < n; k++) if (M.size[k] === 1 || M.size[k] === 3) S.pc[k] = k;
    for (let k = 0; k < n; k++) if ((M.size[k] === 1 || M.size[k] === 3) && ck[k] !== hk[k]) return null;
    const maxOrb = Math.max.apply(null, Array.prototype.slice.call(orb)) + 1;
    for (let b = 0; b < maxOrb; b++) {
      const slots = [];
      for (let k = 0; k < n; k++) if (orb[k] === b && M.size[k] === 2) slots.push(k);
      if (!slots.length) continue;
      const free = {},
        moved = [];
      slots.forEach(function (k) {
        (free[hk[k]] = free[hk[k]] || []).push(k);
      });
      slots.forEach(function (k) {
        if (ck[k] === hk[k]) {
          const l = free[hk[k]];
          l.splice(l.indexOf(k), 1);
          S.pc[k] = k;
        } else moved.push(k);
      });
      for (let q = 0; q < moved.length; q++) {
        const k = moved[q],
          l = free[ck[k]];
        if (!l || !l.length) return null;
        S.pc[k] = l.shift();
      }
      const hs = {};
      slots.forEach(function (k) {
        (hs[hk[k]] = hs[hk[k]] || []).push(k);
      });
      let bit = 0;
      Object.keys(hs).forEach(function (kk) {
        if (hs[kk].length !== 2) return;
        if ((variant >> bit++) & 1) {
          const p1 = slots.filter(function (k) {
            return S.pc[k] === hs[kk][0];
          })[0],
            p2 = slots.filter(function (k) {
              return S.pc[k] === hs[kk][1];
            })[0];
          const t = S.pc[p1];
          S.pc[p1] = S.pc[p2];
          S.pc[p2] = t;
        }
      });
      let par = 0;
      const seen = {};
      slots.forEach(function (k) {
        if (seen[k]) return;
        let c = 0,
          x = k;
        while (!seen[x]) {
          seen[x] = 1;
          x = S.pc[x];
          c++;
        }
        par += c - 1;
      });
      if (par % 2) return null;
    }
    for (let k = 0; k < n; k++) {
      const m = M.size[k],
        h = S.pc[k];
      if (m === 1) continue;
      const cs = M.slots[k].map(function (i) {
        return st[i];
      });
      let o = -1;
      for (let j = 0; j < m; j++) {
        let okk = true;
        for (let i = 0; i < m; i++) if (cs[(j + i) % m] !== home[M.slots[h][i]]) okk = false;
        if (okk) o = j;
      }
      if (o < 0) return null;
      S.o[k] = o;
    }
    return { S: S, word: word };
  }
  function pcSolve(kind, state) {
    if (kind !== "mpyra") return pcSolveV(kind, state, 0);
    for (let v = 0; v < 64; v++) {
      const r = pcSolveV(kind, state, v);
      if (r.ok) return r;
    }
    return { ok: false, error: "This position can not be solved. Check the colours." };
  }
  function pcSolveV(kind, state, variant) {
    const M = pcModel(kind),
      n = M.n,
      bad = { ok: false, error: "This position can not be solved. Check the colours." },
      home = M.d.home;
    const byKey = {};
    M.slots.forEach(function (g, k) {
      byKey[
        g
          .map(function (i) {
            return home[i];
          })
          .sort()
          .join(",")
      ] = k;
    });
    let S = { pc: [], o: [] };
    let pre = null;
    if (kind === "mpyra") {
      pre = mpPrepare(M, state, home, variant);
      if (!pre) return bad;
      S = pre.S;
    }
    const used = {};
    for (let q = 0; q < M.fixedSt.length; q++) if (state[M.fixedSt[q]] !== home[M.fixedSt[q]]) return bad;
    for (let k = 0; k < n && !pre; k++) {
      const cs = M.slots[k].map(function (i) {
          return state[i];
        }),
        h = byKey[cs.slice().sort().join(",")];
      if (h === undefined || used[h] || M.size[h] !== M.size[k] || (kind === "redi" && M.size[k] === 3 && h !== k)) return bad;
      used[h] = 1;
      const m = M.size[k];
      let o = -1;
      for (let j = 0; j < m; j++) {
        let okk = true;
        for (let i = 0; i < m; i++) if (cs[(j + i) % m] !== home[M.slots[h][i]]) okk = false;
        if (okk) o = j;
      }
      if (o < 0) return bad;
      S.pc.push(h);
      S.o.push(o);
    }
    const word = pre ? pre.word.slice() : [];
    function use(en) {
      S = pcApply(M, S, en.e);
      for (let i = 0; i < en.w.length; i++) word.push(en.w[i]);
    }
    const sizes = kind === "crystal" ? [3, 2] : [2];
    for (let si = 0; si < sizes.length; si++) {
      const m = sizes[si],
        L = pcLib(kind, m);
      for (let s = 0; s < n; s++) {
        if (M.size[s] !== m || S.pc[s] === s) continue;
        let t = -1;
        for (let k = 0; k < n; k++) if (S.pc[k] === s) t = k;
        let best = null,
          bestOk = false;
        for (let c = 0; c < n; c++) {
          if (c === s || c === t || S.pc[c] === c || M.size[c] !== m) continue;
          const list = L.cyc.get(pcCyc(t, s, c));
          if (!list) continue;
          list.forEach(function (en) {
            const okOr = (S.o[t] + en.e.t[t]) % m === 0;
            if (!best || (okOr && !bestOk) || (okOr === bestOk && en.w.length < best.w.length)) {
              best = en;
              bestOk = okOr;
            }
          });
        }
        if (!best) return bad;
        use(best);
      }
      for (let guard = 0; guard < 200; guard++) {
        let a = -1,
          b = -1;
        for (let k = 0; k < n; k++)
          if (M.size[k] === m && S.o[k]) {
            if (a < 0) a = k;
            else if (b < 0) b = k;
          }
        if (a < 0) break;
        if (b < 0) return bad;
        const tau = S.o[a];
        let done = null;
        for (let c = 0; c < n && !done; c++) {
          if (c === a || c === b || M.size[c] !== m) continue;
          const l1 = L.cyc.get(pcCyc(a, b, c)),
            l2 = L.cyc.get(pcCyc(a, c, b));
          if (!l1 || !l2) continue;
          for (let x = 0; x < l1.length && !done; x++)
            for (let y = 0; y < l2.length; y++) {
              const e = pcCompose(M, l1[x].e, l2[y].e);
              let okk = e.t[a] === (m - tau) % m && e.t[b] === tau % m && e.t[c] === 0;
              for (let k = 0; k < n && okk; k++) if (M.size[k] === m && e.d[k] !== k) okk = false;
              for (let k = 0; k < n && okk; k++) if (M.size[k] === m && k !== a && k !== b && k !== c && e.t[k]) okk = false;
              if (okk) {
                done = { w: l1[x].w.concat(l2[y].w), e: e };
                break;
              }
            }
        }
        if (!done) return bad;
        use(done);
      }
    }
    if (kind === "redi" || kind === "mpyra") {
      const mac = kind === "mpyra" ? mpTwistMacros(M) : pcTwists(M);
      const ord = [];
      for (let k = 0; k < n; k++) if (M.size[k] === 3) ord.push(k);
      if (kind === "mpyra")
        ord.sort(function (a, b) {
          const wa = mac[a + ",1"] ? mac[a + ",1"].w.length : 0,
            wb = mac[b + ",1"] ? mac[b + ",1"].w.length : 0;
          return wb - wa;
        });
      for (let qq = 0; qq < ord.length; qq++) {
        const k = ord[qq];
        if (!S.o[k]) continue;
        const x = S.o[k];
        let done = false;
        for (let v = 1; v <= 2 && !done; v++) {
          const en = mac[k + "," + v];
          if (!en) continue;
          for (let r = 1; r <= 2; r++)
            if ((r * v) % 3 === (3 - x) % 3) {
              for (let q = 0; q < r; q++) {
                S = pcApply(M, S, en.e);
                for (let i = 0; i < en.w.length; i++) word.push(en.w[i]);
              }
              done = true;
              break;
            }
        }
        if (!done) return bad;
      }
    }
    const moves = simplifyGen(
      word.map(function (x) {
        return M.names[x];
      }),
      kind === "starminx" || kind === "redi" || kind === "mpyra" ? 3 : 5
    );
    const fin = apply(kind, state, moves);
    for (let i = 0; i < home.length; i++) if (fin[i] !== home[i]) return bad;
    return { ok: true, moves: moves };
  }
  function buildMPyra() {
    const n = 4,
      V = [
        [1, 1, 1],
        [1, -1, -1],
        [-1, 1, -1],
        [-1, -1, 1],
      ],
      letters = ["U", "L", "R", "B"],
      stickers = [];
    function lam(p, v) {
      return (dot(p, V[v]) + 1) / 4;
    }
    for (let f = 0; f < 4; f++) {
      const idx = [0, 1, 2, 3].filter(function (x) {
          return x !== f;
        }),
        A = V[idx[0]],
        B = V[idx[1]],
        C = V[idx[2]],
        nm = unit(mul(V[f], -1));
      function P(i, j) {
        return add(A, add(mul(sub(B, A), i / n), mul(sub(C, A), j / n)));
      }
      for (let i = 0; i < n; i++)
        for (let j = 0; i + j < n; j++) {
          const tris = [[P(i, j), P(i + 1, j), P(i, j + 1)]];
          if (i + j <= n - 2) tris.push([P(i + 1, j), P(i, j + 1), P(i + 1, j + 1)]);
          tris.forEach(function (full) {
            stickers.push({ face: f, full: full, centre: centroid(full), normal: nm, piece: 0 });
          });
        }
    }
    stickers.forEach(function (s) {
      s.poly = shrink(s.full, 0.92);
    });
    const moves = [];
    for (let v = 0; v < 4; v++)
      for (let L = 1; L <= 3; L++) {
        const members = [];
        stickers.forEach(function (s, i) {
          if (lam(s.centre, v) > 1 - L / n) members.push(i);
        });
        moves.push({
          name: letters[v] + "abc".charAt(L - 1),
          axis: unit(mul(V[v], -1)),
          angle: (2 * Math.PI) / 3,
          members: members,
          tip: L === 1,
          vertex: unit(V[v]),
          half: false,
        });
      }
    return { kind: "mpyra", colorCount: 4, faces: ["A", "B", "C", "D"], stickers: stickers, moves: moves, net: null };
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

