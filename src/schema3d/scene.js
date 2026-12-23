// Schéma 3D du logement : la scène three.js (maquette, plan 2D, bulles, vidéo).
// La page React (pages/Schema3D.jsx) garde l'état (pièce, circuit, lot, calques…) et appelle ces fonctions ;
// le modèle et le dessin viennent du moteur (MP.p3Model, MP.P3V).
import THREE from '../moteur/trois.js';
import { M } from '../moteur/index.js';
import * as MP from '../moteur/moteur-pages.js';

const P3V = () => MP.P3V;
const couleur = kind => MP.P3K[kind].c;
let camera = null; // position de la caméra gardée entre deux reconstructions de la maquette

/* ---------- sélection commune 3D / plan : circuits visibles selon le lot, la pièce, le circuit choisi ---------- */
function filtres(sel) {
  const D = P3V().D;
  const lot = sel.lot && sel.lot !== 'all' ? new Set(D.circ.map((c, j) => (MP.p3InLot(c, sel.lot) ? j : -1)).filter(j => j >= 0)) : null;
  const piece = sel.room != null ? P3V().roomCircs(sel.room) : null;
  const elOk = i => !lot || D.els[i].t === 'tab' || !P3V().circOfEl(i).length || P3V().circOfEl(i).some(({ j }) => lot.has(j));
  return { D, lot, piece, elOk };
}

/** Maquette 3D dans « boite ». Renvoie un contrôleur : appliquer(sel), voler(pièce), animer…, fermer(). */
export function creerMaquette(boite, modele, { log, bulles, auClic }) {
  boite.replaceChildren();
  P3V().setM(modele);
  const V = P3V().build(boite, { log, front: true });
  const { renderer, scene, cam, ctl } = V;
  const h = V.home();
  if (camera) { cam.position.fromArray(camera.p); ctl.target.fromArray(camera.t); } else { cam.position.copy(h.p); ctl.target.copy(h.t); }

  const R = { V, raf: 0, fly: null, bubs: [], anim: null, rec: null, sel: {} };
  const ray = new THREE.Raycaster(), mv = new THREE.Vector2();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', ev => { down = [ev.clientX, ev.clientY]; R.fly = null; });
  renderer.domElement.addEventListener('pointerup', ev => {
    if (!down || Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) > 5 || R.anim) return;
    const b = renderer.domElement.getBoundingClientRect();
    mv.set(((ev.clientX - b.left) / b.width) * 2 - 1, -((ev.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(mv, cam);
    const hit = ray.intersectObjects(V.els.filter(o => o.visible), false)[0];
    auClic(hit ? hit.object.userData.el : null);
  });

  const placerBulles = () => {
    if (!bulles || !R.bubs.length) return;
    bulles.style.display = R.anim ? 'none' : '';
    if (R.anim) return;
    const cv = renderer.domElement, W = cv.clientWidth, H = cv.clientHeight, places = [];
    R.bubs.map(b => { const p = b.v.clone().project(cam); return { b, x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, z: p.z, w: b.el.offsetWidth, h: b.el.offsetHeight }; })
      .sort((a, b) => a.y - b.y).forEach(o => {
        if (o.z > 1 || o.x < -50 || o.x > W + 50) { o.b.el.style.visibility = 'hidden'; return; }
        let y = o.y - o.h / 2;
        for (const q of places) if (Math.abs(q.x - o.x) < (q.w + o.w) / 2 + 4 && y < q.y + q.h + 4 && y + o.h > q.y - 4) y = q.y + q.h + 4;
        places.push({ x: o.x, y, w: o.w, h: o.h });
        o.b.el.style.visibility = ''; o.b.el.style.transform = `translate(${Math.round(o.x - o.w / 2)}px,${Math.round(y)}px)`;
      });
  };

  const tick = () => {
    if (R.anim) animFrame(R, modele);
    else {
      if (R.fly) { ctl.target.lerp(R.fly.t, 0.1); cam.position.lerp(R.fly.p, 0.1); if (cam.position.distanceTo(R.fly.p) < 0.03) R.fly = null; }
      ctl.update();
    }
    V.update(); renderer.render(scene, cam);
    if (R.anim) animApres(R);
    if (R.ferme) return;
    placerBulles();
    R.raf = requestAnimationFrame(tick);
    if (!R.anim) camera = { p: cam.position.toArray(), t: ctl.target.toArray() };
  };
  const ro = new ResizeObserver(() => { const w = boite.clientWidth, hh = boite.clientHeight; if (!w || !hh || R.rec) return; renderer.setSize(w, hh); cam.aspect = w / hh; cam.updateProjectionMatrix(); });
  ro.observe(boite);

  const ctrl = {
    /** Visibilité et mise en évidence selon la sélection de la page */
    appliquer(sel) {
      R.sel = sel;
      const { D, lot, piece, elOk } = filtres(sel), hl = sel.hl;
      V.lines.forEach(l => {
        const k = l.userData.kind, j = l.userData.circ;
        l.visible = !sel.off.has(k) && (!lot || lot.has(j));
        l.material.opacity = hl != null ? (hl === j ? 1 : 0.1) : piece ? (piece.has(j) ? 1 : 0.07) : 1;
      });
      V.objs.forEach(o => { if (o.userData.kind) o.visible = !sel.off.has(o.userData.kind); });
      V.els.forEach(m => {
        const i = m.userData.el, e = D.els[i];
        m.visible = elOk(i);
        const dans = hl != null && (D.circ[hl].els.includes(i) || D.circ[hl].from === i);
        m.material.opacity = (piece && e && e.room !== sel.room && !dans) || (hl != null && !dans && e.t !== 'tab') ? 0.3 : 1;
        m.scale.setScalar(dans ? 1.5 : 1);
      });
      V.setLook({ roof: sel.floor ? 'off' : sel.roof || 'off', floor: !!sel.floor, ghost: !!sel.ghost, night: !!sel.night, dark: !!sel.dark });
      ctrl.bulles();
    },
    /** Une bulle par circuit de la pièce choisie (cliquable : data-p3bhl) */
    bulles() {
      if (!bulles) return;
      const sel = R.sel, D = P3V().D, items = [];
      if (sel.room != null) {
        [...P3V().roomCircs(sel.room)].forEach(j => {
          const c = D.circ[j];
          if (sel.off.has(c.kind) || !MP.p3InLot(c, sel.lot)) return;
          const P = c.els.map(i => D.els[i]).filter(e => e.room === sel.room); if (!P.length) return;
          const a = P.reduce((s, e) => [s[0] + e.x / P.length, s[1] + e.y / P.length, s[2] + e.z / P.length], [0, 0, 0]);
          items.push({ a: [a[0], a[1] + 0.3, a[2]], h: `<button type="button" class="bub${sel.hl === j ? ' on' : ''}" data-p3bhl="${j}" style="--c:${couleur(c.kind)}" title="${M.esc(c.name)} — ${M.esc(c.prot)} · ${M.esc(c.cable)}"><i></i>${M.esc(c.name.replace(/ \(\d+ W\)/, ''))}${c.prot !== '—' ? `<small>${M.esc(c.prot.replace('Disj. ', ''))}</small>` : ''}</button>` });
        });
      }
      bulles.innerHTML = items.map(x => x.h).join('');
      R.bubs = [...bulles.children].map((el, k) => ({ el, v: new THREE.Vector3(...items[k].a) }));
    },
    /** Caméra vers une pièce (ou vue d'ensemble) */
    voler(piece) { const v = piece ? V.roomView(piece) : V.home(); R.fly = { p: v.p, t: v.t }; },
    animer(options) { animDebut(R, modele, boite, options); },
    arreter(silencieux) { animFin(R, boite, silencieux); },
    get anime() { return !!R.anim; },
    fermer() {
      animFin(R, boite, true);
      R.ferme = true; cancelAnimationFrame(R.raf); ro.disconnect(); renderer.dispose();
      if (bulles) bulles.innerHTML = '';
    }
  };
  R.reappliquer = () => ctrl.appliquer(R.sel);
  tick();
  return ctrl;
}

/* ---------- plan 2D coté ---------- */
export function creerPlan(boite, modele, { auClicEl, auClicFil, auClicPiece }) {
  P3V().setM(modele);
  boite.innerHTML = `<div class="p3plan">${P3V().planSVG()}</div><div class="p3plan-leg">${P3V().legendSVG()}</div>`;
  const svg = boite.querySelector('#plan');
  const clic = ev => {
    const g = ev.target.closest('.sym'); if (g) { auClicEl(+g.dataset.el); return; }
    const w = ev.target.closest('.wire'); if (w) { auClicFil(+w.dataset.c); return; }
    const r = ev.target.closest('[data-room]'); if (r) auClicPiece(r.dataset.room);
  };
  svg?.addEventListener('click', clic);
  return {
    appliquer(sel) {
      if (!svg) return;
      const { D, lot, piece, elOk } = filtres(sel), hl = sel.hl, kinds = P3V().ELKIND;
      svg.querySelectorAll('.wire').forEach(p => {
        const j = +p.dataset.c;
        p.style.display = sel.off.has(p.dataset.k) || (lot && !lot.has(j)) ? 'none' : '';
        p.classList.toggle('dim', hl != null ? hl !== j : !!piece && !piece.has(j)); p.classList.toggle('on', hl === j);
      });
      const els = hl != null ? new Set([...D.circ[hl].els, D.circ[hl].from].filter(x => x != null)) : null;
      svg.querySelectorAll('.sym').forEach(g => {
        const i = +g.dataset.el, e = D.els[i];
        g.classList.toggle('dim', els ? !els.has(i) : !!piece && e.room !== sel.room); g.classList.toggle('on', !!els && els.has(i));
        g.style.display = sel.off.has(kinds[i]) || !elOk(i) ? 'none' : '';
      });
      svg.querySelectorAll('.room').forEach(r => r.classList.toggle('sel', r.dataset.room === sel.room));
    },
    voler() {},
    fermer() { svg?.removeEventListener('click', clic); boite.replaceChildren(); }
  };
}

/* ---------- vidéo : visite animée, tracé réseau par réseau, enregistrement ---------- */
export const SCENARIOS = [['full', 'Visite complète', 'Tour du logement puis chaque réseau tracé depuis le tableau'], ['tour', 'Tour du logement', 'Rotation autour de l\'installation complète'], ['circ', 'Circuit sélectionné', 'Le circuit choisi dans le tableau, tracé pas à pas']];
export const peutEnregistrer = () => typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;

function resume(liste) {
  const pr = {}; liste.forEach(c => { if (c.prot && c.prot !== '—') pr[c.prot] = (pr[c.prot] || 0) + 1; });
  const L = liste.reduce((k, c) => k + (c.len || 0), 0), cab = [...new Set(liste.map(c => c.cable.split(' (')[0].split(' —')[0]))].slice(0, 2).join(', ');
  return { L, txt: [`${liste.length} circuit${liste.length > 1 ? 's' : ''}`, Object.entries(pr).slice(0, 3).map(([k, v]) => `${v} × ${k}`).join(' + '), cab, `≈ ${L} m`].filter(Boolean).join(' · ') };
}
/** Étapes de la vidéo (titre, sous-titre, couleur, durée) */
export function etapes(modele, logement, mode, hl) {
  const surface = Math.round(modele.rooms.reduce((k, r) => k + r.area, 0)), tot = resume(modele.circ);
  if (mode === 'tour') return [{ d: 14, title: `Installation complète · ${modele.rooms.length} pièces · ${surface} m²`, sub: `${modele.circ.length} circuits · ≈ ${tot.L} m de câbles et liaisons`, c: '#4f46e5', show: 'all' }];
  if (mode === 'circ' && modele.circ[hl]) {
    const c = modele.circ[hl];
    return [{ d: 7, title: c.name, sub: [c.prot !== '—' ? c.prot : '', c.cable, `${c.els.length} élément${c.els.length > 1 ? 's' : ''}`, `≈ ${c.len} m`].filter(Boolean).join(' · '), c: couleur(c.kind), show: 'circ', circ: hl }];
  }
  const kinds = Object.keys(MP.P3K).filter(k => modele.circ.some(c => c.kind === k));
  return [
    { d: 4, title: `${logement === 'appart' ? 'Appartement' : 'Maison'} · ${modele.rooms.length} pièces · ${surface} m²`, sub: 'Schéma de principe de l\'installation selon la NF C 15-100', c: '#4f46e5', show: 'none' },
    ...kinds.map((k, ki) => ({ d: 4.5, title: MP.P3K[k].n, sub: resume(modele.circ.filter(c => c.kind === k)).txt, c: MP.P3K[k].c, show: 'kind', kind: k, ki, kinds })),
    { d: 5, title: 'Installation complète', sub: `${modele.circ.length} circuits · ≈ ${tot.L} m de câbles et liaisons · métrés indicatifs`, c: '#4f46e5', show: 'all' }
  ];
}

function progression(l, f) {
  f = Math.max(0, Math.min(1, f));
  if (l.isMesh) { const g = l.geometry, n = g.index ? g.index.count : g.attributes.position.count; g.setDrawRange(0, f >= 1 ? Infinity : Math.floor(n * f / 3) * 3); return; }
  const o = l.userData.orig, cum = l.userData.cum; if (!o) return;
  const a = l.geometry.attributes.position, arr = a.array, T = cum[cum.length - 1] * f;
  for (let k = 0; k < cum.length; k++) {
    if (cum[k] <= T) { arr[3 * k] = o[3 * k]; arr[3 * k + 1] = o[3 * k + 1]; arr[3 * k + 2] = o[3 * k + 2]; }
    else { const k0 = k - 1, s = (T - cum[k0]) / ((cum[k] - cum[k0]) || 1); for (let m = k; m < cum.length; m++) for (let j = 0; j < 3; j++) arr[3 * m + j] = o[3 * k0 + j] + (o[3 * k + j] - o[3 * k0 + j]) * s; break; }
  }
  a.needsUpdate = true;
}

function animDebut(R, modele, boite, { steps, mode, enregistrer, surEtape, surProgres, surFin, surVideo }) {
  if (R.anim) return;
  const V = R.V; let acc = 0; steps.forEach(s => { s.t0 = acc; acc += s.d; });
  R.save = { p: V.cam.position.toArray(), t: V.ctl.target.toArray() }; V.ctl.enabled = false;
  let tg = new THREE.Vector3(V.cx, 0.8, V.cz), rad = V.span * 0.84 + 2.8, hy = V.span * 0.56 + 2.3;
  if (steps[0].show === 'circ') {
    const c = modele.circ[steps[0].circ], xs = c.pts.map(p => p[0]), zs = c.pts.map(p => p[2]);
    const ex = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs));
    tg.set((Math.max(...xs) + Math.min(...xs)) / 2, 1, (Math.max(...zs) + Math.min(...zs)) / 2); rad = Math.max(5, ex * 1.1 + 2.5); hy = rad * 0.75;
  }
  R.anim = { steps, total: acc, t0: performance.now(), tg, rad, hy, a0: Math.atan2(R.save.p[0] - V.cx, R.save.p[2] - V.cz), turn: mode === 'tour' ? Math.PI * 2 : steps[0].show === 'circ' ? Math.PI * 0.5 : Math.PI * 1.25, last: -1, surEtape, surProgres, surFin };
  if (enregistrer) {
    const r = V.renderer;
    boite.classList.add('rec'); R.rec = { pr: r.getPixelRatio(), dur: acc }; r.setPixelRatio(1); r.setSize(1280, 720, false); V.cam.aspect = 1280 / 720; V.cam.updateProjectionMatrix();
    const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; R.rec.ctx = cv.getContext('2d');
    const mt = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => { try { return MediaRecorder.isTypeSupported(t); } catch { return false; } }) || '';
    R.rec.mime = mt; R.rec.ext = mt.includes('mp4') ? 'mp4' : 'webm'; R.rec.chunks = [];
    try {
      const mr = new MediaRecorder(cv.captureStream(30), mt ? { mimeType: mt, videoBitsPerSecond: 6e6 } : { videoBitsPerSecond: 6e6 });
      const rc = R.rec; R.rec.mr = mr;
      mr.ondataavailable = e => { if (e.data && e.data.size) rc.chunks.push(e.data); };
      mr.onstop = () => { if (rc.cancel) return; if (!rc.chunks.length) { surVideo({ erreur: 'Aucune image enregistrée : réessaie en gardant l\'onglet visible.' }); return; } surVideo({ blob: new Blob(rc.chunks, { type: rc.mime || 'video/webm' }), ext: rc.ext, dur: rc.dur }); };
      mr.start(500);
    } catch (e) {
      boite.classList.remove('rec'); r.setPixelRatio(R.rec.pr); R.rec = null; R.anim = null; V.ctl.enabled = true;
      surVideo({ erreur: 'Enregistrement impossible dans ce navigateur : ' + e.message });
    }
  }
}

function animFrame(R) {
  const V = R.V, A = R.anim, t = Math.min(A.total, (performance.now() - A.t0) / 1000), u = t / A.total;
  const ease = x => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const a = A.a0 + A.turn * ease(u), r = A.rad * (1 - 0.12 * Math.sin(Math.PI * u)), y = A.hy * (1 + 0.15 * Math.cos(Math.PI * 2 * u));
  V.cam.position.set(A.tg.x + Math.sin(a) * r, y, A.tg.z + Math.cos(a) * r); V.cam.lookAt(A.tg);
  let si = A.steps.findIndex(s => t < s.t0 + s.d); if (si < 0) si = A.steps.length - 1;
  const S = A.steps[si], f = Math.min(1, (t - S.t0) / (S.d * 0.7));
  V.lines.forEach(l => {
    const k = l.userData.kind, i = l.userData.circ; let vis = true, op = 1, pr = 1;
    if (S.show === 'none') vis = false;
    else if (S.show === 'kind') { const ki = S.kinds.indexOf(k); if (ki > S.ki) vis = false; else if (ki < S.ki) op = 0.28; else pr = f; }
    else if (S.show === 'circ') { if (i === S.circ) pr = f; else op = 0.08; }
    l.visible = vis; l.material.opacity = op; progression(l, pr);
  });
  if (si !== A.last) { A.last = si; A.surEtape({ ...S, n: A.steps.length > 1 ? `${si + 1} / ${A.steps.length}` : '' }); }
  A.S = S; A.si = si; A.surProgres(u);
  if (t >= A.total) A.end = true;
}

function animApres(R) {
  const A = R.anim;
  if (R.rec && R.rec.ctx) {
    const k = R.rec.ctx, S = A.S;
    k.drawImage(R.V.renderer.domElement, 0, 0, 1280, 720);
    const g = k.createLinearGradient(0, 600, 0, 720); g.addColorStop(0, 'rgba(17,24,39,0)'); g.addColorStop(1, 'rgba(17,24,39,.82)'); k.fillStyle = g; k.fillRect(0, 560, 1280, 160);
    k.fillStyle = S.c; k.fillRect(40, 624, 8, 62); k.fillStyle = '#fff'; k.textBaseline = 'alphabetic'; k.font = '700 34px Inter,system-ui,sans-serif'; k.fillText(S.title, 64, 654);
    k.font = '400 21px Inter,system-ui,sans-serif'; k.globalAlpha = 0.9; k.fillText(S.sub.length > 110 ? S.sub.slice(0, 108) + '…' : S.sub, 64, 684); k.globalAlpha = 1;
    k.fillStyle = 'rgba(17,24,39,.7)'; const lab = 'Assistant technique comptoir'; k.font = '600 17px Inter,system-ui,sans-serif';
    const w = k.measureText(lab).width + 28; k.beginPath(); if (k.roundRect) k.roundRect(24, 22, w, 34, 17); else k.rect(24, 22, w, 34); k.fill(); k.fillStyle = '#fff'; k.fillText(lab, 38, 45);
    if (A.steps.length > 1) { k.font = '600 16px Inter,system-ui,sans-serif'; k.textAlign = 'right'; k.fillText(`${A.si + 1} / ${A.steps.length}`, 1250, 690); k.textAlign = 'left'; }
    k.fillStyle = 'rgba(255,255,255,.25)'; k.fillRect(0, 716, 1280, 4); k.fillStyle = S.c; k.fillRect(0, 716, 1280 * Math.min(1, (performance.now() - A.t0) / 1000 / A.total), 4);
  }
  if (A.end) animFin(R, null, false);
}

function animFin(R, boite, silencieux) {
  if (!R.anim) return;
  const A = R.anim, V = R.V; R.anim = null;
  V.lines.forEach(l => progression(l, 1));
  if (R.save) { V.cam.position.fromArray(R.save.p); V.ctl.target.fromArray(R.save.t); }
  V.ctl.enabled = true;
  const rec = R.rec;
  if (rec) {
    R.rec = null;
    if (silencieux) rec.cancel = true;
    else rec.dur = Math.min(rec.dur, (performance.now() - A.t0) / 1000);
    try { if (rec.mr && rec.mr.state !== 'inactive') rec.mr.stop(); } catch { /* déjà arrêté */ }
    const b = boite || V.renderer.domElement.parentElement;
    b?.classList.remove('rec'); V.renderer.setPixelRatio(rec.pr);
    const w = b ? b.clientWidth : 900, h = b ? b.clientHeight : 560;
    if (w && h) { V.renderer.setSize(w, h); V.cam.aspect = w / h; V.cam.updateProjectionMatrix(); }
  }
  R.reappliquer?.(); // remet la sélection de la page
  if (!silencieux) A.surFin(!!rec);
}

/** Oublie la position de caméra (nouveau logement) */
export const oublierCamera = () => { camera = null; };
