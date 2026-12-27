function createEngines() {
  const cube = createCubeEngine();
  const pz = createPuzzleEngine();
  const extra = {
    pzInfo: pz.info,
    pzApply: pz.apply,
    pzSolve: function (kind, state) {
      if (kind !== "void") return pz.solve(kind, state);
      const bad = pz.diagnose(kind, state);
      if (bad) return { ok: false, error: bad.msg };
      const s54 = [];
      let j = 0;
      for (let f = 0; f < 6; f++)
        for (let k = 0; k < 9; k++) s54.push(k === 4 ? f : state[j++]);
      const r = cube.solve(3, s54);
      if (!r.ok) return r;
      const out = [];
      r.moves.forEach(function (t) {
        if (t.charAt(1) === "2") out.push(t.charAt(0), t.charAt(0));
        else out.push(t);
      });
      return { ok: true, moves: out };
    },
    pzDiagnose: pz.diagnose,
    pzScramble: pz.scramble,
    pzWarmup: pz.warmup,
  };
  return Object.assign({}, cube, extra);
}

const ENGINE_SRC =
  [
    createCubeEngine,
    createPuzzleEngine,
    createEngines,
  ]
    .map(function (f) {
      return f.toString();
    })
    .join("\n") + "\nvar API = createEngines();";

