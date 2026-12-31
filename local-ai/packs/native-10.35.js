/* AI SL Smart Design design pack "native" 10.35.0 - three structures the gallery did not have, drawn as native, fully
   editable PowerPoint shapes in the brand standard (ideas from MIT/ISC-licensed open-source catalogues - the AntV
   Infographic roadmap and mind map, d3-hierarchy's circle packing - rebuilt here: AntV's own drawings of them left the
   road, pucks and stairs as pictures, added words of their own and dropped group names):
     roadtrip   a winding road through the steps: each step's object on a badge at a bend, its words above or below
                (steps in a stated order only)
     branchmap  a mind map: the topic in the middle, the groups as branches left and right, their points as leaves on
                square-cornered connectors (groups) - or the points themselves as branches (a list)
     bubbles    a bubble cluster: the topic as the largest bubble, the points as bubbles of the size their words need,
                packed together (independent points)
   The same rules as every family (packs/README.txt): every label and description at 22 pt and up, approved colours,
   Open Sans, native shapes, only the relationships the content states. Loaded after plan.js. */
registerPack('native', '10.35.0', () => {
  const W = '#FFFFFF', ROAD = '#7F7F7F';
  const flat = P => !planGroups(P).length;
  const ordered = P => typeof planSeq === 'function' && planSeq(P);
  const topic = P => String(P.short || P.title || '').trim();
  const textH = (it, tw, s) => planTH(it.label, tw, s) + (it.detail ? planTH(it.detail, tw, PLAN_DS) - 6 : 0);
  const fits = (it, tw, s, maxL) => tw > 80 && planWords(it.label, tw, s) && linesAt(it.label, tw, s) <= maxL && (!it.detail || planWords(it.detail, tw, PLAN_DS));
  function words(it, x, y, tw, s, out, al) {
    const lh = planTH(it.label, tw, s);
    out.push(label(x, y, tw, lh, it.label, { size: s, bold: true, color: INK, align: al || 'center', valign: 'top' }));
    if (it.detail) out.push(label(x, y + lh - 6, tw, planTH(it.detail, tw, PLAN_DS), it.detail, { size: PLAN_DS, color: INK, align: al || 'center', valign: 'top' }));
  }
  function heading(P, R, out) {
    const t = String(P.title || '').trim();
    if (!t || !planWords(t, R.w, 24) || linesAt(t, R.w * 0.95, 24) > 2) return 0;
    const h = planLH(t, R.w, 24);
    out.push(label(R.x, R.y, R.w, h, t, { size: 24, bold: true, color: INK, align: 'left', valign: 'top' }));
    return h + 4;
  }
  /* the point's object as a white pictogram on a coloured disc */
  function badge(key, x, y, D, c, grp) {
    if (/^L:/.test(key || ''))                                       // a colour library icon keeps its own colours, on a light disc
      return [box('ellipse', x, y, D, D, { fill: c, grp }), box('ellipse', x + D * 0.08, y + D * 0.08, D * 0.84, D * 0.84, { fill: W, grp })].concat(comp(key, x + D * 0.18, y + D * 0.18, D * 0.64, c).map(p => Object.assign({}, p, { grp })));
    const inv = v => (v && String(v).toUpperCase() === W ? c : v ? W : v);
    const parts = comp(key || 'none', x + D * 0.18, y + D * 0.18, D * 0.64, c).map(p => {
      const q = Object.assign({}, p, { grp });
      if (q.fill) q.fill = inv(q.fill);
      if (q.line) q.line = inv(q.line);
      if (q.t === 'line' && q.color) q.color = inv(q.color);
      return q;
    });
    return [box('ellipse', x, y, D, D, { fill: c, grp })].concat(parts);
  }

  /* ---------- the winding road ---------- */
  const roadWhy = P => !flat(P) ? 'not for grouped content' : P.items.length < 3 || P.items.length > 6 ? 'works for 3 to 6 steps' : !ordered(P) ? 'only for steps in a stated order' : '';
  function roadtrip(P, R, o) {
    const out = [], n = P.items.length, cw = R.w / n, tw = Math.min(cw * 1.7, R.w / 2 - 16) - 8;
    if (!P.items.every(it => fits(it, tw, o.s, 3))) return planNo('a step does not fit beside its neighbours');
    const top = R.y + heading(P, R, out), up = P.items.filter((_, i) => i % 2 === 0), dn = P.items.filter((_, i) => i % 2);
    const hu = Math.max(...up.map(it => textH(it, tw, o.s))), hd = dn.length ? Math.max(...dn.map(it => textH(it, tw, o.s))) : 0;
    const gap = 12, room = R.y + R.h - top - (hu + gap + o.D + gap + hd);
    const A = Math.min(120, room);                                  // the height between the road's high and low bends
    if (A < 44) return planNo('the road does not fit the height');
    const y0 = top + Math.max(0, (room - A) / 2), yH = y0 + hu + gap + o.D / 2, yL = yH + A;
    const xs = P.items.map((_, i) => R.x + cw * (i + 0.5)), ys = P.items.map((_, i) => (i % 2 ? yL : yH));
    // the road: in from the left at the other height, through every bend, out to the right with an arrow
    const pts = [[R.x + o.Wd / 2, ys[0] === yH ? yL : yH]].concat(xs.map((x, i) => [x, ys[i]]), [[R.x + R.w - o.Wd * 0.9, ys[n - 1] === yH ? yL : yH]]);
    const last = pts[pts.length - 1], prev = pts[pts.length - 2], deg = Math.atan2(last[1] - prev[1], last[0] - prev[0]) * 180 / Math.PI;
    for (let k = 0; k < pts.length - 1; k++) out.push(seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], ROAD, o.Wd));
    pts.slice(0, -1).forEach(p => out.push(box('ellipse', p[0] - o.Wd / 2, p[1] - o.Wd / 2, o.Wd, o.Wd, { fill: ROAD })));      // round bends
    out.push(headAt(last[0] + Math.cos(deg * Math.PI / 180) * o.Wd * 0.9, last[1] + Math.sin(deg * Math.PI / 180) * o.Wd * 0.9, deg, o.Wd * 1.9, ROAD));
    // the lane line along the middle of the road
    for (let k = 0; k < pts.length - 1; k++) out.push(seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], W, 2.5, { dash: true }));
    P.items.forEach((it, i) => {
      const c = accent(i), g = 'rd' + i, x = xs[i], y = ys[i], parts = [box('ellipse', x - o.D / 2 - 4, y - o.D / 2 - 4, o.D + 8, o.D + 8, { fill: W, grp: g }), ...badge(it.icon, x - o.D / 2, y - o.D / 2, o.D, c, g)];
      const tx = Math.max(R.x, Math.min(R.x + R.w - tw, x - tw / 2)), th = textH(it, tw, o.s);
      words(it, tx, i % 2 ? yL + o.D / 2 + gap : yH - o.D / 2 - gap - th, tw, o.s, parts);
      out.push(...planGrp(parts, g, it.label));
    });
    return out;
  }
  regPlan('roadtrip', { name: 'Winding road', family: 'roadtrip', kind: 'sequence', appeal: 8,
    suits: P => !roadWhy(P), needs: roadWhy, opts: [{ s: 24, D: 60, Wd: 30 }, { s: 22, D: 52, Wd: 26 }, { s: 22, D: 44, Wd: 22 }], build: roadtrip });

  /* ---------- the mind map ---------- */
  const mapWhy = P => {
    const G = planGroups(P);
    if (!topic(P)) return 'needs the topic for its centre';
    if (G.length) return G.length < 2 || G.length > 4 || !planAllGrouped(P) ? 'works for 2 to 4 named groups' : G.some(x => x.items.length < 1 || x.items.length > 5) ? 'each group needs 1 to 5 points' : '';
    return P.items.length < 4 || P.items.length > 8 ? 'works for 4 to 8 points' : ordered(P) ? 'not for steps in order' : P.statement ? 'not for one statement' : '';
  };
  function branchmap(P, R, o) {
    const out = [], G = planGroups(P), t = topic(P);
    // the centre: the topic on a pill, on one or two lines
    const tw1 = t.length * 24 * 0.6 + 40, word = Math.max(...t.split(/\s+/).map(w => w.length)) * 24 * 0.6 + 44;
    const hubW = Math.min(250, Math.max(150, word, tw1 > 210 ? t.length * 24 * 0.6 / 2 + 54 : tw1));      // a long topic on two lines
    if (!planWords(t, hubW - 24, 24) || linesAt(t, (hubW - 24) * 0.95, 24) > 2) return planNo('the topic does not fit the centre');
    const hubH = planLH(t, hubW - 24, 24) + 26, cx = R.x + R.w / 2, cy = R.y + R.h / 2;
    const S = (R.w - hubW) / 2 - 22;                                 // the width of each side
    // branches: groups (a node with its leaves) or the points themselves
    const branches = G.length ? G.map((x, gi) => ({ name: x.g.name, items: x.items, c: accent(gi) })) : P.items.map((it, i) => ({ name: '', items: [it], c: accent(i), solo: true }));
    const half = Math.ceil(branches.length / 2), sides = [branches.slice(0, half), branches.slice(half)];
    const longW = t => Math.max(...String(t).split(/\s+/).map(w => w.length)) * o.s * 0.58 + 40;      // the longest word, bold, padded
    const nodeW = G.length ? Math.min(S * 0.5, Math.max(...branches.map(b => Math.max(longW(b.name), Math.min(b.name.length * o.s * 0.58 + 34, S * 0.34))))) : 0;
    if (G.length && !branches.every(b => planWords(b.name, nodeW - 20, o.s) && linesAt(b.name, (nodeW - 20) * 0.95, o.s) <= 2)) return planNo('a group name does not fit its branch');
    const trunk = 18, tick = 14, lw = S - trunk - (G.length ? nodeW + trunk : 0) - o.D - 10;
    if (!P.items.every(it => fits(it, lw, o.s, 3))) return planNo('a point does not fit its leaf');
    const leafH = it => Math.max(o.D, textH(it, lw, o.s)), lg = 8, bg = 14;
    const blockH = b => Math.max(G.length ? planLH(b.name, nodeW - 20, o.s) + 18 : 0, b.items.reduce((a, it) => a + leafH(it), 0) + lg * (b.items.length - 1));
    const sideH = sides.map(sd => sd.reduce((a, b) => a + blockH(b), 0) + bg * Math.max(0, sd.length - 1));
    if (Math.max(...sideH) > R.h) return planNo('the branches do not fit the height');
    out.push(...planGrp([box('pill', cx - hubW / 2, cy - hubH / 2, hubW, hubH, { fill: accent(0) }),
      label(cx - hubW / 2 + 12, cy - hubH / 2 + 13, hubW - 24, hubH - 26, t, { size: 24, bold: true, color: textOn(accent(0)), align: 'center', valign: 'middle' })], 'bmhub', t));
    sides.forEach((sd, side) => {
      if (!sd.length) return;
      const dir = side === 0 ? 1 : -1, hx = cx + dir * hubW / 2, tx = hx + dir * trunk;          // hub edge, its trunk
      let y = cy - sideH[side] / 2;
      const mids = [];
      sd.forEach((b, bi) => {
        const h = blockH(b), mid = y + h / 2, g = 'bm' + side + '_' + bi, parts = [];
        mids.push(mid);
        // the node (a group) at the trunk, the leaves beyond it on their own spine
        let lx = tx;                                                  // where the leaves' spine starts
        if (G.length) {
          const nh = planLH(b.name, nodeW - 20, o.s) + 18, nx = dir > 0 ? tx : tx - nodeW;
          parts.push(box('roundRect', nx, mid - nh / 2, nodeW, nh, { fill: b.c, text: b.name, size: o.s, bold: true, color: textOn(b.c), align: 'center', valign: 'middle', grp: g }));
          lx = tx + dir * (nodeW + trunk);
          parts.push(seg(tx + dir * nodeW, mid, lx, mid, b.c, 3, { grp: g }));
        }
        let ly = y + (h - (b.items.reduce((a, it) => a + leafH(it), 0) + lg * (b.items.length - 1))) / 2;
        const lmids = [];
        b.items.forEach(it => {
          const lh = leafH(it), lm = ly + lh / 2, i = P.items.indexOf(it), c = b.solo ? b.c : b.c;
          lmids.push(lm);
          // on the left side the words' box is narrowed to the words (the brand keeps text left-aligned), so they end at their object
          let tw = lw;
          if (dir < 0) while (tw > 90 && fits(it, tw - 8, o.s, 3) && textH(it, tw - 8, o.s) === textH(it, lw, o.s)) tw -= 8;
          tw = Math.min(lw, tw + 32);                                   // room for the real font's widths
          const bx = dir > 0 ? lx + tick : lx - tick - o.D, wx = dir > 0 ? bx + o.D + 10 : bx - 10 - tw;
          parts.push(seg(lx, lm, dir > 0 ? bx : bx + o.D, lm, b.c, 3, { grp: g }), ...badge(it.icon, bx, lm - o.D / 2, o.D, c, g));
          words(it, wx, lm - textH(it, tw, o.s) / 2, tw, o.s, parts, 'left');
          ly += lh + lg;
          void i;
        });
        if (lmids.length > 1) parts.push(seg(lx, lmids[0], lx, lmids[lmids.length - 1], b.c, 3, { grp: g }));
        else if (Math.abs(lmids[0] - mid) > 1) parts.push(seg(lx, mid, lx, lmids[0], b.c, 3, { grp: g }));
        out.push(...planGrp(parts, g, b.name || b.items[0].label));
        y += h + bg;
      });
      // the trunk from the hub to every branch
      out.push(seg(hx, cy, tx, cy, ROAD, 3));
      const lo = Math.min(cy, ...mids), hi = Math.max(cy, ...mids);
      if (hi - lo > 1) out.push(seg(tx, lo, tx, hi, ROAD, 3));
      if (!G.length) mids.forEach(m => out.push(seg(tx, m, tx + dir * 0.01, m, ROAD, 3)));
    });
    return out;
  }
  regPlan('branchmap', { name: 'Mind map', family: 'branchmap', kind: 'grouped', appeal: 8,
    suits: P => !mapWhy(P), needs: mapWhy, opts: [{ s: 22, D: 40 }, { s: 22, D: 34 }], build: branchmap });

  /* ---------- the bubble cluster ---------- */
  const bubWhy = P => !flat(P) ? 'not for grouped content' : P.items.length < 3 || P.items.length > 7 ? 'works for 3 to 7 points' : ordered(P) ? 'not for steps in order' : P.statement ? 'not for one statement' : '';
  /* the smallest diameter (steps of 8) whose inner square holds the object and the words */
  function bubbleD(it, s, D, lo) {
    for (let d = lo; d <= 300; d += 8) {
      const w = d * 0.68;
      if (!fits(it, w, s, 3) || Math.max(...String(it.label).split(/\s+/).map(x => x.length)) * s * 0.64 > w - 6) continue;      // bold words inside the circle
      if (D + 4 + textH(it, w, s) <= d * 0.74) return d;
    }
    return 0;
  }
  /* circles packed tightly (each new one touching one or two placed ones), closest to the middle first, inside a band
     no taller than the area, so the cluster spreads wide (the area is 16:9) */
  function pack(ds, gap, H) {
    const C = [];
    let top0 = 0, top1 = 0;
    // apart, and their square outlines overlapping by under 4% (the panel's circle check measures those)
    const boxOk = (q, x, y, r) => { const ix = Math.min(q.x + q.r, x + r) - Math.max(q.x - q.r, x - r), iy = Math.min(q.y + q.r, y + r) - Math.max(q.y - q.r, y - r);
      return ix <= 0 || iy <= 0 || ix * iy <= 0.04 * 4 * Math.min(q.r, r) ** 2; };
    const free = (x, y, r) => Math.max(top1, y + r) - Math.min(top0, y - r) <= H + 0.01 && C.every(q => Math.hypot(q.x - x, q.y - y) >= q.r + r + gap - 0.01 && boxOk(q, x, y, r));
    ds.forEach((d, k) => {
      const r = d / 2;
      if (!C.length) { C.push({ x: 0, y: 0, r, k }); top0 = -r; top1 = r; return; }
      let best = null;
      const take = (x, y) => { if (free(x, y, r)) { const v = x * x + y * y * 0.5; if (!best || v < best.v) best = { x, y, v }; } };
      C.forEach(a => { for (const f of [1, 1.08, 1.16, 1.26]) for (let t = 0; t < 72; t++) { const an = t * Math.PI / 36; take(a.x + (a.r + r + gap) * f * Math.cos(an), a.y + (a.r + r + gap) * f * Math.sin(an)); } });
      for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
        const a = C[i], b = C[j], ra = a.r + r + gap, rb = b.r + r + gap, dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy);
        if (dd > ra + rb || dd < Math.abs(ra - rb) || !dd) continue;
        const l = (ra * ra - rb * rb + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, ra * ra - l * l)), mx = a.x + dx * l / dd, my = a.y + dy * l / dd;
        take(mx + h * dy / dd, my - h * dx / dd); take(mx - h * dy / dd, my + h * dx / dd);
      }
      if (!best) return;
      C.push({ x: best.x, y: best.y, r, k }); top0 = Math.min(top0, best.y - r); top1 = Math.max(top1, best.y + r);
    });
    return C.length === ds.length ? C : null;
  }
  function bubbles(P, R, o) {
    const out = [], top = R.y + heading(P, R, out), A = { x: R.x, y: top, w: R.w, h: R.y + R.h - top };
    const ds = P.items.map(it => bubbleD(it, o.s, o.D, 120));
    if (ds.some(d => !d)) return planNo('a point does not fit a bubble');
    // the topic as the largest bubble (when the text names one and it fits), else the points alone
    const t = topic(P);
    let td = 0;
    if (t && planWords(t, 200, 24) && linesAt(t, 200 * 0.95, 24) <= 2) td = Math.max(Math.max(...ds) + 24, Math.ceil((planLH(t, 200, 24) + 70) / 0.74 / 8) * 8);
    let C = null;
    for (const tdx of td ? [td, 0] : [0]) {                        // without the topic bubble when it does not fit
      const all = (tdx ? [tdx] : []).concat(ds), order = all.map((d, k) => k).sort((a, b) => all[b] - all[a]);
      const got = pack(order.map(k => all[k]), 8, A.h);
      if (got && Math.max(...got.map(c => c.x + c.r)) - Math.min(...got.map(c => c.x - c.r)) <= A.w) { C = got.map(c => Object.assign(c, { k: order[c.k] })); td = tdx; break; }
    }
    if (!C) return planNo('the bubbles do not fit the area');
    const x0 = Math.min(...C.map(c => c.x - c.r)), x1 = Math.max(...C.map(c => c.x + c.r)), y0 = Math.min(...C.map(c => c.y - c.r)), y1 = Math.max(...C.map(c => c.y + c.r));
    if (x1 - x0 > A.w || y1 - y0 > A.h) return planNo('the bubbles do not fit the area');
    const ox = A.x + (A.w - (x1 - x0)) / 2 - x0, oy = A.y + (A.h - (y1 - y0)) / 2 - y0;
    C.sort((a, b) => a.k - b.k).forEach(c => {
      const x = c.x + ox, y = c.y + oy, d = c.r * 2;
      if (td && c.k === 0) {
        const lh = planLH(t, 200, 24), hk = P.hero && CMP[P.hero] ? P.hero : '';
        out.push(box('ellipse', x - c.r, y - c.r, d, d, { fill: INK }));
        if (hk) out.push(...comp(hk, x - 24, y - lh / 2 - 54, 48, W).map(p => Object.assign({}, p, p.fill ? { fill: W } : {}, p.line ? { line: W } : {}, p.t === 'line' ? { color: W } : {})));
        out.push(label(x - 100, y - lh / 2 + (hk ? 4 : 0), 200, lh, t, { size: 24, bold: true, color: W, align: 'center', valign: 'top' }));
        return;
      }
      const i = c.k - (td ? 1 : 0), it = P.items[i], col = accent(i), g = 'bb' + i, w = d * 0.68, th = textH(it, w, o.s), yy = y - (o.D + 4 + th) / 2;
      const parts = [box('ellipse', x - c.r, y - c.r, d, d, { fill: col, grp: g }),
        ...(/^L:/.test(it.icon || '') ? [box('ellipse', x - o.D / 2 - 4, yy - 4, o.D + 8, o.D + 8, { fill: W, grp: g })].concat(comp(it.icon, x - o.D / 2 + 4, yy + 4, o.D - 8, col).map(p => Object.assign({}, p, { grp: g })))
          : comp(it.icon || 'none', x - o.D / 2, yy, o.D, col).map(p => Object.assign({}, p, { grp: g }, p.fill ? { fill: W } : {}, p.line ? { line: W } : {}, p.t === 'line' ? { color: W } : {})))];
      words(it, x - w / 2, yy + o.D + 4, w, o.s, parts);
      out.push(...planGrp(parts, g, it.label));
    });
    return out;
  }
  regPlan('bubbles', { name: 'Bubble cluster', family: 'bubbles', kind: 'pictorial', appeal: 8,
    suits: P => !bubWhy(P), needs: bubWhy, opts: [{ s: 22, D: 44 }, { s: 22, D: 36 }], build: bubbles });

  /* ---------- the cascade: steps flowing down to the right, each card joined to the next by an elbow arrow ---------- */
  const casWhy = P => !flat(P) ? 'not for grouped content' : P.items.length < 3 || P.items.length > 5 ? 'works for 3 to 5 steps' : !ordered(P) ? 'only for steps in a stated order' : '';
  function cascade(P, R, o) {
    const first = cascade0(P, R, o, true);
    return first || cascade0(P, R, o, false);                          // without the repeated title when the steps need its room
  }
  function cascade0(P, R, o, head) {
    const out = [], n = P.items.length, top = R.y + (head ? heading(P, R, out) : 0), avail = R.y + R.h - top, gap = 8, pad = 9;
    // the narrowest card (most diagonal) whose steps fit the height: wider cards put a description on fewer lines
    let cw = 0, tw = 0, ch = 0;
    for (const f of [0.5, 0.58, 0.66]) {
      const w = R.w * f, t = w - pad * 3 - o.D;
      if (!P.items.every(it => fits(it, t, o.s, 2))) continue;
      const h = Math.max(o.D + 2 * pad, Math.max(...P.items.map(it => textH(it, t, o.s))) + 2 * pad - 4);
      if (n * h + (n - 1) * gap <= avail) { cw = w; tw = t; ch = h; break; }
    }
    if (!cw) return planNo('the steps do not fit the height');
    const dy = Math.min((avail - ch) / (n - 1), ch + 40), y0 = top + (avail - ch - (n - 1) * dy) / 2, dx = (R.w - cw) / (n - 1);
    const pos = P.items.map((_, i) => [R.x + i * dx, y0 + i * dy]);
    P.items.forEach((it, i) => {
      const c = accent(i), g = 'cs' + i, [x, y] = pos[i], th = textH(it, tw, o.s);
      const parts = [box('roundRect', x, y, cw, ch, { fill: tint(c, 0.8), grp: g }), ...badge(it.icon, x + pad, y + (ch - o.D) / 2, o.D, c, g)];
      words(it, x + pad * 2 + o.D, y + (ch - th) / 2, tw, o.s, parts, 'left');
      out.push(...planGrp(parts, g, it.label));
      if (i < n - 1) {                                              // down from under this step's object, then right into the next card
        const sx = x + pad + o.D / 2, ny = pos[i + 1][1] + ch / 2, nx = pos[i + 1][0];
        out.push(seg(sx, y + ch, sx, ny, CONNECTOR, 3), seg(sx, ny, nx - 12, ny, CONNECTOR, 3), headAt(nx - 1, ny, 0, 14, CONNECTOR));
      }
    });
    return out;
  }
  regPlan('cascade', { name: 'Cascade', family: 'cascade', kind: 'sequence', appeal: 7,
    suits: P => !casWhy(P), needs: casWhy, opts: [{ s: 22, D: 48 }, { s: 22, D: 40 }], build: cascade });

  /* ---------- the bullseye: layers as nested rings (the first point outermost), leader lines out to their words ---------- */
  const eyeWhy = P => !flat(P) ? 'not for grouped content' : P.items.length < 3 || P.items.length > 5 ? 'works for 3 to 5 layers' : P.relation !== 'layers' ? 'only for layers of one whole' : '';
  function bullseye(P, R, o) {
    const out = [], n = P.items.length, top = R.y + heading(P, R, out), avail = R.y + R.h - top;
    const Dm = Math.min(avail, 400), r0 = Dm / 2, cx = R.x + r0 + 8, cy = top + avail / 2, band = r0 / n;
    const tx = cx + r0 + 70, tw = R.x + R.w - tx;
    if (!P.items.every(it => fits(it, tw, o.s, 2))) return planNo('a layer does not fit beside the rings');
    const hs = P.items.map(it => textH(it, tw, o.s)), tot = hs.reduce((a, b) => a + b, 0);
    if (tot + 8 * (n - 1) > avail) return planNo('the layers do not fit the height');
    const sp = (avail - tot) / Math.max(1, n - 1);
    let ty = top;
    P.items.forEach((it, i) => {
      const c = accent(i), g = 'be' + i, r = r0 - i * band;
      out.push(...planGrp([box('ellipse', cx - r, cy - r, 2 * r, 2 * r, { fill: c, grp: g })], g, it.label));
    });
    P.items.forEach((it, i) => {
      const g = 'be' + i, ri = r0 - i * band, sy = i === n - 1 ? cy : cy - (ri - band / 2), row = ty + hs[i] / 2, xe = cx + r0 + 18 + (n - 1 - i) * 9;
      const parts = [box('ellipse', cx - 5, sy - 5, 10, 10, { fill: W, grp: g }), seg(cx, sy, xe, sy, INK, 2, { grp: g })];
      if (Math.abs(row - sy) > 1) parts.push(seg(xe, sy, xe, row, INK, 2, { grp: g }));
      parts.push(seg(xe, row, tx - 8, row, INK, 2, { grp: g }));
      words(it, tx, ty, tw, o.s, parts, 'left');
      out.push(...planGrp(parts, g, it.label));
      ty += hs[i] + sp;
    });
    return out;
  }
  regPlan('bullseye', { name: 'Bullseye layers', family: 'bullseye', kind: 'layers', appeal: 7,
    suits: P => !eyeWhy(P), needs: eyeWhy, opts: [{ s: 22 }], build: bullseye });
});
