"use strict";
  class CubeView {
    constructor(o) {
      this.netEl = o.netEl;
      this.stageEl = o.stageEl;
      this.editable = !!o.editable;
      this.onPaint = o.onPaint || null;
      this.onStroke = o.onStroke || null;
      this.boxes = !!o.boxes;
      this.mirOb = null;
      this.pic = null;
      this.stk = null;
      this.nextStk = null;
      this.uniform = false;
      this.yaw = -36;
      this.pitch = -26;
      this.vx = 0;
      this.vy = 0;
      this.drag = false;
      this.pending = 0;
      this.chain = Promise.resolve();
      this.painting = false;
      this.lastPaint = -1;
      this.raf = 0;
      this.marks = [];
      this.picked = [];
      this.bindStage();
      const self = this;
      window.addEventListener("pointerup", function () {
        self.painting = false;
        self.lastPaint = -1;
      });
      this.setSize(o.N || 3);
    }
    get busy() {
      return this.pending > 0;
    }
    defaultTag() {
      const g = this.g,
        i = this.N === 3 ? 4 : 0;
      return { pos: g.pos[i].slice(), nor: g.nor[i].slice(), up: UPV[g.fof[i]].slice() };
    }
    setSize(N) {
      this.N = N;
      this.g = E.geo(N);
      this.state = E.solvedState(N);
      this.marks = [];
      this.tag = null;
      this.logo = null;
      this.build();
      this.tag = this.defaultTag();
      this.render();
    }
    setEditable(v) {
      this.editable = v;
      this.netEl.classList.toggle("edit", v);
    }
    mark(list) {
      this.clearMarks();
      this.marks = list.slice();
      for (const i of this.marks) {
        if (this.cells[i]) this.cells[i].classList.add("bad");
        if (this.sts[i]) this.sts[i].classList.add("bad");
      }
    }
    clearMarks() {
      for (const i of this.marks) {
        if (this.cells[i]) this.cells[i].classList.remove("bad");
        if (this.sts[i]) this.sts[i].classList.remove("bad");
      }
      this.marks = [];
      this.clearPick();
    }
    hl(cells) {
      this.clearPick();
      this.picked = cells.slice();
      for (const i of this.picked) {
        if (this.cells[i]) this.cells[i].classList.add("pick");
        if (this.sts[i]) this.sts[i].classList.add("pick");
      }
    }
    clearPick() {
      for (const i of this.picked) {
        if (this.cells[i]) this.cells[i].classList.remove("pick");
        if (this.sts[i]) this.sts[i].classList.remove("pick");
      }
      this.picked = [];
    }
    pick(cells) {
      this.clearPick();
      this.picked = cells.slice();
      for (const i of this.picked) {
        if (this.cells[i]) this.cells[i].classList.add("pick");
        if (this.sts[i]) this.sts[i].classList.add("pick");
      }
      this.lookAt(this.picked);
    }
    lookAt(cells) {
      const g = this.g;
      let x = 0,
        y = 0,
        z = 0;
      for (const i of cells) {
        const p = g.pos[i],
          q = g.nor[i];
        x += p[0] + q[0];
        y += p[1] + q[1];
        z += p[2] + q[2];
      }
      const r = Math.hypot(x, z),
        self = this;
      const ty = r > 1e-6 ? (Math.atan2(-x, z) * 180) / Math.PI : this.yaw;
      const tp = clamp((Math.atan2(-y, r) * 180) / Math.PI, -70, 70);
      const dy = ((((ty - this.yaw) % 360) + 540) % 360) - 180,
        y0 = this.yaw,
        p0 = this.pitch,
        t0 = performance.now();
      this.vx = this.vy = 0;
      const step = function (t) {
        const k = Math.min(1, (t - t0) / 380),
          e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        self.yaw = y0 + dy * e;
        self.pitch = p0 + (tp - p0) * e;
        self.applyView();
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    build() {
      const N = this.N,
        g = this.g,
        m = N - 1,
        self = this;
      const net = this.netEl;
      net.innerHTML = "";
      net.className = "net n" + N + (this.editable ? " edit" : "");
      this.cells = new Array(g.total);
      for (let f = 0; f < 6; f++) {
        const fe = el("div", "nf nf" + f);
        for (let r = 0; r < N; r++)
          for (let c = 0; c < N; c++) {
            const i = f * g.n2 + r * N + c,
              ce = el("div", "nc");
            ce.dataset.i = i;
            fe.appendChild(ce);
            this.cells[i] = ce;
          }
        net.appendChild(fe);
      }
      net.onpointerdown = function (e) {
        if (!self.editable) return;
        const ce = e.target.closest && e.target.closest(".nc");
        if (!ce) return;
        self.painting = true;
        if (self.onStroke) self.onStroke();
        self.lastPaint = +ce.dataset.i;
        if (self.onPaint) self.onPaint(self.lastPaint);
        e.preventDefault();
      };
      net.onpointermove = function (e) {
        if (!self.painting || !self.editable) return;
        const t = document.elementFromPoint(e.clientX, e.clientY),
          ce = t && t.closest && t.closest(".nc");
        if (!ce || ce.parentNode.parentNode !== net) return;
        const i = +ce.dataset.i;
        if (i === self.lastPaint) return;
        self.lastPaint = i;
        if (self.onPaint) self.onPaint(i);
      };
      const S = N === 2 ? 88 : N === 3 ? 60 : N === 4 ? 46 : N === 5 ? 38 : N === 6 ? 32 : 28;
      const st = this.stageEl;
      st.innerHTML = "";
      this.cv = null;
      if (N >= 5 || this.boxes) {
        this.buildCanvas(S);
        return;
      }
      const scene = el("div", "scene"),
        cube = el("div", "cube3d");
      scene.appendChild(cube);
      st.appendChild(scene);
      this.cubeEl = cube;
      this.cubies = [];
      this.sts = new Array(g.total);
      const coords = [];
      for (let k = 0; k < N; k++) coords.push(-m + 2 * k);
      for (const x of coords)
        for (const y of coords)
          for (const z of coords) {
            if (Math.abs(x) !== m && Math.abs(y) !== m && Math.abs(z) !== m) continue;
            const cb = el("div", "cubie"),
              base = "translate3d(" + (x * S) / 2 + "px," + (-y * S) / 2 + "px," + (z * S) / 2 + "px)";
            cb.style.transform = base;
            cb._base = base;
            cb._pos = [x, y, z];
            for (let f = 0; f < 6; f++) {
              const fc = el("div", "fc");
              fc.style.width = S + "px";
              fc.style.height = S + "px";
              fc.style.left = -S / 2 + "px";
              fc.style.top = -S / 2 + "px";
              fc.style.transform = FT[f] + " translateZ(" + S / 2 + "px)";
              const i = g.map.get(x + "," + y + "," + z + "|" + f);
              if (i !== undefined) {
                const s = el("div", "st");
                s.dataset.i = i;
                fc.appendChild(s);
                this.sts[i] = s;
              }
              cb.appendChild(fc);
            }
            cube.appendChild(cb);
            this.cubies.push(cb);
          }
      this.applyView();
    }
    buildCanvas(S) {
      const g = this.g,
        self = this;
      const canvas = el("canvas", "cube2d");
      this.stageEl.appendChild(canvas);
      this.cv = { canvas: canvas, ctx: canvas.getContext("2d"), S: S, w: 0, h: 0, dpr: 1 };
      this.flags = new Uint8Array(g.total);
      this.an = null;
      this.dirtyId = 0;
      this.sts = new Array(g.total);
      this.cp = new Array(g.total);
      const fake = function (i) {
        return {
          classList: {
            add: function (c) {
              self.flags[i] |= c === "pick" ? 1 : 2;
              self.dirty();
            },
            remove: function (c) {
              self.flags[i] &= c === "pick" ? ~1 : ~2;
              self.dirty();
            },
          },
          style: {},
          appendChild: function () {},
        };
      };
      for (let i = 0; i < g.total; i++) {
        this.sts[i] = fake(i);
        const p = g.pos[i],
          n = g.nor[i];
        const c = [p[0] + n[0], -(p[1] + n[1]), p[2] + n[2]];
        let u, w;
        if (n[0] !== 0) {
          u = [0, 1, 0];
          w = [0, 0, 1];
        } else if (n[1] !== 0) {
          u = [1, 0, 0];
          w = [0, 0, 1];
        } else {
          u = [1, 0, 0];
          w = [0, 1, 0];
        }
        const quad = function (h) {
          return [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(function (q) {
            return [
              c[0] + (u[0] * q[0] + w[0] * q[1]) * h,
              c[1] - (u[1] * q[0] + w[1] * q[1]) * h,
              c[2] + (u[2] * q[0] + w[2] * q[1]) * h,
            ];
          });
        };
        this.cp[i] = { body: quad(1), face: quad(0.86), n: [n[0], -n[1], n[2]] };
      }
      if (this.boxes) {
        const by = new Map();
        for (let i = 0; i < g.total; i++) {
          const key = g.pos[i].join(",");
          if (!by.has(key)) by.set(key, { pos: g.pos[i].slice(), idxs: [] });
          by.get(key).idxs.push(i);
        }
        this.bcells = Array.from(by.values());
      }
      if (window.ResizeObserver) {
        new ResizeObserver(function () {
          self.draw();
        }).observe(this.stageEl);
      }
      this.applyView();
    }
    drawBoxes(ctx, T, proj, sy, cy, sp, cp, k) {
      const g = this.g,
        ob = this.mirOb || E.solvedState(3).map(function () {
          return 4;
        }),
        an = this.an;
      const rs = document.documentElement.style;
      const hexRgb = function (h) {
        const n = parseInt((h || "#c3c8d0").trim().slice(1), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      };
      const A = hexRgb(rs.getPropertyValue("--mir-a")),
        B = hexRgb(rs.getPropertyValue("--mir-b")),
        C = hexRgb(rs.getPropertyValue("--mir-c"));
      const mix = function (p, q, t) {
        return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
      };
      const rgb = function (c) {
        return "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")";
      };
      const axisOf = function (v) {
        return v[0] !== 0 ? 0 : v[1] !== 0 ? 1 : 2;
      };
      const L = [-0.4, -0.62, 0.68];
      const ll = Math.hypot(L[0], L[1], L[2]);
      const accent = (window.getComputedStyle(document.documentElement).getPropertyValue("--accent") || "#e89c1f").trim();
      const bad = (window.getComputedStyle(document.documentElement).getPropertyValue("--bad") || "#d62b36").trim();
      const tag = this.tag || this.defaultTag();
      const lf = E.normalFace(tag.nor),
        li = g.map.get(tag.pos[0] + "," + tag.pos[1] + "," + tag.pos[2] + "|" + lf);
      const MS = MIR_SIZE[0] + MIR_SIZE[1] + MIR_SIZE[2];
      const DH = this.uniform
        ? [1, 1, 1]
        : MIR_SIZE.map(function (m) {
            return (3 * m) / MS;
          });
      const CEN = this.uniform ? [-2, 0, 2] : [-3 + DH[0], -3 + 2 * DH[0] + DH[1], 3 - DH[2]];
      const pmap = this.pic && this.stk ? picMap(this) : null;
      const cenS = function (p) {
        return CEN[Math.round((p + 2) / 2)];
      };
      const flipP = function (p) {
        return [p[0], -p[1], p[2]];
      };
      const Tw = function (p, moving, tr) {
        if (moving) {
          p = axisRot(p, an.A, an.th);
          p = [p[0] + tr[0], p[1] + tr[1], p[2] + tr[2]];
        }
        const x1 = p[0] * cy + p[2] * sy,
          z1 = -p[0] * sy + p[2] * cy;
        return [x1 * k, (p[1] * cp - z1 * sp) * k, (p[1] * sp + z1 * cp) * k];
      };
      const boxes = [];
      this.bcells.forEach(function (cell) {
        if (Math.abs(cell.pos[0]) < 1 && Math.abs(cell.pos[1]) < 1 && Math.abs(cell.pos[2]) < 1) return;
        const dim = [DH[1], DH[1], DH[1]];
        cell.idxs.forEach(function (i) {
          const f = g.fof[i],
            v = ob[i];
          if (v < 0) return;
          const ra = axisOf(RIGHTV[f]),
            ua = axisOf(UPV[f]);
          dim[ra] = DH[Math.floor(v / 3)];
          dim[ua] = DH[v % 3];
        });
        if (cell.idxs.length === 1) {
          const n = g.nor[cell.idxs[0]],
            a = axisOf(n);
          dim[a] = n[a] > 0 ? DH[2] : DH[0];
        }
        let mv = false;
        if (an)
          for (let t = 0; t < cell.idxs.length; t++)
            if (an.set.has(cell.idxs[t])) {
              mv = true;
              break;
            }
        const oc = flipP(cell.pos.map(cenS));
        let tr = [0, 0, 0],
          sh = 1;
        if (mv) {
          const r0 = axisRot(oc, an.A, an.fin),
            np = axisRot(flipP(cell.pos), an.A, an.fin).map(function (q) {
              return Math.round(q / 2) * 2;
            }),
            nc = flipP(flipP(np).map(cenS));
          const s = an.fin ? an.th / an.fin : 0;
          tr = [(nc[0] - r0[0]) * s, (nc[1] - r0[1]) * s, (nc[2] - r0[2]) * s];
          sh = 1 - 0.16 * Math.sin(Math.PI * Math.max(0, Math.min(1, s)));
        }
        const ctr = Tw(oc, mv, tr);
        boxes.push({
          cell: cell,
          dim: dim.map(function (d) {
            return d * sh;
          }),
          mv: mv,
          z: ctr[2],
          oc: oc,
          tr: tr,
        });
      });
      {
        const oc0 = flipP([0, 0, 0].map(cenS));
        boxes.push({
          cell: { idxs: [], pos: [0, 0, 0] },
          dim: [DH[1], DH[1], DH[1]],
          mv: false,
          z: Tw(oc0, false, [0, 0, 0])[2],
          oc: oc0,
          tr: [0, 0, 0],
          core: true,
        });
      }
      const dirV = [-sy * cp, sp, cy * cp];
      const dotv = function (p, q) {
        return p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      };
      boxes.forEach(function (bx) {
        let c = bx.oc.slice(),
          ax = [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1],
          ];
        if (bx.mv) {
          c = axisRot(c, an.A, an.th);
          c = [c[0] + bx.tr[0], c[1] + bx.tr[1], c[2] + bx.tr[2]];
          ax = ax.map(function (e) {
            return axisRot(e, an.A, an.th);
          });
        }
        bx.c = c;
        bx.ax = ax;
      });
      const frontOrder = function (A, B) {
        const t = [B.c[0] - A.c[0], B.c[1] - A.c[1], B.c[2] - A.c[2]];
        const axes = [];
        for (let i = 0; i < 3; i++) axes.push(A.ax[i]);
        for (let i = 0; i < 3; i++) axes.push(B.ax[i]);
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 3; j++) {
            const a = A.ax[i],
              b = B.ax[j];
            const cr = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
            const l = Math.hypot(cr[0], cr[1], cr[2]);
            if (l > 1e-5) axes.push([cr[0] / l, cr[1] / l, cr[2] / l]);
          }
        for (let q = 0; q < axes.length; q++) {
          const u = axes[q];
          let ra = 0,
            rb = 0;
          for (let i = 0; i < 3; i++) {
            ra += A.dim[i] * Math.abs(dotv(A.ax[i], u));
            rb += B.dim[i] * Math.abs(dotv(B.ax[i], u));
          }
          const dist = dotv(t, u);
          if (Math.abs(dist) - ra - rb > 1e-4) {
            const w = dotv(dirV, u);
            if (Math.abs(w) > 1e-3) return dist > 0 === w > 0 ? -1 : 1;
          }
        }
        return 0;
      };
      {
        const n = boxes.length,
          indeg = new Array(n).fill(0),
          succ = boxes.map(function () {
            return [];
          });
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++) {
            const r = frontOrder(boxes[i], boxes[j]);
            if (r < 0) {
              succ[i].push(j);
              indeg[j]++;
            } else if (r > 0) {
              succ[j].push(i);
              indeg[i]++;
            }
          }
        const done = new Array(n).fill(false),
          out = [];
        for (let step = 0; step < n; step++) {
          let pick = -1;
          for (let i = 0; i < n; i++)
            if (!done[i] && indeg[i] === 0 && (pick < 0 || boxes[i].z < boxes[pick].z)) pick = i;
          if (pick < 0)
            for (let i = 0; i < n; i++) if (!done[i] && (pick < 0 || boxes[i].z < boxes[pick].z)) pick = i;
          done[pick] = true;
          out.push(boxes[pick]);
          succ[pick].forEach(function (j) {
            indeg[j]--;
          });
        }
        boxes.length = 0;
        out.forEach(function (b) {
          boxes.push(b);
        });
      }
      const path = function (l) {
        ctx.beginPath();
        ctx.moveTo(l[0][0], l[0][1]);
        for (let j = 1; j < l.length; j++) ctx.lineTo(l[j][0], l[j][1]);
        ctx.closePath();
      };
      const self = this;
      boxes.forEach(function (bx) {
        const cell = bx.cell,
          dim = bx.dim,
          mv = bx.mv;
        for (let a = 0; a < 3; a++)
          for (let sgn = -1; sgn <= 1; sgn += 2) {
            const n = [0, 0, 0];
            n[a] = sgn;
            let si = -1;
            for (let t = 0; t < cell.idxs.length; t++) {
              const nn = g.nor[cell.idxs[t]];
              if (nn[a] === sgn) si = cell.idxs[t];
            }
            const nc = [n[0], -n[1], n[2]];
            const nk = mv ? axisRot(nc, an.A, an.th) : nc;
            const nz1 = -nk[0] * sy + nk[2] * cy;
            const vz = nk[1] * sp + nz1 * cp;
            if (vz <= 0.001) continue;
            const vx = nk[0] * cy + nk[2] * sy,
              vy = nk[1] * cp - nz1 * sp;
            let r, u;
            if (si >= 0) {
              r = RIGHTV[g.fof[si]];
              u = UPV[g.fof[si]];
            } else {
              const o = [0, 1, 2].filter(function (q) {
                return q !== a;
              });
              r = [0, 0, 0];
              u = [0, 0, 0];
              r[o[0]] = 1;
              u[o[1]] = 1;
            }
            const ra = axisOf(r),
              ua = axisOf(u),
              hr = dim[ra],
              hu = dim[ua],
              hn = dim[a];
            const quad = [
              [-1, 1],
              [1, 1],
              [1, -1],
              [-1, -1],
            ].map(function (q) {
              const p = [0, 0, 0];
              for (let t = 0; t < 3; t++) p[t] = bx.oc[t] * (t === 1 ? -1 : 1) + n[t] * hn + r[t] * q[0] * hr + u[t] * q[1] * hu;
              return proj(Tw([p[0], -p[1], p[2]], mv, bx.tr));
            });
            const lit = Math.max(0, Math.min(1, 0.5 + 0.5 * ((vx * L[0] + vy * L[1] + vz * L[2]) / ll)));
            let col = lit < 0.5 ? mix(C, B, lit * 2) : mix(B, A, (lit - 0.5) * 2);
            if (self.ghost) {
              const gv = si >= 0 ? self.state[si] : -1;
              col =
                gv >= 0
                  ? mix(mix(hexRgb(COLORS[gv]), [0, 0, 0], 0.38), hexRgb(COLORS[gv]), lit)
                  : mix([20, 23, 28], [44, 49, 58], lit);
            }
            const blank = self.ghost ? si >= 0 && self.state[si] < 0 : si >= 0 && ob[si] < 0;
            const inner = si < 0 && !self.ghost;
            if (inner) col = mix(col, [12, 14, 18], bx.core ? 0.82 : 0.58);
            path(quad);
            ctx.fillStyle = blank ? "#c4cbd6" : rgb(col);
            ctx.fill();
            if (pmap && si >= 0 && pmap.h[si] >= 0) {
              const hh = pmap.h[si],
                rr = pmap.k[si],
                tq = [];
              for (let t = 0; t < 4; t++) tq.push(quad[(t - rr + 4) % 4]);
              const fh = Math.floor(hh / 9),
                tr = Math.floor((hh % 9) / 3),
                tc = hh % 3;
              ctx.save();
              path(quad);
              ctx.clip();
              ctx.setTransform(
                ((tq[1][0] - tq[0][0]) / 100) * self.cv.dpr,
                ((tq[1][1] - tq[0][1]) / 100) * self.cv.dpr,
                ((tq[3][0] - tq[0][0]) / 100) * self.cv.dpr,
                ((tq[3][1] - tq[0][1]) / 100) * self.cv.dpr,
                tq[0][0] * self.cv.dpr,
                tq[0][1] * self.cv.dpr,
              );
              ctx.drawImage(self.pic.faces[fh], tc * 100, tr * 100, 100, 100, 0, 0, 100, 100);
              ctx.restore();
            }
            const xs = quad.map(function (p) {
                return p[0];
              }),
              ys = quad.map(function (p) {
                return p[1];
              });
            const gx0 = Math.min.apply(null, xs),
              gy0 = Math.min.apply(null, ys),
              gx1 = Math.max.apply(null, xs),
              gy1 = Math.max.apply(null, ys);
            if (!inner) {
              const gr = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
              gr.addColorStop(0, "rgba(255,255,255," + (0.22 + 0.34 * lit).toFixed(2) + ")");
              gr.addColorStop(0.28, "rgba(255,255,255,0)");
              gr.addColorStop(0.52, "rgba(255,255,255," + (0.1 + 0.16 * lit).toFixed(2) + ")");
              gr.addColorStop(0.7, "rgba(0,0,0,0.04)");
              gr.addColorStop(1, "rgba(0,0,0,0.24)");
              path(quad);
              ctx.fillStyle = gr;
              ctx.fill();
              const cx0 = (quad[0][0] + quad[1][0] + quad[2][0] + quad[3][0]) / 4,
                cy0 = (quad[0][1] + quad[1][1] + quad[2][1] + quad[3][1]) / 4;
              path(
                quad.map(function (p) {
                  return [cx0 + (p[0] - cx0) * 0.9, cy0 + (p[1] - cy0) * 0.9];
                }),
              );
              ctx.strokeStyle = "rgba(255,255,255," + (0.16 + 0.22 * lit).toFixed(2) + ")";
              ctx.lineWidth = 1;
              ctx.stroke();
            }
            path(quad);
            ctx.strokeStyle = "#050507";
            ctx.lineWidth = 1.5;
            ctx.stroke();
            if (si >= 0) {
              const fl = self.flags[si];
              if (fl) {
                path(quad);
                ctx.strokeStyle = fl & 2 ? bad : accent;
                ctx.lineWidth = 2.5;
                ctx.stroke();
              }
              if (si === li && !self.pic) self.drawLogoOn(ctx, quad, tag, lf, rs.getPropertyValue("--mir-ink") || "#000000");
            }
          }
      });
    }
    drawLogoOn(ctx, quad, tag, f, ink) {
      const key = ink.trim();
      if (!this.logoImg || this.logoImg.key !== key) {
        const img = new Image(),
          self = this,
          holder = { key: key, img: img, ok: false };
        img.onload = function () {
          holder.ok = true;
          self.dirty();
        };
        img.src =
          "data:image/svg+xml;charset=utf-8," +
          encodeURIComponent(LOGO_FULL.replace(/fill="#000"/g, 'fill="' + key + '"'));
        this.logoImg = holder;
      }
      if (!this.logoImg.ok) return;
      const deg = Math.round((Math.atan2(dot(tag.up, RIGHTV[f]), dot(tag.up, UPV[f])) * 180) / Math.PI);
      const rot = (((Math.round(deg / 90) % 4) + 4) % 4);
      const q = [];
      for (let t = 0; t < 4; t++) q.push(quad[(t - rot + 4) % 4]);
      const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4,
        cy2 = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
      const sc = function (p) {
        return [cx + (p[0] - cx) * 0.8, cy2 + (p[1] - cy2) * 0.8];
      };
      const p0 = sc(q[0]),
        p1 = sc(q[1]),
        p3 = sc(q[3]);
      ctx.save();
      ctx.setTransform(
        (p1[0] - p0[0]) / 100 * this.cv.dpr,
        (p1[1] - p0[1]) / 100 * this.cv.dpr,
        (p3[0] - p0[0]) / 100 * this.cv.dpr,
        (p3[1] - p0[1]) / 100 * this.cv.dpr,
        p0[0] * this.cv.dpr,
        p0[1] * this.cv.dpr,
      );
      ctx.drawImage(this.logoImg.img, 0, 0, 100, 100);
      ctx.restore();
    }
    dirty() {
      if (this.dirtyId) return;
      const self = this;
      this.dirtyId = requestAnimationFrame(function () {
        self.dirtyId = 0;
        self.draw();
      });
    }
    draw() {
      const cv = this.cv;
      if (!cv) return;
      const st = this.stageEl,
        W = st.clientWidth,
        H = st.clientHeight;
      if (!W || !H) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.w !== W || cv.h !== H || cv.dpr !== dpr) {
        cv.w = W;
        cv.h = H;
        cv.dpr = dpr;
        cv.canvas.width = Math.round(W * dpr);
        cv.canvas.height = Math.round(H * dpr);
        cv.canvas.style.width = W + "px";
        cv.canvas.style.height = H + "px";
      }
      const ctx = cv.ctx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const k = cv.S / 2,
        ya = (this.yaw * Math.PI) / 180,
        pa = (this.pitch * Math.PI) / 180;
      const cy = Math.cos(ya),
        sy = Math.sin(ya),
        cp = Math.cos(pa),
        sp = Math.sin(pa);
      const an = this.an;
      const T = function (p, moving) {
        if (moving) p = axisRot(p, an.A, an.th);
        const x1 = p[0] * cy + p[2] * sy,
          z1 = -p[0] * sy + p[2] * cy;
        return [x1 * k, (p[1] * cp - z1 * sp) * k, (p[1] * sp + z1 * cp) * k];
      };
      const proj = function (v) {
        const f = 900 / (900 - v[2]);
        return [W / 2 + v[0] * f, H / 2 + v[1] * f];
      };
      if (this.boxes) {
        ctx.lineJoin = "round";
        this.drawBoxes(ctx, T, proj, sy, cy, sp, cp, k);
        return;
      }
      const items = [];
      const g = this.g;
      const colors = COLORS;
      for (let i = 0; i < g.total; i++) {
        const c = this.cp[i],
          mv = an && an.set.has(i);
        const nk = mv ? axisRot(c.n, an.A, an.th) : c.n;
        const nz1 = -nk[0] * sy + nk[2] * cy;
        if (nk[1] * sp + nz1 * cp <= 0.001) continue;
        const bv = c.body.map(function (p) {
          return T(p, mv);
        });
        const z = (bv[0][2] + bv[2][2]) / 2;
        items.push({
          z: z,
          b: bv.map(proj),
          f: c.face.map(function (p) {
            return proj(T(p, mv));
          }),
          i: i,
        });
      }
      if (an) {
        an.caps.forEach(function (cap) {
          const pts = cap.pts.map(function (p) {
            return T(p, cap.mv);
          });
          const z = (pts[0][2] + pts[2][2]) / 2 - 2 * k;
          items.push({ z: z, b: pts.map(proj), cap: true });
        });
      }
      items.sort(function (a, b) {
        return a.z - b.z;
      });
      this.hitItems = items;
      ctx.lineJoin = "round";
      const accent = (window.getComputedStyle(document.documentElement).getPropertyValue("--accent") || "#e89c1f").trim();
      const bad = (window.getComputedStyle(document.documentElement).getPropertyValue("--bad") || "#d62b36").trim();
      const path = function (l) {
        ctx.beginPath();
        ctx.moveTo(l[0][0], l[0][1]);
        for (let j = 1; j < l.length; j++) ctx.lineTo(l[j][0], l[j][1]);
        ctx.closePath();
      };
      for (const it of items) {
        if (it.cap) {
          path(it.b);
          ctx.fillStyle = "#0b0b0d";
          ctx.fill();
          continue;
        }
        path(it.b);
        ctx.fillStyle = "#0b0b0d";
        ctx.fill();
        ctx.strokeStyle = "#0b0b0d";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        const v = this.state[it.i];
        path(it.f);
        ctx.fillStyle = v < 0 ? "#c4cbd6" : colors[v];
        ctx.fill();
        ctx.strokeStyle = v < 0 ? "#c4cbd6" : colors[v];
        ctx.lineWidth = 2;
        ctx.stroke();
        const fl = this.flags[it.i];
        if (fl) {
          path(it.f);
          ctx.strokeStyle = fl & 2 ? bad : accent;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
      }
    }
    applyView() {
      if (this.cv) {
        this.draw();
        return;
      }
      this.cubeEl.style.transform = "rotateX(" + this.pitch + "deg) rotateY(" + this.yaw + "deg)";
    }
    placeLogo() {
      const t = this.tag;
      if (!t || this.cv || this.pic) return;
      const f = E.normalFace(t.nor),
        i = this.g.map.get(t.pos[0] + "," + t.pos[1] + "," + t.pos[2] + "|" + f);
      if (i === undefined || !this.sts[i]) return;
      const deg = Math.round((Math.atan2(dot(t.up, RIGHTV[f]), dot(t.up, UPV[f])) * 180) / Math.PI);
      if (!this.logo) {
        this.logo = el("div", "logo");
        this.logo.innerHTML = LOGO;
      }
      if (!this.skin) {
        const v = this.state[i];
        this.logo.style.setProperty("--logo-ink", v >= 0 && COLORS[v] ? inkFor(COLORS[v]) : "#000000");
      }
      if (this.logo.parentNode !== this.sts[i]) this.sts[i].appendChild(this.logo);
      this.logo.style.transform = "rotate(" + deg + "deg)";
    }
    render() {
      if (this.skin) {
        this.skin(this);
        return;
      }
      if (this.cv) {
        for (let i = 0; i < this.g.total; i++) paintEl(this.cells[i], this.state[i]);
        this.draw();
        return;
      }
      for (let i = 0; i < this.g.total; i++) {
        paintEl(this.cells[i], this.state[i]);
        paintEl(this.sts[i], this.state[i]);
      }
      this.placeLogo();
    }
    hitAt(e) {
      if (this.boxes || typeof this.dragMove !== "function") return -1;
      if (typeof SETTINGS !== "undefined" && SETTINGS.dragturn === false) return -1;
      if (this.busy) return -1;
      if (this.cv) {
        const r = this.cv.canvas.getBoundingClientRect(),
          x = e.clientX - r.left,
          y = e.clientY - r.top,
          list = this.hitItems || [];
        for (let k = list.length - 1; k >= 0; k--) {
          const it = list[k];
          if (!it.cap && inPoly(it.b, x, y)) return it.i;
        }
        return -1;
      }
      const t = e.target && e.target.closest ? e.target.closest(".st") : null;
      return t && t.dataset && t.dataset.i !== undefined ? +t.dataset.i : -1;
    }
    dragName(i, dx, dy) {
      const g = this.g,
        N = this.N,
        m = N - 1,
        p = g.pos[i],
        n = g.nor[i];
      const ya = (this.yaw * Math.PI) / 180,
        pa = (this.pitch * Math.PI) / 180;
      const cy = Math.cos(ya),
        sy = Math.sin(ya),
        cp = Math.cos(pa),
        sp = Math.sin(pa);
      const P = function (q) {
        const a = q[0],
          b = -q[1],
          c = q[2];
        const z1 = -a * sy + c * cy;
        return [a * cy + c * sy, b * cp - z1 * sp];
      };
      const c0 = P([p[0] + n[0], p[1] + n[1], p[2] + n[2]]);
      const dl = Math.hypot(dx, dy);
      let best = null,
        bs = -2;
      for (let ax = 0; ax < 3; ax++) {
        if (n[ax] !== 0) continue;
        const L = ax === 0 ? ["R", "L"] : ax === 1 ? ["U", "D"] : ["F", "B"],
          v = p[ax],
          dPos = (m - v) / 2,
          dNeg = (v + m) / 2;
        let tok;
        if (N % 2 === 1 && v === 0) tok = ax === 0 ? "M" : ax === 1 ? "E" : "S";
        else if (dPos <= dNeg) tok = dPos === 0 ? L[0] : dPos + 1 + L[0];
        else tok = dNeg === 0 ? L[1] : dNeg + 1 + L[1];
        ["", "'"].forEach(function (suf) {
          const nm = tok + suf,
            dest = E.movePerm(N, nm);
          if (!dest) return;
          const j = dest[i],
            q = g.pos[j],
            nn = g.nor[j];
          const c1 = P([q[0] + nn[0], q[1] + nn[1], q[2] + nn[2]]);
          const vx = c1[0] - c0[0],
            vy = c1[1] - c0[1],
            l = Math.hypot(vx, vy);
          if (l < 1e-6) return;
          const cs = (vx * dx + vy * dy) / (l * dl);
          if (cs > bs) {
            bs = cs;
            best = nm;
          }
        });
      }
      return bs > 0.3 ? best : null;
    }
    bindStage() {
      const st = this.stageEl,
        self = this;
      let last = null,
        hit = -1,
        hx = 0,
        hy = 0;
      st.addEventListener("pointerdown", function (e) {
        hit = self.hitAt(e);
        hx = e.clientX;
        hy = e.clientY;
        last = { x: e.clientX, y: e.clientY };
        self.drag = true;
        self.vx = self.vy = 0;
        try {
          st.setPointerCapture(e.pointerId);
        } catch (_) {}
        st.classList.add("grab");
      });
      st.addEventListener("pointermove", function (e) {
        if (!last) return;
        if (hit >= 0) {
          const ux = e.clientX - hx,
            uy = e.clientY - hy;
          if (ux * ux + uy * uy < 100) return;
          const nm = self.dragName(hit, ux, uy);
          hit = -1;
          if (nm) {
            self.dragMove(nm);
            last = null;
            self.drag = false;
            st.classList.remove("grab");
            return;
          }
          last = { x: e.clientX, y: e.clientY };
          return;
        }
        const dx = e.clientX - last.x,
          dy = e.clientY - last.y;
        last = { x: e.clientX, y: e.clientY };
        self.yaw += dx * 0.6;
        self.pitch = clamp(self.pitch - dy * 0.6, -89, 89);
        self.vx = dx * 0.6;
        self.vy = -dy * 0.6;
        self.applyView();
      });
      const end = function () {
        last = null;
        hit = -1;
        self.drag = false;
        st.classList.remove("grab");
        self.kick();
      };
      st.addEventListener("pointerup", end);
      st.addEventListener("pointercancel", end);
      st.addEventListener("dblclick", function () {
        self.yaw = -36;
        self.pitch = -26;
        self.vx = self.vy = 0;
        self.applyView();
      });
    }
    kick() {
      if (this.raf) return;
      const self = this;
      const loop = function () {
        self.raf = 0;
        if (!self.drag) {
          self.yaw += self.vx;
          self.pitch = clamp(self.pitch + self.vy, -89, 89);
          self.vx *= 0.94;
          self.vy *= 0.94;
          self.applyView();
        }
        if (!self.drag && (Math.abs(self.vx) > 0.02 || Math.abs(self.vy) > 0.02))
          self.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }
    animateMove(name, ms) {
      const self = this;
      return new Promise(function (resolve) {
        const info = E.moveInfo(self.N, name),
          dest = E.movePerm(self.N, name);
        if (self.cv) {
          const g = self.g,
            set = new Set();
          let lo = 1e9,
            hi = -1e9;
          for (let i = 0; i < g.total; i++)
            if (info.test(g.pos[i])) {
              set.add(i);
              const a = dot(g.pos[i], info.k);
              lo = Math.min(lo, a);
              hi = Math.max(hi, a);
            }
          const m = self.N - 1,
            A = [info.k[0], -info.k[1], info.k[2]];
          const caps = [];
          const addCap = function (a) {
            const pl = [];
            [
              [-1, -1],
              [1, -1],
              [1, 1],
              [-1, 1],
            ].forEach(function (q) {
              const v = [0, 0, 0],
                ax = info.k[0] !== 0 ? 0 : info.k[1] !== 0 ? 1 : 2;
              const o = [0, 1, 2].filter(function (t) {
                return t !== ax;
              });
              v[ax] = a * (info.k[ax] > 0 ? 1 : -1);
              v[o[0]] = q[0] * self.N;
              v[o[1]] = q[1] * self.N;
              pl.push([v[0], -v[1], v[2]]);
            });
            caps.push({ pts: pl, mv: false });
            caps.push({ pts: pl, mv: true });
          };
          if (!self.boxes) {
            if (hi < m) addCap(hi + 1);
            if (lo > -m) addCap(lo - 1);
          }
          const ang = info.q === 3 ? -90 : info.q * 90;
          const done = function () {
            self.an = null;
            self.state = E.applyPerm(self.state, dest);
            self.tag = advanceTag(self.N, self.tag, [name]);
            if (self.stk)
              self.stk = self.stk.map(function (t) {
                return advanceTag(self.N, t, [name]);
              });
            self.render();
            resolve();
          };
          if (ms <= 0) {
            done();
            return;
          }
          const t0 = performance.now();
          const frame = function (t) {
            const p = Math.min(1, (t - t0) / ms),
              e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
            self.an = { set: set, A: A, th: (ang * e * Math.PI) / 180, fin: (ang * Math.PI) / 180, caps: caps };
            self.draw();
            if (p < 1) requestAnimationFrame(frame);
            else done();
          };
          requestAnimationFrame(frame);
          return;
        }
        const group = self.cubies.filter(function (c) {
          return info.test(c._pos);
        });
        const ang = info.q === 3 ? -90 : info.q * 90,
          k = info.k;
        const finish = function () {
          self.state = E.applyPerm(self.state, dest);
          self.tag = advanceTag(self.N, self.tag, [name]);
          for (const c of group) c.style.transform = c._base;
          self.render();
          resolve();
        };
        if (ms <= 0) {
          finish();
          return;
        }
        const t0 = performance.now();
        const step = function (t) {
          const p = Math.min(1, (t - t0) / ms),
            e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          const tr = "rotate3d(" + k[0] + "," + -k[1] + "," + k[2] + "," + ang * e + "deg) ";
          for (const c of group) c.style.transform = tr + c._base;
          if (p < 1) requestAnimationFrame(step);
          else finish();
        };
        requestAnimationFrame(step);
      });
    }
    move(name, ms) {
      this.clearMarks();
      this.pending++;
      const self = this;
      this.chain = this.chain
        .then(function () {
          return self.animateMove(name, ms);
        })
        .then(function () {
          self.pending--;
        });
      return this.chain;
    }
    seq(names, ms) {
      let p = this.chain;
      for (const n of names) p = this.move(n, ms);
      return p;
    }
    setState(s, tag) {
      this.clearMarks();
      this.pending++;
      const self = this;
      this.chain = this.chain.then(function () {
        self.state = s.slice();
        self.tag = tag ? cloneTag(tag) : self.defaultTag();
        if (self.pic) {
          self.stk = self.nextStk || (E.isSolvedState(self.N, self.state) ? idStk(self.g) : null);
          self.nextStk = null;
        }
        self.render();
        self.pending--;
      });
      return this.chain;
    }
    idle() {
      return this.chain;
    }
  }

