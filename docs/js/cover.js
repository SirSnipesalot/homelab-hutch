// A cover for any NAS: works out its shape from the size of the box and writes it as an STL file. No libraries.
// All sizes in mm. x = left and right of the middle of the rails, z = up from the floor board, y = into the cabinet, 0 = front of the rails.
const Cover = (() => {
  const INNER = 109.3, HALF = 125, PLATE = 4, BACK = 2.5, RIB = 12, PLAY = 1.3, ABOVE = 1.9, LOW = 0.4, HOLES = [[34.025, 138.8], [34.025, 167.375]], TOP = [162.55, 190.0], MAXW = 215, MAXH = [158, 185];
  // ---- flat shapes: lists of points, counter-clockwise
  const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const area = (p) => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0) / 2;
  const slot = (x0, x1, y, r) => [...arc(x1, y, r, -90, 90, 10), ...arc(x0, y, r, 90, 270, 10)];
  // the edge of the opening from its lower right end, over the top, to its lower left end
  const mouth = (o, grow) => { const w = o.w + grow, h = o.roof + grow, r = Math.max(0.01, Math.min(o.r + grow, w - 0.5, h - LOW - 1)); return [[w, LOW], ...arc(w - r, h - r, r, 0, 90, 14), ...arc(-w + r, h - r, r, 90, 180, 14), [-w, LOW]]; };
  // ---- cuts a flat shape with holes into triangles (ears)
  const tri = (outer, holes = []) => {
    let P = outer.map((p) => p); const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const meets = (a, b, c, d) => cross(a, b, c) * cross(a, b, d) < -1e-9 && cross(c, d, a) * cross(c, d, b) < -1e-9;
    for (const h0 of [...holes].sort((a, b) => Math.max(...b.map((p) => p[0])) - Math.max(...a.map((p) => p[0])))) { // a bridge from each hole to the outline
      const h = area(h0) > 0 ? [...h0].reverse() : h0; let best = null;
      for (let i = 0; i < h.length; i++) for (let j = 0; j < P.length; j++) { const d = Math.hypot(h[i][0] - P[j][0], h[i][1] - P[j][1]); if (best && d >= best[0]) continue; const ok = (L) => L.every((p, k) => !meets(h[i], P[j], p, L[(k + 1) % L.length])); if (ok(P) && holes.every(ok)) best = [d, i, j]; }
      const [, i, j] = best; P = [...P.slice(0, j + 1), ...h.slice(i), ...h.slice(0, i + 1), ...P.slice(j)];
    }
    const out = [], ix = P.map((_, i) => i), inside = (p, a, b, c) => cross(a, b, p) > -1e-9 && cross(b, c, p) > -1e-9 && cross(c, a, p) > -1e-9, same = (a, b) => Math.abs(a[0] - b[0]) < 1e-7 && Math.abs(a[1] - b[1]) < 1e-7;
    while (ix.length > 3) {
      let pick = -1, good = -2; for (let k = 0; k < ix.length; k++) { const a = P[ix[(k + ix.length - 1) % ix.length]], b = P[ix[k]], c = P[ix[(k + 1) % ix.length]], q = cross(a, b, c); if (q < 1e-7) continue; if (ix.some((i) => { const p = P[i]; return !same(p, a) && !same(p, b) && !same(p, c) && inside(p, a, b, c); })) continue; const l = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(b[0] - c[0], b[1] - c[1]), Math.hypot(a[0] - c[0], a[1] - c[1])), s = q / (l * l); if (s > good) { good = s; pick = k; } }
      if (pick < 0) { pick = ix.findIndex((_, k) => Math.abs(cross(P[ix[(k + ix.length - 1) % ix.length]], P[ix[k]], P[ix[(k + 1) % ix.length]])) < 1e-7); if (pick < 0) throw new Error('cannot cut the shape'); ix.splice(pick, 1); continue; }
      out.push([P[ix[(pick + ix.length - 1) % ix.length]], P[ix[pick]], P[ix[(pick + 1) % ix.length]]]); ix.splice(pick, 1);
    }
    out.push(ix.map((i) => P[i])); return out;
  };
  const check = (o) => { const no = []; if (!(o.w > 0 && o.h > 0)) return ['']; if (o.w > MAXW) no.push(`${+(o.w - MAXW).toFixed(1)} mm too wide`); if (o.h > MAXH[1]) no.push(`${+(o.h - MAXH[1]).toFixed(1)} mm too tall`); if (o.d > 320) no.push(`${+(o.d - 320).toFixed(1)} mm too deep`); return no; };
  /** o = { w width, h height with its feet, r corner radius of its case }. Gives back the triangles, lying on the bed with the front down. */
  const make = (o) => {
    if (check(o).length) throw new Error('does not fit'); const tall = o.h > MAXH[0] ? 1 : 0, top = TOP[tall], open = { w: o.w / 2 + PLAY, roof: o.h + ABOVE, r: Math.max(0, o.r ?? 3) + PLAY }, strip = top - open.roof, rib = Math.min(3.4, Math.max(1.6, strip - 0.8)), RAILS = Math.max(INNER, open.w + 1.2), zr = top - rib, slope = Math.min(1.6, RAILS - open.w - 0.4), T = [];           // the rails' inner edges are at 111.1
    const quad = (a, b, c, d) => T.push([a, b, c], [a, c, d]), face = (L, y, back) => { for (const t of L) { const q = t.map(([x, z]) => [x, y, z]); T.push(back ? q : [q[0], q[2], q[1]]); } };
    const wall = (p, y0, q, y1, from = 0, to = p.length) => { for (let i = from; i < to; i++) { const j = (i + 1) % p.length, a = p[i], b = p[j], c = q[j], d = q[i]; quad([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]]); } };
    const e = 2;
    // outline of the front plate: from the opening's right end over the top to its left end, then round the outside. Counter-clockwise seen from the front with x to the right
    const outline = (m) => { const out = [[RAILS, LOW], ...arc(HALF - e, LOW + e, e, -90, 0, 5), ...arc(HALF - e, top - e, e, 0, 90, 5), [RAILS, top], [-RAILS, top], ...arc(-HALF + e, top - e, e, 90, 180, 5), ...arc(-HALF + e, LOW + e, e, 180, 270, 5), [-RAILS, LOW]]; return [...out, ...[...m].reverse()]; };
    const m0 = mouth(open, slope), m1 = mouth(open, 0), A = outline(m0), B = outline(m1), H = HOLES[tall].flatMap((z) => [slot(116.4, 120.1, z, 2.65), slot(-120.1, -116.4, z, 2.65)]), n = A.length, k = n - m1.length;
    face(tri(A, H), -PLATE, false);                                                                        // the front
    wall(A, -PLATE, B, -PLATE + slope, k, n - 1); wall(B, -PLATE + slope, B, 0, k, n - 1);                    // the opening, with its sloped edge
    for (const [i, j] of [[k - 1, k], [n - 1, 0]]) { const a = A[i], b = A[j], c = B[j], d = B[i], g = (p, y) => [p[0], y, p[1]]; if (i === k - 1) { T.push([g(a, -PLATE), g(b, -PLATE), g(c, -PLATE + slope)], [g(a, -PLATE), g(c, -PLATE + slope), g(c, 0)], [g(a, -PLATE), g(c, 0), g(d, 0)]); } else T.push([g(a, -PLATE), g(b, -PLATE), g(b, 0)], [g(a, -PLATE), g(b, 0), g(d, 0)], [g(a, -PLATE), g(d, 0), g(d, -PLATE + slope)]); } // the two ends at the bottom
    wall(A, -PLATE, A, 0, 0, k - 1);                                                                      // round the outside
    for (const h of H) { const q = [...h].reverse(); wall(q, -PLATE, q, 0); }
    const side = (s) => { const L = [[RAILS, LOW], ...arc(HALF - e, LOW + e, e, -90, 0, 5), ...arc(HALF - e, top - e, e, 0, 90, 5), [RAILS, top], [RAILS, zr]].map(([x, z]) => [s * x, z]); return s < 0 ? L.reverse() : L; };
    // between the rails it is thicker, with a rib along the top
    face(tri(side(1), H.filter((h) => h[0][0] > 0)), 0, true); face(tri(side(-1), H.filter((h) => h[0][0] < 0)), 0, true);
    const C = [[RAILS, LOW], [RAILS, zr], [RAILS, top], [-RAILS, top], [-RAILS, zr], [-RAILS, LOW], ...[...m1].reverse()], c = C.length; wall(C, 0, C, BACK);
    face(tri([[RAILS, LOW], [RAILS, zr], [-RAILS, zr], [-RAILS, LOW], ...[...m1].reverse()]), BACK, true);
    const R = [[-RAILS, zr], [RAILS, zr], [RAILS, top], [-RAILS, top]]; wall(R, BACK, R, RIB); face(tri(R), RIB, true);
    return { T: T.map(([a, b, c]) => [a, c, b].map(([x, y, z]) => [-x, z - LOW, y + PLATE])), size: [2 * HALF, top - LOW, RIB + PLATE], tall: !!tall, strip };
  };
  const stl = (T, name = '') => { const b = new ArrayBuffer(84 + 50 * T.length), v = new DataView(b); [...`${name} mm`.slice(0, 79)].forEach((c, i) => v.setUint8(i, c.charCodeAt(0) & 127)); v.setUint32(80, T.length, true); T.forEach((t, i) => { const o = 84 + 50 * i, u = [0, 1, 2].map((k) => t[1][k] - t[0][k]), w = [0, 1, 2].map((k) => t[2][k] - t[0][k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; n.forEach((q, k) => v.setFloat32(o + 4 * k, q / l, true)); t.forEach((p, j) => p.forEach((q, k) => v.setFloat32(o + 12 + 12 * j + 4 * k, q, true))); }); return b; };
  return { make, stl, check, MAXW, MAXH, PLAY };
})();
