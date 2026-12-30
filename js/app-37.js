"use strict";

  const HR_N = 38,
    HR_BASES = "AAAAAbaaaaBabbbbbABBBBaB,AbAAAABaaaaabAbbbbaBBBBB,BBBBBabbbbAbaaaaaBAAAAbA,BaBBBBAbbbbbaBaaaabAAAAA,aBaaaabAAAAABaBBBBAbbbbb,aaaaaBAAAAbABBBBBabbbbAb,bAbbbbaBBBBBAbAAAABaaaaa,bbbbbABBBBaBAAAAAbaaaaBa,AAAAAbbaaaaBBabbbbbABBBaBB,AAbAAABaaaaabAAbbbbaaBBBBB,BBBBBaabbbbAAbaaaaaBAAAbAA,BBaBBBAbbbbbaBBaaaabbAAAAA,aaBaaabAAAAABaaBBBBAAbbbbb,aaaaaBBAAAAbbABBBBBabbbAbb,bbAbbbaBBBBBAbbAAAABBaaaaa,bbbbbAABBBBaaBAAAAAbaaaBaa,AAAAAABaaaaababbbbABAaBBBBab,AAAAAAbaaaaaBabbbbbbABBBBBaB,AAAAAaBaaaaabAbbbbaBaABBBBAb,AAAAAabaaaaaBAbbbbbbaBBBBBAB,AAAAAbbbaaaaBBBabbbbbABBaBBB,AAABaaBbaaabAAabbbbaBBBBBAbA,AAAbAABaaaaabAAAbbbbaaaBBBBB,AAbaaabBaaBAAAAbABBBBBabbbba,ABAAAAAbaaaaaaBAbbbbAabaBBBB,ABBBAbbbbbaBBabaaabAAAAABaaB,ABBBBAbbbbbaBaaaabAAbBAAABaa,ABaaaaBbabAAAABABBBBBabbbbbb,AbAAAAABaaaaaabAbbbbbaBBBBBB,AbABBBBBabbbbaAAbaaabBaaBAAA,AbaaaaaBaAAAAAbABBBBAaBabbbb,AbbABBBBBabbbabAAbaaaaaBAAAB,BAAAABaaaaabAbbbbaBBaABBBAbb,BAAABaaaaabAAbabbbaBBBBBAbbA,BABBBBBabbbbbbABaaaaBbabAAAA,BAbbbbAabaBBBBABAAAAAbaaaaaa,BBBAbbAabbbaBBbaaaabAAAAABaB,BBBBAbAabbbbaBaaaaaAbAAAAABa,BBBBBBAbbbbbabaaaaBABbAAAAba,BBBBBBabbbbbAbaaaaaaBAAAAAbA,BBBBBaaabbbbAAAbaaaaaBAAbAAA,BBBBBbabbbbbABaaaaaabAAAAABA,BBBaBBAbbbbbaBBBaaaabbbAAAAA,BBabbbaAbbABBBBaBAAAAAbaaaab,BaBAAAAAbaaaabBBabbbaAbbABBB,BaBBBBBAbbbbbbaBaaaaabAAAAAA,BaaBAAAAAbaaabaBBabbbbbABBBA,BabbbbaAbABBBBaBAAAAAbAaaaaa,aBAAAAAbAaaaaaBabbbbaAbABBBB,aBBabbbbbABBBABaaBAAAAAbaaab,aBaaaaabAAAAAABaBBBBBAbbbbbb,aBabbbbbABBBBAaaBAAABbAAbaaa,aaBAAABbAAbaaaaBabbbbbABBBBA,aaaBaabAAAAABaaaBBBBAAAbbbbb,aaaaBABbAAAAbaBBBBBBAbbbbbab,aaaaaAbAAAAABaBBBBAbAabbbbaB,aaaaaBBBAAAAbbbABBBBBabbAbbb,aaaaaaBAAAAAbABBBBBBabbbbbAb,aaaaaabAAAAABABBBBBbabbbbbAB,aaabAAbBAAABaaABBBBAbbbbbaBa,abAAAAABAaaaaababbbbbABBBBBB,abaaaaaBAAAAAAbaBBBBBABbbbbb,abbbaBBBBBAbbABAAABaaaaabAAb,abbbbaBBBBBAbAAAABaaBbaaabAA,bAAbaaaaaBAAABAbbABBBBBabbba,bABBBBAaBabbbbAbaaaaaBaAAAAA,bAbaaaaaBAAAABbbABBBAaBBabbb,bAbbbbbaBBBBBBAbAAAAABaaaaaa,baBBBBBABbbbbbabaaaaaBAAAAAA,baaaabAAAAABaBBBBAbbAabbbaBB,baaabAAAAABaaBABBBAbbbbbaBBa,babbbbbABBBBBBabAAAAABAaaaaa,bbABBBAaBBabbbbAbaaaaaBAAAAB,bbbAbbaBBBBBAbbbAAAABBBaaaaa,bbbaBBaABBBAbbBAAAABaaaaabAb,bbbbABAaBBBBabAAAAAABaaaaaba,bbbbaBaABBBBAbAAAAAaBaaaaabA,bbbbbAAABBBBaaaBAAAAAbaaBaaa,bbbbbbABBBBBaBAAAAAAbaaaaaBa,bbbbbbaBBBBBABAAAAAabaaaaaBA,AAAAAAABaaaaabaaAbbbbABBBBBaba,AAAAAABBaaaaabbabbbABBAaBBBabb,AAAAABBaabbaaaBAAABAAbaaabBaab,AAAAAbbaaBBaaabAAAbAABaaaBbaaB,AAAAAbbbbaaaaBBBBabbbbbABaBBBB,AAAAbABaaaaabAAAAbbbbaaaaBBBBB,AAABBAAbbaaaaaBAAbBAAABaabaaab,AAAbaabBaaaBAAbbbbbbaaBBBBBAAB,AAAbbAABBaaaaabAABbAAAbaaBaaaB,AABAAAAAbaaaaaaaABAbbbbbaBBBBa,AABAABAbaaabaaBAbBAAAABabaaaab,AABaaaBbaabAAABAABBBBBaabbbbbb,AAbAAbABaaaBaabABbAAAAbaBaaaaB,ABABAAAbaaaabaBAAAbBAABaaabaab,ABAbbbbbaBBBBaAABAAAAAbaaaaaaa,ABBAAAAAbbaaaaaaBBAbbbAabbaBBB,ABBABBBabbaAbbbaBBBBBAAbbbaabb,ABBBABBabbbaAbbaBBBBBAAbbaabbb,ABaABBBBAbabbbbaBBABBABabbbabb,AbAbAAABaaaaBabAAABbAAbaaaBaaB,AbaAbbbbABaBBBBabbAbbAbaBBBaBB,AbbAbbbaBBaABBBabbbbbAABBBaaBB,AbbbAbbaBBBaABBabbbbbAABBaaBBB,AbbbbABBBBBabaAAAAAAABaaaaabaa,AbbbbAbaBBBBaABabbAbbbABaBBaBB,BAAABAAbaaabBaabAAAAABBaabbaaa,BAABAAAbaabBaaabAAAAABBaaabbaa,BAABBBBBaabbbbbbAABaaaBbaabAAA,BABABBBabbbbabABBBaABBAbbbabba,BABaaaaabAAAAbBBABBBBBabbbbbbb,BAbBAAAABabaaaabAABAABAbaaabaa,BBABBABabbbabbABaABBBBAbabbbba,BBABBBBBabbbbbbbBABaaaaabAAAAb,BBAbbbAabbaBBBABBAAAAAbbaaaaaa,BBBAABBaabbbbbABBaABBBAbbabbba,BBBBBAAbbaabbbABBBABBabbbaAbba,BBBBBBAAbbbbbaabaaaBAABbAAAbaa,BBBBBBBAbbbbbabbBaaaaBAAAAAbab,BBBBBaaaabbbbAAAAbaaaaaBAbAAAA,BBBBBaabbAAbbbaBBBaBBAbbbAabbA,BBBBaBAbbbbbaBBBBaaaabbbbAAAAA,BBBaaBBAAbbbbbaBBAaBBBabbAbbbA,BBBabbaAbbbABBaaaaaabbAAAAABBA,BBaBBaBAbbbAbbaBAaBBBBabAbbbbA,BaBaBBBAbbbbAbaBBBAaBBabbbAbbA,BaaBaaabAAbBAAAbaaaaaBBAAAbbAA,BaaaBaabAAAbBAAbaaaaaBBAAbbAAA,BaaaaBAAAAAbabBBBBBBBAbbbbbabb,BaaaaBabAAAAbBAbaaBaaaBAbAAbAA,BabBaaaaBAbAAAAbaaBaaBabAAAbAA,aBAaBBBBabAbbbbABBaBBaBAbbbAbb,aBBBBaBAbbbbAabABBaBBBabAbbAbb,aBBBBabbbbbABAaaaaaaabAAAAABAA,aBBBaBBAbbbAabbABBBBBaabbAAbbb,aBBaBBBAbbAabbbABBBBBaabbbAAbb,aBaBaaabAAAAbABaaabBaaBAAAbAAb,aaBaaBabAAAbAABabBaaaaBAbAAAAb,aaaBAABbAAAbaaBBBBBBAAbbbbbaab,aaaBBaabbAAAAABaabBaaaBAAbAAAb,aaaaBabAAAAABaaaaBBBBAAAAbbbbb,aaaaaBBAAbbAAABaaaBaabAAAbBAAb,aaaaaBBBBAAAAbbbbABBBBBabAbbbb,aaaaaaabAAAAABAAaBBBBabbbbbABA,aaaaaabbAAAAABBABBBabbaAbbbABB,aaaaabbAABBAAAbaaabaaBAAABbAAB,aaabbaaBBAAAAAbaaBbaaabAABAAAB,aabAAAbBAABaaabaabbbbbAABBBBBB,aabaaaaaBAAAAAAAabaBBBBBAbbbbA,aabaabaBAAABAAbaBbaaaabABAAAAB,abAabbbbaBABBBBAbbabbabABBBABB,abaBBBBBAbbbbAaabaaaaaBAAAAAAA,ababaaaBAAAABAbaaaBbaabAAABAAB,abbaaaaaBBAAAAAAbbaBBBaABBAbbb,abbabbbABBAaBBBAbbbbbaaBBBAABB,abbbabbABBBAaBBAbbbbbaaBBAABBB,bAAAAbABaaaaBbaBAAbAAAbaBaaBaa,bAAAAbaaaaaBABbbbbbbbaBBBBBABB,bAAAbAABaaaBbaaBAAAAAbbaaBBaaa,bAAbAAABaaBbaaaBAAAAAbbaaaBBaa,bABbAAAAbaBaaaaBAAbAAbABaaaBaa,bAbAbbbaBBBBaBAbbbaAbbABBBaBBa,baBbaaaabABAAAABaabaabaBAAABAA,baaabaaBAAABbAABaaaaabbAABBAAA,baabaaaBAABbAAABaaaaabbAAABBAA,baabbbbbAABBBBBBaabAAAbBAABaaa,babAAAAABaaaaBbbabbbbbABBBBBBB,bababbbABBBBABabbbAabbaBBBABBA,bbAbbAbaBBBaBBAbaAbbbbABaBBBBa,bbaBBBaABBAbbbabbaaaaaBBAAAAAA,bbabbabABBBABBabAabbbbaBABBBBA,bbabbbbbABBBBBBBbabAAAAABaaaaB,bbbAAbbaaBBBBBAbbaAbbbABBaBBBa,bbbABBAaBBBabbAAAAAABBaaaaabba,bbbaabbAABBBBBabbAabbbaBBABBBA,bbbbAbaBBBBBAbbbbAAAABBBBaaaaa,bbbbbAAAABBBBaaaaBAAAAAbaBaaaa,bbbbbAABBaaBBBAbbbAbbaBBBaABBa,bbbbbaaBBAABBBabbbabbABBBAaBBA,bbbbbbaaBBBBBAABAAAbaabBaaaBAA,bbbbbbbaBBBBBABBbAAAAbaaaaaBAB,AAAAAAABBaaaaabbaaAbbbABBBBBabba,AAAAAAAbaaaaaBaabbbbbbAABBBBBaaB,AAAAAABBBaaaaabbbabbABBBAaBBabbb,AAAAAAbbaaaaBBaaAbbbaAbbABBBaBBa,AAAAAAbbaaaaaBBabbbbbbbABBBBBaBB,AAAAABaaabaabAbbbbABBBBBBaBbbbaB,AAAAAaBBBaaaaabbbAbbaBBBaABBAbbb,AAAAbbaaaaBBabbbAabbAAaBBBAaaBBA,AAABaaBbaaabAABAAABBBBBaaabbbbbb,AAAbaabBaaaBAAbAAABBBBBaaaBbbbbb,AABBAAAAAbbaaaaaaaABBAbbbbbaBBBa,AABBBAAbbbbbaaBBaababAAAAABaaaaB,AABaaaBbaabAAAbbbbbBaaaBBBBBAAAb,AAbAAAAABaaaaaaabAAbbbbbaaBBBBBB,AAbaaabBaaBAAAbbbbbbaaaBBBBBAAAB,AAbbAAAABBaaaaaaAbbAbbbaBBaABBBa,AAbbAABBBBBaabbbaabAAAAbaaaaaBAB,AAbbbbaaBBBBBAAbbBAAAbBBaabBaaab,ABAbbbbbaBBBBabbaaabbAAAAABBaaBB,ABBABBBabbaAbbbaBAABaaaaaabAAAAb,ABBAbbbbbaBBBaAABBAAAAAbbaaaaaaa,ABBAbbbbbaBBBabaaabbAAbBAAABBaaB,ABBAbbbbbbaBBBBaBAABAAAbaabBaaab,ABBBAAAAAbbbaaaaaaBBBAbbAabbbaBB,ABBBAAbbAabbbaaBBabaabAAAAABaaaB,ABBBaABBAbbbabbaBaaaaBAAAAAAbaab,ABBBaABBaaAbbbaAAbbaaaaaBBAAAAbb,ABaaaaaabaAAAbaABAAABABBBBabbbbb,AbaaaAbAAAAAABaaaaBabbabbbABBBBB,AbbAAAAABBaaaaaabbAbbbbbaBBBBBBB,AbbAABBBAaBBaabbbabAAAbaaaaaBAAB,AbbAbbbaBBaABBBaAAbbAAAABBaaaaaa,AbbbABBBBBabbaAAAAAAABBaaaaabbaa,AbbbABBBBBabbabAAbbaaabBaaBBAAAB,AbbbaAbbABBBaBBaAAAAAAbbaaaaBBaa,AbbbaaaaaBBBaAAAAAbbbABBAaBBBabb,AbbbbABBBBBababbAAbbaaaaaBBAAABB,BAAABBBBBaaabbbbbbAAABaaBbaaabAA,BAAABBaaBbaaabbAAbabbaBBBBBAbbbA,BAAAbBAABaaabaabAbbbbABBBBBBabba,BAAAbBAAbbBaaabBBaabbbbbAABBBBaa,BAABAAAbaabBaaabABBAbbbbbbaBBBBa,BAABaaaaaabAAAAbABBABBBabbaAbbba,BAABaaaaabAAAbBBAABBBBBaabbbbbbb,BAABaaaaabAAAbabbbaaBBaABBBAAbbA,BABaaaaabAAAAbaabbbaaBBBBBAAbbAA,BAbbbbbbabBBBabBABBBABAAAAbaaaaa,BBAAABBaaaaabbAAbbabaBBBBBAbbbbA,BBAABBBBBaabbbbbbbBAABaaaaabAAAb,BBAbbbAabbaBBBaaaaaAbbbAAAAABBBa,BBBAbbAabbbaBBABBBAAAAAbbbaaaaaa,BBBBBAbbbabbaBaaaaBAAAAAAbAaaabA,BBBBBBAAAbbbbbaaabaaBAAABbAAbaaa,BBBBBBBAAbbbbbaabbBaaaBAAAAAbaab,BBBBBBBabbbbbAbbaaaaaaBBAAAAAbbA,BBBBBBaabbbbAAbbBaaabBaaBAAAbAAb,BBBBBBaabbbbbAAbaaaaaaaBAAAAAbAA,BBBBBbAAAbbbbbaaaBaabAAAbBAABaaa,BBBBaabbbbAAbaaaBbaaBBbAAABbbAAB,BBBabbaAbbbABBaBBBAAAAAbbbAaaaaa,BBaBBBBBAbbbbbbbaBBaaaaabbAAAAAA,BBaaBBAAAAAbbaaabbaBBBBabbbbbABA,BBaaBBBBAAbbbbbbBaaBaaabAAbBAAAb,BBaaaabbAAAAABBaaABBBaAAbbaAbbba,BBabbbaAbbABBBaaaaaabbbAAAAABBBA,BaaBBAAABbAAbbaaabaBBBabbbbbABBA,BaaBBBBBAAbbbbbbaaBaaaaabAAAAAAA,BaaBaaabAAbBAAAbBBaaBBBBAAbbbbbb,BaaaBAAAAAbaabBBBBBBBAAbbbbbaabb,BaaaBAAAAAbaabaBBaabbbaAbbAABBBA".split(","),
    HR_A = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
    HR_B = [0, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 5, 23, 22, 21, 20],
    HR_GOAL = [0, 2, 2, 3, 3, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3];
  HR_GOAL[20] = 0;
  HR_GOAL[21] = 0;
  HR_GOAL[22] = 1;
  HR_GOAL[23] = 1;
  const HR_PERMS = {};
  function hrCycle(ring) {
    const p = [];
    for (let i = 0; i < HR_N; i++) p.push(i);
    for (let i = 0; i < ring.length; i++) p[ring[i]] = ring[(i + 1) % ring.length];
    return p;
  }
  function hrInv(p) {
    const r = [];
    p.forEach(function (v, i) {
      r[v] = i;
    });
    return r;
  }
  HR_PERMS.A = hrCycle(HR_A);
  HR_PERMS.B = hrCycle(HR_B);
  HR_PERMS.a = hrInv(HR_PERMS.A);
  HR_PERMS.b = hrInv(HR_PERMS.B);
  function hrMul(p, q) {
    const r = new Array(HR_N);
    for (let i = 0; i < HR_N; i++) r[i] = q[p[i]];
    return r;
  }
  function hrInvWord(w) {
    let r = "";
    for (let i = w.length - 1; i >= 0; i--) {
      const c = w[i];
      r += c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase();
    }
    return r;
  }
  function hrPermOf(w) {
    let p = [];
    for (let i = 0; i < HR_N; i++) p.push(i);
    for (let i = 0; i < w.length; i++) p = hrMul(p, HR_PERMS[w[i]]);
    return p;
  }
  function hrApply(s, w) {
    let c = s.slice();
    for (let i = 0; i < w.length; i++) {
      const g = HR_PERMS[w[i]],
        o = c.slice();
      for (let j = 0; j < HR_N; j++) o[g[j]] = c[j];
      c = o;
    }
    return c;
  }
  function hrCanon(a, b, c) {
    return a < b && a < c ? a + "," + b + "," + c : b < c ? b + "," + c + "," + a : c + "," + a + "," + b;
  }
  function hrLib() {
    if (HR_PERMS.lib) return HR_PERMS.lib;
    const lib = new Map(),
      names = ["A", "B", "a", "b"];
    const words = [[hrPermOf(""), ""]];
    let fr = words.slice();
    for (let l = 0; l < 7; l++) {
      const nx = [];
      fr.forEach(function (e) {
        for (let g = 0; g < 4; g++) {
          const w = e[1];
          if (w.length && names[(g + 2) % 4] === w[w.length - 1]) continue;
          const q = [hrMul(e[0], HR_PERMS[names[g]]), w + names[g]];
          nx.push(q);
          words.push(q);
        }
      });
      fr = nx;
    }
    const bases = HR_BASES.map(function (w) {
      return { p: hrPermOf(w), w: w };
    });
    words.forEach(function (e) {
      const pi = hrInv(e[0]),
        iw = hrInvWord(e[1]);
      bases.forEach(function (b) {
        const q = hrMul(hrMul(pi, b.p), e[0]);
        let a = -1;
        for (let i = 0; i < HR_N; i++)
          if (q[i] !== i) {
            a = i;
            break;
          }
        const k = hrCanon(a, q[a], q[q[a]]),
          w = iw + b.w + e[1],
          cur = lib.get(k);
        if (!cur || cur.length > w.length) lib.set(k, w);
      });
    });
    return (HR_PERMS.lib = lib);
  }
  function hrSolveOnce(state, rnd) {
    const lib = hrLib();
    let s = state.slice(),
      out = "";
    const fixed = new Array(HR_N).fill(false);
    for (;;) {
      const rem = [];
      for (let i = 0; i < HR_N; i++) if (!fixed[i]) rem.push(i);
      const bad = rem.filter(function (i) {
        return s[i] !== HR_GOAL[i];
      });
      rem.forEach(function (i) {
        if (s[i] === HR_GOAL[i]) fixed[i] = true;
      });
      if (!bad.length) return out;
      const rem2 = [];
      for (let i = 0; i < HR_N; i++) if (!fixed[i]) rem2.push(i);
      if (rem2.length <= 8) break;
      const sl = bad[rnd ? (Math.random() * bad.length) | 0 : 0],
        cand = [];
      rem2.forEach(function (t) {
        if (t === sl || s[t] !== HR_GOAL[sl]) return;
        rem2.forEach(function (u) {
          if (u === sl || u === t) return;
          const w = lib.get(hrCanon(t, sl, u));
          if (w) cand.push(w);
        });
      });
      if (!cand.length) return null;
      cand.sort(function (a, b) {
        return a.length - b.length;
      });
      const w = rnd ? cand[(Math.random() * Math.min(cand.length, 6)) | 0] : cand[0];
      out += w;
      s = hrApply(s, w);
      fixed[sl] = true;
    }
    const rem = [];
    for (let i = 0; i < HR_N; i++) if (!fixed[i]) rem.push(i);
    const idx = {};
    rem.forEach(function (v, i) {
      idx[v] = i;
    });
    const mv = [];
    lib.forEach(function (w, k) {
      const a = k.split(",").map(Number);
      if (a.every(function (x) {
        return idx[x] !== undefined;
      }))
        mv.push({ w: w, a: a.map(function (x) {
          return idx[x];
        }) });
    });
    const goalK = rem.map(function (i) {
        return HR_GOAL[i];
      }),
      start = rem.map(function (i) {
        return s[i];
      }),
      gk = goalK.join("");
    if (start.join("") === gk) return out;
    const prev = new Map();
    prev.set(start.join(""), null);
    let frn = [start],
      found = false;
    while (frn.length && !found) {
      const nx = [];
      for (let q = 0; q < frn.length && !found; q++) {
        const a = frn[q],
          ak = a.join("");
        for (let mi = 0; mi < mv.length; mi++) {
          const m = mv[mi],
            b = a.slice();
          b[m.a[1]] = a[m.a[0]];
          b[m.a[2]] = a[m.a[1]];
          b[m.a[0]] = a[m.a[2]];
          const bk = b.join("");
          if (prev.has(bk)) continue;
          prev.set(bk, [ak, mi]);
          if (bk === gk) {
            found = true;
            break;
          }
          nx.push(b);
        }
      }
      frn = nx;
    }
    if (!found) return null;
    const seq = [];
    let cur = gk;
    while (prev.get(cur)) {
      seq.push(mv[prev.get(cur)[1]].w);
      cur = prev.get(cur)[0];
    }
    seq.reverse().forEach(function (w) {
      out += w;
    });
    return out;
  }
  function hrSolve(state) {
    for (let t = 0; t < 40; t++) {
      const w = hrSolveOnce(state, t > 0);
      if (w !== null) {
        const moves = [];
        let run = null,
          cnt = 0;
        const flush = function () {
          if (!run) return;
          let c = cnt % 20;
          if (c > 10) c -= 20;
          const up = c > 0 ? run.toUpperCase() : run.toLowerCase();
          for (let i = 0; i < Math.abs(c); i++) moves.push(up === up.toUpperCase() ? up : up.toUpperCase() + "'");
        };
        for (let i = 0; i < w.length; i++) {
          const ring = w[i].toUpperCase(),
            sgn = w[i] === w[i].toUpperCase() ? 1 : -1;
          if (ring !== run) {
            flush();
            run = ring;
            cnt = 0;
          }
          cnt += sgn;
        }
        flush();
        return moves;
      }
    }
    return null;
  }
  function miniRings(size) {
    const cols = ["#2f6bff", "#ec3030", "#1a1a1d", "#f3d51f"];
    let out = "";
    const ring = function (cx, a0, flip) {
      for (let i = 0; i < 20; i++) {
        const a = ((a0 + 18 * i) * Math.PI) / 180,
          x = cx + Math.cos(a),
          y = Math.sin(a);
        out += '<circle cx="' + x.toFixed(3) + '" cy="' + y.toFixed(3) + '" r="0.14" fill="' + cols[(Math.floor((i * 4) / 20) + (flip ? 2 : 0)) % 4] + '" stroke="rgba(255,255,255,0.45)" stroke-width="0.04"/>';
      }
    };
    out += '<circle cx="0" cy="0" r="1" fill="none" stroke="#8a8f9c" stroke-width="0.05"/><circle cx="1.414" cy="0" r="1" fill="none" stroke="#8a8f9c" stroke-width="0.05"/>';
    ring(0, -45, false);
    ring(1.414, 225, true);
    return '<svg class="mini" width="' + size + '" height="' + size + '" viewBox="-1.25 -1.25 4.914 2.5">' + out + "</svg>";
  }
  function buildRingsPage() {
    const root = $("tab-hring"),
      R2 = Math.SQRT2,
      COL = ["#2f6bff", "#ec3030", "#1a1a1d", "#f3d51f"],
      NS = "http://www.w3.org/2000/svg";
    root.innerHTML =
      '<div class="sl">' +
      '<div class="row" id="hr-ctl"><button class="btn" data-m="A\'">A\'</button><button class="btn" data-m="A">A</button><button class="btn" data-m="B\'">B\'</button><button class="btn" data-m="B">B</button></div>' +
      '<div class="row" id="hr-act"><button class="btn primary" id="hr-scr">Scramble</button><button class="btn" id="hr-reset">Reset</button><button class="btn primary" id="hr-solve">Solve</button></div>' +
      '<div class="hr-wrap"><svg class="hr-svg" id="hr-svg" viewBox="-1.25 -1.25 4.914 2.5"></svg></div>' +
      '<div class="sl-hud"><div class="rl-cell"><small>Moves</small><b id="hr-moves">0</b></div><div class="rl-cell"><small>Time</small><b id="hr-time">0.00</b></div></div>' +
      '<div class="err" id="hr-msg"></div>' +
      '<div id="hr-sol" hidden><div class="soltitle" id="hr-soltitle"></div><div class="chips" id="hr-chips"></div><div id="hr-player"></div><button class="btn primary" id="hr-back">Back</button></div>' +
      "</div>";
    const svg = $("hr-svg"),
      msg = $("hr-msg");
    let state = HR_GOAL.slice(),
      balls = [],
      elemAt = [],
      moves = 0,
      t0 = 0,
      tmr = 0,
      armed = false,
      mode = "play",
      busy = false,
      idleP = Promise.resolve(),
      startKeep = null;
    function mk(tag, attrs) {
      const e = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach(function (k) {
        e.setAttribute(k, attrs[k]);
      });
      return e;
    }
    function base(p) {
      if (HR_A.indexOf(p) >= 0) return [0, -45, HR_A];
      return [R2, 225, HR_B];
    }
    function xy(cx, a) {
      const r = (a * Math.PI) / 180;
      return [cx + Math.cos(r), Math.sin(r)];
    }
    svg.appendChild(mk("circle", { cx: 0, cy: 0, r: 1, class: "hr-guide" }));
    svg.appendChild(mk("circle", { cx: R2, cy: 0, r: 1, class: "hr-guide" }));
    for (let p = 0; p < HR_N; p++) {
      const b = base(p),
        c = xy(b[0], b[1] + 18 * b[2].indexOf(p)),
        e = mk("circle", { cx: c[0], cy: c[1], r: 0.135, class: "hr-ball" });
      svg.appendChild(e);
      balls[p] = e;
      elemAt[p] = e;
    }
    function paint() {
      for (let p = 0; p < HR_N; p++) {
        elemAt[p].setAttribute("fill", COL[state[p]]);
        elemAt[p].dataset.c = state[p];
      }
    }
    function settle() {
      for (let p = 0; p < HR_N; p++) {
        const b = base(p),
          c = xy(b[0], b[1] + 18 * b[2].indexOf(p));
        elemAt[p].setAttribute("cx", c[0]);
        elemAt[p].setAttribute("cy", c[1]);
      }
      paint();
    }
    function isSolved() {
      return state.every(function (c, i) {
        return c === HR_GOAL[i];
      });
    }
    function spin(m, ms) {
      const key = m[0].toUpperCase(),
        back = m.length > 1,
        ring = key === "A" ? HR_A : HR_B,
        cx = key === "A" ? 0 : R2,
        a0 = key === "A" ? -45 : 225,
        perm = HR_PERMS[back ? key.toLowerCase() : key],
        els = ring.map(function (p) {
          return elemAt[p];
        }),
        dest = ring.map(function (p) {
          return perm[p];
        });
      state = hrApply(state, back ? key.toLowerCase() : key);
      const moved = new Array(HR_N);
      ring.forEach(function (p, i) {
        moved[dest[i]] = els[i];
      });
      ring.forEach(function (p) {
        elemAt[p] = moved[p];
      });
      if (ms <= 0) {
        settle();
        return Promise.resolve();
      }
      const t1 = performance.now(),
        sgn = back ? -1 : 1;
      return new Promise(function (res) {
        function f(now) {
          const k = Math.min(1, (now - t1) / ms),
            e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          els.forEach(function (el, i) {
            const c = xy(cx, a0 + 18 * i + sgn * 18 * e);
            el.setAttribute("cx", c[0]);
            el.setAttribute("cy", c[1]);
          });
          if (k < 1) requestAnimationFrame(f);
          else {
            settle();
            res();
          }
        }
        requestAnimationFrame(f);
      });
    }
    function clock() {
      $("hr-time").textContent = ((performance.now() - t0) / 1000).toFixed(2);
    }
    function stopClock() {
      clearInterval(tmr);
      tmr = 0;
    }
    function reset(sc) {
      stopClock();
      t0 = 0;
      moves = 0;
      armed = false;
      $("hr-moves").textContent = "0";
      $("hr-time").textContent = "0.00";
      say(msg, "");
      state = HR_GOAL.slice();
      if (sc) {
        const names = ["A", "B", "a", "b"];
        let w = "",
          last = "";
        for (let i = 0; i < 70; i++) {
          let c;
          do c = names[(Math.random() * 4) | 0];
          while (last && c === (last === last.toUpperCase() ? last.toLowerCase() : last.toUpperCase()));
          w += c;
          last = c;
        }
        state = hrApply(state, w);
        armed = true;
        if (isSolved()) return reset(true);
      }
      settle();
    }
    function userMove(m) {
      if (mode !== "play" || busy) return;
      busy = true;
      moves++;
      $("hr-moves").textContent = moves;
      if (armed && !t0) {
        t0 = performance.now();
        tmr = setInterval(clock, 50);
      }
      spin(m, 170).then(function () {
        busy = false;
        if (armed && isSolved()) {
          armed = false;
          stopClock();
          clock();
          say(msg, "Solved", "ok");
        }
      });
    }
    $("hr-ctl").onclick = function (e) {
      const b = e.target.closest("button");
      if (b) userMove(b.dataset.m);
    };
    let ringDrag = null;
    function svgPoint(e) {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    }
    function ringTurns() {
      while (ringDrag && !busy && Math.abs(ringDrag.acc) >= 18) {
        const fwd = ringDrag.acc > 0;
        ringDrag.acc += fwd ? -18 : 18;
        userMove(ringDrag.key + (fwd ? "" : "'"));
      }
    }
    svg.style.touchAction = "none";
    svg.addEventListener("pointerdown", function (e) {
      if (mode !== "play") return;
      const p = svgPoint(e),
        da = Math.abs(Math.hypot(p.x, p.y) - 1),
        db = Math.abs(Math.hypot(p.x - R2, p.y) - 1),
        key = da <= db ? "A" : "B";
      if (Math.min(da, db) > 0.3) return;
      const cx = key === "A" ? 0 : R2;
      ringDrag = { key: key, cx: cx, last: Math.atan2(p.y, p.x - cx), acc: 0 };
      svg.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    svg.addEventListener("pointermove", function (e) {
      if (!ringDrag) return;
      const p = svgPoint(e),
        a = Math.atan2(p.y, p.x - ringDrag.cx);
      let d = a - ringDrag.last;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      ringDrag.last = a;
      ringDrag.acc += (d * 180) / Math.PI;
      ringTurns();
    });
    function endRingDrag() {
      ringDrag = null;
    }
    svg.addEventListener("pointerup", endRingDrag);
    svg.addEventListener("pointercancel", endRingDrag);
    const view = {
      get busy() {
        return busy;
      },
      idle: function () {
        return idleP;
      },
      setState: function (s) {
        state = s.slice();
        settle();
        return Promise.resolve();
      },
      move: function (m, ms) {
        busy = true;
        idleP = spin(m, Math.max(ms, 0)).then(function () {
          busy = false;
        });
        return idleP;
      },
    };
    const adapter = {
      apply: function (s, mv) {
        let c = s.slice();
        mv.forEach(function (m) {
          c = hrApply(c, m.length > 1 ? m[0].toLowerCase() : m);
        });
        return c;
      },
      invert: function (m) {
        return m.length > 1 ? m[0] : m + "'";
      },
      chip: function (m) {
        return "<span>" + m + "</span><small>" + (m[0] === "A" ? "left ring" : "right ring") + "</small>";
      },
      words: function (m) {
        return "Turn the " + (m[0] === "A" ? "left" : "right") + " ring one step " + (m.length > 1 ? "counterclockwise" : "clockwise");
      },
      tag: function () {
        return null;
      },
      adv: function () {
        return null;
      },
      box: "hr-chips",
    };
    const player = makePlayer("hr", view, function () {
      return "rings";
    }, adapter);
    const prow = $("hr-player").querySelector(".row:not(.parts)");
    prow.insertBefore($("hr-back"), prow.firstChild);
    function leave() {
      mode = "play";
      player.stop();
      player.clear();
      $("hr-sol").hidden = true;
      $("hr-ctl").hidden = false;
      $("hr-act").hidden = false;
      if (startKeep) state = startKeep.slice();
      settle();
    }
    $("hr-back").onclick = leave;
    $("hr-solve").onclick = function () {
      if (mode !== "play" || busy) return;
      if (isSolved()) {
        say(msg, "Solved", "ok");
        return;
      }
      stopClock();
      say(msg, "Solving. This can take a few seconds.");
      startKeep = state.slice();
      const start = state.slice();
      setTimeout(function () {
        const list = hrSolve(start);
        say(msg, "");
        if (!list) {
          say(msg, "This position can not be solved. Check the colours.", "err");
          return;
        }
        mode = "sol";
        $("hr-ctl").hidden = true;
        $("hr-act").hidden = true;
        $("hr-sol").hidden = false;
        $("hr-soltitle").textContent = list.length + " " + plural(list.length);
        view.setState(start);
        player.load(list, start, null);
      }, 30);
    };
    $("hr-scr").onclick = function () {
      if (mode !== "play" || busy) return;
      reset(true);
    };
    $("hr-reset").onclick = function () {
      if (mode !== "play" || busy) return;
      reset(false);
    };
    document.addEventListener("keydown", function (e) {
      if (curTab !== "hring" || mode !== "play" || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k !== "a" && k !== "b") return;
      e.preventDefault();
      userMove(e.shiftKey ? k.toUpperCase() + "'" : k.toUpperCase());
    });
    settle();
    return {
      pause: function () {
        player.stop();
      },
      refresh: function () {
        settle();
      },
    };
  }
