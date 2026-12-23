// Le parc en 3D, en WebGL 2 sans bibliothèque.
// Tout est construit avec une seule forme, un cube aux arêtes arrondies, dessinée une fois par boîte (instancing).
// Deux passes : la profondeur vue du soleil (ombres), puis l'image vue de la caméra.
import { calme, genre } from './outils.js';

const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const PALETTES = {
  clair: { haut: '#f6f9f6', bas: '#dfe6e1', reserve: '#0b6148', reserveBas: '#084d39', corps: '#24362e', eteint: '#3c4f46', platre: '#cfd8d2', papier: '#ffffff', actif: '#1fc48c', panne: '#ff4a26', encre: '#173026', encreR: '#dff5ea', ombre: [.05, .16, .11, .30], ciel: .74, soleil: .62 },
  sombre: { haut: '#294439', bas: '#1d3229', reserve: '#0f7a5a', reserveBas: '#0b5d45', corps: '#a9bdb2', eteint: '#5d7368', platre: '#3b5348', papier: '#e8f0eb', actif: '#38e0a6', panne: '#ff5a36', encre: '#d9ebe1', encreR: '#eafaf2', ombre: [0, 0, 0, .55], ciel: .5, soleil: .75 },
};

// Boîtes de chaque appareil : [x, y, z, demi-largeur, demi-hauteur, demi-profondeur, matière]
const FORMES = {
  portable: [[0, .03, .1, .34, .03, .24, 'corps'], [0, .066, .06, .28, .006, .1, 'eteint'], [0, .3, -.15, .34, .25, .025, 'corps'], [0, .3, -.122, .3, .21, .006, 'ecran']],
  ecran: [[0, .02, 0, .18, .02, .13, 'corps'], [0, .15, -.03, .035, .13, .03, 'corps'], [0, .5, 0, .42, .26, .03, 'corps'], [0, .5, .031, .385, .225, .006, 'ecran']],
  fixe: [[0, .36, 0, .17, .36, .33, 'corps'], [0, .58, .331, .11, .012, .006, 'ecran'], [0, .5, .331, .11, .012, .006, 'eteint'], [0, .2, .331, .11, .12, .006, 'eteint']],
  imprimante: [[0, .2, 0, .38, .2, .3, 'corps'], [0, .5, -.16, .24, .14, .012, 'papier'], [0, .1, .36, .24, .012, .1, 'papier'], [.24, .41, .2, .09, .014, .05, 'ecran']],
  telephone: [[0, .04, 0, .15, .04, .13, 'eteint'], [0, .32, 0, .15, .26, .022, 'corps'], [0, .32, .023, .128, .225, .005, 'ecran']],
  serveur: [[0, .52, 0, .3, .52, .32, 'corps'], ...[0, 1, 2, 3, 4].flatMap(i => [[0, .16 + i * .18, .321, .25, .06, .006, 'eteint'], [.17, .16 + i * .18, .33, .05, .014, .006, 'ecran']])],
  autre: [[0, .24, 0, .28, .24, .28, 'corps'], [0, .49, 0, .06, .008, .28, 'ecran']],
};
const HAUTEUR = { portable: .56, ecran: .78, fixe: .74, imprimante: .64, telephone: .6, serveur: 1.06, autre: .5 };
const H_SOCLE = .95;

const VS_BOITE = `#version 300 es
layout(location=0) in vec3 aCoin; layout(location=1) in vec3 aNorm;
layout(location=2) in vec3 iPos; layout(location=3) in vec3 iDemi; layout(location=4) in vec2 iRot; layout(location=5) in vec4 iCol;
uniform mat4 uVue, uSoleil; out vec3 vN, vP; out vec4 vC, vS;
void main(){
  float r=min(iRot.x,min(iDemi.x,min(iDemi.y,iDemi.z)));
  vec3 p=aCoin*(iDemi-r)+aNorm*r; float c=cos(iRot.y), s=sin(iRot.y);
  mat3 R=mat3(c,0.,-s, 0.,1.,0., s,0.,c);
  vP=R*p+iPos; vN=R*aNorm; vC=iCol; vS=uSoleil*vec4(vP,1.); gl_Position=uVue*vec4(vP,1.);
}`;
const OMBRE = `
uniform highp sampler2DShadow uOmbre;
float lumiere(vec4 s,float b){
  vec3 q=s.xyz*.5+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) return 1.;
  float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283, t=0.;
  for(int i=0;i<14;i++){ float k=(float(i)+.5)/14., g=a+float(i)*2.39996; t+=texture(uOmbre,vec3(q.xy+vec2(cos(g),sin(g))*sqrt(k)*.0052,q.z-b)); }
  return t/14.;
}`;
const FS_BOITE = `#version 300 es
precision highp float; in vec3 vN,vP; in vec4 vC,vS; out vec4 o; uniform vec3 uL,uOeil; uniform vec2 uLum;${OMBRE}
void main(){
  vec3 n=normalize(vN); float d=max(dot(n,uL),0.), l=d>0.?lumiere(vS,.002+.008*(1.-d)):0.;
  float h=mix(.62,1.,n.y*.5+.5), ao=mix(.7,1.,smoothstep(0.,.55,vP.y));
  vec3 c=vC.rgb*(uLum.x*h*ao*vec3(.94,1.,.98)+uLum.y*d*l*vec3(1.06,1.,.92));
  c+=pow(max(dot(n,normalize(uL+uOeil)),0.),42.)*.1*l;
  c=mix(c,vC.rgb*1.15,clamp(vC.a,0.,1.));
  o=vec4(pow(c,vec3(1./2.2)),1.);
}`;
const FS_VIDE = `#version 300 es
precision highp float; void main(){}`;
const VS_SOL = `#version 300 es
layout(location=0) in vec2 a; uniform mat4 uVue,uSoleil; out vec4 vS;
void main(){ vec4 p=vec4(a.x,0.,a.y,1.); vS=uSoleil*p; gl_Position=uVue*p; }`;
const FS_SOL = `#version 300 es
precision highp float; in vec4 vS; out vec4 o; uniform vec4 uTeinte;${OMBRE}
void main(){ float a=(1.-lumiere(vS,.001))*uTeinte.a; o=vec4(uTeinte.rgb*a,a); }`;
const VS_TEXTE = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 u; uniform mat4 uVue; out vec2 v; void main(){ v=u; gl_Position=uVue*vec4(p,1.); }`;
const FS_TEXTE = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT; void main(){ o=texture(uT,v); }`;

// ---- Mathématiques : vecteurs et matrices 4x4 rangées par colonnes ----
const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norme = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
/** Projection orthographique : `vers` va de la cible vers l'œil, l et h sont les demi-tailles visibles. */
function ortho(cible, vers, l, h, dx = 0, prof = 60) {
  const z = norme(vers), x = norme(croix([0, 1, 0], z)), y = croix(z, x);
  return { x, y, z, m: new Float32Array([
    x[0] / l, y[0] / h, -z[0] / prof, 0, x[1] / l, y[1] / h, -z[1] / prof, 0, x[2] / l, y[2] / h, -z[2] / prof, 0,
    -scal(x, cible) / l + dx, -scal(y, cible) / h, scal(z, cible) / prof, 1]) };
}

function cubeArrondi(s = 3) {
  const sommets = [], indices = [], n = 2 * s + 2;
  for (let axe = 0; axe < 3; axe++) for (const cote of [-1, 1]) {
    const base = sommets.length / 6;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const f = k => k <= s ? [-1, 1 - k / s] : [1, (k - s - 1) / s];
      const [su, au] = f(i), [sv, av] = f(j), c = [0, 0, 0], v = [0, 0, 0];
      const u = (axe + 1) % 3, w = (axe + 2) % 3;
      c[axe] = cote; c[u] = su; c[w] = sv; v[axe] = cote; v[u] = su * au; v[w] = sv * av;
      sommets.push(...c, ...norme(v));
      if (i < n - 1 && j < n - 1) { const a = base + i * n + j; indices.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
    }
  }
  return { sommets: new Float32Array(sommets), indices: new Uint16Array(indices) };
}

const FLOTS = 12, MAX = 4096;
const SOLEIL = norme([-.5, 1, .62]);

export class Parc {
  /** solo : un seul appareil sur un petit socle, qui tourne lentement (fiche d'un équipement). */
  constructor(canvas, { survol = () => {}, choix = () => {}, deposer, solo = false } = {}) {
    this.canvas = canvas; this.survol = survol; this.choix = choix; this.deposer = deposer; this.solo = solo;
    const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) throw new Error('WebGL 2 indisponible');
    this.socles = new Map(); this.appareils = new Map();
    this.lacet = calme() ? .6 : 1.5; this.lacetV = .6; this.tangage = .56; this.elan = 0;
    this.cible = [0, solo ? 1.02 : .3, 0]; this.zoom = 1; this.decal = null; this.focus = null; this.filtre = null; this.vise = null; this.dessus = null;
    this.naissance = performance.now(); this.palette = PALETTES.clair;
    this.#preparer(); this.#ecouter();
    this.visible = true;
    new IntersectionObserver(([x]) => { this.visible = x.isIntersecting; this.reveiller(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => this.reveiller());
    new ResizeObserver(() => this.reveiller()).observe(canvas);
  }

  #prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return { p, u: new Proxy({}, { get: (c, n) => c[n] ??= gl.getUniformLocation(p, n) }) };
  }

  #preparer() {
    const gl = this.gl;
    this.pBoite = this.#prog(VS_BOITE, FS_BOITE); this.pOmbre = this.#prog(VS_BOITE, FS_VIDE);
    this.pSol = this.#prog(VS_SOL, FS_SOL); this.pTexte = this.#prog(VS_TEXTE, FS_TEXTE);
    const cube = cubeArrondi(); this.nbIndices = cube.indices.length;
    this.vaoBoite = gl.createVertexArray(); gl.bindVertexArray(this.vaoBoite);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, cube.sommets, gl.STATIC_DRAW);
    [0, 1].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, cube.indices, gl.STATIC_DRAW);
    this.donnees = new Float32Array(MAX * FLOTS); this.bufInst = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufInst); gl.bufferData(gl.ARRAY_BUFFER, this.donnees.byteLength, gl.DYNAMIC_DRAW);
    [[2, 3, 0], [3, 3, 12], [4, 2, 24], [5, 4, 32]].forEach(([loc, n, o]) => {
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, FLOTS * 4, o); gl.vertexAttribDivisor(loc, 1);
    });
    this.vaoSol = gl.createVertexArray(); gl.bindVertexArray(this.vaoSol);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-60, -60, 60, -60, -60, 60, 60, 60]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.vaoTexte = gl.createVertexArray(); gl.bindVertexArray(this.vaoTexte);
    this.bufTexte = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufTexte);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    this.tailleO = 2048; this.texO = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.texO);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.tailleO, this.tailleO);
    for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.texO, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.texT = gl.createTexture();
  }

  /** groupes : [{ id, nom, reserve, items: [équipement] }]. Les objets déjà présents glissent vers leur nouvelle place. */
  maj(groupes) {
    const sizes = groupes.map(g => {
      const n = g.items.length, c = Math.max(this.solo ? 1 : 2, Math.ceil(Math.sqrt(n * 1.5))), r = Math.max(1, Math.ceil(n / c));
      return this.solo ? { g, c, r, l: 1.2, p: 1.12 } : { g, c, r, l: c * 1.08 + .5, p: r * 1.12 + .4 };
    });
    const parRang = sizes.length > 6 ? Math.ceil(sizes.length / 2) : 3, rangs = [];
    for (let i = 0; i < sizes.length; i += parRang) rangs.push(sizes.slice(i, i + parRang));
    const ecart = 1.05, profs = rangs.map(r => Math.max(...r.map(s => s.p)));
    let z = -(profs.reduce((a, b) => a + b, 0) + ecart * (rangs.length - 1)) / 2, lMax = 0;
    const pTot = -2 * z, vusS = new Set(), vusA = new Set();
    let ordre = 0;
    rangs.forEach((rang, ri) => {
      const l = rang.reduce((a, s) => a + s.l, 0) + ecart * (rang.length - 1); lMax = Math.max(lMax, l);
      let x = -l / 2;
      rang.forEach(({ g, c, r, l: ls, p }) => {
        const cx = x + ls / 2, cz = z + profs[ri] / 2; x += ls + ecart;
        const neuf = !this.socles.has(g.id);
        const s = this.socles.get(g.id) ?? { x: cx, z: cz, l: ls, p, y: calme() ? 0 : -2.2, vy: 0, retard: ordre * 90 };
        Object.assign(s, { nom: g.nom, reserve: g.reserve, b: { x: cx, z: cz, l: ls, p }, vide: !g.items.length });
        if (neuf) s.ne = performance.now();
        this.socles.set(g.id, s); vusS.add(g.id);
        g.items.forEach((q, i) => {
          const lig = Math.floor(i / c), nb = lig === r - 1 ? g.items.length - lig * c : c;
          const b = { x: cx + (i % c - (nb - 1) / 2) * 1.08, z: cz + (lig - (r - 1) / 2) * 1.12 };
          const a = this.appareils.get(q.id) ?? { ...b, y: calme() ? 0 : 5, vy: 0, e: calme() ? 1 : 0, saut: 0, ne: performance.now(), retard: this.solo ? 120 : this.premier ? 0 : 420 + ordre * 90 + i * 45, tour: ((q.id * 7919) % 100 / 100 - .5) * .34 };
          Object.assign(a, { q, b, genre: genre(q.type) });
          this.appareils.set(q.id, a); vusA.add(q.id);
        });
        ordre++;
      });
      z += profs[ri] + ecart;
    });
    for (const k of this.socles.keys()) if (!vusS.has(k)) this.socles.delete(k);
    for (const k of this.appareils.keys()) if (!vusA.has(k)) this.appareils.delete(k);
    if (this.solo) this.haut = HAUTEUR[genre(groupes[0].items[0].type)];
    this.premier = true; this.rayon = Math.hypot(lMax, pTot) / 2; this.emprise = [lMax, pTot];
    this.#textes(); this.reveiller();
  }

  theme(sombre) { this.palette = sombre ? PALETTES.sombre : PALETTES.clair; if (this.socles.size) this.#textes(); this.reveiller(); }
  /** Rend la main à un appareil déposé : il rejoint sa place. */
  relacher(id) { const a = this.appareils.get(id); if (a) a.porte = null; this.reveiller(); }
  refuser(id) { const a = this.appareils.get(id); if (a) { a.porte = null; a.refus = performance.now(); } this.reveiller(); }
  /** Image fixe d'un appareil, pour les vignettes. */
  photo(genre, sombre, taille = 144) {
    this.palette = sombre ? PALETTES.sombre : PALETTES.clair; this.socles.clear(); this.appareils.clear();
    const a = { q: { etat: 'EN_SERVICE' }, genre, x: 0, y: 0, z: 0, e: 1, saut: 0, ne: -1e9, retard: 0, tour: 0 };
    this.appareils.set(0, a); this.lacet = .62; this.tangage = .42; this.cible = [0, H_SOCLE + HAUTEUR[genre] / 2 - .02, 0];
    this.canvas.width = this.canvas.height = taille; this.rayon = 1; this.decal = 0;
    this.#rendre(performance.now(), taille, taille, { h: genre === 'serveur' ? .68 : .52 });
    return this.canvas.toDataURL('image/png');
  }
  filtrer(etat) { this.filtre = etat; this.reveiller(); }
  viser(id) { this.focus = id ? this.appareils.get(id) : null; this.reveiller(); }

  /** Les noms gravés sur les socles viennent d'un canvas 2D envoyé comme texture. */
  #textes() {
    const gl = this.gl, L = 1024, H = 96, liste = [...this.socles.values()];
    const c = this.atlas ??= document.createElement('canvas'); c.width = L; c.height = H * Math.max(1, liste.length);
    const x = c.getContext('2d'); x.textBaseline = 'middle';
    liste.forEach((s, i) => {
      x.fillStyle = s.reserve ? this.palette.encreR : this.palette.encre;
      let t = 62; do { x.font = `700 ${t}px Outfit, sans-serif`; t -= 2; } while (x.measureText(s.nom).width > L - 20);
      x.fillText(s.nom, 6, H * (i + .52)); s.lt = x.measureText(s.nom).width + 12; s.v0 = i / liste.length; s.v1 = (i + 1) / liste.length;
    });
    gl.bindTexture(gl.TEXTURE_2D, this.texT); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const ani = gl.getExtension('EXT_texture_filter_anisotropic'); if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }

  #ecouter() {
    const c = this.canvas; let prise = null;
    c.addEventListener('pointerdown', ev => { if (this.deposer) this.#pointer(ev); prise = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, bouge: false, touch: ev.pointerType === 'touch' }; if (!prise.touch && this.deposer) prise.objet = this.vise; c.setPointerCapture(ev.pointerId); });
    c.addEventListener('pointermove', ev => {
      if (!prise) { this.#pointer(ev); return; }
      const dx = ev.clientX - prise.x, dy = ev.clientY - prise.y;
      if (!prise.bouge && Math.hypot(ev.clientX - prise.x0, ev.clientY - prise.y0) < 5) return;
      if (!prise.bouge) { prise.bouge = true; this.#survoler(null); c.classList.add('saisi'); }
      if (prise.objet) { this.#porter(prise.objet, ev); return; }
      this.lacetV -= dx * .006; this.elan = -dx * .006;
      if (!prise.touch) this.tangage = Math.min(1.15, Math.max(.3, this.tangage + dy * .004));
      prise.x = ev.clientX; prise.y = ev.clientY; this.reveiller();
    });
    const fin = ev => {
      if (!prise) return;
      if (!prise.bouge && ev.type === 'pointerup') { this.#pointer(ev); const a = this.vise; if (a) this.choix(a.q.id); }
      else if (prise.objet) this.#poser(prise.objet, ev.type === 'pointerup');
      else if (prise.bouge) this.lacetV += this.elan * 9;
      prise = null; c.classList.remove('saisi'); this.reveiller();
    };
    c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
    c.addEventListener('pointerleave', () => { if (!prise) this.#survoler(null); });
  }

  /** L'appareil suit le pointeur dans un plan horizontal au-dessus des socles. */
  #porter(a, ev) {
    const { o, d } = this.#rayon(ev), t = (H_SOCLE + .55 - o[1]) / d[1];
    a.porte = { x: o[0] + d[0] * t, z: o[2] + d[2] * t }; this.dessus = null;
    for (const [id, s] of this.socles) if (Math.abs(a.porte.x - s.x) < s.l / 2 + .3 && Math.abs(a.porte.z - s.z) < s.p / 2 + .3) this.dessus = id;
    this.reveiller();
  }
  #poser(a, valide) {
    const id = this.dessus; this.dessus = null;
    const chez = [...this.socles].find(([, s]) => Math.abs(a.b.x - s.b.x) <= s.b.l / 2 && Math.abs(a.b.z - s.b.z) <= s.b.p / 2)?.[0];
    if (!valide || !id || id === chez) { a.porte = null; return; }
    const s = this.socles.get(id); a.porte = { x: s.x, z: s.z }; this.deposer(a.q, id);
  }

  #rayon(ev) {
    const r = this.canvas.getBoundingClientRect(), { x, y, z, l, h, dx } = this.cam;
    const nx = ((ev.clientX - r.left) / r.width * 2 - 1 - dx) * l, ny = (1 - (ev.clientY - r.top) / r.height * 2) * h;
    return { o: [0, 1, 2].map(i => this.cible[i] + x[i] * nx + y[i] * ny + z[i] * 50), d: z.map(v => -v) };
  }

  #pointer(ev) {
    if (!this.cam) return;
    const { o, d } = this.#rayon(ev);
    let mieux = null, tm = Infinity;
    for (const a of this.appareils.values()) {
      if (a.e < .5) continue;
      const min = [a.x - .42, H_SOCLE + a.y, a.z - .42], max = [a.x + .42, H_SOCLE + a.y + HAUTEUR[a.genre], a.z + .42];
      let t0 = -Infinity, t1 = Infinity;
      for (let i = 0; i < 3; i++) { const p = (min[i] - o[i]) / d[i], q = (max[i] - o[i]) / d[i]; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); }
      if (t0 < t1 && t0 < tm) { tm = t0; mieux = a; }
    }
    this.#survoler(mieux);
  }
  #survoler(a) { if (a === this.vise) return; this.vise = a; this.canvas.style.cursor = a ? 'pointer' : ''; this.survol(a?.q ?? null, a && this.position(a)); this.reveiller(); }

  /** Position à l'écran du dessus d'un appareil, pour y accrocher l'étiquette. */
  position(a) {
    const m = this.cam.m, p = [a.x, H_SOCLE + a.y + HAUTEUR[a.genre] + .12, a.z];
    const X = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], Y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13];
    return { x: (X * .5 + .5) * this.canvas.clientWidth, y: (.5 - Y * .5) * this.canvas.clientHeight };
  }

  reveiller() { if (!this.tourne && this.visible && !document.hidden) { this.tourne = true; this.avant = performance.now(); requestAnimationFrame(t => this.#image(t)); } }

  /** Avance les animations. Renvoie vrai tant que quelque chose bouge. */
  #animer(t, dt) {
    let bouge = false; const doux = calme();
    const vers = (o, k, v, f = 7) => { const d = v - o[k]; if (Math.abs(d) < .0008) { o[k] = v; return; } o[k] = doux ? v : o[k] + d * (1 - Math.exp(-f * dt)); bouge = true; };
    const ressort = (o, but, raideur, frein) => {
      if (doux) { o.y = but; return; }
      o.vy += ((but - o.y) * raideur - o.vy * frein) * dt; o.y += o.vy * dt;
      if (Math.abs(o.vy) > .002 || Math.abs(but - o.y) > .002) bouge = true; else { o.y = but; o.vy = 0; }
    };
    if (this.solo && !doux) { // balancement lent, demi-tour aux deux bouts
      if (this.lacetV >= 1.35) this.sens = -1; else if (this.lacetV <= -.2) this.sens = 1;
      this.lacetV += dt * .32 * (this.sens ?? -1); bouge = true;
    }
    this.lacetV = Math.min(1.35, Math.max(-.2, this.lacetV)); // les écrans restent face à nous
    vers(this, 'lacet', this.lacetV, 3.2);
    const f = this.focus, but = f ? [f.x, H_SOCLE + .35, f.z] : [0, this.solo ? .8 + this.haut * .35 : .3, 0];
    but.forEach((v, i) => vers(this.cible, i, v, 5)); vers(this, 'zoom', f ? .36 : 1, 5);
    // Décalage horizontal : à droite du titre, ou à gauche du volet quand une fiche est ouverte
    const L = this.canvas.clientWidth, d = L <= 900 ? 0 : f ? -500 / L : .3;
    if (this.decal === null) this.decal = d; else vers(this, 'decal', d, 5);
    for (const s of this.socles.values()) {
      if (t - s.ne < s.retard) { bouge = true; continue; }
      ressort(s, 0, 60, 11); for (const k of ['x', 'z', 'l', 'p']) vers(s, k, s.b[k], 6);
    }
    for (const a of this.appareils.values()) {
      if (t - a.ne < a.retard) { bouge = true; continue; }
      const cache = this.filtre && a.q.etat !== this.filtre;
      ressort(a, cache ? -.9 : a.porte ? .55 : a === this.vise && !this.solo ? .16 : 0, 130, 14); vers(a, 'e', cache ? 0 : 1, 9);
      const but = a.porte ?? a.b, v = a.porte ? 16 : 3.4, loin = Math.hypot(but.x - a.x, but.z - a.z); vers(a, 'x', but.x, v); vers(a, 'z', but.z, v);
      a.saut = doux || a.porte ? 0 : Math.min(1.5, loin * .45);
      const r = (t - a.refus) / 420; a.dx = r < 1 && !doux ? Math.sin(r * 22) * .13 * (1 - r) : 0; if (r < 1) bouge = true;
      if (a.q.etat === 'EN_PANNE' && !cache && !doux) bouge = true;
    }
    return bouge;
  }

  #remplir(t) {
    const P = this.palette, C = this.cache?.P === P ? this.cache : (this.cache = { P, c: Object.fromEntries(Object.entries(P).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, lin(v)])) }), c = C.c;
    let n = 0; const D = this.donnees;
    const boite = (x, y, z, l, h, p, r, a, col, em = 0) => { if (n < MAX) D.set([x, y, z, l, h, p, r, a, ...col, em], n++ * FLOTS); };
    for (const s of this.socles.values()) {
      const l = s.l / 2, p = s.p / 2;
      boite(s.x, .09 + s.y, s.z, l + .16, .09, p + .16, .05, 0, this.socles.get(this.dessus) === s ? c.actif : s.reserve ? c.reserveBas : c.bas, this.socles.get(this.dessus) === s ? .8 : 0);
      boite(s.x, .18 + (H_SOCLE - .18) / 2 + s.y, s.z, l, (H_SOCLE - .18) / 2, p, .07, 0, s.reserve ? c.reserve : c.haut);
    }
    const bat = calme() ? .8 : .62 + .38 * Math.sin(t * .0045);
    for (const a of this.appareils.values()) {
      if (a.e < .02 || t - a.ne < a.retard) continue;
      const cs = Math.cos(a.tour), sn = Math.sin(a.tour), e = a.e, y0 = H_SOCLE + a.y + a.saut, et = a.q.etat;
      if (et === 'EN_PANNE') boite(a.x, H_SOCLE + .004, a.z, .47 * e, .008, .47 * e, .01, 0, c.panne, .25 + .6 * bat);
      else if (a === this.focus || (a === this.vise && !a.porte && !this.solo)) boite(a.x, H_SOCLE + .004, a.z, .47, .008, .47, .01, 0, c.actif, .8);
      for (const [x, y, z, l, h, p, m] of FORMES[a.genre]) {
        let col = c[m] ?? c.eteint, em = 0;
        if (et === 'REFORME') col = c.platre;
        else if (m === 'ecran') { if (et === 'EN_SERVICE') { col = c.actif; em = .92; } else col = c.eteint; }
        boite(a.x + (a.dx ?? 0) + (x * cs + z * sn) * e, y0 + y * e, a.z + (-x * sn + z * cs) * e, l * e, h * e, p * e, .022, a.tour, col, em);
      }
    }
    return n;
  }

  #dessinerTextes(vue) {
    const gl = this.gl, v = [];
    for (const s of this.socles.values()) {
      if (performance.now() - s.ne < s.retard) continue;
      const h = .36, l = Math.min(h / 96 * s.lt, Math.max(s.l, s.p) - .2), e = .006, y = .56 + s.y, u1 = s.lt / 1024;
      const face = (o, d, larg) => {
        const k = Math.min(1, (larg - .3) / l); if (k < .6) return; // illisible sur un petit côté
        const L = l * k, hh = h * k, dep = -larg / 2 + .16;
        const pt = (a, b, u, w) => v.push(o[0] + d[0] * a, y + b, o[2] + d[2] * a, u, w);
        const A = [dep, -hh / 2, 0, s.v1], B = [dep + L, -hh / 2, u1, s.v1], C = [dep, hh / 2, 0, s.v0], D = [dep + L, hh / 2, u1, s.v0];
        for (const q of [A, B, C, B, D, C]) pt(...q);
      };
      face([s.x, 0, s.z + s.p / 2 + e], [1, 0, 0], s.l); face([s.x, 0, s.z - s.p / 2 - e], [-1, 0, 0], s.l);
      face([s.x + s.l / 2 + e, 0, s.z], [0, 0, -1], s.p); face([s.x - s.l / 2 - e, 0, s.z], [0, 0, 1], s.p);
    }
    if (!v.length) return;
    gl.useProgram(this.pTexte.p); gl.bindVertexArray(this.vaoTexte); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufTexte);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); gl.uniformMatrix4fv(this.pTexte.u.uVue, false, vue);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.texT); gl.uniform1i(this.pTexte.u.uT, 0);
    gl.drawArrays(gl.TRIANGLES, 0, v.length / 5);
  }

  #image(t) {
    const c = this.canvas, dt = Math.min(.04, (t - this.avant) / 1000); this.avant = t;
    const ratio = Math.min(devicePixelRatio || 1, 2), L = Math.round(c.clientWidth * ratio), H = Math.round(c.clientHeight * ratio);
    if (!L || !H || !this.socles.size) { this.tourne = false; return; }
    if (c.width !== L || c.height !== H) { c.width = L; c.height = H; }
    const bouge = this.#animer(t, dt);
    this.#rendre(t, L, H);
    if (this.vise) this.survol(this.vise.porte ? null : this.vise.q, this.position(this.vise), true);
    if (bouge && this.visible && !document.hidden) requestAnimationFrame(x => this.#image(x)); else this.tourne = false;
  }

  #rendre(t, L, H, photo) {
    const gl = this.gl, c = this.canvas;
    // Cadrage : sur grand écran, le parc se place à droite du titre
    const large = c.clientWidth > 900, part = large ? .66 : .94, asp = L / H, R = this.rayon + .3;
    const h = photo?.h ?? (this.solo ? .75 + this.haut * .45 : Math.max(R / (asp * part), R * Math.sin(this.tangage) + .9) * this.zoom);
    const vers = [Math.sin(this.lacet) * Math.cos(this.tangage), Math.sin(this.tangage), Math.cos(this.lacet) * Math.cos(this.tangage)];
    const l = h * asp, dx = this.decal; this.cam = { ...ortho(this.cible, vers, l, h, dx), l, h, dx };
    const soleil = ortho([0, 0, 0], SOLEIL, R + 1, R + 1, 0, 40);
    const n = this.#remplir(t);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufInst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.donnees, 0, n * FLOTS);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, this.tailleO, this.tailleO); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.pOmbre.p); gl.uniformMatrix4fv(this.pOmbre.u.uVue, false, soleil.m); gl.bindVertexArray(this.vaoBoite);
    gl.drawElementsInstanced(gl.TRIANGLES, this.nbIndices, gl.UNSIGNED_SHORT, 0, n);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, L, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.texO);
    const b = this.pBoite; gl.useProgram(b.p); gl.uniformMatrix4fv(b.u.uVue, false, this.cam.m); gl.uniformMatrix4fv(b.u.uSoleil, false, soleil.m);
    gl.uniform1i(b.u.uOmbre, 0); gl.uniform3fv(b.u.uL, SOLEIL); gl.uniform3fv(b.u.uOeil, this.cam.z); gl.uniform2f(b.u.uLum, this.palette.ciel, this.palette.soleil);
    gl.drawElementsInstanced(gl.TRIANGLES, this.nbIndices, gl.UNSIGNED_SHORT, 0, n);

    if (photo) return;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const s = this.pSol; gl.useProgram(s.p); gl.uniformMatrix4fv(s.u.uVue, false, this.cam.m); gl.uniformMatrix4fv(s.u.uSoleil, false, soleil.m);
    gl.uniform1i(s.u.uOmbre, 0); gl.uniform4fv(s.u.uTeinte, this.palette.ombre); gl.bindVertexArray(this.vaoSol); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.#dessinerTextes(this.cam.m);
  }
}

// ---- Vignettes : chaque type d'appareil photographié une fois par thème ----
const vues = new Map(); let studio;
/** Renvoie l'image du genre, ou null si WebGL est indisponible (l'icône prend alors le relais). */
export function vignette(g) {
  const sombre = document.documentElement.dataset.theme === 'sombre', cle = g + sombre;
  if (studio === null) return null;
  try { studio ??= new Parc(document.createElement('canvas')); if (!vues.has(cle)) vues.set(cle, studio.photo(g, sombre)); return vues.get(cle); }
  catch { studio = null; return null; }
}
