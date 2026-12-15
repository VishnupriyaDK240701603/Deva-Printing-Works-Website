import * as THREE from 'three';
import { PALETTE } from './studio.js';

/**
 * Static golden-capped paper roll (bottom-left of paper-ref.jpg).
 * The golden rod & caps stand completely static while a single continuous
 * ivory-white sheet unrolls vertically downward into the printing press.
 */
export function createPaperRollScene() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  const ivoryMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.ivory,
      roughness: 0.85,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );

  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.gold,
      roughness: 0.28,
      metalness: 0.85,
    })
  );

  // Main rolled ivory paper cylinder (rotates in place as paper pays out)
  const rollGeo = track(new THREE.CylinderGeometry(0.32, 0.32, 1.32, 36));
  const rollMesh = new THREE.Mesh(rollGeo, ivoryMat);
  rollMesh.rotation.z = Math.PI / 2;
  group.add(rollMesh);

  // Static stepped antique-gold rod & end-caps
  const collarGeo = track(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 28));
  const capGeo = track(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 28));
  for (const side of [-1, 1]) {
    const collar = new THREE.Mesh(collarGeo, goldMat);
    collar.rotation.z = Math.PI / 2;
    collar.position.x = side * 0.7;
    group.add(collar);

    const cap = new THREE.Mesh(capGeo, goldMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = side * 0.78;
    group.add(cap);
  }

  // Continuous vertical falling paper web anchored at top (y = 0)
  // Unit height = 1, extending from y = 0 down to y = -1 so scaling Y grows downward only.
  const webGeo = track(new THREE.PlaneGeometry(1.16, 1, 8, 24));
  webGeo.translate(0, -0.5, 0);
  const pos = webGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i); // 0 at top -> -1 at bottom
    const t = -y;
    // Gentle forward curve at the bottom tip as it approaches the press feed
    const curveZ = Math.pow(t, 2.2) * 0.34;
    pos.setZ(i, 0.31 + curveZ);
  }
  webGeo.computeVertexNormals();

  const webMesh = new THREE.Mesh(webGeo, ivoryMat);
  group.add(webMesh);

  // Stands completely static above/behind the press back feed
  group.position.set(0, 2.05, -1.38);

  const state = { unrollLength: 0.38 };

  function updateRoll() {
    webMesh.scale.y = state.unrollLength;
  }
  updateRoll();

  function dispose() {
    for (const item of disposables) {
      item.dispose();
    }
  }

  return { group, rollMesh, state, updateRoll, dispose };
}
