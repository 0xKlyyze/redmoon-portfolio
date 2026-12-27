/**
 * Injected before any page script. Watches the WebGL context from outside, so
 * the same probe scores every variant, including builds that predate it.
 */
(() => {
  const P = (window.__probe = { links: 0, shaderMs: 0, texUploads: 0, frames: [], long: [], marks: {}, errors: [] });
  const now = () => performance.now();
  const mark = (k) => { if (!(k in P.marks)) P.marks[k] = now(); };
  let draws = 0, scheduled = false, compiledThisFrame = 0;
  const onDraw = () => {
    draws++;
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      P.frames.push([now(), draws, compiledThisFrame]);
      if (draws >= 10) mark("sceneFrame");
      draws = 0; compiledThisFrame = 0;
    });
  };
  const wrap = (proto, name, fn) => {
    const orig = proto[name];
    proto[name] = function (...a) { return fn.call(this, orig, a); };
  };
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (!C) continue;
    const p = C.prototype;
    for (const d of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced"])
      if (p[d]) wrap(p, d, function (o, a) { mark("firstDraw"); onDraw(); if (!window.__skipDraws) return o.apply(this, a); });
    const timed = (n, count) => wrap(p, n, function (o, a) {
      const t = now(); const r = o.apply(this, a); P.shaderMs += now() - t;
      if (count) { P.links++; compiledThisFrame++; } return r;
    });
    timed("compileShader"); timed("linkProgram", true);
    wrap(p, "linkProgram", function (o, a) { mark("firstLink"); return o.apply(this, a); }); timed("getProgramParameter"); timed("getProgramInfoLog"); timed("getShaderInfoLog");
    wrap(p, "texImage2D", function (o, a) { P.texUploads++; return o.apply(this, a); });
  }
  wrap(HTMLCanvasElement.prototype, "getContext", function (o, a) {
    const c = o.apply(this, a);
    if (c && /webgl/.test(a[0]) && this.isConnected) mark("canvasContext");
    return c;
  });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => P.long.push([e.startTime, e.duration])))
    .observe({ type: "longtask", buffered: true });
  addEventListener("error", (e) => P.errors.push(e.message));
})();
