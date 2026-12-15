import * as THREE from 'three';
import { PALETTE } from './studio.js';

/**
 * Stylized 3D printing press inspired by references/press-ref.jpg,
 * dressed in the Royal Midnight palette (no CMYK).
 */
export function createPressScene() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  // Shared materials
  const frameMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x22163b,
      roughness: 0.7,
      metalness: 0.25,
    })
  );
  const darkIronMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x170e2b,
      roughness: 0.78,
      metalness: 0.3,
    })
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.gold,
      roughness: 0.32,
      metalness: 0.82,
    })
  );
  const burgundyMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.burgundy,
      roughness: 0.55,
      metalness: 0.15,
    })
  );
  const upperRollerMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.royalPurple,
      roughness: 0.5,
      metalness: 0.2,
    })
  );
  const trayPaperMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.ivory,
      roughness: 0.88,
      metalness: 0.02,
    })
  );

  // Base chassis
  const baseGeo = track(new THREE.BoxGeometry(2.3, 0.22, 1.5));
  const base = new THREE.Mesh(baseGeo, darkIronMat);
  base.position.y = 0.19;
  group.add(base);

  // Four corner feet with gold trim pads
  const footGeo = track(new THREE.BoxGeometry(0.42, 0.16, 0.36));
  const footTrimGeo = track(new THREE.BoxGeometry(0.44, 0.04, 0.38));
  const footOffsets = [
    [-0.88, -0.52],
    [0.88, -0.52],
    [-0.88, 0.52],
    [0.88, 0.52],
  ];
  for (const [fx, fz] of footOffsets) {
    const foot = new THREE.Mesh(footGeo, frameMat);
    foot.position.set(fx, 0.08, fz);
    group.add(foot);

    const trim = new THREE.Mesh(footTrimGeo, goldMat);
    trim.position.set(fx, 0.02, fz);
    group.add(trim);
  }

  // Left & Right arched side-frames (extruded silhouette)
  const archShape = new THREE.Shape();
  archShape.moveTo(-0.78, 0);
  archShape.lineTo(0.78, 0);
  archShape.lineTo(0.72, 0.72);
  archShape.absarc(0, 0.72, 0.72, 0, Math.PI, false);
  archShape.lineTo(-0.78, 0);

  const sideGeo = track(
    new THREE.ExtrudeGeometry(archShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    })
  );

  const leftSide = new THREE.Mesh(sideGeo, frameMat);
  leftSide.rotation.y = Math.PI / 2;
  leftSide.position.set(-1.05, 0.26, 0);
  group.add(leftSide);

  const rightSide = new THREE.Mesh(sideGeo, frameMat);
  rightSide.rotation.y = Math.PI / 2;
  rightSide.position.set(0.89, 0.26, 0);
  group.add(rightSide);

  // Top bridge & twin antique-gold pressure knobs
  const bridgeGeo = track(new THREE.BoxGeometry(2.05, 0.14, 0.45));
  const bridge = new THREE.Mesh(bridgeGeo, darkIronMat);
  bridge.position.set(0, 1.56, -0.05);
  group.add(bridge);

  const stemGeo = track(new THREE.CylinderGeometry(0.06, 0.07, 0.2, 20));
  const knobGeo = track(new THREE.CylinderGeometry(0.16, 0.14, 0.1, 28));
  for (const kx of [-0.52, 0.52]) {
    const stem = new THREE.Mesh(stemGeo, goldMat);
    stem.position.set(kx, 1.72, -0.05);
    group.add(stem);

    const knob = new THREE.Mesh(knobGeo, goldMat);
    knob.position.set(kx, 1.85, -0.05);
    group.add(knob);
  }

  // Side brass gear/crank discs & linkage arms (grouped so crank pins visibly orbit)
  const discGeo = track(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 32));
  const smallPinGeo = track(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 24));
  const crankPinGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.11, 16));
  const armGeo = track(new THREE.BoxGeometry(0.08, 0.52, 0.05));
  const cranks = [];

  for (const sideSign of [-1, 1]) {
    const xPos = sideSign * 1.12;
    const crankGroup = new THREE.Group();
    crankGroup.position.set(xPos, 0.92, 0.05);

    const disc = new THREE.Mesh(discGeo, goldMat);
    disc.rotation.z = Math.PI / 2;
    crankGroup.add(disc);

    // Eccentric pin + dark bar so wheel rotation is clearly visible
    const crankPin = new THREE.Mesh(crankPinGeo, darkIronMat);
    crankPin.rotation.z = Math.PI / 2;
    crankPin.position.set(sideSign * 0.02, 0.14, 0);
    crankGroup.add(crankPin);

    group.add(crankGroup);
    cranks.push(crankGroup);

    const pin = new THREE.Mesh(smallPinGeo, goldMat);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(xPos, 0.48, 0.36);
    group.add(pin);

    const arm = new THREE.Mesh(armGeo, frameMat);
    arm.position.set(xPos - sideSign * 0.02, 0.7, 0.2);
    arm.rotation.x = 0.6;
    group.add(arm);
  }

  // Engraved antique-gold printing plate carrier (lowers during Act 03)
  const plateGeo = track(new THREE.BoxGeometry(1.36, 0.05, 0.56));
  const plate = new THREE.Mesh(plateGeo, goldMat);
  plate.position.set(0, 1.38, 0.22);
  group.add(plate);

  // Subtle ink-transfer glow bar at the roller nip
  const nipGlowGeo = track(new THREE.BoxGeometry(1.48, 0.03, 0.06));
  const nipGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.gold,
      emissive: PALETTE.gold,
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0.9,
    })
  );
  const nipGlow = new THREE.Mesh(nipGlowGeo, nipGlowMat);
  nipGlow.position.set(0, 0.89, 0.18);
  group.add(nipGlow);

  // Ink & impression rollers (with axial ribs so rotation is clearly visible)
  const rollerGeo = track(new THREE.CylinderGeometry(0.26, 0.26, 1.76, 32));
  const ribGeo = track(new THREE.BoxGeometry(1.74, 0.022, 0.032));

  function buildRollerGroup(rollerMat, ribMat, y, z) {
    const rGroup = new THREE.Group();
    rGroup.position.set(0, y, z);

    const cylinder = new THREE.Mesh(rollerGeo, rollerMat);
    cylinder.rotation.z = Math.PI / 2;
    rGroup.add(cylinder);

    const ribCount = 6;
    for (let i = 0; i < ribCount; i++) {
      const angle = (i / ribCount) * Math.PI * 2;
      const rib = new THREE.Mesh(ribGeo, ribMat);
      rib.position.set(0, Math.cos(angle) * 0.258, Math.sin(angle) * 0.258);
      rib.rotation.x = -angle;
      rGroup.add(rib);
    }

    group.add(rGroup);
    return rGroup;
  }

  const upperRoller = buildRollerGroup(upperRollerMat, goldMat, 1.12, 0.12);
  const lowerRoller = buildRollerGroup(burgundyMat, darkIronMat, 0.66, 0.22);

  // Brass end-caps on rollers
  const capGeo = track(new THREE.CylinderGeometry(0.14, 0.14, 1.92, 20));
  const upperCap = new THREE.Mesh(capGeo, goldMat);
  upperCap.rotation.z = Math.PI / 2;
  upperCap.position.copy(upperRoller.position);
  group.add(upperCap);

  // Feed tray (front) & Output tray (back) with gold corner trim
  const trayGeo = track(new THREE.BoxGeometry(1.75, 0.06, 0.95));
  const trayTrimGeo = track(new THREE.BoxGeometry(1.79, 0.04, 0.05));
  const stackGeo = track(new THREE.BoxGeometry(1.48, 0.04, 0.78));

  const frontTray = new THREE.Mesh(trayGeo, darkIronMat);
  frontTray.position.set(0, 0.36, 1.05);
  group.add(frontTray);

  const frontTrim = new THREE.Mesh(trayTrimGeo, goldMat);
  frontTrim.position.set(0, 0.39, 1.52);
  group.add(frontTrim);

  const frontPaper = new THREE.Mesh(stackGeo, trayPaperMat);
  frontPaper.position.set(0, 0.41, 1.02);
  group.add(frontPaper);

  const backTray = new THREE.Mesh(trayGeo, darkIronMat);
  backTray.position.set(0, 0.36, -1.05);
  group.add(backTray);

  const backTrim = new THREE.Mesh(trayTrimGeo, goldMat);
  backTrim.position.set(0, 0.39, -1.52);
  group.add(backTrim);

  function dispose() {
    for (const item of disposables) {
      item.dispose();
    }
  }

  return {
    group,
    rollers: { upper: upperRoller, lower: lowerRoller },
    cranks,
    plate,
    nipGlowMat,
    dispose,
  };
}
