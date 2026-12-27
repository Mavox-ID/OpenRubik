function createEngines() {
  const cube = createCubeEngine();
  const extra = {
  };
  return Object.assign({}, cube, extra);
}

const ENGINE_SRC =
  [
    createCubeEngine,
    createEngines,
  ]
    .map(function (f) {
      return f.toString();
    })
    .join("\n") + "\nvar API = createEngines();";

