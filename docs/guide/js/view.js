// The 3D view: draws a list of parts, turns, zooms, picks. Knows nothing about the cabinet.
const View = (() => {
  const VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aP; layout(location=1) in vec2 aN; layout(location=2) in vec4 r0; layout(location=3) in vec4 r1; layout(location=4) in vec4 r2; layout(location=5) in vec4 aF; layout(location=6) in vec4 aKey;
  uniform vec3 uLo, uD; uniform mat4 uVP; uniform mat3 uQ; uniform float uPull;
  out vec3 vN; out vec3 vW; out vec4 vF; flat out vec4 vI;
  vec3 oct(vec2 e) { vec3 v = vec3(e, 1. - abs(e.x) - abs(e.y)); if (v.z < 0.) v.xy = (1. - abs(v.yx)) * vec2(v.x >= 0. ? 1. : -1., v.y >= 0. ? 1. : -1.); return normalize(v); }
  void main() {
    vec4 h = vec4(uLo + aP * uD, 1.); vec3 w = vec3(dot(r0, h), dot(r1, h), dot(r2, h)), n = oct(aN);
    vN = uQ * vec3(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n)); vW = uQ * w; vF = aF; vI = aKey; gl_Position = uVP * vec4(w, 1.); gl_Position.z -= uPull * gl_Position.w;
  }`;
  const DITHER = `float bay(vec2 p) { ivec2 q = ivec2(p) & 3; int k = q.x + q.y * 4; float m[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.); return (m[k] + .5) / 16.; }`;
  const FS = `#version 300 es
  precision highp float;
  in vec3 vN; in vec3 vW; in vec4 vF; flat in vec4 vI; out vec4 o;
  uniform vec3 uCol, uEye, uL1, uL2, uBg, uTint; uniform float uA;
  ${DITHER}
  void main() {
    if (vF.z < bay(gl_FragCoord.xy)) discard;
    vec3 n = normalize(vN), v = normalize(uEye - vW); if (dot(n, v) < 0.) n = -n;
    float d1 = max(dot(n, uL1), 0.), d2 = max(dot(n, uL2), 0.), up = n.z * .5 + .5, s = pow(max(dot(n, normalize(uL1 + v)), 0.), 26.), rim = pow(1. - max(dot(n, v), 0.), 3.);
    vec3 c = uCol * (.44 + .44 * d1 + .15 * d2 + .11 * up) + vec3(.09) * s + vec3(.05, .055, .065) * rim;
    c = mix(c, uTint * (.62 + .45 * d1 + .1 * up), vF.x); c = mix(c, uBg, vF.y); o = vec4(c, uA < 1. ? uA + .35 * s + .22 * rim : 1.);
  }`;
  const FL = `#version 300 es
  precision highp float;
  in vec3 vN; in vec3 vW; in vec4 vF; flat in vec4 vI; out vec4 o; uniform vec3 uCol, uBg; uniform float uA;
  ${DITHER}
  void main() { if (vF.z < bay(gl_FragCoord.xy)) discard; o = vec4(mix(uCol, uBg, vF.y * .8), uA * (1. - .35 * vF.y)); }`;
  const FI = `#version 300 es
  precision highp float;
  in vec3 vN; in vec3 vW; in vec4 vF; flat in vec4 vI; out vec4 o; void main() { if (vF.z < .5) discard; o = vI; }`;
  const VB = `#version 300 es
  out float y; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); y = p.y; gl_Position = vec4(p * 2. - 1., 1., 1.); }`;
  const FB = `#version 300 es
  precision highp float; in float y; out vec4 o; uniform vec3 uTop, uLow; void main() { o = vec4(mix(uLow, uTop, clamp(y, 0., 1.)), 1.); }`;
  const FG = `#version 300 es
  precision highp float; in vec2 u; out vec4 o; uniform float uK; void main() { float d = length(max(abs(u) - .55, 0.)) / .45; o = vec4(.10, .10, .11, uK * pow(max(1. - d, 0.), 2.)); }`;
  const VG = `#version 300 es
  uniform mat4 uVP; uniform vec4 uBox; uniform float uZ; out vec2 u; void main() { vec2 p = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)); u = p * 2. - 1.; gl_Position = uVP * vec4(mix(uBox.xy, uBox.zw, p), uZ, 1.); }`;
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = Math.PI / 180, STRIDE = 56;
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const q3 = ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)];      // columns
  const slerp = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } let k0 = 1 - t, k1 = t; if (d < 0.9995) { const th = Math.acos(d), sn = Math.sin(th); k0 = Math.sin((1 - t) * th) / sn; k1 = Math.sin(t * th) / sn; } const q = a.map((v, i) => k0 * v + k1 * s * b[i]), l = Math.hypot(...q); return q.map((v) => v / l); };
  const INK = hex('#101113'), TINT = hex('#e9b20c'), TOP = hex('#fafafa'), LOW = hex('#e4e4e1'), FADE = hex('#f0f0ee'), FOV = 24;

  return function make(canvas, shapes, bytes) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const names = Object.keys(shapes), view = { canvas, cam: { yaw: -26, pitch: 20, dist: 1500, at: [0, 0, 200], q: [0, 0, 0, 1] }, items: [], onpick: null, onuser: null, ground: null };
    let P = {}, vao = {}, inst, room = {}, cap = 0, data, f32, u8, busy = false, tween = null, W = 1, H = 1;
    const program = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    const setup = (counts) => {                                                 // room for each shape's copies in one buffer
      cap = 0; room = {}; for (const n of names) { room[n] = { at: cap, max: Math.max(1, counts[n] ?? 0), n: 0 }; cap += room[n].max; }
      data = new ArrayBuffer(cap * STRIDE); f32 = new Float32Array(data); u8 = new Uint8Array(data);
      P = { face: program(VS, FS), line: program(VS, FL), id: program(VS, FI), back: program(VB, FB), shade: program(VG, FG) };
      const vb = gl.createBuffer(), ib = gl.createBuffer(); inst = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, bytes, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); vao = {};
      for (const n of names) {
        const s = shapes[n], a = vao[n] = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 8, s.v[0]); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.BYTE, true, 8, s.v[0] + 6);
        gl.bindBuffer(gl.ARRAY_BUFFER, inst); const o = room[n].at * STRIDE;
        for (const [k, c, t, b] of [[2, 4, gl.FLOAT, 0], [3, 4, gl.FLOAT, 16], [4, 4, gl.FLOAT, 32], [5, 4, gl.UNSIGNED_BYTE, 48], [6, 4, gl.UNSIGNED_BYTE, 52]]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, c, t, t !== gl.FLOAT, STRIDE, o + b); gl.vertexAttribDivisor(k, 1); }
      }
      gl.bindVertexArray(null); view.counts = counts;
    };
    // items: { s shape, m twelve numbers row by row, tint 0..1, fade 0..1, a 0..1, id, b box for fitting }
    const fill = () => { for (const n of names) room[n].n = room[n].top = 0; view.tops = false; for (const top of [true, false]) for (const it of view.items) { if (!!it.top !== top) continue; const r = room[it.s]; if (!r || r.n >= r.max || it.a <= 0) continue; if (top) { r.top++; view.tops = true; } const k = (r.at + r.n++) * STRIDE; f32.set(it.m, k / 4); u8[k + 48] = 255 * (it.tint ?? 0); u8[k + 49] = 255 * (it.fade ?? 0); u8[k + 50] = 255 * (it.a ?? 1); u8[k + 51] = 0; const id = (it.id ?? -1) + 1; u8[k + 52] = (id & 15) * 16 + 8; u8[k + 53] = ((id >> 4) & 15) * 16 + 8; u8[k + 54] = ((id >> 8) & 15) * 16 + 8; u8[k + 55] = 255; } gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, u8); };
    const basis = (c = view.cam) => { const y = c.yaw * D, p = c.pitch * D, d = [Math.sin(y) * Math.cos(p), -Math.cos(y) * Math.cos(p), Math.sin(p)], r = [Math.cos(y), Math.sin(y), 0], u = [-Math.sin(y) * Math.sin(p), Math.cos(y) * Math.sin(p), Math.cos(p)]; return { d, r, u }; };
    const lens = (px, py) => { // the projection, or the one for a single point of the picture
      const c = view.cam, { d, r, u } = basis(), e = c.at.map((v, i) => v + d[i] * c.dist), t = Math.tan(FOV * D / 2), near = Math.max(c.dist * 0.08, c.dist - 1150), far = c.dist + 1400, asp = W / H, f = 1 / t;
      const V = new Float32Array([r[0], u[0], d[0], 0, r[1], u[1], d[1], 0, r[2], u[2], d[2], 0, -(r[0] * e[0] + r[1] * e[1] + r[2] * e[2]), -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]), -(d[0] * e[0] + d[1] * e[1] + d[2] * e[2]), 1]);
      let S = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
      if (px !== undefined) S = mul(new Float32Array([W, 0, 0, 0, 0, H, 0, 0, 0, 0, 1, 0, W - 2 * px - 1, 2 * py + 1 - H, 0, 1]), S);
      const q = q3(c.q), Q = new Float32Array([q[0], q[1], q[2], 0, q[3], q[4], q[5], 0, q[6], q[7], q[8], 0, 0, 0, 0, 1]); return { vp: mul(mul(S, V), Q), v0: mul(S, V), e, d, r, u, Q3: new Float32Array(q), px: H / 2 / t / c.dist };
    };
    let fixed = null; const size = () => { if (fixed) { if (canvas.width !== fixed || canvas.height !== fixed) { canvas.width = canvas.height = fixed; } W = H = fixed; return; } const k = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(1, Math.round(canvas.clientWidth * k)), h = Math.max(1, Math.round(canvas.clientHeight * k)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } W = w; H = h; };
    const each = (g, L, what) => {
      gl.useProgram(g.p); gl.uniformMatrix4fv(g.u.uVP, false, L.vp); if (g.u.uQ) gl.uniformMatrix3fv(g.u.uQ, false, L.Q3); if (g.u.uPull) gl.uniform1f(g.u.uPull, what === 'line' ? 0.00009 : 0);
      if (g.u.uBg) gl.uniform3fv(g.u.uBg, FADE); if (g.u.uTint) gl.uniform3fv(g.u.uTint, TINT); if (g.u.uEye) { gl.uniform3fv(g.u.uEye, L.e); const l = (a, b, c) => { const q = [0, 1, 2].map((i) => L.r[i] * a + (i === 2 ? b : 0) + L.d[i] * c), n = Math.hypot(...q); return q.map((v) => v / n); }; gl.uniform3fv(g.u.uL1, l(-0.55, 0.95, 0.6)); gl.uniform3fv(g.u.uL2, l(0.8, 0.15, 0.7)); }
      for (const n of names) {
        const r = room[n], s = shapes[n], count = what === 'top' ? r.top : r.n; if (!count) continue; const clear = n === 'sheet_clear'; if (what === 'glass' ? !clear : what === 'face' && clear) continue;
        gl.bindVertexArray(vao[n]); gl.uniform3fv(g.u.uLo, s.lo); gl.uniform3fv(g.u.uD, s.d); const t = s.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, w = s.big ? 4 : 2;
        if (what === 'line') { if (!s.e[1]) continue; const a = clamp((s.fine * L.px - 1.6) / 5, 0.1, 1) * (clear ? 0.5 : n === 'bed' ? 0.17 : 0.8); gl.uniform3fv(g.u.uCol, INK); gl.uniform1f(g.u.uA, a); gl.drawElementsInstanced(gl.LINES, s.e[1], t, s.e[0], r.n); continue; }
        if (what === 'id') { if (clear) continue; gl.drawElementsInstanced(gl.TRIANGLES, s.i[1], t, s.i[0], r.n); continue; }
        gl.uniform1f(g.u.uA, what === 'top' ? 0.34 : clear ? 0.17 : 1); let at = s.i[0]; for (const [c, k] of s.runs) { gl.uniform3fv(g.u.uCol, (s.rgb ??= s.colors.map(hex))[c]); gl.drawElementsInstanced(gl.TRIANGLES, k * 3, t, at, count); at += k * 3 * w; }
      }
    };
    const draw = (plain) => {
      size(); if (gl.isContextLost()) return; fill(); const L = lens(); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST); gl.useProgram(P.back.p); gl.uniform3fv(P.back.u.uTop, TOP); gl.uniform3fv(P.back.u.uLow, plain ? TOP : LOW); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
      if (view.ground && L.d[2] > 0.02) { const g = view.ground; gl.depthMask(false); gl.useProgram(P.shade.p); gl.uniformMatrix4fv(P.shade.u.uVP, false, L.v0); gl.uniform4f(P.shade.u.uBox, ...g.box); gl.uniform1f(P.shade.u.uZ, g.z); gl.uniform1f(P.shade.u.uK, 0.26 * (g.k ?? 1)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); }
      gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1); each(P.face, L, 'face'); gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.enable(gl.BLEND); gl.depthMask(false); each(P.line, L, 'line'); each(P.face, L, 'glass'); if (view.tops) { gl.disable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); each(P.face, L, 'top'); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); } gl.depthMask(true); gl.bindVertexArray(null);
    };
    let fb, tx;
    view.pick = (x, y) => { // which part is at this point of the canvas
      size(); fill(); const k = W / canvas.clientWidth, L = lens(Math.floor(x * k), Math.floor(y * k)); if (!fb || !gl.isFramebuffer(fb)) { fb = gl.createFramebuffer(); tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0); const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, 1, 1); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, 1, 1); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); each(P.id, L, 'id'); const px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); return (px[0] >> 4) + (px[1] >> 4) * 16 + (px[2] >> 4) * 256 - 1;
    };
    // ---- the camera
    const spin = (p, q) => { const m = q3(q); return [0, 1, 2].map((i) => m[i] * p[0] + m[3 + i] * p[1] + m[6 + i] * p[2]); };
    view.fit = (boxes, o = {}) => { // where the camera has to be to see all of these boxes
      const to = tween?.b ?? view.cam, c = { ...view.cam, yaw: to.yaw, pitch: to.pitch, ...o }, q = o.q ?? to.q, { d, r, u } = basis(c), pts = []; for (const b of boxes) for (let k = 0; k < 8; k++) pts.push(spin([k & 1 ? b[3] : b[0], k & 2 ? b[4] : b[1], k & 4 ? b[5] : b[2]], q)); if (!pts.length) return { ...c, q };
      size(); const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], t = Math.tan(FOV * D / 2) * (o.fill ?? 0.9), tw = t * Math.min(W / H, 3), pr = pts.map((p) => [dot(p, r), dot(p, u), dot(p, d)]); let x = 0, y = 0, dist = 0; const z = pr.reduce((s, p) => s + p[2], 0) / pr.length;
      for (let i = 0; i < 24; i++) { let l = -1e9, rr = -1e9, lo = -1e9, hi = -1e9; dist = 1; for (const p of pr) dist = Math.max(dist, Math.abs(p[0] - x) / tw + p[2] - z, Math.abs(p[1] - y) / t + p[2] - z); for (const p of pr) { const w = dist - (p[2] - z); l = Math.max(l, -(p[0] - x) / w); rr = Math.max(rr, (p[0] - x) / w); lo = Math.max(lo, -(p[1] - y) / w); hi = Math.max(hi, (p[1] - y) / w); } x += (rr - l) * dist * 0.4; y += (hi - lo) * dist * 0.4; }
      return { yaw: c.yaw, pitch: c.pitch, q, dist: Math.max(dist, 60), at: [0, 1, 2].map((i) => r[i] * x + u[i] * y + d[i] * z) };
    };
    view.thumb = (s, px, yaw = -32, pitch = 26) => { const keep = [view.items, view.cam, view.ground], g = shapes[s], c = document.createElement('canvas'); c.width = c.height = px; fixed = px * 2; view.ground = null; view.items = [{ s, m: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], id: -1 }]; view.cam = { ...view.cam, q: [0, 0, 0, 1], yaw, pitch }; view.cam = view.fit([[...g.lo, ...g.lo.map((v, i) => v + g.d[i])]], { fill: 0.92, yaw, pitch, q: [0, 0, 0, 1] }); draw(true); c.getContext('2d').drawImage(canvas, 0, 0, px, px); fixed = null; [view.items, view.cam, view.ground] = keep; draw(); return c; };
    const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    view.go = (to, ms = 550) => { const a = { ...view.cam, at: [...view.cam.at], q: [...view.cam.q] }, b = { ...a, ...to }; if (ms <= 0) { tween = null; view.cam = b; view.dirty(); return; } let dy = ((b.yaw - a.yaw + 540) % 360) - 180; tween = { a, b: { ...b, yaw: a.yaw + dy }, t0: performance.now(), ms }; view.dirty(); };
    view.frame = null; view.moving = () => !!tween;
    const tick = (now) => { busy = false; if (tween) { const k = clamp((now - tween.t0) / tween.ms, 0, 1), e = ease(k), { a, b } = tween; view.cam = { yaw: a.yaw + (b.yaw - a.yaw) * e, pitch: a.pitch + (b.pitch - a.pitch) * e, dist: a.dist * Math.pow(b.dist / a.dist, e), at: a.at.map((v, i) => v + (b.at[i] - v) * e), q: slerp(a.q, b.q, e) }; if (k >= 1) { tween = null; view.cam.yaw = ((view.cam.yaw + 540) % 360) - 180; } } const more = view.frame?.(now); draw(); if (tween || more) view.dirty(); };
    view.dirty = () => { if (!busy) { busy = true; requestAnimationFrame(tick); } }; view.drawNow = () => { view.frame?.(performance.now()); draw(); };
    // ---- hands on the picture
    const on = new Map(); let moved = 0, last = null, start = 0; const user = () => { tween = null; view.onuser?.(); view.dirty(); };
    const pan = (dx, dy) => { const { r, u } = basis(), k = 2 * Math.tan(FOV * D / 2) * view.cam.dist / canvas.clientHeight; view.cam.at = view.cam.at.map((v, i) => v - r[i] * dx * k + u[i] * dy * k); };
    view.zoom = (f, x, y) => { const c = view.cam, d0 = c.dist, d1 = clamp(d0 * f, 40, 9000); if (x !== undefined) { const { r, u } = basis(), k = 2 * Math.tan(FOV * D / 2) / canvas.clientHeight * (d0 - d1), mx = x - canvas.clientWidth / 2, my = y - canvas.clientHeight / 2; c.at = c.at.map((v, i) => v + r[i] * mx * k - u[i] * my * k); } c.dist = d1; user(); };
    view.turn = (dx, dy) => { const c = view.cam; c.yaw -= dx; c.pitch = clamp(c.pitch + dy, -89, 89); user(); };
    const mid = () => { const p = [...on.values()]; return p.length < 2 ? { x: p[0].x, y: p[0].y, s: 0 } : { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2, s: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) }; };
    const spot = (e) => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); on.set(e.pointerId, { ...spot(e), b: e.button, sh: e.shiftKey || e.ctrlKey }); if (on.size === 1) { moved = 0; start = performance.now(); } last = mid(); canvas.focus({ preventScroll: true }); e.preventDefault(); });
    canvas.addEventListener('pointermove', (e) => { const p = on.get(e.pointerId); if (!p) return; Object.assign(p, spot(e)); const m = mid(), dx = m.x - last.x, dy = m.y - last.y; moved += Math.abs(dx) + Math.abs(dy); if (moved < 4 && on.size === 1) return; if (on.size > 1) { pan(dx, dy); if (last.s && m.s) view.zoom(last.s / m.s, m.x, m.y); } else if (p.b || p.sh) pan(dx, dy); else view.turn(dx * 0.4, dy * 0.4); last = m; user(); });
    let hov = 0; canvas.addEventListener('pointermove', (e) => { if (on.size || e.pointerType !== 'mouse' || !view.onhover) return; const p = spot(e), now = performance.now(); clearTimeout(hov); hov = setTimeout(() => { if (!on.size && !view.moving()) view.onhover(view.pick(p.x, p.y), p); }, 45); }); canvas.addEventListener('pointerleave', () => { clearTimeout(hov); view.onhover?.(-1); });
    const end = (e) => { const p = on.get(e.pointerId); on.delete(e.pointerId); if (on.size) { last = mid(); moved = 99; } else if (p && moved < 6 && performance.now() - start < 600 && e.type === 'pointerup' && !p.b) view.onpick?.(view.pick(p.x, p.y), p); };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end); canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); const p = spot(e); view.zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * 0.0013), p.x, p.y); }, { passive: false });
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { fb = null; setup(view.counts); view.dirty(); });
    new ResizeObserver(() => { view.onsize?.(); view.dirty(); }).observe(canvas);
    view.setup = setup; view.q3 = q3; return view;
  };
})();
