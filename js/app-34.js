"use strict";
  const PIC_FIX = [["000013","M S M' B M S' M' B'"],["000031","M S M' B' M S' M' B"],["000103","E L' E' M E L E' M'"],["000130","M E' M' D' M E M' D"],["000301","E L E' M E L' E' M'"],["000310","M E' M' D M E M' D'"],["001030","M S' M' F' M S M' F"],["001300","E R E' M' E R' E' M"],["002002","E M S' M' E' M S M'"],["003010","M S' M' F M S M' F'"],["003100","E R' E' M' E R E' M"],["010003","M S' M' B M S M' B'"],["010300","M E M' D M E' M' D'"],["011033","E M E S' E' S E' M'"],["013000","M S M' F M S' M' F'"],["013031","E' M E' S E S' E M'"],["020020","E M S M' E' M S' M'"],["022022","E M S M E' M S' M"],["030001","M S' M' B' M S M' B"],["030100","M E M' D' M E' M' D"],["031000","M S M' F' M S' M' F"],["031013","E' M E S' E S E' M'"],["033011","E M E' S E' S' E M'"],["100003","E L' E' M' E L E' M"],["100030","M E M' U' M E' M' U"],["101303","E M S M' S' M' E' M"],["103000","E R' E' M E R E' M'"],["103301","E M' S' M S M E' M'"],["110330","E M E' M' S M' S' M"],["112332","E S M' S S E' S M"],["121323","M' E' M S' E M S M'"],["123321","M' E M' S' E' M' S M'"],["130000","M E' M' U' M E M' U"],["130310","E M' E' M S' M S M'"],["132312","E S' M S S E' S' M'"],["200200","E S E' M' E S' E' M"],["202202","E S E M E S' E M'"],["211233","E' M E' S M' E' S' E'"],["213231","E' M' E S M E S' E'"],["220220","S M E' M S' M E M"],["231213","E' M E S' M' E S E'"],["233211","E' M' E' S' M E' S E'"],["300001","E L E' M' E L' E' M"],["300010","M E M' U M E' M' U'"],["301000","E R E' M E R' E' M'"],["301103","E M S M S' M' E' M'"],["303101","E M' S' M' S M E' M"],["310000","M E' M' U M E M' U'"],["310130","E M' E' M' S M S' M"],["312132","E' S' M' S S E S' M"],["321123","M' E' M' S E M' S' M'"],["323121","M' E M S E' M S' M'"],["330110","E M E' M S' M' S M'"],["332112","E' S M S S E S M'"],["000220","D' M E' M' D D M E M' D'"],["020200","D' M E M' D D M E' M' D'"],["100313","D M' D' S M' S' M U S' U'"],["100331","D M U S' M S M' D' S U'"],["101330","D S' D' M' S' M S U M U'"],["103103","D S E S' U' D' S E' S' U"],["103310","D S U M S M' S' D' M' U'"],["110303","D S' U M' S' M S D' M U'"],["113300","D M D' S' M S M' U S U'"],["130130","D M E M' U' D' M E' M' U"],["130301","D S D' M S M' S' U M' U'"],["131300","D M' U S M' S' M D' S' U'"],["200002","U' S E' S' U U S E S' U'"],["200020","U' M E M' U U M E' M' U'"],["202000","U' S E S' U U S E' S' U'"],["220000","U' M E' M' U U M E M' U'"],["301130","D' M D S M S' M' U' S' U"],["303110","D' M' U' S' M' S M D S U"],["310103","D' M U' S M S' M' D S' U"],["310310","D' M E M' U D M E' M' U'"],["330101","D' M' D S' M' S M U' S U"]];
  const PIC = { faces: null, urls: null, img: null, def: null, each: [null, null, null, null, null, null], target: -1 };
  const PIC_CI = [4, 13, 22, 31, 40, 49];
  function picBuild() {
    const faces = [],
      urls = [],
      names = ["U", "R", "F", "D", "L", "B"];
    for (let f = 0; f < 6; f++) {
      const c = document.createElement("canvas");
      c.width = c.height = 300;
      const x = c.getContext("2d"),
        base = COLORS[f];
      const src = PIC.each[f] || PIC.img;
      if (src) {
        const iw = src.naturalWidth || src.width,
          ih = src.naturalHeight || src.height,
          q = Math.min(iw, ih);
        x.drawImage(src, (iw - q) / 2, (ih - q) / 2, q, q, 0, 0, 300, 300);
        x.globalAlpha = 0.24;
        x.fillStyle = base;
        x.fillRect(0, 0, 300, 300);
        x.globalAlpha = 1;
        x.lineWidth = 18;
        x.strokeStyle = base;
        x.strokeRect(9, 9, 282, 282);
      } else {
        x.fillStyle = base;
        x.fillRect(0, 0, 300, 300);
        const gr = x.createLinearGradient(0, 0, 300, 300);
        gr.addColorStop(0, "rgba(255,255,255,0.28)");
        gr.addColorStop(1, "rgba(0,0,0,0.34)");
        x.fillStyle = gr;
        x.fillRect(0, 0, 300, 300);
        x.font = "bold 250px sans-serif";
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.lineWidth = 12;
        x.strokeStyle = "rgba(0,0,0,0.45)";
        x.strokeText(names[f], 150, 165);
        x.fillStyle = "rgba(255,255,255,0.94)";
        x.fillText(names[f], 150, 165);
      }
      x.strokeStyle = "rgba(0,0,0,0.38)";
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(100, 0);
      x.lineTo(100, 300);
      x.moveTo(200, 0);
      x.lineTo(200, 300);
      x.moveTo(0, 100);
      x.lineTo(300, 100);
      x.moveTo(0, 200);
      x.lineTo(300, 200);
      x.stroke();
      faces.push(c);
      c.toBlob(
        (function (k) {
          return function (bl) {
            if (bl) PIC.urls[k] = URL.createObjectURL(bl);
          };
        })(urls.length),
        "image/png",
      );
      urls.push(c.toDataURL("image/png"));
    }
    PIC.faces = faces;
    PIC.urls = urls;
  }
  function picSkin() {
    return function (view) {
      const pm = view.stk ? picMap(view) : null;
      for (let i = 0; i < view.g.total; i++) {
        const cell = view.cells[i],
          c = view.state[i];
        let mi = cell._mi;
        if (!mi) {
          mi = el("i", "mi");
          cell.appendChild(mi);
          cell._mi = mi;
        }
        if (c < 0) {
          cell.style.background = BLANK;
          mi.style.display = "none";
          continue;
        }
        cell.style.background = "";
        mi.style.display = "";
        mi.style.inset = "0";
        mi.style.backgroundColor = COLORS[c];
        if (pm && pm.h[i] >= 0) {
          const hh = pm.h[i];
          const u = PIC.urls[Math.floor(hh / 9)];
          if (mi._u !== u) {
            mi.style.backgroundImage = 'url("' + u + '")';
            mi.style.backgroundSize = "300% 300%";
            mi._u = u;
          }
          mi.style.backgroundPosition = ((hh % 3) * 50) + "% " + (Math.floor((hh % 9) / 3) * 50) + "%";
          mi.style.transform = "rotate(" + -pm.k[i] * 90 + "deg)";
        } else {
          mi.style.transform = "";
          if (mi._u) {
            mi.style.backgroundImage = "";
            mi._u = null;
          }
        }
      }
      view.mirOb = null;
      if (view.cv) view.draw();
    };
  }
  function picFrame(pos, nor) {
    const pl = Math.hypot(pos[0], pos[1], pos[2]),
      e1 = pos.map(function (v) {
        return v / pl;
      });
    const d = dot(nor, e1);
    const w = nor.map(function (v, i) {
      return v - d * e1[i];
    });
    const wl = Math.hypot(w[0], w[1], w[2]);
    if (wl < 1e-6) return null;
    const e2 = w.map(function (v) {
      return v / wl;
    });
    const e3 = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    return [e1, e2, e3];
  }
  function picMove(g, hh, i, v) {
    const nz = function (p) {
      return p.filter(function (x) {
        return Math.abs(x) > 1e-6;
      }).length;
    };
    if (nz(g.pos[hh]) !== nz(g.pos[i]) || nz(g.pos[i]) < 2) return null;
    const a = picFrame(g.pos[hh], g.nor[hh]),
      b = picFrame(g.pos[i], g.nor[i]);
    if (!a || !b) return null;
    const out = [0, 0, 0];
    for (let j = 0; j < 3; j++) {
      const c = dot(v, a[j]);
      for (let k = 0; k < 3; k++) out[k] += c * b[j][k];
    }
    return out;
  }
  function picUp(g, hh, i) {
    const o = picMove(g, hh, i, UPV[g.fof[hh]]);
    return o
      ? o.map(function (v) {
          return Math.round(v);
        })
      : null;
  }
  function picOri(tags) {
    return tags.map(function (t) {
      const f = E.normalFace(t.nor);
      const deg = Math.round((Math.atan2(dot(t.up, RIGHTV[f]), dot(t.up, UPV[f])) * 180) / Math.PI);
      return ((Math.round(deg / 90) % 4) + 4) % 4;
    });
  }
  function picFix(cen, moves) {
    const tags = cen.map(function (t) {
      return advanceTag(3, t, moves);
    });
    const ori = picOri(tags);
    const enc = function (v) {
      let n = 0;
      for (let i = 0; i < 6; i++) n = n * 4 + v[i];
      return n;
    };
    const goal = enc(
      ori.map(function (v) {
        return (4 - v) % 4;
      }),
    );
    if (goal === 0) return [];
    const par = new Map([[0, null]]);
    let fr = [0];
    for (let d = 0; d < 6 && !par.has(goal); d++) {
      const nx = [];
      for (const cur of fr) {
        const v = [];
        let t = cur;
        for (let i = 5; i >= 0; i--) {
          v[i] = t % 4;
          t = Math.floor(t / 4);
        }
        for (let k = 0; k < PIC_FIX.length; k++) {
          const dl = PIC_FIX[k][0];
          const w = v.map(function (a, i) {
            return (a + +dl[i]) % 4;
          });
          const e = enc(w);
          if (par.has(e)) continue;
          par.set(e, [cur, k]);
          nx.push(e);
        }
      }
      fr = nx;
    }
    if (!par.has(goal)) return null;
    const out = [];
    let cur = goal;
    while (par.get(cur)) {
      const p = par.get(cur);
      out.unshift(PIC_FIX[p[1]][1]);
      cur = p[0];
    }
    return out.join(" ").split(" ");
  }
