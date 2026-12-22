/**
 * Aurem hero — WebGL background (Three.js, classic script, global THREE).
 * Renders a domain-warped "molten silk" shader plus drifting ember dust.
 * Exposes window.AuremHeroGL so hero.js can drive the intro fade.
 */
(function () {
  'use strict';

  // Works on any page: the canvas sizes itself to its host section
  // (.ah-hero-wrap on the homepage, any .ah-gl-host elsewhere).
  var canvas = document.querySelector('.ah-gl');
  var wrap = canvas && canvas.closest('.ah-hero-wrap, .ah-gl-host');
  if (!canvas || !wrap) return;

  // Shader colours follow the --ah-* palette (aurem Options > Color Control, or a
  // widget's own Brand colours). An unchanged token keeps the original literal.
  function ahPalette(el) {
    var cs = getComputedStyle(el), cx = document.createElement('canvas').getContext('2d');
    function rgb(name, def) {
      var v = cs.getPropertyValue('--ah-' + name).trim();
      if (!v || !cx) return null;
      cx.fillStyle = def; cx.fillStyle = v;
      var c = cx.fillStyle, m;
      if (c.charAt(0) === '#') m = [c.substr(1, 2), c.substr(3, 2), c.substr(5, 2)].map(function (h) { return parseInt(h, 16); });
      else { m = c.match(/[\d.]+/g); if (!m || m.length < 3) return null; m = m.slice(0, 3).map(function (n) { return Math.round(+n); }); }
      var hex = '#' + m.map(function (n) { return ('0' + n.toString(16)).slice(-2); }).join('');
      return hex === def ? null : m;
    }
    function vec(m) { return 'vec3(' + m.map(function (n) { return (n / 255).toFixed(3); }).join(', ') + ')'; }
    var light = !!(document.body && document.body.classList.contains('ah-light'));
    return {
      light: light,
      // The page colour as a GLSL vec3 (light mode composites over it).
      paper: function () { var m = rgb('ink', '#000001'); return vec(m || [245, 240, 232]); },
      // GLSL vec3 for a token, or the original literal when the token is unchanged.
      // Light mode keeps the dark base colours: the shading is built on them.
      glsl: function (name, def, lit) { if (light && (name === 'ink' || name === 'wine')) return lit; var m = rgb(name, def); return m ? vec(m) : lit; },
      // 0xRRGGBB for a token, or the default.
      hex: function (name, def) { var m = rgb(name, '#' + ('00000' + def.toString(16)).slice(-6)); return m ? (m[0] << 16) | (m[1] << 8) | m[2] : def; },
      // mix(a, b, t) of two tokens, or the original literal when both are unchanged.
      mix: function (a, ad, b, bd, t, lit) {
        var ma = rgb(a, ad), mb = rgb(b, bd);
        if (!ma && !mb) return lit;
        return 'mix(' + vec(ma || hexArr(ad)) + ', ' + vec(mb || hexArr(bd)) + ', ' + t + ')';
      }
    };
    function hexArr(h) { return [h.substr(1, 2), h.substr(3, 2), h.substr(5, 2)].map(function (x) { return parseInt(x, 16); }); }
  }
  var pal = ahPalette(canvas);

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typeof THREE === 'undefined') {
    wrap.classList.add('ah-no-webgl');
    return;
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (e) {
    wrap.classList.add('ah-no-webgl');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  var scene = new THREE.Scene();
  var camera = new THREE.Camera(); // shaders write clip space directly

  var uniforms = {
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uIntro: { value: reduce ? 1 : 0 },
    uPR: { value: renderer.getPixelRatio() }
  };

  /* ---------- Background: molten silk ---------- */
  var bgVert = [
    'varying vec2 vUv;',
    'void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
  ].join('\n');

  var bgFrag = [
    'precision highp float;',
    'uniform float uTime; uniform vec2 uRes; uniform vec2 uMouse; uniform float uIntro;',
    'varying vec2 vUv;',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float noise(vec2 p){',
    '  vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);',
    '  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);',
    '}',
    'float fbm(vec2 p){',
    '  float v = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);',
    '  for (int i = 0; i < 5; i++){ v += a * noise(p); p = m * p; a *= 0.5; }',
    '  return v;',
    '}',
    'void main(){',
    '  float asp = uRes.x / uRes.y;',
    '  vec2 p = (vUv - 0.5) * vec2(asp, 1.0);',
    '  float t = uTime * 0.06;',
    '  vec2 m = uMouse * 0.22;',
    '  vec2 q = vec2(fbm(p*1.4 + t), fbm(p*1.4 + vec2(5.2, 1.3) - t));',
    '  vec2 r = vec2(fbm(p*1.6 + 3.0*q + vec2(1.7, 9.2) + t*1.3 + m), fbm(p*1.6 + 3.0*q + vec2(8.3, 2.8) - t));',
    '  float f = fbm(p*1.2 + 2.5*r);',
    // silk folds
    '  float silk = sin(p.x*3.2 + f*6.0 + r.y*2.0 + uTime*0.25) * 0.5 + 0.5;',
    '  silk = pow(silk, 3.0);',
    // vertical light shafts (curtain feel)
    '  float shafts = pow(noise(vec2(p.x*9.0 + f*1.5, t*2.0)), 3.0) * smoothstep(-0.6, 0.5, p.y + 0.15);',
    '  vec3 ink = ' + pal.glsl('ink', '#07060a', 'vec3(0.027, 0.024, 0.04)') + ';',
    '  vec3 wine = ' + pal.glsl('wine', '#4a0612', 'vec3(0.30, 0.02, 0.06)') + ';',
    '  vec3 crimson = ' + pal.glsl('crimson', '#c8102e', 'vec3(0.78, 0.06, 0.16)') + ';',
    '  vec3 ember = ' + pal.glsl('ember', '#ff5a2a', 'vec3(1.0, 0.35, 0.16)') + ';',
    '  vec3 gold = ' + pal.glsl('gold', '#ffc58f', 'vec3(1.0, 0.77, 0.56)') + ';',
    '  vec3 col = mix(ink, wine, smoothstep(0.2, 0.7, f));',
    '  col = mix(col, crimson, smoothstep(0.45, 0.9, f*silk + 0.15*r.x));',
    '  col += ember * silk * f * 0.55;',
    '  col += gold * pow(silk * f, 4.0) * 0.9;',
    '  col += crimson * shafts * 0.35;',
    // cursor glow
    '  vec2 mp = uMouse * vec2(asp * 0.5, 0.5);',
    '  col += ember * exp(-length(p - mp) * 3.2) * 0.2;',
    // darken the left third for text legibility + vignette
    '  col *= mix(0.42, 1.0, smoothstep(-0.9 * asp * 0.5, 0.25, p.x));',
    '  col *= 1.0 - smoothstep(0.15, 1.35, length(p * vec2(0.75, 1.0)));',
    '  col *= uIntro;',
    '  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;',
    // light mode: the silk as colour over the page colour, the dark areas become paper
    (pal.light ? '  { float mx = max(max(col.r, col.g), col.b); col = mix(' + pal.paper() + ', col / max(mx, 0.001), smoothstep(0.04, 0.8, mx) * 0.78); }' : ''),
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  var bg = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ uniforms: uniforms, vertexShader: bgVert, fragmentShader: bgFrag, depthTest: false, depthWrite: false })
  );
  bg.frustumCulled = false;
  scene.add(bg);

  /* ---------- Ember dust particles ---------- */
  var count = window.innerWidth < 720 ? 140 : 320;
  var pos = new Float32Array(count * 3);
  var seed = new Float32Array(count);
  for (var i = 0; i < count; i++) {
    pos[i * 3] = Math.random() * 2 - 1;
    pos[i * 3 + 1] = Math.random() * 2 - 1;
    pos[i * 3 + 2] = Math.random(); // depth 0..1
    seed[i] = Math.random();
  }
  var pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));

  var pVert = [
    'attribute float aSeed;',
    'uniform float uTime; uniform float uIntro; uniform float uPR; uniform vec2 uMouse;',
    'varying float vA;',
    'void main(){',
    '  vec3 p = position;',
    '  p.y = mod(p.y + uTime * (0.015 + aSeed * 0.045) + 1.0, 2.0) - 1.0;',
    '  p.x += sin(uTime * 0.3 + aSeed * 20.0) * 0.03;',
    '  p.xy += uMouse * (0.015 + p.z * 0.05);',
    '  gl_Position = vec4(p.xy, 0.0, 1.0);',
    '  gl_PointSize = (1.2 + p.z * 3.6) * uPR;',
    '  vA = (0.25 + 0.75 * p.z) * (0.5 + 0.5 * sin(uTime * 1.5 + aSeed * 40.0)) * uIntro;',
    '  vA *= smoothstep(-1.0, -0.6, p.y) * (1.0 - smoothstep(0.6, 1.0, p.y));',
    '}'
  ].join('\n');

  var pFrag = [
    'precision mediump float;',
    'varying float vA;',
    'void main(){',
    '  float a = (1.0 - smoothstep(0.0, 0.5, length(gl_PointCoord - 0.5))) * vA;',
    '  gl_FragColor = vec4(' + pal.mix('ember', '#ff5a2a', 'gold', '#ffc58f', '0.6', 'vec3(1.0, 0.64, 0.42)') + ' * a, a);',
    '}'
  ].join('\n');

  var points = new THREE.Points(pGeo, new THREE.ShaderMaterial({
    uniforms: uniforms, vertexShader: pVert, fragmentShader: pFrag,
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  points.frustumCulled = false;
  scene.add(points);

  /* ---------- Sizing (follows the section, not the window) ---------- */
  function resize() {
    var w = wrap.clientWidth, h = wrap.clientHeight;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  }
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(wrap);
  else window.addEventListener('resize', resize);

  /* ---------- Pointer ---------- */
  var mouse = new THREE.Vector2(), target = new THREE.Vector2();
  wrap.addEventListener('pointermove', function (e) {
    var r = wrap.getBoundingClientRect();
    target.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1));
  });

  /* ---------- Loop (paused while the hero is off-screen) ---------- */
  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }).observe(wrap);
  }

  var clock = new THREE.Clock();
  renderer.setAnimationLoop(function () {
    var dt = Math.min(clock.getDelta(), 0.05);
    if (!visible) return;
    uniforms.uTime.value += dt * (reduce ? 0.15 : 1);
    mouse.lerp(target, 0.05);
    uniforms.uMouse.value.copy(mouse);
    renderer.render(scene, camera);
  });

  window.AuremHeroGL = { uniforms: uniforms };
})();
