function createEngines() {
  const cube = {};
  const extra = {
  };
  return Object.assign({}, cube, extra);
}

const ENGINE_SRC =
  [
    createEngines,
  ]
    .map(function (f) {
      return f.toString();
    })
    .join("\n") + "\nvar API = createEngines();";

