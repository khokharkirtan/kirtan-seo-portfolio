/**
 * Aurem services — WebGL hover image (Three.js, classic script, global THREE).
 * A cursor-following image plane that bends with mouse velocity, splits RGB when
 * moving fast, dissolves between service images and is graded to the brand duotone.
 * Desktop + fine pointer only; touch devices use the accordion thumbnails instead.
 */
(function () {
  'use strict';

  var section = document.querySelector('.ah-services');
  var canvas = section && section.querySelector('.ah-svc-gl');
  if (!canvas) return;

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

  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rows = Array.prototype.slice.call(section.querySelectorAll('.ah-svc__row[data-img]'));
  var list = section.querySelector('.ah-svc__list');

  if (typeof THREE === 'undefined' || !fine || reduce || !rows.length || !list) { canvas.remove(); return; }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  } catch (e) { canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  var W = 288, H = 360; // 4:5, matches the data-img crop
  var scene = new THREE.Scene();
  var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);

  var loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  var textures = rows.map(function (row) {
    var t = loader.load(row.dataset.img);
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    return t;
  });

  var uniforms = {
    uTex1: { value: textures[0] },
    uTex2: { value: textures[0] },
    uProgress: { value: 1 },
    uAlpha: { value: 0 },
    uVel: { value: new THREE.Vector2() },
    uSize: { value: new THREE.Vector2(W, H) },
    uTime: { value: 0 }
  };

  var vert = [
    'uniform vec2 uVel;',
    'varying vec2 vUv;',
    'void main(){',
    '  vUv = uv;',
    '  vec3 p = position;',
    // bend the plane against the direction of travel
    '  p.x -= sin(uv.y * 3.14159) * uVel.x * 0.006;',
    '  p.y -= sin(uv.x * 3.14159) * uVel.y * 0.006;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
    '}'
  ].join('\n');

  var frag = [
    'precision highp float;',
    'uniform sampler2D uTex1; uniform sampler2D uTex2;',
    'uniform float uProgress; uniform float uAlpha; uniform float uTime;',
    'uniform vec2 uVel; uniform vec2 uSize;',
    'varying vec2 vUv;',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float noise(vec2 p){',
    '  vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);',
    '  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);',
    '}',
    'vec3 duo(float l){',
    '  l = smoothstep(0.04, 0.96, l);',
    '  vec3 c = mix(' + pal.glsl('ink', '#07060a', 'vec3(0.03, 0.02, 0.03)') + ', ' + pal.glsl('wine', '#4a0612', 'vec3(0.29, 0.02, 0.07)') + ', smoothstep(0.0, 0.3, l));',
    '  c = mix(c, ' + pal.glsl('crimson', '#c8102e', 'vec3(0.78, 0.06, 0.18)') + ', smoothstep(0.25, 0.55, l));',
    '  c = mix(c, ' + pal.glsl('ember', '#ff5a2a', 'vec3(1.0, 0.35, 0.16)') + ', smoothstep(0.5, 0.8, l));',
    '  c = mix(c, ' + pal.glsl('gold', '#ffc58f', 'vec3(1.0, 0.77, 0.56)') + ', smoothstep(0.8, 1.0, l));',
    '  return c;',
    '}',
    'vec3 rgbShift(sampler2D t, vec2 uv, vec2 off){',
    '  return vec3(texture2D(t, uv + off).r, texture2D(t, uv).g, texture2D(t, uv - off).b);',
    '}',
    'void main(){',
    '  vec2 uv = (vUv - 0.5) * 0.92 + 0.5;', // slight zoom so shifted samples stay inside
    '  float n = noise(vUv * 5.0 + uTime * 0.25);',
    '  float m = smoothstep(0.0, 1.0, clamp(uProgress * 1.6 - n * 0.6, 0.0, 1.0));',
    '  vec2 off = uVel * 0.0011;',
    '  vec3 a = rgbShift(uTex1, uv + vec2(0.0, m * 0.06), off);',
    '  vec3 b = rgbShift(uTex2, uv - vec2(0.0, (1.0 - m) * 0.06), off);',
    '  vec3 c = mix(a, b, m);',
    '  float l = dot(c, vec3(0.299, 0.587, 0.114));',
    // mostly brand duotone; true colour bleeds through with speed
    '  float bleed = clamp(0.15 + length(uVel) * 0.02, 0.15, 0.6);',
    '  vec3 col = mix(duo(l), c, bleed);',
    // rounded corners (22px) in screen space
    '  vec2 p = (vUv - 0.5) * uSize;',
    '  vec2 q = abs(p) - (uSize * 0.5 - 22.0);',
    '  float d = length(max(q, 0.0)) - 22.0;',
    '  float mask = 1.0 - smoothstep(-1.5, 0.0, d);',
    '  gl_FragColor = vec4(col, uAlpha * mask);',
    '}'
  ].join('\n');

  var mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1, 32, 32),
    new THREE.ShaderMaterial({ uniforms: uniforms, vertexShader: vert, fragmentShader: frag, transparent: true, depthTest: false })
  );
  scene.add(mesh);

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.left = -w / 2; camera.right = w / 2; camera.top = h / 2; camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  /* ---------- State ---------- */
  var target = { x: 0, y: 0 }, pos = { x: 0, y: 0 };
  var cursor = { x: -9999, y: -9999 }; // viewport px
  var active = false, current = -1, alpha = 0, progress = 1, cleared = true;
  var GAP = 36; // space between the cursor and the image edge

  window.addEventListener('pointermove', function (e) {
    cursor.x = e.clientX; cursor.y = e.clientY;
  }, { passive: true });

  // Left edge of the row's interactive controls (tags + toggle). The image never
  // covers that column, so nearby buttons stay visible and easy to hit.
  function controlsEdge() {
    var row = rows[current > -1 ? current : 0];
    var c = row.querySelector('.ah-svc__tags') || row.querySelector('.ah-svc__toggle');
    return c ? c.getBoundingClientRect().left : window.innerWidth;
  }

  // The image sits beside the cursor, never under it: to the right, or to the left
  // when there's no room before the controls column.
  function place() {
    var w = W, x = cursor.x + GAP + w / 2;
    if (x + w / 2 > controlsEdge() - GAP) x = cursor.x - GAP - w / 2;
    target.x = x - window.innerWidth / 2;
    target.y = window.innerHeight / 2 - cursor.y;
  }

  function show(i) {
    if (active && i === current) return;
    if (alpha < 0.05) {
      // appearing from nothing: no dissolve, start right beside the cursor
      uniforms.uTex1.value = uniforms.uTex2.value = textures[i];
      progress = 1;
      current = i;
      place();
      pos.x = target.x; pos.y = target.y;
    } else if (i !== current) {
      uniforms.uTex1.value = uniforms.uTex2.value;
      uniforms.uTex2.value = textures[i];
      progress = 0;
    }
    current = i;
    active = true;
  }
  function hide() { active = false; }

  rows.forEach(function (row, i) {
    var head = row.querySelector('.ah-svc__head');
    var panel = row.querySelector('.ah-svc__panel');
    if (head) head.addEventListener('pointerenter', function () { show(i); });
    if (panel) panel.addEventListener('pointerenter', hide); // keep the open panel readable
  });
  list.addEventListener('pointerleave', hide);
  window.addEventListener('scroll', function () {
    // rows slide under a still cursor while scrolling — hide if we've left the list
    if (!active) return;
    var r = list.getBoundingClientRect();
    if (cursor.y < r.top || cursor.y > r.bottom) hide();
  }, { passive: true });

  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var clock = new THREE.Clock();

  renderer.setAnimationLoop(function () {
    var dt = Math.min(clock.getDelta(), 0.05);
    // fade out while the pointer is on the tags / toggle so they're never obscured
    var visible = active && cursor.x < controlsEdge() - 8;
    alpha += ((visible ? 1 : 0) - alpha) * 0.12;

    if (!active && alpha < 0.003) {
      if (!cleared) { renderer.clear(); cleared = true; }
      return;
    }
    cleared = false;

    uniforms.uTime.value += dt;
    place();
    var px = pos.x, py = pos.y;
    pos.x += (target.x - pos.x) * 0.14;
    pos.y += (target.y - pos.y) * 0.14;
    var vel = uniforms.uVel.value;
    vel.x += ((pos.x - px) - vel.x) * 0.2;
    vel.y += ((pos.y - py) - vel.y) * 0.2;

    progress = Math.min(1, progress + dt * 1.5);
    uniforms.uProgress.value = ease(progress);

    var s = 0.7 + 0.3 * alpha;
    mesh.position.set(pos.x, pos.y, 0);
    mesh.scale.set(W * s, H * s, 1);
    mesh.rotation.z = Math.max(-0.15, Math.min(0.15, -vel.x * 0.004));
    uniforms.uSize.value.set(W * s, H * s);
    uniforms.uAlpha.value = alpha;

    renderer.render(scene, camera);
  });
})();
