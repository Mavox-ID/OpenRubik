"use strict";
  function vadd(a, b) {
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  }
  function vsub(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }
  function vmul(a, k) {
    return [a[0] * k, a[1] * k, a[2] * k];
  }
  function logoFrame(info, kind) {
    if (kind !== "pyra" && kind !== "skewb") return null;
    const idx = kind === "skewb" ? 0 : 5,
      p = info.stickers[idx].poly;
    let c, r, d;
    if (kind === "skewb") {
      c = vmul(vadd(vadd(p[0], p[1]), vadd(p[2], p[3])), 0.25);
      r = vmul(vsub(p[0], c), 0.5);
      d = vmul(vsub(p[3], c), 0.5);
    } else {
      const base = vmul(vadd(p[1], p[2]), 0.5),
        ab = vsub(base, p[0]);
      c = vadd(p[0], vmul(ab, 0.7275));
      d = vmul(ab, 0.2725);
      r = vmul(vsub(p[2], p[1]), 0.227);
    }
    return { orig: idx, i: idx, c: c, r: r, d: d };
  }
  function sceneSVG(list, hi, logo) {
    let out = "";
    list.forEach(function (q) {
      const on = hi && hi.has(q.i);
      const dim = hi && hi.size && !on && !q.body;
      out +=
        "<g" +
        (dim ? ' opacity=".35"' : "") +
        '><polygon points="' +
        ptsAttr(q.full) +
        '" fill="#0c0e12"/>' +
        '<polygon data-i="' +
        q.i +
        '" points="' +
        ptsAttr(q.pts) +
        '" fill="' +
        q.fill +
        '"' +
        (on ? ' style="stroke:var(--accent);stroke-width:.045;stroke-linejoin:round"' : "") +
        "/></g>";
      if (logo && logo.i === q.i) out += logo.svg;
    });
    return out;
  }

  function miniPuzzle(kind, hiList, size, state, vb, ang, thin) {
    const info = E.pzInfo(kind);
    const scene = function (a) {
      return buildScene(info, state || info.home, PZ_VIEW[kind].yaw + a, PZ_VIEW[kind].pitch, null, pzColorOf(kind));
    };
    const list = scene(ang || 0);
    if (thin) {
      const sw = list.length > 120 ? 0.022 : list.length > 50 ? 0.03 : 0.04;
      return (
        '<svg class="mini" width="' +
        size +
        '" height="' +
        size +
        '" viewBox="' +
        knobFit("p" + kind, function (a) {
          return scene(a).map(function (q) {
            return q.full;
          });
        }) +
        '">' +
        list
          .map(function (q) {
            return (
              '<polygon points="' +
              ptsAttr(q.full) +
              '" fill="' +
              q.fill +
              '" stroke="#0c0e12" stroke-opacity=".8" stroke-width="' +
              sw +
              '" stroke-linejoin="round"/>'
            );
          })
          .join("") +
        "</svg>"
      );
    }
    const hi = hiList ? new Set(hiList) : null;
    return (
      '<svg class="mini" width="' +
      size +
      '" height="' +
      size +
      '" viewBox="' +
      (vb || "-1.25 -1.25 2.5 2.5") +
      '">' +
      sceneSVG(list, hi) +
      "</svg>"
    );
  }

