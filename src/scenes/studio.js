import * as THREE from 'three';

export const PALETTE = {
  void: 0x150f26,
  royalPurple: 0x2a1b4d,
  ivory: 0xefe4cf,
  gold: 0xd4a64a,
  burgundy: 0x6e1a33,
};

/**
 * Applies responsive FOV and screen-stage offset so 3D subjects sit in the
 * right stage on desktop/tablet and in the upper stage on portrait mobile.
 */
export function applyResponsiveCamera(camera, w, h) {
  const aspect = w / h;
  camera.aspect = aspect;
  camera.fov = aspect < 0.75 ? 50 : aspect < 1 ? 44 : 38;

  if (w >= 721) {
    camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
  } else {
    camera.setViewOffset(w, h, 0, h * 0.1, w, h);
  }
  camera.updateProjectionMatrix();
}

/**
 * Creates the persistent Royal Midnight studio environment:
 * background, fog, warm golden key + royal rim lighting, floor, and subtle gold dust.
 */
export function createStudioScene({ isMobile, reducedMotion }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.void);
  scene.fog = new THREE.FogExp2(PALETTE.void, 0.042);

  const camera = new THREE.PerspectiveCamera(
    38,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  applyResponsiveCamera(camera, window.innerWidth, window.innerHeight);
  camera.position.set(1.35, 1.85, 3.35);
  camera.lookAt(0, 1.45, -1.25);

  // Royal Midnight lighting: soft royal fill + warm antique-gold key + burgundy rim
  const ambient = new THREE.HemisphereLight(0x4a3578, PALETTE.void, 1.25);
  scene.add(ambient);

  const goldKey = new THREE.DirectionalLight(PALETTE.gold, 2.5);
  goldKey.position.set(4.5, 6.5, 4.5);
  scene.add(goldKey);

  const purpleRim = new THREE.PointLight(PALETTE.royalPurple, 8, 22);
  purpleRim.position.set(-4.5, 3.0, -3.5);
  scene.add(purpleRim);

  const warmAccent = new THREE.PointLight(PALETTE.gold, 4.5, 14);
  warmAccent.position.set(0, 2.5, 2.8);
  scene.add(warmAccent);

  // Matte studio floor for 3D spatial grounding
  const floorGeo = new THREE.PlaneGeometry(48, 48);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x110b20,
    roughness: 0.92,
    metalness: 0.08,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  scene.add(floor);

  // Studio plinth + single placeholder ivory sheet (replaced/expanded in later milestones)
  const plinthGeo = new THREE.CylinderGeometry(3.2, 3.5, 0.25, 48);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: PALETTE.royalPurple,
    roughness: 0.85,
    metalness: 0.15,
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = -0.125;
  scene.add(plinth);

  const ringGeo = new THREE.RingGeometry(3.15, 3.22, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: PALETTE.gold,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.55,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.01;
  scene.add(ring);

  // Subtle atmospheric gold dust (fewer on mobile)
  const particleCount = isMobile ? 45 : 110;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 1] = Math.random() * 5.5 + 0.2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: PALETTE.gold,
    size: isMobile ? 0.045 : 0.035,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  function update(elapsed) {
    if (!reducedMotion) {
      dust.rotation.y = elapsed * 0.025;
    }
  }

  function dispose() {
    floorGeo.dispose();
    floorMat.dispose();
    plinthGeo.dispose();
    plinthMat.dispose();
    ringGeo.dispose();
    ringMat.dispose();
    dustGeo.dispose();
    dustMat.dispose();
  }

  return { scene, camera, update, dispose };
}
