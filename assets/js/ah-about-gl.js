/**
 * Aurem about — liquid ember orb (Three.js, classic script, global THREE).
 * A displaced icosphere with fresnel/silk shading + two orbit rings.
 * Exposes window.AuremAboutGL { uniforms, group } so about.js can drive it from scroll.
 */
(function () {
  'use strict';

  var canvas = document.querySelector('.ah-about-gl');
  if (!canvas || typeof THREE === 'undefined') return;
  var host = canvas.parentElement;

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

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    host.classList.add('ah-no-webgl');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 6.2);

  var group = new THREE.Group();
  scene.add(group);

  var uniforms = {
    uTime: { value: 0 },
    uAmp: { value: 0.09 },      // displacement strength (scroll-driven)
    uReveal: { value: reduce ? 1 : 0 }
  };

  /* ---------- Orb ---------- */
  var orbVert = [
    'uniform float uTime; uniform float uAmp;',
    'varying vec3 vNormal; varying vec3 vView; varying float vD; varying vec3 vPos;',
    'float wave(vec3 p, float t){',
    '  return sin(p.x*2.6 + t) * sin(p.y*2.9 + t*1.2) * sin(p.z*2.4 + t*0.8)',
    '       + 0.35 * sin(p.y*4.5 + p.x*2.0 + t*1.7)',
    '       + 0.12 * sin(p.z*7.0 - t*2.1);',
    '}',
    'void main(){',
    '  float t = uTime * 0.6;',
    '  float d = wave(position, t);',
    '  vec3 p = position + normal * d * uAmp;',
    // finite-difference normal so lighting follows the liquid surface
    '  vec3 tng = normalize(cross(normal, vec3(0.0, 1.0, 0.001)));',
    '  vec3 btg = normalize(cross(normal, tng));',
    '  float e = 0.02;',
    '  vec3 pa = position + tng * e; vec3 pb = position + btg * e;',
    '  pa += normalize(pa) * wave(pa, t) * uAmp;',
    '  pb += normalize(pb) * wave(pb, t) * uAmp;',
    '  vec3 n = normalize(cross(pa - p, pb - p));',
    '  if (dot(n, normal) < 0.0) n = -n;',
    '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
    '  vNormal = normalize(normalMatrix * n);',
    '  vView = normalize(-mv.xyz);',
    '  vD = d; vPos = p;',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var orbFrag = [
    'precision highp float;',
    'uniform float uTime; uniform float uReveal;',
    'varying vec3 vNormal; varying vec3 vView; varying float vD; varying vec3 vPos;',
    'void main(){',
    '  vec3 n = normalize(vNormal);',
    '  float fres = pow(1.0 - max(dot(n, vView), 0.0), 2.4);',
    '  vec3 L = normalize(vec3(0.6, 0.8, 0.9));',
    '  float diff = max(dot(n, L), 0.0);',
    '  float spec = pow(max(dot(reflect(-L, n), vView), 0.0), 48.0);',
    '  vec3 ink = ' + pal.glsl('ink', '#07060a', 'vec3(0.04, 0.02, 0.03)') + ';',
    '  vec3 wine = ' + pal.glsl('wine', '#4a0612', 'vec3(0.29, 0.02, 0.07)') + ';',
    '  vec3 crimson = ' + pal.glsl('crimson', '#c8102e', 'vec3(0.78, 0.06, 0.18)') + ';',
    '  vec3 ember = ' + pal.glsl('ember', '#ff5a2a', 'vec3(1.0, 0.35, 0.16)') + ';',
    '  vec3 gold = ' + pal.glsl('gold', '#ffc58f', 'vec3(1.0, 0.77, 0.56)') + ';',
    // silk bands flowing over the surface
    '  float bands = 0.5 + 0.5 * sin(vPos.y * 7.0 + vD * 5.0 + uTime * 0.8);',
    '  vec3 col = mix(ink, wine, diff);',
    '  col = mix(col, crimson, smoothstep(0.2, 1.0, diff * (0.6 + 0.6 * bands)));',
    '  col += ember * fres * 0.9;',
    '  col += gold * pow(fres, 4.0) * 0.8;',
    '  col += gold * spec * 0.9;',
    '  col += ember * pow(bands, 6.0) * diff * 0.25;',
    '  gl_FragColor = vec4(col * uReveal, uReveal);',
    '}'
  ].join('\n');

  var orb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 48),
    new THREE.ShaderMaterial({ uniforms: uniforms, vertexShader: orbVert, fragmentShader: orbFrag, transparent: true })
  );
  group.add(orb);

  /* ---------- Orbit rings ---------- */
  function ring(radius, color, opacity, tiltX, tiltY) {
    var m = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.004, 8, 200),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0, depthWrite: false })
    );
    m.rotation.set(tiltX, tiltY, 0);
    m.userData.opacity = opacity;
    group.add(m);
    return m;
  }
  var rings = [
    ring(1.75, pal.hex('gold', 0xffc58f), 0.45, 1.25, 0.2),
    ring(2.05, pal.hex('ember', 0xff5a2a), 0.3, 1.05, -0.35)
  ];

  // small satellite that rides the outer ring
  var moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 24, 24),
    new THREE.MeshBasicMaterial({ color: pal.hex('gold', 0xffc58f), transparent: true, opacity: 0 })
  );
  rings[0].add(moon);

  /* ---------- Size to the arch ---------- */
  function resize() {
    var w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the orb comfortably inside narrow (portrait) frames
    camera.position.z = w / h < 0.8 ? 6.2 / (w / h / 0.8) : 6.2;
    camera.updateProjectionMatrix();
  }
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host);
  else window.addEventListener('resize', resize);

  /* ---------- Pointer ---------- */
  var tx = 0, ty = 0, mx = 0, my = 0;
  host.addEventListener('pointermove', function (e) {
    var r = host.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  host.addEventListener('pointerleave', function () { tx = ty = 0; });

  /* ---------- Loop ---------- */
  var visible = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { rootMargin: '100px' }).observe(host);
  } else visible = true;

  var api = { uniforms: uniforms, group: group, scrollSpin: 0 };
  var clock = new THREE.Clock();
  renderer.setAnimationLoop(function () {
    var dt = Math.min(clock.getDelta(), 0.05);
    if (!visible) return;
    var speed = reduce ? 0.15 : 1;
    uniforms.uTime.value += dt * speed;
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;

    orb.rotation.y += dt * 0.15 * speed;
    group.rotation.y = mx * 0.35 + api.scrollSpin;
    group.rotation.x = my * 0.25;
    rings[0].rotation.z += dt * 0.25 * speed;
    rings[1].rotation.z -= dt * 0.18 * speed;
    moon.position.set(Math.cos(uniforms.uTime.value * 0.9) * 1.75, Math.sin(uniforms.uTime.value * 0.9) * 1.75, 0);

    var rv = uniforms.uReveal.value;
    rings.forEach(function (r) { r.material.opacity = r.userData.opacity * rv; r.scale.setScalar(0.85 + 0.15 * rv); });
    moon.material.opacity = rv;
    orb.scale.setScalar(0.7 + 0.3 * rv);

    renderer.render(scene, camera);
  });

  window.AuremAboutGL = api;
})();
