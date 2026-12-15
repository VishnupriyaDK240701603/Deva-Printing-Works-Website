import * as THREE from 'three';
import { PALETTE } from './studio.js';

function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

/**
 * Printed product varieties (visiting cards, tri-fold brochure, invitation + envelope,
 * roll-up flex banner, letterpad, billbook) inspired by references/products-ref.jpg,
 * and kraft shipping box inspired by references/box-ref.jpg — branded with /logo.jpg.
 */
export function createProductsScene() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  // Load Deva Printing Works brand logo for cards, seals, and box sticker
  const logoTex = track(new THREE.TextureLoader().load('/logo.jpg'));
  logoTex.colorSpace = THREE.SRGBColorSpace;
  logoTex.anisotropy = 4;

  const logoMat = track(
    new THREE.MeshStandardMaterial({
      map: logoTex,
      roughness: 0.45,
      metalness: 0.25,
    })
  );

  const ivoryMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.ivory,
      roughness: 0.82,
      metalness: 0.03,
    })
  );
  const purpleMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.royalPurple,
      roughness: 0.62,
      metalness: 0.14,
    })
  );
  const burgundyMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.burgundy,
      roughness: 0.6,
      metalness: 0.12,
    })
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: PALETTE.gold,
      roughness: 0.3,
      metalness: 0.85,
    })
  );

  // Helper: procedural CanvasTexture for sweeping Royal Midnight curves
  function makeArtTexture(drawFn, w = 256, h = 256) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return track(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.78,
        metalness: 0.05,
      })
    );
  }

  // Helper: circular gold-rimmed Deva logo seal/sticker
  function makeLogoSeal(radius = 0.055) {
    const seal = new THREE.Group();
    const rim = new THREE.Mesh(
      track(new THREE.CylinderGeometry(radius, radius, 0.012, 28)),
      goldMat
    );
    rim.rotation.x = Math.PI / 2;
    const disc = new THREE.Mesh(
      track(new THREE.CircleGeometry(radius * 0.86, 28)),
      logoMat
    );
    disc.position.z = 0.007;
    seal.add(rim, disc);
    return seal;
  }

  // Helper: rounded extruded card/panel with planar UVs
  function makeRoundedCard(w, h, depth, radius, mat) {
    const geo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(w, h, radius), {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 2,
      })
    );
    geo.center();
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
    }
    uv.needsUpdate = true;
    return new THREE.Mesh(geo, [mat, ivoryMat]);
  }

  // 1. Visiting Cards (pair of thick rounded cards with sweeping curves + Deva seal)
  const cardsGroup = new THREE.Group();
  const vcDarkMat = makeArtTexture((ctx, w, h) => {
    ctx.fillStyle = '#EFE4CF';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2A1B4D';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.78, 0);
    ctx.bezierCurveTo(w * 0.55, h * 0.4, w * 0.6, h * 0.8, w * 0.35, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#D4A64A';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(w * 0.78, 0);
    ctx.bezierCurveTo(w * 0.55, h * 0.4, w * 0.6, h * 0.8, w * 0.35, h);
    ctx.stroke();
  }, 320, 190);

  const vcLightMat = makeArtTexture((ctx, w, h) => {
    ctx.fillStyle = '#EFE4CF';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#6E1A33';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.45);
    ctx.quadraticCurveTo(w * 0.35, h * 0.78, w * 0.65, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(42,27,77,0.35)';
    ctx.fillRect(w * 0.5, h * 0.38, w * 0.36, 8);
    ctx.fillRect(w * 0.5, h * 0.52, w * 0.28, 8);
  }, 320, 190);

  const vcTop = makeRoundedCard(0.62, 0.36, 0.02, 0.03, vcDarkMat);
  vcTop.position.set(0, 0.14, 0);
  const vcTopSeal = makeLogoSeal(0.052);
  vcTopSeal.position.set(-0.16, 0.17, 0.014);

  const vcBot = makeRoundedCard(0.62, 0.36, 0.02, 0.03, vcLightMat);
  vcBot.position.set(0.05, -0.14, 0.04);
  const vcBotSeal = makeLogoSeal(0.052);
  vcBotSeal.position.set(-0.1, -0.11, 0.054);

  cardsGroup.add(vcTop, vcTopSeal, vcBot, vcBotSeal);

  // 2. Tri-Fold Brochure (royal purple, ivory, burgundy panels + Deva seal)
  const brochureGroup = new THREE.Group();
  const panelGeo = track(new THREE.BoxGeometry(0.26, 0.5, 0.014));
  const broLeft = new THREE.Mesh(panelGeo, purpleMat);
  broLeft.position.set(-0.23, 0, 0.05);
  broLeft.rotation.y = 0.4;
  const broSeal = makeLogoSeal(0.045);
  broSeal.position.set(-0.24, 0.1, 0.062);
  broSeal.rotation.y = 0.4;

  const broMidMat = makeArtTexture((ctx, w, h) => {
    ctx.fillStyle = '#EFE4CF';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#D4A64A';
    ctx.fillRect(36, 42, w - 72, h * 0.36);
    ctx.fillStyle = 'rgba(42,27,77,0.35)';
    ctx.fillRect(36, h * 0.54, w - 72, 10);
    ctx.fillRect(36, h * 0.62, w - 92, 10);
    ctx.fillRect(36, h * 0.7, w - 108, 10);
  }, 200, 360);
  const broMid = new THREE.Mesh(panelGeo, broMidMat);
  const broRight = new THREE.Mesh(panelGeo, burgundyMat);
  broRight.position.set(0.23, 0, 0.05);
  broRight.rotation.y = -0.4;
  brochureGroup.add(broLeft, broSeal, broMid, broRight);

  // 3. Invitation + Royal Purple Envelope (with gold arch & Deva wax seal)
  const inviteGroup = new THREE.Group();
  const invMat = makeArtTexture((ctx, w, h) => {
    ctx.fillStyle = '#EFE4CF';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#D4A64A';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    // Corner botanical wave
    ctx.fillStyle = '#6E1A33';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.68);
    ctx.quadraticCurveTo(w * 0.45, h * 0.85, w * 0.55, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(42,27,77,0.3)';
    ctx.fillRect(54, h * 0.44, w - 108, 8);
    ctx.fillRect(66, h * 0.52, w - 132, 8);
  }, 240, 320);

  const envMesh = makeRoundedCard(0.52, 0.44, 0.018, 0.02, purpleMat);
  envMesh.position.set(0.16, 0.02, -0.04);
  envMesh.rotation.z = -0.1;
  const envSeal = makeLogoSeal(0.055);
  envSeal.position.set(0.24, 0.02, -0.022);

  const invCard = makeRoundedCard(0.42, 0.56, 0.02, 0.02, invMat);
  invCard.position.set(-0.1, 0, 0.03);
  invCard.rotation.y = 0.14;
  const invSeal = makeLogoSeal(0.042);
  invSeal.position.set(-0.1, 0.17, 0.046);
  invSeal.rotation.y = 0.14;

  inviteGroup.add(envMesh, envSeal, invCard, invSeal);

  // 4. Roll-up Flex Banner Standee (vertical banner + gold top/bottom rollers + Deva seal)
  const posterGroup = new THREE.Group();
  const bannerMat = makeArtTexture((ctx, w, h) => {
    ctx.fillStyle = '#EFE4CF';
    ctx.fillRect(0, 0, w, h);
    // Top burgundy curve
    ctx.fillStyle = '#6E1A33';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.65, 0);
    ctx.quadraticCurveTo(w * 0.3, h * 0.16, 0, h * 0.24);
    ctx.closePath();
    ctx.fill();
    // Bottom royal purple + gold curve
    ctx.fillStyle = '#2A1B4D';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w, h);
    ctx.lineTo(w, h * 0.58);
    ctx.quadraticCurveTo(w * 0.25, h * 0.68, 0, h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#D4A64A';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(w, h * 0.58);
    ctx.quadraticCurveTo(w * 0.25, h * 0.68, 0, h);
    ctx.stroke();
  }, 220, 420);

  const bannerSheet = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.68, 0.012)), bannerMat);
  const railGeo = track(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 16));
  const topRail = new THREE.Mesh(railGeo, goldMat);
  topRail.rotation.z = Math.PI / 2;
  topRail.position.y = 0.345;
  const botBase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.032, 0.032, 0.44, 16)),
    goldMat
  );
  botBase.rotation.z = Math.PI / 2;
  botBase.position.y = -0.345;
  const bannerSeal = makeLogoSeal(0.052);
  bannerSeal.position.set(0.02, 0.14, 0.01);
  posterGroup.add(bannerSheet, topRail, botBase, bannerSeal);

  // 5. Letterpad (ivory pad + burgundy header + Deva seal)
  const padGroup = new THREE.Group();
  const padBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.54, 0.04)), ivoryMat);
  const padHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.09, 0.044)), burgundyMat);
  padHeader.position.y = 0.225;
  const padRule = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.014, 0.046)), goldMat);
  padRule.position.y = 0.14;
  const padSeal = makeLogoSeal(0.036);
  padSeal.position.set(-0.14, 0.225, 0.024);
  padGroup.add(padBody, padHeader, padRule, padSeal);

  // 6. Billbook (royal purple cover + burgundy spine + ivory pages + Deva seal)
  const billGroup = new THREE.Group();
  const billCover = new THREE.Mesh(track(new THREE.BoxGeometry(0.44, 0.52, 0.075)), purpleMat);
  const billPages = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 0.48, 0.065)), ivoryMat);
  billPages.position.x = 0.02;
  const billSpine = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.525, 0.082)), burgundyMat);
  billSpine.position.x = -0.19;
  const billSeal = makeLogoSeal(0.046);
  billSeal.position.set(0.03, 0.06, 0.042);
  billGroup.add(billCover, billPages, billSpine, billSeal);

  // 6 product varieties that orbit in a 3D ring before packing into the box
  const items = [
    cardsGroup,
    brochureGroup,
    inviteGroup,
    posterGroup,
    padGroup,
    billGroup,
  ];

  const origin = new THREE.Vector3(0, 0.55, 1.65);
  for (const mesh of items) {
    mesh.position.copy(origin);
    mesh.scale.setScalar(0.001);
    group.add(mesh);
  }

  // Kraft Cardboard Shipping Box (references/box-ref.jpg) with hollow interior, 4 flaps & Deva seal
  const kraftOuterMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc29162,
      roughness: 0.86,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const kraftInnerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x9b6e44,
      roughness: 0.9,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );

  const boxW = 1.24;
  const boxH = 0.72;
  const boxD = 0.88;
  const wallT = 0.024;

  const boxGroup = new THREE.Group();

  // Hollow box walls + floor
  const bottom = new THREE.Mesh(track(new THREE.BoxGeometry(boxW, wallT, boxD)), kraftOuterMat);
  bottom.position.y = -boxH / 2 + wallT / 2;
  const frontWall = new THREE.Mesh(track(new THREE.BoxGeometry(boxW, boxH, wallT)), kraftOuterMat);
  frontWall.position.z = boxD / 2 - wallT / 2;
  const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(boxW, boxH, wallT)), kraftOuterMat);
  backWall.position.z = -boxD / 2 + wallT / 2;
  const leftWall = new THREE.Mesh(track(new THREE.BoxGeometry(wallT, boxH, boxD)), kraftOuterMat);
  leftWall.position.x = -boxW / 2 + wallT / 2;
  const rightWall = new THREE.Mesh(track(new THREE.BoxGeometry(wallT, boxH, boxD)), kraftOuterMat);
  rightWall.position.x = boxW / 2 - wallT / 2;

  // Inner dark kraft floor liner
  const innerFloor = new THREE.Mesh(
    track(new THREE.BoxGeometry(boxW - wallT * 2, 0.01, boxD - wallT * 2)),
    kraftInnerMat
  );
  innerFloor.position.y = -boxH / 2 + wallT + 0.005;

  // Side dust flaps (angled open initially like box-ref.jpg, fold inward as lid closes)
  const sideFlapGeo = track(new THREE.BoxGeometry(0.36, wallT * 0.8, boxD - 0.04));
  const leftFlapPivot = new THREE.Group();
  leftFlapPivot.position.set(-boxW / 2 + wallT / 2, boxH / 2, 0);
  const leftFlap = new THREE.Mesh(sideFlapGeo, kraftOuterMat);
  leftFlap.position.x = 0.18;
  leftFlapPivot.add(leftFlap);
  leftFlapPivot.rotation.z = 2.1; // angled outward-up

  const rightFlapPivot = new THREE.Group();
  rightFlapPivot.position.set(boxW / 2 - wallT / 2, boxH / 2, 0);
  const rightFlap = new THREE.Mesh(sideFlapGeo, kraftOuterMat);
  rightFlap.position.x = -0.18;
  rightFlapPivot.add(rightFlap);
  rightFlapPivot.rotation.z = -2.1; // angled outward-up

  // Rear hinged top lid + front tuck flap
  const topLidPivot = new THREE.Group();
  topLidPivot.position.set(0, boxH / 2, -boxD / 2 + wallT / 2);
  const topLid = new THREE.Mesh(
    track(new THREE.BoxGeometry(boxW, wallT * 0.85, boxD)),
    kraftOuterMat
  );
  topLid.position.z = boxD / 2;

  const tuckPivot = new THREE.Group();
  tuckPivot.position.set(0, 0, boxD);
  const tuckFlap = new THREE.Mesh(
    track(new THREE.BoxGeometry(boxW - 0.04, wallT * 0.8, 0.18)),
    kraftOuterMat
  );
  tuckFlap.position.z = 0.09;
  tuckPivot.add(tuckFlap);
  tuckPivot.rotation.x = 0.45;
  topLidPivot.add(topLid, tuckPivot);
  topLidPivot.rotation.x = -1.15; // starts open like box-ref.jpg

  // Deva Printing Works dark-ground logo directly on the front of the kraft box (no outer circle)
  const boxLogoMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.42, 0.42)),
    logoMat
  );
  boxLogoMesh.position.set(0, -0.02, boxD / 2 + 0.008);

  boxGroup.add(
    bottom,
    frontWall,
    backWall,
    leftWall,
    rightWall,
    innerFloor,
    leftFlapPivot,
    rightFlapPivot,
    topLidPivot,
    boxLogoMesh
  );

  boxGroup.position.set(0, 0.42, 2.25);
  boxGroup.rotation.y = -0.35;
  boxGroup.scale.setScalar(0.001);
  group.add(boxGroup);

  const state = {
    splitProgress: 0,
    orbitAngle: 0,
    packProgress: 0,
    boxAppear: 0,
    lidClose: 0,
  };

  const orbitCenter = new THREE.Vector3(0, 1.08, 2.15);
  const orbitRadiusX = 1.28;
  const orbitRadiusZ = 0.72;
  const slotPos = new THREE.Vector3();
  const packTarget = new THREE.Vector3(0, 0.5, 2.25);

  function updateProducts() {
    const s = state.splitProgress;
    const p = state.packProgress;

    for (let i = 0; i < items.length; i++) {
      const mesh = items[i];
      const angle = (i / items.length) * Math.PI * 2 + state.orbitAngle;

      slotPos.set(
        orbitCenter.x + Math.cos(angle) * orbitRadiusX,
        orbitCenter.y + Math.sin(angle * 2) * 0.15,
        orbitCenter.z + Math.sin(angle) * orbitRadiusZ
      );

      if (s <= 0.005) {
        mesh.scale.setScalar(0.001);
        mesh.position.copy(origin);
      } else if (p <= 0.005) {
        mesh.scale.setScalar(THREE.MathUtils.lerp(0.001, 1, s));
        mesh.position.lerpVectors(origin, slotPos, s);
        mesh.rotation.y = -angle + Math.PI / 2;
      } else {
        mesh.position.lerpVectors(slotPos, packTarget, p);
        mesh.scale.setScalar(THREE.MathUtils.lerp(1, 0.001, p));
        mesh.rotation.y = -angle + p * Math.PI;
      }
    }

    boxGroup.scale.setScalar(THREE.MathUtils.lerp(0.001, 1, state.boxAppear));

    // Close side dust flaps first, then fold down the top lid + tuck flap
    const sideT = Math.min(1, state.lidClose * 1.6);
    const topT = Math.max(0, (state.lidClose - 0.3) / 0.7);
    leftFlapPivot.rotation.z = THREE.MathUtils.lerp(2.1, 0.05, sideT);
    rightFlapPivot.rotation.z = THREE.MathUtils.lerp(-2.1, -0.05, sideT);
    topLidPivot.rotation.x = THREE.MathUtils.lerp(-1.15, 0, topT);
    tuckPivot.rotation.x = THREE.MathUtils.lerp(0.45, Math.PI / 2, topT);
  }

  updateProducts();

  function dispose() {
    for (const item of disposables) {
      item.dispose();
    }
  }

  return { group, boxGroup, state, updateProducts, dispose };
}
