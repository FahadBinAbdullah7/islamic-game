import * as THREE from 'three';

/**
 * Dresses the motion-captured mannequin as an Alem: a long cream jubba (punjabi) that
 * falls to the ankles and moves with the legs, white trousers, dark shoes and a white
 * turban over a cap. The face stays plain — no features are drawn.
 *
 * Works on a fresh clone (SkeletonUtils.clone) before it is scaled. Node names have
 * their dots removed by three.js (DEF-upper_arm.L → DEF-upper_armL).
 */
export const OUTFIT = {
  jubba: '#f6f2e8',
  trim: '#d9cdb4',
  trouser: '#f4f1ea',
  skin: '#b98a66',
  shoe: '#3a2c24',
  turban: '#fbfaf6',
  cap: '#ffffff',
};

const col = (hex: string) => new THREE.Color(hex);

/** colour each vertex of the body by the bone that moves it most: skin, sleeves, trousers, shoes */
function paintBody(mesh: THREE.SkinnedMesh) {
  const g = mesh.geometry;
  const idx = g.getAttribute('skinIndex');
  const wt = g.getAttribute('skinWeight');
  if (!idx || !wt) return;
  const bones = mesh.skeleton.bones;
  const skin = col(OUTFIT.skin);
  const shoe = col(OUTFIT.shoe);
  const trouser = col(OUTFIT.trouser);
  const jubba = col(OUTFIT.jubba);
  const colors = new Float32Array(idx.count * 3);
  for (let v = 0; v < idx.count; v++) {
    let best = 0;
    let bw = -1;
    for (let k = 0; k < 4; k++) {
      const w = wt.getComponent(v, k);
      if (w > bw) {
        bw = w;
        best = idx.getComponent(v, k);
      }
    }
    const name = bones[best]?.name ?? '';
    const c = /head|neck/.test(name) || /hand|f_|thumb/.test(name) ? skin : /foot|toe/.test(name) ? shoe : /shin/.test(name) ? trouser : jubba;
    colors[v * 3] = c.r;
    colors[v * 3 + 1] = c.g;
    colors[v * 3 + 2] = c.b;
  }
  // geometry is shared between clones; every clone paints the same colours
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m) => {
    const c = (m as THREE.MeshStandardMaterial).clone();
    c.vertexColors = true;
    c.color.set('#ffffff');
    c.roughness = 0.85;
    c.metalness = 0;
    return c;
  });
  mesh.material = Array.isArray(mesh.material) ? mats : mats[0];
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** the lower jubba: a flared skirt from the waist to the ankles, skinned to hips, thighs and shins */
function addSkirt(body: THREE.SkinnedMesh) {
  const sk = body.skeleton;
  const find = (n: string) => sk.bones.findIndex((b) => b.name === n);
  const B = { hips: find('DEF-hips'), tL: find('DEF-thighL'), tR: find('DEF-thighR'), sL: find('DEF-shinL'), sR: find('DEF-shinR') };
  if (Object.values(B).some((i) => i < 0)) return;

  // measure in the bind pose
  sk.pose();
  body.parent?.updateMatrixWorld(true);
  const wp = (i: number) => sk.bones[i].getWorldPosition(new THREE.Vector3());
  const hips = wp(B.hips);
  const tL = wp(B.tL);
  const tR = wp(B.tR);
  const ankle = wp(B.sL).add(wp(B.sR)).multiplyScalar(0.5); // knees
  const kneeY = ankle.y;
  const footY = Math.max(0.05, kneeY - (tL.y - kneeY) * 0.95);
  const top = hips.y + 0.1;
  const hem = footY + 0.1;
  const halfW = Math.max(0.12, tL.distanceTo(tR) / 2 + 0.07);
  const cx = (tL.x + tR.x) / 2;
  const cz = (tL.z + tR.z) / 2;
  // which way is left in the bind pose (thighs give it)
  const left = new THREE.Vector3().subVectors(tL, tR).setY(0).normalize();
  const fwd = new THREE.Vector3().crossVectors(left, new THREE.Vector3(0, 1, 0)).normalize();

  const ROWS = 14;
  const SEG = 28;
  const pos: number[] = [];
  const sIdx: number[] = [];
  const sWt: number[] = [];
  const inv = new THREE.Matrix4().copy(body.matrixWorld).invert();
  for (let r = 0; r <= ROWS; r++) {
    const t = r / ROWS; // 0 at the waist, 1 at the hem
    const y = top + (hem - top) * t;
    const rx = halfW + 0.06 * t; // a gentle flare
    const rz = halfW * 0.8 + 0.05 * t;
    for (let i = 0; i <= SEG; i++) {
      const a = (i / SEG) * Math.PI * 2;
      const side = Math.cos(a); // +1 left, -1 right
      const p = new THREE.Vector3(cx, y, cz)
        .addScaledVector(left, side * rx)
        .addScaledVector(fwd, Math.sin(a) * rz)
        .applyMatrix4(inv);
      pos.push(p.x, p.y, p.z);
      // waist on the hips; lower down it follows the leg on its side, thigh then shin
      const h = 1 - smooth(0.02, 0.32, t);
      const wl = smooth(-0.45, 0.45, side);
      const k = smooth(0.45, 0.8, t);
      const cand: [number, number][] = [
        [B.hips, h],
        [B.tL, (1 - h) * (1 - k) * wl],
        [B.sL, (1 - h) * k * wl],
        [B.tR, (1 - h) * (1 - k) * (1 - wl)],
        [B.sR, (1 - h) * k * (1 - wl)],
      ];
      cand.sort((x, y2) => y2[1] - x[1]);
      const four = cand.slice(0, 4);
      const sum = four.reduce((q, c) => q + c[1], 0) || 1;
      for (const [bi, w] of four) {
        sIdx.push(bi);
        sWt.push(w / sum);
      }
    }
  }
  const index: number[] = [];
  for (let r = 0; r < ROWS; r++)
    for (let i = 0; i < SEG; i++) {
      const a = r * (SEG + 1) + i;
      const b = a + SEG + 1;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sIdx, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sWt, 4));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const skirt = new THREE.SkinnedMesh(geo, new THREE.MeshStandardMaterial({ color: OUTFIT.jubba, roughness: 0.9, metalness: 0, side: THREE.DoubleSide }));
  skirt.name = 'jubba';
  skirt.frustumCulled = false;
  skirt.position.copy(body.position);
  skirt.quaternion.copy(body.quaternion);
  skirt.scale.copy(body.scale);
  body.parent?.add(skirt);
  skirt.bind(sk, body.bindMatrix);

  // a darker hem band
  const band = new THREE.SkinnedMesh(
    (() => {
      const g2 = geo.clone();
      const keep: number[] = [];
      for (let i = 0; i < SEG; i++) {
        const a = (ROWS - 1) * (SEG + 1) + i;
        const b = a + SEG + 1;
        keep.push(a, b, a + 1, b, b + 1, a + 1);
      }
      g2.setIndex(keep);
      return g2;
    })(),
    new THREE.MeshStandardMaterial({ color: OUTFIT.trim, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }),
  );
  band.frustumCulled = false;
  band.position.copy(body.position);
  band.quaternion.copy(body.quaternion);
  band.scale.copy(body.scale);
  body.parent?.add(band);
  band.bind(sk, body.bindMatrix);
}

/** a white cap wrapped in a turban, on the head bone */
function addTurban(model: THREE.Object3D) {
  const head = model.getObjectByName('DEF-head');
  if (!head) return;
  model.updateMatrixWorld(true);
  const ws = new THREE.Vector3();
  head.getWorldScale(ws);
  const g = new THREE.Group();
  g.scale.set(1 / ws.x, 1 / ws.y, 1 / ws.z);
  const cloth = new THREE.MeshStandardMaterial({ color: OUTFIT.turban, roughness: 0.9 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.112, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: OUTFIT.cap, roughness: 0.75 }));
  cap.position.set(0, 0.235, -0.005);
  cap.scale.set(1, 0.85, 1);
  g.add(cap);
  // three wraps, each a little higher and tilted, like folded cloth
  [0, 1, 2].forEach((k) => {
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.118 - k * 0.016, 0.034, 10, 28), cloth);
    wrap.rotation.x = Math.PI / 2 + (k - 1) * 0.12;
    wrap.rotation.z = (k - 1) * 0.15;
    wrap.position.set(0, 0.19 + k * 0.03, -0.012 - 0.004 * k);
    g.add(wrap);
  });
  // the tail of the turban falling behind the neck
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.015), cloth);
  tail.position.set(0.02, 0.1, -0.13);
  tail.rotation.x = 0.15;
  g.add(tail);
  head.add(g);
}

export function dressAlem(model: THREE.Object3D) {
  const bodies: THREE.SkinnedMesh[] = [];
  model.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isSkinnedMesh) {
      m.frustumCulled = false;
      bodies.push(m);
    }
  });
  bodies.forEach(paintBody);
  if (bodies[0]) addSkirt(bodies[0]);
  addTurban(model);
}
