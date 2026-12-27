function createEngines() {
  const cube = {};
  const pz = createPuzzleEngine();
  const extra = {
    pzInfo: pz.info,
    pzApply: pz.apply,
    pzSolve: pz.solve,
    pzDiagnose: pz.diagnose,
    pzScramble: pz.scramble,
    pzWarmup: pz.warmup,
  };
  return Object.assign({}, cube, extra);
}

const ENGINE_SRC =
  [
    createPuzzleEngine,
    createEngines,
  ]
    .map(function (f) {
      return f.toString();
    })
    .join("\n") + "\nvar API = createEngines();";

