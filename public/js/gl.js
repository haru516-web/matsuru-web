// 背景：流れる光のシェーダー（WebGL）。使えない環境では、CSS の背景のまま。
(function () {
  var doc = document, root = doc.documentElement;
  var cv = doc.createElement('canvas'); cv.className = 'gl'; cv.setAttribute('aria-hidden', 'true');
  var gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  var vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var fs = [
    'precision highp float;',
    'uniform vec2 R,M;uniform float T,S,D;uniform vec3 A,B,C;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return v;}',
    'void main(){',
    ' float mn=min(R.x,R.y);vec2 uv=gl_FragCoord.xy/R;vec2 p=(gl_FragCoord.xy-.5*R)/mn;vec2 m=(M-.5*R)/mn;',
    ' float md=length(p-m);p+=(p-m)*exp(-md*4.)*.18;',
    ' float t=T*.055;p.y+=S*.00035;',
    ' vec2 q=vec2(fbm(p*1.5+t),fbm(p*1.5+vec2(5.2,1.3)-t));',
    ' vec2 r=vec2(fbm(p*1.7+2.*q+vec2(1.7,9.2)+t*1.3),fbm(p*1.7+2.*q+vec2(8.3,2.8)-t));',
    ' float f=fbm(p*1.3+2.3*r);',
    ' vec3 base=mix(vec3(.985,.978,.968),vec3(.078,.068,.062),D);',
    ' float k=mix(.5,.9,D);',
    ' vec3 col=base;',
    ' col=mix(col,A,smoothstep(.25,.85,f)*k);',
    ' col=mix(col,B,smoothstep(.25,.95,length(q))*k*.7*(1.-f*.4));',
    ' col=mix(col,C,smoothstep(.35,1.,r.x)*k*.6);',
    ' float vein=pow(1.-abs(f-.5)*2.,7.);',
    ' col+=vein*mix(vec3(.25),A*.55+.15,D)*mix(.3,.9,D);',
    ' col+=exp(-md*4.5)*mix(vec3(.18,.08,.04),A*.35,D)*mix(.6,1.,D);',
    ' col*=1.-.22*dot(uv-.5,uv-.5)*mix(.5,1.6,D);',
    ' col+=(h(gl_FragCoord.xy+T)-.5)*.018;',
    ' gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
  var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs); if (!v || !f) return;
  var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['R', 'M', 'T', 'S', 'D', 'A', 'B', 'C'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
  doc.body.insertBefore(cv, doc.body.firstChild); root.classList.add('gl-on');

  function rgb(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255]; }
  var darkMq = matchMedia('(prefers-color-scheme: dark)');
  var PAL = { light: [rgb('cbbcf2'), rgb('ffd0ba'), rgb('b2d4ff')], dark: [rgb('4b34a0'), rgb('a63c2c'), rgb('1f55a8')] };
  var cur = [PAL.light[0].slice(), PAL.light[1].slice(), PAL.light[2].slice()], dv = darkMq.matches ? 1 : 0;
  var mouse = { x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2 };
  var coarse = matchMedia('(hover: none)').matches, scale = coarse ? 0.4 : 0.6, W, H;
  function resize() { var d = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2) * scale; W = Math.max(2, Math.floor(innerWidth * d)); H = Math.max(2, Math.floor(innerHeight * d)); cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
  addEventListener('resize', resize); resize();
  addEventListener('pointermove', function (e) { mouse.tx = e.clientX; mouse.ty = e.clientY; }, { passive: true });
  window.__glAim = function (x, y) { mouse.tx = x; mouse.ty = y; };
  var sticky = doc.querySelector('.showcase-sticky'), t0 = performance.now(), frames = 0, slow = 0, last = t0;
  function lerp(a, b, k) { return a + (b - a) * k; }
  function frame(now) {
    requestAnimationFrame(frame);
    if (doc.hidden) return;
    // 重い端末では解像度を落とす
    var dt = now - last; last = now; frames++;
    if (dt > 34) slow++; else if (slow > 0) slow -= 0.1;
    if (slow > 40 && scale > 0.3) { scale -= 0.1; slow = 0; resize(); }
    var dark = darkMq.matches ? 1 : 0; dv = lerp(dv, dark, 0.06);
    var pal = dark ? PAL.dark : PAL.light, targets = [pal[0], pal[1], pal[2]];
    if (sticky) {
      var r = sticky.getBoundingClientRect();
      if (r.bottom > innerHeight * 0.2 && r.top < innerHeight * 0.8) {
        var tint = sticky.style.getPropertyValue('--tint'); if (tint) { var c = rgb(tint.trim()); targets = [dark ? c.map(function (x) { return x * 0.85; }) : c.map(function (x) { return lerp(x, 1, 0.35); }), pal[1], pal[0]]; }
      }
    }
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) cur[i][j] = lerp(cur[i][j], targets[i][j], 0.04);
    mouse.x = lerp(mouse.x, mouse.tx, 0.08); mouse.y = lerp(mouse.y, mouse.ty, 0.08);
    gl.uniform2f(U.R, W, H); gl.uniform2f(U.M, mouse.x / innerWidth * W, (1 - mouse.y / innerHeight) * H);
    gl.uniform1f(U.T, (now - t0) / 1000); gl.uniform1f(U.S, scrollY); gl.uniform1f(U.D, dv);
    gl.uniform3fv(U.A, cur[0]); gl.uniform3fv(U.B, cur[1]); gl.uniform3fv(U.C, cur[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(frame);
})();
