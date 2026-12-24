// Ňufko: Sakura beh – originálna 3D bežecká hra. Svet sa hýbe k hráčovi, hráč stojí na z = 0.
{
const T = THREE, $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LANE = 2.4, TOP = 2.6, JUMP = 13, GRAV = 36, SEG = 30, NSEG = 8;

// ---------- uloženie ----------
const store = { coins: 0, best: 0, own: [0], fit: 0, mute: false };
try { Object.assign(store, JSON.parse(localStorage.getItem('nufko') || '{}')); } catch {}
const save = () => { try { localStorage.setItem('nufko', JSON.stringify(store)); } catch {} };

// ---------- scéna ----------
const small = Math.min(innerWidth, innerHeight) < 600;
const R = new T.WebGLRenderer({ canvas: $('c'), antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2));
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .1, 900);
scene.fog = new T.Fog(0xffd3dc, 45, 165);
const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1.6), sun = new T.DirectionalLight(0xffffff, 2.4);
sun.position.set(14, 26, 10); sun.target.position.set(0, 0, -14);
sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 30, bottom: -26, near: 1, far: 90 });
sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
scene.add(hemi, sun, sun.target);

// Ohyb sveta za horizont, spoločný pre všetky materiály na trati
const bend = { value: new T.Vector2(0, -.0015) };
const mat = (M, o) => {
  const m = new M(o);
  m.onBeforeCompile = s => {
    s.uniforms.uBend = bend;
    s.vertexShader = 'uniform vec2 uBend;\n' + s.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nmvPosition.xy += uBend * mvPosition.z * mvPosition.z;\ngl_Position = projectionMatrix * mvPosition;');
  };
  return m;
};
const SOLID = mat(T.MeshLambertMaterial, { vertexColors: true });
const GLOW = mat(T.MeshBasicMaterial, { vertexColors: true });

// ---------- skladanie tvarov do jednej geometrie ----------
const box = new T.BoxGeometry(1, 1, 1), ball = new T.SphereGeometry(1, 18, 13), blob = new T.IcosahedronGeometry(1, 2);
const cyl = new T.CylinderGeometry(1, 1, 1, 14), cone = new T.ConeGeometry(1, 1, 14), taper = new T.CylinderGeometry(.6, 1, 1, 8);
const O = new T.Object3D();
const p = (g, c, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => {
  O.position.set(x, y, z); O.scale.set(sx, sy, sz); O.rotation.set(rx, ry, rz); O.updateMatrix();
  const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(O.matrix);
  return { q, c: new T.Color(c) };
};
const merge = parts => {
  const n = parts.reduce((s, a) => s + a.q.attributes.position.count, 0);
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
  let i = 0;
  for (const { q, c } of parts) {
    P.set(q.attributes.position.array, i * 3); N.set(q.attributes.normal.array, i * 3);
    for (let k = 0; k < q.attributes.position.count; k++) c.toArray(C, (i + k) * 3);
    i += q.attributes.position.count;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3));
  return g;
};
const mesh = (g, m = SOLID, cast = true) => {
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.castShadow = cast; o.receiveShadow = m === SOLID; return o;
};
const make = (...parts) => mesh(merge(parts));

// ---------- krajina ----------
const PINKS = ['#ffb3cb', '#ff9dbd', '#ffc9d9', '#ff8bb0', '#ffdce6'];
const tree = (x, z, s) => {
  const lean = rnd(-.18, .18), a = [p(taper, '#6b3f3a', x, 1.7 * s, z, .34 * s, 3.4 * s, .34 * s, 0, 0, lean),
    p(taper, '#5c3533', x + .7 * s, 3.3 * s, z, .16 * s, 2 * s, .16 * s, 0, 0, -.8), p(taper, '#5c3533', x - .7 * s, 3.2 * s, z, .16 * s, 2 * s, .16 * s, .2, 0, .8)];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const t = i / n * 6.28 + rnd(0, .5), r = i ? 1.35 * s : 0;
    a.push(p(blob, i ? PINKS[i % 5] : '#ffdce6', x + Math.cos(t) * r, (i ? rnd(3.7, 4.5) : 5.2) * s, z + Math.sin(t) * r, rnd(1.1, 1.5) * s, rnd(.85, 1.1) * s, rnd(1.1, 1.5) * s));
  }
  return a;
};
const lampBase = (x, z) => [p(cyl, '#a7a3ad', x, .15, z, .5, .3, .5), p(cyl, '#bdb8c2', x, .8, z, .2, 1.1, .2), p(box, '#a7a3ad', x, 1.4, z, .9, .16, .9),
  p(box, '#bdb8c2', x, 2, z, .8, .14, .8), p(cone, '#8b8794', x, 2.32, z, .85, .55, .85, 0, .78)];
const bamboo = (x, z) => {
  const a = [];
  for (let i = 0; i < 5; i++) {
    const X = x + rnd(-1, 1), Z = z + rnd(-1, 1), h = rnd(5, 8), l = rnd(-.08, .08);
    a.push(p(cyl, '#7fb65a', X, h / 2, Z, .11, h, .11, 0, 0, l));
    for (let k = 0; k < 4; k++) a.push(p(blob, pick(['#5fa04c', '#86c062']), X + rnd(-.6, .6), h * rnd(.6, 1), Z + rnd(-.6, .6), .75, .16, .3, 0, rnd(0, 3), rnd(-.5, .5)));
  }
  return a;
};
const gate = z => {
  const v = '#d8392b', a = [p(box, v, 0, 7, z, 10.6, .45, .5), p(box, v, 0, 8.6, z, 12.6, .55, .7), p(box, '#4a1736', 0, 9, z, 13.6, .3, 1), p(box, '#f7c548', 0, 7.8, z, .9, 1.2, .3)];
  for (const s of [-1, 1]) a.push(p(cyl, v, s * 4.7, 4.3, z, .38, 8.6, .38), p(cyl, '#4a1736', s * 4.7, .4, z, .52, .8, .52), p(box, '#4a1736', s * 6.8, 9.2, z, 1, .28, 1, 0, 0, s * .3));
  return a;
};
const teahouse = (x, z) => [p(box, '#fff1dd', x, 1.7, z, 5, 3.4, 6), p(box, '#7a4536', x, .2, z, 5.6, .4, 6.6), p(box, '#7a4536', x, 3.3, z, 5.2, .25, 6.2),
  p(cone, '#33605f', x, 4.4, z, 5, 2, 5.4, 0, .785), p(box, '#fff1dd', x, 5.3, z, 2.6, 1.6, 3), p(cone, '#33605f', x, 6.9, z, 2.9, 1.8, 3.1, 0, .785), p(cone, '#f7c548', x, 8.1, z, .2, 1, .2)];

const buildSeg = kind => {
  const a = [], g = [], river = kind === 'bridge', z0 = -SEG / 2;
  const land = (l, z) => { for (const s of [-1, 1]) a.push(p(box, '#9ccf7b', s * 34, -.55, z, 60, 1, l), p(box, '#ffc7d8', s * 5.6, -.5, z, 3.2, 1.02, l), p(box, '#8f8a99', s * 4.1, -.36, z, .5, 1.05, l)); };
  if (river) {
    land(8, -4); land(8, -26);
    a.push(p(box, '#59c3cf', 0, -1.6, z0, 128, .6, 14));
    for (let i = 0; i < 9; i++) g.push(p(box, '#a5e6e8', rnd(-30, 30), -1.28, rnd(-20, -10), rnd(2, 5), .04, .14));
    for (let i = 0; i < 6; i++) g.push(p(ball, pick(['#ff7a3d', '#fff6ea']), pick([-1, 1]) * rnd(6, 13), -1.25, rnd(-20, -10), .3, .1, .8, 0, rnd(-1, 1)));
    for (let i = 0; i < 20; i++) a.push(p(box, i % 2 ? '#b8683f' : '#c67748', 0, -.1, -.75 - i * 1.5, 8, .24, 1.4));
    for (const s of [-1, 1]) { a.push(p(box, '#d8392b', s * 4, 1.2, z0, .2, .2, 16)); for (let i = 0; i < 5; i++) a.push(p(box, '#d8392b', s * 4, .5, -7.5 - i * 3.75, .28, 1.5, .28), p(ball, '#f7c548', s * 4, 1.45, -7.5 - i * 3.75, .22)); }
  } else {
    land(SEG, z0);
    a.push(p(box, '#cdb6b8', 0, -.55, z0, 7.8, 1, SEG));
    for (let i = 0; i < 10; i++) for (let l = -1; l < 2; l++) a.push(p(box, pick(['#ecdcd6', '#e3d0cc', '#f3e6de']), l * LANE, -.04, -1.5 - i * 3, 2.24, .12, 2.84));
    for (let i = 0; i < 14; i++) a.push(p(cyl, pick(PINKS), rnd(-3.8, 3.8), .03, rnd(-29, -1), rnd(.12, .3), .02, rnd(.12, .3)));
  }
  if (kind === 'gate') a.push(...gate(z0));
  for (const s of [-1, 1]) {
    for (let z = -4; z > -SEG; z -= 7.5) {
      if (river && z < -7 && z > -23) continue;
      a.push(...tree(s * rnd(7.6, 9), z + rnd(-1, 1), rnd(.9, 1.25)));
      a.push(...tree(s * rnd(14, 24), z, rnd(1.2, 1.9)));
    }
    if (!river) {
      a.push(...lampBase(s * 5.4, -7), ...lampBase(s * 5.4, -22));
      for (const z of [-7, -22]) g.push(p(box, '#ffe08a', s * 5.4, 1.7, z, .55, .5, .55));
      if (kind === 'bamboo') a.push(...bamboo(s * 11.5, -10), ...bamboo(s * 12, -20), ...bamboo(s * 6.6, -15));
      for (let i = 0; i < 5; i++) a.push(p(blob, pick(['#74b565', '#86c574', '#ff9dbd']), s * rnd(6.4, 13), .2, rnd(-29, -1), rnd(.4, .9), rnd(.35, .7), rnd(.4, .9)));
    }
  }
  if (kind === 'house') { a.push(...teahouse(-13, -15)); g.push(p(box, '#ffe08a', -10.45, 1.8, -13.4, .06, 1.3, 1.6), p(box, '#ffe08a', -10.45, 1.8, -16.6, .06, 1.3, 1.6)); }
  return [merge(a), g.length ? merge(g) : new T.BufferGeometry()];
};
const KINDS = ['plain', 'gate', 'bamboo', 'bridge', 'house', 'plain'], VARS = KINDS.map(buildSeg);
const segs = [];
let segNo = 0;
const dress = s => { const v = VARS[segNo++ % VARS.length]; s.a.geometry = v[0]; s.g.geometry = v[1]; s.g.visible = !!v[1].attributes.position; };
for (let i = 0; i < NSEG; i++) {
  const s = { o: new T.Group(), a: mesh(VARS[0][0]), g: mesh(VARS[0][1], GLOW, false) };
  s.o.add(s.a, s.g); s.o.position.z = SEG - i * SEG; dress(s); scene.add(s.o); segs.push(s);
}

// obloha, slnko a hora
const skyU = { a: { value: new T.Color() }, b: { value: new T.Color() }, n: { value: 0 } };
const sky = new T.Mesh(new T.SphereGeometry(800, 24, 16), new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 v;uniform vec3 a,b;uniform float n;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  void main(){vec3 c=mix(b,a,smoothstep(-.02,.42,v.y));vec2 q=v.xy*70.;float s=step(.985,h(floor(q)))*smoothstep(.35,.05,length(fract(q)-.5));
  gl_FragColor=vec4(c+s*n*smoothstep(.05,.25,v.y),1.);\n#include <colorspace_fragment>\n}`
}));
sky.renderOrder = -2; scene.add(sky);
const far = c => new T.MeshBasicMaterial({ color: c, fog: false });
const disc = new T.Mesh(new T.CircleGeometry(46, 40), far('#fff')); disc.position.set(-120, 130, -640);
const mount = new T.Mesh(new T.ConeGeometry(230, 190, 9, 1, true), far('#fff')); mount.position.set(70, 5, -560);
const cap = new T.Mesh(new T.ConeGeometry(74, 60, 9, 1, true), far('#fff')); cap.position.set(70, 72, -558);
const hills = [-260, -120, 60, 230].map((x, i) => { const m = new T.Mesh(ball, far('#fff')); m.position.set(x, -62, -400 + i * 12); m.scale.set(130, 70 + i % 2 * 18, 40); return m; });
scene.add(disc, mount, cap, ...hills);

// deň -> západ slnka -> noc
const MOODS = [
  { a: '#4fb8dc', b: '#ffe3e4', fog: '#ffdce2', sun: '#fff0d8', si: 2.5, hs: '#e8f4ff', hg: '#f2b8c4', hi: 1.7, disc: '#fffbe6', m: '#8fb7d6', cap: '#ffffff', h: '#f5b3c8', n: 0 },
  { a: '#8a5aa8', b: '#ffb27a', fog: '#ffb99a', sun: '#ffb877', si: 2.6, hs: '#ffd9e6', hg: '#d98a9c', hi: 1.4, disc: '#ff6b4a', m: '#a8608f', cap: '#ffe0c8', h: '#d9688a', n: 0 },
  { a: '#1b1c4f', b: '#7a4b8f', fog: '#5f4482', sun: '#b9c4ff', si: 1.5, hs: '#a9a6ff', hg: '#7a5088', hi: 1.35, disc: '#fff3cf', m: '#3d3a78', cap: '#c9c8f2', h: '#5b3a78', n: 1 }
];
for (const m of MOODS) for (const k in m) if (typeof m[k] === 'string') m[k] = new T.Color(m[k]);
const mood = d => {
  const t = d / 650, i = Math.floor(t) % 3, A = MOODS[i], B = MOODS[(i + 1) % 3], k = clamp((t % 1 - .7) / .3, 0, 1);
  const mix = (c, key) => c.lerpColors(A[key], B[key], k), num = key => A[key] + (B[key] - A[key]) * k;
  mix(skyU.a.value, 'a'); mix(skyU.b.value, 'b'); mix(scene.fog.color, 'fog'); mix(sun.color, 'sun'); mix(hemi.color, 'hs'); mix(hemi.groundColor, 'hg');
  mix(disc.material.color, 'disc'); mix(mount.material.color, 'm'); mix(cap.material.color, 'cap'); hills.forEach(h => mix(h.material.color, 'h'));
  sun.intensity = num('si'); hemi.intensity = num('hi'); skyU.n.value = num('n');
};

// padajúce lupienky
const PET = small ? 130 : 240;
const petals = new T.InstancedMesh(new T.CircleGeometry(.13, 5), mat(T.MeshBasicMaterial, { side: T.DoubleSide }), PET);
petals.frustumCulled = false; scene.add(petals);
const pet = Array.from({ length: PET }, (_, i) => { petals.setColorAt(i, new T.Color(pick(PINKS))); return { x: rnd(-15, 15), y: rnd(0, 13), z: rnd(-45, 8), r: rnd(0, 6), s: rnd(.8, 2) }; });

// ---------- Ňufko ----------
const FITS = [['Indigo', '#2f4aa0', '#fff6ea', 0], ['Mäta', '#2fa58c', '#ffe08a', 150], ['Rumelka', '#d8392b', '#f7c548', 400], ['Zlatý', '#f0a500', '#4a1736', 900]];
const robeM = mat(T.MeshLambertMaterial, {}), trimM = mat(T.MeshLambertMaterial, {});
const wear = i => { robeM.color.set(FITS[i][1]); trimM.color.set(FITS[i][2]); };
wear(store.fit);
const sub = (g, m, x, y, z, s) => { const o = mesh(g, m); o.position.set(x, y, z); if (s) o.scale.set(...s); o.receiveShadow = false; return o; };
const SKIN = '#f7a98f', DARK = '#8a4a3c';
const hero = new T.Group(), body = new T.Group(), head = new T.Group(), limbs = [];
{
  body.add(sub(ball, robeM, 0, .92, 0, [.5, .52, .46]), sub(cyl, trimM, 0, .78, 0, [.51, .13, .47]), sub(ball, trimM, 0, .8, .5, [.17, .13, .09]));
  const tail = new T.Mesh(new T.TorusGeometry(.11, .04, 8, 16, 5), mat(T.MeshLambertMaterial, { color: SKIN })); tail.position.set(0, .6, .52); tail.castShadow = true; tail.frustumCulled = false; body.add(tail);
  const h = make(p(ball, SKIN, 0, .3, 0, .52, .46, .47), p(cyl, '#e98570', 0, .2, -.5, .2, .2, .16, 1.57), p(ball, DARK, -.07, .21, -.6, .035, .055, .02), p(ball, DARK, .07, .21, -.6, .035, .055, .02),
    p(ball, '#fff', -.2, .38, -.4, .11, .13, .07), p(ball, '#fff', .2, .38, -.4, .11, .13, .07), p(ball, '#2a1420', -.19, .38, -.455, .06, .08, .04), p(ball, '#2a1420', .19, .38, -.455, .06, .08, .04),
    p(ball, '#fff', -.17, .41, -.49, .02), p(ball, '#fff', .21, .41, -.49, .02), p(ball, '#ff8a8a', -.36, .2, -.31, .09, .06, .05), p(ball, '#ff8a8a', .36, .2, -.31, .09, .06, .05),
    p(ball, DARK, .26, .42, .27, .2, .16, .16),
    p(cone, '#e3b45c', 0, .78, .04, .72, .4, .72), p(cyl, '#b9832f', 0, .62, .04, .7, .05, .7), p(ball, '#ff8bb0', .34, .76, -.34, .11), p(ball, '#fff3c0', .37, .79, -.41, .05));
  const ears = make(p(cone, SKIN, -.44, .42, -.02, .16, .36, .09, 0, 0, 1.1), p(cone, SKIN, .44, .42, -.02, .16, .36, .09, 0, 0, -1.1));
  head.add(h, ears); head.position.y = 1.28; body.add(head);
  const limb = (x, y, m, len, foot, r) => { const g = new T.Group(); g.position.set(x, y, 0); g.add(sub(ball, m, 0, -len / 2, 0, [r, len * .62, r]), make(p(ball, foot, 0, -len, -.03, r * 1.15, r, r * 1.35))); body.add(g); limbs.push(g); };
  limb(-.22, .55, trimM, .38, DARK, .15); limb(.22, .55, trimM, .38, DARK, .15); limb(-.5, 1.1, robeM, .4, SKIN, .13); limb(.5, 1.1, robeM, .4, SKIN, .13);
}
hero.add(body); scene.add(hero);
const bubble = new T.Mesh(ball, mat(T.MeshBasicMaterial, { color: '#9fefff', transparent: true, opacity: .28, depthWrite: false })); bubble.scale.setScalar(1.25); bubble.position.y = 1; hero.add(bubble);
const kite = make(p(box, '#d8392b', 0, 0, 0, 1.5, .06, 1.5, 0, .785), p(box, '#fff6ea', 0, .02, 0, 1.5, .06, .2, 0, .785), p(box, '#f7c548', 0, -.1, 1.4, .3, .04, 1), p(cyl, '#4a1736', -.3, -.5, 0, .025, 1, .025, 0, 0, -.25), p(cyl, '#4a1736', .3, -.5, 0, .025, 1, .025, 0, 0, .25));
kite.position.y = 3; hero.add(kite);

// Hus, ktorá ho naháňa
const goose = new T.Group(), wings = [];
{
  goose.add(make(p(ball, '#fff', 0, .75, 0, .42, .4, .62), p(cyl, '#fff', 0, 1.3, -.42, .13, .95, .13, -.2), p(ball, '#fff', 0, 1.8, -.55, .23), p(cone, '#ff8a1f', 0, 1.75, -.88, .11, .4, .11, -1.57),
    p(ball, '#2a1420', -.17, 1.86, -.67, .05), p(ball, '#2a1420', .17, 1.86, -.67, .05), p(box, '#2a1420', -.15, 1.97, -.68, .16, .04, .05, 0, 0, -.5), p(box, '#2a1420', .15, 1.97, -.68, .16, .04, .05, 0, 0, .5),
    p(cyl, '#33605f', 0, 1.1, -.36, .19, .14, .19, -.2), p(cyl, '#ff8a1f', -.16, .2, 0, .05, .4, .05), p(cyl, '#ff8a1f', .16, .2, 0, .05, .4, .05), p(cone, '#e8e8f2', 0, .95, .65, .25, .5, .15, 1.2)));
  for (const s of [-1, 1]) { const w = new T.Group(); w.position.set(s * .36, .95, 0); w.add(make(p(ball, '#e8e8f2', s * .4, 0, .1, .5, .08, .34))); goose.add(w); wings.push(w); }
}
scene.add(goose);

// ---------- prekážky (počiatok = predná hrana, telo smeruje do -z) ----------
const wheel = (x, z) => [p(cyl, '#4a2a2a', x, .5, z, .5, .16, .5, 0, 0, 1.57), p(cyl, '#f7c548', x, .5, z, .16, .2, .16, 0, 0, 1.57)];
const wagon = (c, d) => { const a = [p(box, '#7a4536', 0, .65, -4, 1.9, .3, 7.9), p(box, c, 0, 1.55, -4, 1.86, 1.6, 7.7), p(box, d, 0, 2.47, -4, 2.12, .26, 8), p(box, '#fff6ea', 0, 1.6, -.12, 1.3, 1, .1), p(cyl, d, 0, 1.6, -.06, .32, .1, .32, 1.57)];
  for (const s of [-1, 1]) { for (const z of [-1.3, -4, -6.7]) a.push(...wheel(s * .92, z)); for (const z of [-2, -4, -6]) a.push(p(box, '#fff6ea', s * .93, 1.65, z, .06, .8, 1.1)); } return merge(a); };
const TYPES = {
  low: { len: .7, g: [merge([p(cyl, '#8a5140', 0, .62, -.35, .3, 2.1, .3, 0, 0, 1.57), p(cyl, '#f0cfa0', -1.06, .62, -.35, .24, .03, .24, 0, 0, 1.57), p(cyl, '#f0cfa0', 1.06, .62, -.35, .24, .03, .24, 0, 0, 1.57), p(box, '#6b3f3a', -.7, .22, -.35, .2, .5, .6), p(box, '#6b3f3a', .7, .22, -.35, .2, .5, .6), p(blob, '#ff9dbd', .4, .95, -.35, .22), p(blob, '#ffc9d9', .1, .92, -.3, .16)]),
    merge([-.8, -.4, 0, .4, .8].map(x => p(cyl, '#8cc063', x, .5, -.35, .13, 1, .13)).concat([p(cyl, '#5f9446', 0, .7, -.35, .1, 2.1, .1, 0, 0, 1.57), p(cyl, '#5f9446', 0, .3, -.35, .1, 2.1, .1, 0, 0, 1.57)]))] },
  high: { len: .5, g: [merge([p(cyl, '#d8392b', -1.1, 1.7, -.25, .1, 3.4, .1), p(cyl, '#d8392b', 1.1, 1.7, -.25, .1, 3.4, .1), p(box, '#4a1736', 0, 3.3, -.25, 2.7, .2, .35), ...[-.72, 0, .72].map((x, i) => p(box, i % 2 ? '#fff6ea' : '#2f4aa0', x, 2.2, -.25, .7, 2, .08)), ...[-.72, 0, .72].map((x, i) => p(cyl, i % 2 ? '#d8392b' : '#fff6ea', x, 2.2, -.2, .22, .06, .22, 1.57))])] },
  cart: { len: 8, g: [wagon('#2fa58c', '#1d6a63'), wagon('#e8743b', '#8f2f24'), wagon('#5b6fc4', '#2c3672')] },
  ramp: { len: 5, g: [merge([p(box, '#c67748', 0, 1.26, -2.5, 2, .14, 5.64, Math.atan2(TOP, 5)), ...[.6, 1.5, 2.4, 3.3, 4.2].map(d => p(box, '#fff6ea', 0, d * TOP / 5 + .06, -d, 1.7, .08, .14, Math.atan2(TOP, 5))), p(box, '#7a4536', -.8, .9, -3.9, .16, 1.8, .16), p(box, '#7a4536', .8, .9, -3.9, .16, 1.8, .16)])] },
  barrel: { len: 1.3, g: [merge([p(cyl, '#c23b2c', 0, 0, 0, .65, 1.7, .65, 0, 0, 1.57), p(cyl, '#fff1dd', 0, 0, 0, .6, 1.8, .6, 0, 0, 1.57), p(cyl, '#4a1736', -.7, 0, 0, .69, .16, .69, 0, 0, 1.57), p(cyl, '#4a1736', .7, 0, 0, .69, .16, .69, 0, 0, 1.57), ...[0, 1.57, 3.14, 4.71].map(t => p(ball, '#f7c548', 0, Math.sin(t) * .66, Math.cos(t) * .66, .12))])] }
};
const pool = {}; let items = [];
const spawn = (type, lane, z) => {
  const t = TYPES[type], o = (pool[type] ||= []).pop() || mesh(t.g[0]);
  o.geometry = pick(t.g); o.visible = true; o.rotation.set(0, 0, 0); o.position.set(lane * LANE, 0, z); scene.add(o);
  items.push({ type, lane, z, len: t.len, o, hit: false });
};
const retire = i => { scene.remove(i.o); pool[i.type].push(i.o); };

// kvetinové mince
const CN = 260, petalsGold = [0, 1, 2, 3, 4].map(i => p(cyl, '#ffc02e', Math.sin(i * 1.257) * .2, Math.cos(i * 1.257) * .2, 0, .2, .1, .2, 1.57));
const coinM = new T.InstancedMesh(merge([...petalsGold, p(ball, '#fff3c0', 0, 0, 0, .13, .13, .1)]), mat(T.MeshLambertMaterial, { vertexColors: true, emissive: '#7a4300' }), CN);
coinM.frustumCulled = false; coinM.castShadow = true; scene.add(coinM);
let coins = [];
const coin = (lane, y, z) => { if (coins.length < CN) coins.push({ x: lane * LANE, y, z }); };

// bonusy
const BON = {
  magnet: ['Magnet', 9, make(p(box, '#d8392b', -.27, .1, 0, .2, .55, .2), p(box, '#d8392b', .27, .1, 0, .2, .55, .2), p(box, '#d8392b', 0, -.22, 0, .74, .22, .2), p(box, '#fff', -.27, .42, 0, .21, .16, .21), p(box, '#fff', .27, .42, 0, .21, .16, .21))],
  shield: ['Bublina', 14, make(p(ball, '#6fe3f5', 0, 0, 0, .42), p(ball, '#fff', -.15, .18, .32, .1))],
  dbl: ['Skóre ×2', 12, make(p(ball, '#ff8bb0', 0, .13, 0, .3), p(ball, '#fff6ea', 0, -.12, 0, .3), p(ball, '#8cc063', 0, -.36, 0, .3), p(cyl, '#b9832f', 0, -.1, 0, .04, 1.3, .04))],
  kite: ['Šarkan', 6, make(p(box, '#d8392b', 0, .05, 0, .62, .62, .08, 0, 0, .785), p(box, '#f7c548', 0, .05, .02, .62, .1, .1, 0, 0, .785), p(box, '#f7c548', 0, -.6, 0, .1, .45, .05))]
};
let bonus = null;
for (const k in BON) { BON[k][2].visible = false; BON[k][2].scale.setScalar(1.35); scene.add(BON[k][2]); }

// častice
const FXN = 90, fx = Array.from({ length: FXN }, () => ({ t: 0 })), fxM = new T.InstancedMesh(new T.IcosahedronGeometry(.13, 0), mat(T.MeshBasicMaterial, {}), FXN);
fxM.frustumCulled = false; scene.add(fxM); let fxi = 0;
const WHITE = new T.Color('#fff'); for (let i = 0; i < FXN; i++) fxM.setColorAt(i, WHITE);
const burst = (x, y, z, n, col) => { for (let i = 0; i < n; i++) { const f = fx[fxi]; Object.assign(f, { x, y, z, vx: rnd(-4, 4), vy: rnd(1, 7), vz: rnd(-3, 4), t: .6 }); fxM.setColorAt(fxi, new T.Color(pick(col))); fxi = (fxi + 1) % FXN; } fxM.instanceColor.needsUpdate = true; };

// ---------- zvuk ----------
let AC, master, noise, beat = 0, nextT = 0, note = 4;
const audio = () => {
  try {
    if (!AC) { AC = new (window.AudioContext || webkitAudioContext)(); master = AC.createGain(); master.gain.value = store.mute ? 0 : .5; master.connect(AC.destination);
      noise = AC.createBuffer(1, AC.sampleRate * .3, AC.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    AC.resume()?.catch(() => {});
  } catch {}
};
const tone = (f, d, v = .2, type = 'triangle', f2 = f, at = 0) => {
  if (!AC) return; const t = Math.max(AC.currentTime, at), o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d);
};
const hiss = (d, v, freq, at = 0) => { if (!AC) return; const t = Math.max(AC.currentTime, at), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + d); };
const honk = () => { tone(420, .16, .16, 'sawtooth', 300); setTimeout(() => tone(460, .22, .16, 'sawtooth', 280), 170); };
const SCALE = [293.7, 329.6, 392, 440, 493.9, 587.3, 659.3, 784, 880];
// Hudba sa skladá za behu: náhodná prechádzka po pentatonike, basa a bubon
const music = () => {
  if (!AC || AC.state !== 'running') return;
  if (nextT < AC.currentTime) nextT = AC.currentTime + .05;
  while (nextT < AC.currentTime + .15) {
    const b = beat % 16;
    if (b % 4 === 0) tone([147, 110, 123, 98][(beat / 16 | 0) % 4], .4, .2, 'sine', undefined, nextT);
    if (b % 8 === 0) tone(110, .2, .35, 'sine', 45, nextT); if (b % 8 === 4 || b === 14) hiss(.07, .12, 1800, nextT);
    if (b % 2 === 0 ? Math.random() < .8 : Math.random() < .28) { note = clamp(note + pick([-2, -1, -1, 0, 1, 1, 2]), 0, 8); tone(SCALE[note], .32, .085, 'triangle', undefined, nextT); }
    beat++; nextT += .145 - Math.min(.03, G.speed * .0008);
  }
};

// ---------- stav ----------
const G = { mode: 'menu', dist: 0, score: 0, coins: 0, speed: 0, lane: 0, from: 0, x: 0, y: 0, vy: 0, air: false, slide: 0, stumble: 0, safe: 0, bounce: 0, pw: {}, gen: 0, lastSafe: 0, carts: [], rows: 0, nextBon: 6, t: 0, shake: 0, dead: 0, tip: 0 };
const say = (s, ms = 1300) => { const m = $('msg'); m.textContent = s; m.style.opacity = 1; clearTimeout(say.t); say.t = setTimeout(() => m.style.opacity = 0, ms); };
const clear = () => { items.forEach(retire); items = []; coins = []; if (bonus) BON[bonus.k][2].visible = false; bonus = null; };
const reset = () => { clear(); Object.assign(G, { dist: 0, score: 0, coins: 0, speed: 14, lane: 0, from: 0, x: 0, y: 0, vy: 0, air: false, slide: 0, stumble: 2.2, safe: 0, bounce: 0, pw: {}, gen: -38, lastSafe: 0, carts: [], rows: 0, nextBon: 6, shake: 0, dead: 0 }); };

// ---------- generátor trate: v každom rade je vždy aspoň jeden priechodný pruh ----------
const row = () => {
  const z = G.gen, hard = clamp(G.dist / 2200, 0, 1), safe = clamp(G.lastSafe + pick([-1, 0, 1]), -1, 1), carts = [];
  let len = 1;
  for (let l = -1; l < 2; l++) {
    const q = Math.random(); let t = null;
    if (l === safe) t = G.rows < 2 ? null : q < .3 ? 'low' : q < .5 ? 'high' : q < .72 ? 'ramp' : null;
    else t = q < .3 + hard * .25 ? 'cart' : q < .62 + hard * .1 ? 'low' : q < .8 + hard * .08 ? 'high' : q < .8 + hard * .2 && !G.carts.includes(l) ? 'barrel' : null;
    if (t === 'ramp') {
      const n = Math.random() < .4 ? 2 : 1;
      spawn('ramp', l, z); for (let i = 0; i < n; i++) spawn('cart', l, z - 5 - i * 8);
      carts.push(l); len = Math.max(len, 5 + n * 8);
      for (let i = 0; i < 3 + n * 4; i++) coin(l, i < 3 ? 1.2 + i * .85 : TOP + .8, z - 1.2 - i * 1.8);
    } else if (t) { spawn(t, l, z); if (t === 'cart') { carts.push(l); len = Math.max(len, 8); } }
    if (l === safe && t !== 'ramp') for (let i = -3; i < 4; i++) coin(l, t === 'low' ? .9 + 2 * (1 - i * i / 9) : .8, z - .3 - i * (t === 'low' ? G.speed * .1 : 1.7));
  }
  const gap = G.speed * .78 + 7;
  if (--G.nextBon <= 0 && !bonus && !G.pw.kite) { bonus = { k: pick(Object.keys(BON)), x: safe * LANE, z: z - len - gap * .5 }; G.nextBon = 7 + Math.random() * 5 | 0; }
  G.gen = z - len - gap; G.lastSafe = safe; G.carts = carts; G.rows++;
};

// ---------- ovládanie ----------
const act = d => {
  if (G.mode !== 'run') return;
  if (d === 'l' || d === 'r') { const n = clamp(G.lane + (d === 'l' ? -1 : 1), -1, 1); if (n !== G.lane) { G.from = G.lane; G.lane = n; hiss(.12, .12, 900); } }
  if (G.pw.kite) return;
  if (d === 'u' && !G.air) { G.vy = JUMP; G.air = true; G.slide = 0; tone(300, .2, .16, 'triangle', 640); burst(G.x, G.y + .1, 0, 5, ['#ffc9d9', '#fff']); }
  if (d === 'd') { if (G.air) G.vy = -20; G.slide = .68; hiss(.25, .14, 500); }
};
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', Space: 'u', ArrowDown: 'd', KeyS: 'd' };
addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') return G.mode === 'run' ? pause() : G.mode === 'pause' ? resume() : 0;
  if (G.mode === 'run' && KEY[e.code]) { e.preventDefault(); if (!e.repeat) act(KEY[e.code]); }
  else if ((e.code === 'Space' || e.code === 'Enter') && document.activeElement.tagName !== 'BUTTON') { if (G.mode === 'menu' || G.mode === 'over') start(); }
});
let sw = null;
const cv = $('c');
cv.addEventListener('pointerdown', e => { sw = [e.clientX, e.clientY]; });
addEventListener('pointermove', e => { if (!sw) return; const x = e.clientX - sw[0], y = e.clientY - sw[1]; if (Math.hypot(x, y) < 26) return; sw = null; act(Math.abs(x) > Math.abs(y) ? x < 0 ? 'l' : 'r' : y < 0 ? 'u' : 'd'); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => sw = null);

const show = m => { G.mode = m; $('menu').hidden = m !== 'menu'; $('pause').hidden = m !== 'pause'; $('over').hidden = m !== 'over'; $('pbtn').hidden = m !== 'run'; if (document.activeElement) document.activeElement.blur(); };
function start() { audio(); reset(); show('run'); say('Utekaj, hus je za tebou!', 1800); honk(); }
function pause() { show('pause'); }
function resume() { audio(); show('run'); }
const menu = () => { reset(); G.speed = 0; show('menu'); fits(); };
const bank = () => { store.coins += G.coins; G.coins = 0; save(); };
function fits() {
  $('coins').textContent = store.coins; $('score').textContent = 'Rekord ' + store.best;
  $('fits').innerHTML = FITS.map(([n, c, , cost], i) => `<button data-i="${i}" aria-pressed="${store.fit === i}"><b style="background:${c}"></b>${n}<br>${store.own.includes(i) ? store.fit === i ? 'na sebe' : 'obliecť' : cost + ' kvetov'}</button>`).join('');
}
$('fits').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; audio();
  if (!store.own.includes(i)) { if (store.coins < FITS[i][3]) return say('Chýba ti ' + (FITS[i][3] - store.coins) + ' kvetov'); store.coins -= FITS[i][3]; store.own.push(i); }
  store.fit = i; wear(i); save(); fits(); tone(660, .2, .15); burst(0, 1.3, .6, 14, PINKS);
};
$('play').onclick = $('again').onclick = start; $('pbtn').onclick = pause; $('resume').onclick = resume; $('home').onclick = menu;
$('quit').onclick = () => { bank(); menu(); };
const muteUI = () => { $('wave').setAttribute('d', store.mute ? 'M17 9l5 6M22 9l-5 6' : 'M17 8.5a5 5 0 0 1 0 7'); $('mute').setAttribute('aria-pressed', store.mute); };
$('mute').onclick = () => { store.mute = !store.mute; audio(); if (master) master.gain.value = store.mute ? 0 : .5; muteUI(); save(); $('mute').blur(); };
muteUI();
document.addEventListener('visibilitychange', () => { if (document.hidden && G.mode === 'run') pause(); });

// ---------- kolízie ----------
const die = why => {
  G.why = why; G.dead = 1.1; G.mode = 'dying'; $('pbtn').hidden = true; G.shake = calm ? 0 : .5;
  tone(200, .5, .3, 'square', 50); hiss(.3, .3, 300); honk(); burst(G.x, G.y + 1, -.3, 24, ['#fff', ...PINKS]);
};
const finish = () => {
  const s = Math.floor(G.score), rec = s > store.best, c = G.coins; if (rec) store.best = s; bank();
  $('why').textContent = rec ? 'Nový rekord!' : G.why; $('fs').textContent = s;
  $('fd').textContent = `${Math.floor(G.dist)} m, kvety: ${c}. Rekord: ${store.best}`; $('coins').textContent = store.coins; show('over');
};
const smash = i => { i.hit = true; i.o.visible = false; burst(i.lane * LANE, 1, -.5, 20, ['#c67748', '#f7c548', '#fff']); hiss(.25, .3, 500); };
const guard = i => {   // vráti true, ak hráča niečo ochránilo
  if (G.safe > 0) { smash(i); return true; }
  if (G.pw.shield) { delete G.pw.shield; G.safe = .8; smash(i); say('Bublina praskla'); return true; }
  return false;
};
const trip = () => {
  if (G.stumble > 0 && G.dist > 60) return die('Hus ťa dobehla');
  G.stumble = 5; G.bounce = .4; G.shake = calm ? 0 : .25; tone(180, .2, .25, 'square', 90); honk(); say('Pozor, hus!');
};
const collide = step => {
  let floor = 0;
  const over = (i, w) => Math.abs(G.x - i.lane * LANE) < w && i.z > -.35 && i.z - i.len - step < .35;
  for (const i of items) if (!i.hit && over(i, 1.2)) {
    if (i.type === 'ramp') { const h = TOP * clamp(i.z / i.len, 0, 1); if (G.y >= h - 1.3) floor = Math.max(floor, h); }
    if (i.type === 'cart' && G.y >= TOP - .35) floor = Math.max(floor, TOP);
  }
  return [floor, () => {
    for (const i of items) {
      if (i.hit) continue;
      const wide = i.type === 'cart' || i.type === 'ramp';
      if (!over(i, wide ? 1.2 : .95)) continue;
      if (wide) {
        const h = i.type === 'cart' ? TOP : TOP * clamp(i.z / i.len, 0, 1);
        if (G.y >= h - (i.type === 'cart' ? .35 : 1.3) || G.bounce > 0) continue;
        const front = i.z - step <= -.35 && Math.abs(G.x - i.lane * LANE) < .75;
        if (guard(i)) continue;
        if (front) return die('Čelom do vozíka');
        G.lane = Math.round(clamp(G.lane === i.lane ? (G.from === i.lane ? i.lane + (G.x < i.lane * LANE ? -1 : 1) : G.from) : G.lane, -1, 1)); trip(); if (G.mode !== 'run') return;
      } else if (i.type === 'high') { if (G.slide > 0 && G.y < .5 || G.y > 3.1) continue; if (guard(i)) continue; return die('Zamotal si sa do závesu'); }
      else if (G.y < (i.type === 'low' ? .75 : 1.05)) {
        if (guard(i)) continue;
        if (i.type === 'barrel') return die('Zvalcoval ťa bubon');
        i.hit = true; trip(); if (G.mode !== 'run') return;
      }
    }
  }];
};

// ---------- krok hry ----------
const step = dt => {
  G.speed = Math.min(31, 14 + G.dist * .0065);
  const v = G.speed * dt; G.dist += v; G.score += v * (G.pw.dbl ? 2 : 1); G.gen += v;
  for (const k of ['slide', 'stumble', 'safe', 'bounce']) G[k] = Math.max(0, G[k] - dt);
  for (const k in G.pw) if ((G.pw[k] -= dt) <= 0) { delete G.pw[k]; if (k === 'kite') { G.safe = 1.6; G.air = true; G.vy = 0; } }
  while (G.gen > -170) row();
  for (const i of items) { let m = v; if (i.type === 'barrel' && i.z > -55) { m += 5 * dt; } i.z += m; i.o.position.z = i.z; if (i.type === 'barrel') { i.o.position.set(i.lane * LANE, .67, i.z - .65); i.o.rotation.x += (m + 3 * dt) / .67; } }
  items = items.filter(i => i.z - i.len < 12 || (retire(i), false));
  G.x += clamp(G.lane * LANE - G.x, -13 * dt * (1 + G.speed / 40), 13 * dt * (1 + G.speed / 40));

  if (G.pw.kite) { G.y = damp(G.y, 6, 4, dt); G.air = true; G.vy = 0; }
  else {
    const [floor, hits] = collide(v + (5 * dt));
    if (G.air) { G.vy -= GRAV * dt; G.y += G.vy * dt; if (G.y <= floor && G.vy <= 0) { G.y = floor; G.vy = 0; G.air = false; burst(G.x, G.y + .1, 0, 4, ['#ffc9d9']); } }
    else if (floor < G.y - .5) { G.air = true; G.vy = 0; } else G.y = floor;
    hits(); if (G.mode !== 'run') return;
  }
  const hy = G.y + (G.slide > 0 ? .5 : 1);
  coins = coins.filter(c => {
    c.z += v;
    if (G.pw.magnet && c.z > -13 && c.z < 2) { const k = 1 - Math.exp(-11 * dt); c.x += (G.x - c.x) * k; c.y += (hy - c.y) * k; c.z += (0 - c.z) * k; }
    if (Math.abs(c.z) < .7 + v / 2 && Math.abs(c.x - G.x) < .95 && Math.abs(c.y - hy) < 1.15) {
      G.coins++; G.score += G.pw.dbl ? 10 : 5; G.combo = G.t - (G.lastC || 0) < .6 ? Math.min(7, (G.combo || 0) + 1) : 0; G.lastC = G.t;
      tone(SCALE[G.combo] * 2, .13, .1, 'sine'); burst(c.x, c.y, 0, 2, ['#ffc02e', '#fff3c0']); return false;
    }
    return c.z < 9;
  });
  if (bonus) {
    bonus.z += v; const [name, dur, o] = BON[bonus.k]; o.visible = true; o.position.set(bonus.x, 1.3 + Math.sin(G.t * 4) * .15, bonus.z); o.rotation.y = G.t * 2.5;
    const got = Math.abs(bonus.z) < .8 + v && Math.abs(bonus.x - G.x) < 1.1 && G.y < 2.4;
    if (got) {
      G.pw[bonus.k] = dur; say(name + '!'); [523, 659, 784, 1047].forEach((f, i) => AC && tone(f, .2, .14, 'triangle', f, AC.currentTime + i * .07)); burst(G.x, 1.4, 0, 16, ['#fff', '#ffc02e']);
      if (bonus.k === 'kite') { let l = G.lane; for (let z = 22; z < G.speed * 5.6; z += 2.1) { if (Math.random() < .12) l = clamp(l + pick([-1, 1]), -1, 1); coin(l, 7, -z); } }
    }
    if (got || bonus.z > 9) { o.visible = false; bonus = null; }
  }
};

// ---------- vykreslenie ----------
const size = () => { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 68 : 58; cam.updateProjectionMatrix(); };
addEventListener('resize', size); size();
const look = new T.Vector3(0, 1.9, -4); let yaw = Math.PI, gz = 9, uiKey = '';
cam.position.set(0, 2.3, 5.2);
const draw = dt => {
  const run = G.mode === 'run', idle = G.mode === 'menu', dying = G.mode === 'dying' || G.mode === 'over', tall = cam.aspect < 1;
  const adv = run ? G.speed * dt : idle && !calm ? dt * 1.2 : 0;
  for (const s of segs) { s.o.position.z += adv; if (s.o.position.z > SEG * 1.5) { s.o.position.z -= NSEG * SEG; dress(s); } }
  mood(G.dist); bend.value.x = calm ? 0 : Math.sin(G.dist * .006) * .0011;
  // postava
  const ph = G.dist * 1.05, sl = run && G.slide > 0 && !G.pw.kite;
  yaw = damp(yaw, idle ? Math.PI : 0, 9, dt);
  hero.position.set(G.x, G.y, 0); hero.rotation.set(0, yaw - (run ? clamp((G.lane * LANE - G.x) * .28, -.5, .5) : 0), run ? clamp((G.lane * LANE - G.x) * -.12, -.25, .25) : 0);
  body.rotation.x = damp(body.rotation.x, dying ? 1.35 : sl ? 1.25 : G.pw.kite ? -.6 : run ? -.16 : 0, 16, dt);
  body.position.y = damp(body.position.y, sl ? .15 : run && !G.air ? Math.abs(Math.sin(ph)) * .13 : idle ? Math.sin(G.t * 2.4) * .03 : dying ? .3 : 0, 22, dt);
  const sw1 = run ? G.air ? .9 : Math.sin(ph) * 1.05 : idle ? 0 : .5;
  limbs[0].rotation.x = sw1; limbs[1].rotation.x = -sw1; limbs[2].rotation.x = -sw1; limbs[3].rotation.x = sw1;
  limbs[2].rotation.z = G.pw.kite ? -2.6 : -.35; limbs[3].rotation.z = G.pw.kite ? 2.6 : idle ? 2.3 + Math.sin(G.t * 7) * .35 : .35;
  head.rotation.set(run ? .1 : 0, idle ? Math.sin(G.t * .9) * .25 : 0, idle ? Math.sin(G.t * 1.7) * .07 : 0);
  bubble.visible = !!G.pw.shield; kite.visible = !!G.pw.kite; hero.visible = !(run && G.safe > 0 && G.t * 14 % 2 < .7);
  // hus
  gz = damp(gz, dying ? 1.5 : run && G.stumble > 0 ? 2.5 : 10, dying ? 5 : 2.6, dt);
  goose.visible = !idle && gz < 9; goose.position.set(damp(goose.position.x, G.x + (dying ? .9 : .5), 7, dt), Math.abs(Math.sin(G.t * 11)) * .22, gz); goose.rotation.z = Math.sin(G.t * 11) * .12;
  wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (.3 + Math.sin(G.t * 22) * .6));
  // mince, lupienky, častice
  O.scale.setScalar(1);
  coins.forEach((c, i) => { O.position.set(c.x, c.y, c.z); O.rotation.set(0, G.t * 3.2 + c.z * .12, 0); O.updateMatrix(); coinM.setMatrixAt(i, O.matrix); });
  coinM.count = coins.length; coinM.instanceMatrix.needsUpdate = true;
  if (!calm || !pet.set) {
    pet.set = 1;
    pet.forEach((q, i) => {
      q.y -= q.s * dt * .8; q.x += Math.sin(G.t + q.r) * dt * .9; q.z += adv + dt * .4;
      if (q.y < 0) q.y += 13; if (q.z > 8) q.z -= 53;
      O.position.set(q.x, q.y, q.z); O.rotation.set(G.t * q.s + q.r, q.r, G.t * .7); O.updateMatrix(); petals.setMatrixAt(i, O.matrix);
    });
    petals.instanceMatrix.needsUpdate = true;
  }
  fx.forEach((f, i) => { if (f.t > 0) { f.t -= dt; f.vy -= 14 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt + adv * .5; } O.position.set(f.x || 0, f.y || 0, f.z || 0); O.rotation.set(0, 0, 0); O.scale.setScalar(Math.max(0, f.t / .6)); O.updateMatrix(); fxM.setMatrixAt(i, O.matrix); });
  fxM.instanceMatrix.needsUpdate = true;
  // kamera
  const cx = G.x * (tall ? .88 : .62), cy = G.y * .75, k = idle ? 4 : 9;
  cam.position.x = damp(cam.position.x, idle ? 0 : cx, k, dt); cam.position.y = damp(cam.position.y, idle ? 2.1 : 4.7 + cy, idle ? 4 : 6, dt); cam.position.z = damp(cam.position.z, idle ? tall ? 6.6 : 7.6 : tall ? 8.8 : 7.6, 4, dt);
  look.x = damp(look.x, idle ? 0 : cx, k, dt); look.y = damp(look.y, idle ? tall ? .9 : .45 : 1.7 + cy, 6, dt); look.z = damp(look.z, idle ? 0 : -7, 4, dt);
  G.shake = Math.max(0, G.shake - dt); cam.lookAt(look); cam.rotation.z += Math.sin(G.t * 70) * G.shake * .06;
  sky.position.copy(cam.position);
  // HUD
  if (run) {
    const s = Math.floor(G.score); if (s !== G.us) $('score').textContent = G.us = s; if (G.coins !== G.uc) $('coins').textContent = G.uc = G.coins;
  }
  const act = run || G.mode === 'pause' ? Object.keys(G.pw) : [], key = act.join();
  if (key !== uiKey) { uiKey = key; $('pw').innerHTML = act.map(n => `<div>${BON[n][0]}<i></i></div>`).join(''); }
  act.forEach((n, i) => $('pw').children[i].lastChild.style.width = G.pw[n] / BON[n][1] * 100 + '%');
  R.render(scene, cam);
};
let last = 0;
const tick = dt => {
  if (G.mode !== 'pause') {
    G.t += dt;
    if (G.mode === 'run') { step(dt); music(); }
    else if (G.mode === 'dying' && (G.dead -= dt) <= 0) finish();
  }
  draw(G.mode === 'pause' ? 0 : dt);
};
const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.045, (t - last) / 1000 || 0); last = t; tick(dt); };
menu(); requestAnimationFrame(loop);
window.nufko = { G, act, start, step, tick, items: () => items, bonus: k => { bonus = { k, x: G.x, z: -4 }; } };   // na testovanie
}
