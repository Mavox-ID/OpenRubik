"use strict";
  function viewRot(v, yaw, pitch) {
    const ya = (yaw * Math.PI) / 180,
      pa = (pitch * Math.PI) / 180;
    const cy = Math.cos(ya),
      sy = Math.sin(ya),
      cp = Math.cos(pa),
      sp = Math.sin(pa);
    const x1 = v[0] * cy + v[2] * sy,
      z1 = -v[0] * sy + v[2] * cy;
    return [x1, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp];
  }
  function axisRot(v, a, ang) {
    const c = Math.cos(ang),
      s = Math.sin(ang),
      d = a[0] * v[0] + a[1] * v[1] + a[2] * v[2];
    const x = [a[1] * v[2] - a[2] * v[1], a[2] * v[0] - a[0] * v[2], a[0] * v[1] - a[1] * v[0]];
    return [
      v[0] * c + x[0] * s + a[0] * d * (1 - c),
      v[1] * c + x[1] * s + a[1] * d * (1 - c),
      v[2] * c + x[2] * s + a[2] * d * (1 - c),
    ];
  }
  function projectPt(p) {
    const f = 4 / (4 - p[2]);
    return [p[0] * f, -p[1] * f];
  }
  function ptsAttr(list) {
    return list
      .map(function (p) {
        return p[0].toFixed(4) + "," + p[1].toFixed(4);
      })
      .join(" ");
  }

  function pmScene(info, state, yaw, pitch, anim, colorOf) {
    const list = [],
      sc = 0.55;
    function tri(q, flat) {
      const p = info.stickers[q * 3].pos;
      return [
        [p[0] * sc, 0, 0],
        [0, p[1] * sc, 0],
        [0, 0, p[2] * sc],
      ];
    }
    function shr(poly, k) {
      let c = [0, 0, 0];
      poly.forEach(function (v) {
        c = vadd(c, v);
      });
      c = vmul(c, 1 / poly.length);
      return poly.map(function (v) {
        return vadd(c, vmul(vsub(v, c), k));
      });
    }
    function add(i, full, poly, nrm, fill, body, moving) {
      if (moving) {
        full = full.map(function (p) {
          return axisRot(p, anim.axis, anim.angle);
        });
        poly = poly.map(function (p) {
          return axisRot(p, anim.axis, anim.angle);
        });
        nrm = axisRot(nrm, anim.axis, anim.angle);
      }
      const rn = viewRot(nrm, yaw, pitch);
      if (rn[2] <= 0.001) return;
      const rp = poly.map(function (p) {
        return viewRot(p, yaw, pitch);
      });
      const rf = full.map(function (p) {
        return viewRot(p, yaw, pitch);
      });
      let z = 0;
      rp.forEach(function (p) {
        z += p[2];
      });
      list.push({ i: i, z: z / rp.length + (body ? -0.02 : 0), pts: rp.map(projectPt), full: rf.map(projectPt), fill: fill, body: body });
    }
    for (let q = 0; q < 8; q++) {
      const p = info.stickers[q * 3].pos,
        f = tri(q),
        n = [p[0] / 1.7320508, p[1] / 1.7320508, p[2] / 1.7320508],
        moving = !!(anim && anim.set.has(q * 3)),
        c0 = state[q * 3],
        c1 = state[q * 3 + 1],
        c2 = state[q * 3 + 2];
      add(-1, f, f, n, "#0c0e12", true, false);
      if (c0 === c1 && c1 === c2) add(q * 3, f, shr(f, 0.9), n, colorOf(c0), false, moving);
      else
        for (let a = 0; a < 3; a++) {
          const s = info.stickers[q * 3 + a];
          add(q * 3 + a, s.full, s.poly, s.normal, colorOf(state[q * 3 + a]), false, moving);
        }
    }
    list.sort(function (a, b) {
      return a.z - b.z;
    });
    return list;
  }
  function buildScene(info, state, yaw, pitch, anim, colorOf) {
    if (info.kind === "pmorph") return pmScene(info, state, yaw, pitch, anim, colorOf);
    const list = [];
    info.stickers.forEach(function (s, i) {
      let pts = s.poly,
        full = s.full,
        nrm = s.normal;
      if (anim && anim.set.has(i)) {
        pts = pts.map(function (p) {
          return axisRot(p, anim.axis, anim.angle);
        });
        full = full.map(function (p) {
          return axisRot(p, anim.axis, anim.angle);
        });
        nrm = axisRot(nrm, anim.axis, anim.angle);
      }
      const rn = viewRot(nrm, yaw, pitch);
      if (rn[2] <= 0.001) return;
      const rp = pts.map(function (p) {
        return viewRot(p, yaw, pitch);
      });
      const rf = full.map(function (p) {
        return viewRot(p, yaw, pitch);
      });
      let z = 0;
      rp.forEach(function (p) {
        z += p[2];
      });
      list.push({
        i: i,
        z: z / rp.length,
        pts: rp.map(projectPt),
        full: rf.map(projectPt),
        fill: colorOf(state[i]),
      });
    });
    list.sort(function (a, b) {
      return a.z - b.z;
    });
    return list;
  }

