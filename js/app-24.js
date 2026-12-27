"use strict";
  const PYRA_COLORS = ["#52d467", "#ec3030", "#2b61ff", "#f3ee1f"];
  const MEGA_COLORS = [
    "#f4f4f4",
    "#52d467",
    "#ec3030",
    "#8b5cf6",
    "#f3ee1f",
    "#2b61ff",
    "#e89c1f",
    "#b7e36a",
    "#8a94a6",
    "#f59ac3",
    "#7fe3ff",
    "#7a4a28",
  ];
  const FTO_COLORS = ["#f4f4f4", "#ec3030", "#52d467", "#f3ee1f", "#e89c1f", "#2b61ff", "#8b5cf6", "#8a94a6"];
  const BIG_KINDS = ["kilo", "mega", "fto", "diamond", "skewbult", "crystal", "starminx"];
  const PZK = ["kilo", "mega", "fto", "floppy", "domino", "tower3", "tower4", "cuboid4", "void", "dino", "redi", "heli", "curvy", "mpyra", "diamond", "pmorph", "skewbult", "crystal", "starminx"];
  const PZ_VIEW = {
    pyra: { yaw: -52, pitch: 24 },
    skewb: { yaw: -35, pitch: 28 },
    kilo: { yaw: -20, pitch: 22 },
    mega: { yaw: -20, pitch: 22 },
    skewbult: { yaw: -20, pitch: 22 },
    crystal: { yaw: -20, pitch: 22 },
    starminx: { yaw: -20, pitch: 22 },
    fto: { yaw: 30, pitch: 22 },
    floppy: { yaw: -28, pitch: 30 },
    domino: { yaw: -32, pitch: 26 },
    tower3: { yaw: -32, pitch: 24 },
    tower4: { yaw: -32, pitch: 22 },
    cuboid4: { yaw: -32, pitch: 22 },
    void: { yaw: -34, pitch: 28 },
    dino: { yaw: -34, pitch: 28 },
    redi: { yaw: -34, pitch: 28 },
    heli: { yaw: -34, pitch: 28 },
    curvy: { yaw: -34, pitch: 28 },
    mpyra: { yaw: -52, pitch: 24 },
    pmorph: { yaw: -45, pitch: 21 },
    diamond: { yaw: 30, pitch: 22 },
  };
  const PZ_TITLE = { diamond: "Skewb Diamond", dino: "Dino Cube", redi: "Redi Cube", heli: "Helicopter Cube", curvy: "Curvy Copter", mpyra: "Master Pyraminx", pmorph: "Pyramorphix", skewbult: "Skewb Ultimate", crystal: "Pyraminx Crystal", starminx: "Starminx", pyra: "Pyraminx", skewb: "Skewb", kilo: "Kilominx", mega: "Megaminx", fto: "FTO", floppy: "Floppy Cube", domino: "Domino Cube", tower3: "2x2x3 Tower", tower4: "2x2x4 Tower", cuboid4: "3x3x4 Cuboid", void: "Void Cube", ghost: "Ghost Cube", picture: "Picture Cube" };
  const SCR_LEN = { curvy: 12, heli: 12, diamond: 10, mpyra: 16, redi: 12, crystal: 20, starminx: 20, skewbult: 14, dino: 10, pmorph: 10, pyra: 12, skewb: 14, kilo: 25, mega: 40, fto: 25, floppy: 8, domino: 12, tower3: 12, tower4: 12, cuboid4: 8, void: 20 };
  const SCR_RANGE = { curvy: [4, 12, 30], heli: [4, 12, 30], diamond: [3, 10, 25], mpyra: [5, 16, 40], redi: [4, 12, 30], crystal: [8, 20, 60], starminx: [6, 20, 60], skewbult: [4, 14, 30], dino: [3, 10, 25], pmorph: [3, 10, 25], pyra: [3, 12, 25], skewb: [4, 14, 30], kilo: [8, 25, 60], mega: [15, 40, 120], fto: [8, 25, 60], floppy: [2, 8, 20], domino: [4, 12, 18], tower3: [3, 12, 30], tower4: [3, 12, 30], cuboid4: [3, 8, 10], void: [5, 20, 40] };
  const PZ_MOVES = { pyra: ["U", "L", "R", "B", "u", "l", "r", "b"], skewb: ["U", "R", "L", "B"] };

  function pzColors(kind) {
    return kind === "pyra" || kind === "pmorph" || kind === "mpyra" ? PYRA_COLORS : kind === "kilo" || kind === "mega" || kind === "skewbult" || kind === "crystal" || kind === "starminx" ? MEGA_COLORS : kind === "fto" || kind === "diamond" ? FTO_COLORS : COLORS;
  }
  function pzColorOf(kind) {
    return function (c) {
      return c < 0 ? "#c4cbd6" : pzColors(kind)[c];
    };
  }

