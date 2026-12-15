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
 * Straight, rounded-corner ivory sheet (no logo on the paper).
 * Enters straight from the golden-capped paper roll at the back of the press,
 * passes through the rollers, and emerges printed out the front.
 */
export function createPaperSheetScene() {
  const group = new THREE.Group();

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');

  // Warm ivory fiber grain base
  const grainCanvas = document.createElement('canvas');
  grainCanvas.width = 512;
  grainCanvas.height = 680;
  const gCtx = grainCanvas.getContext('2d');
  const grad = gCtx.createLinearGradient(0, 0, 512, 680);
  grad.addColorStop(0, '#F5EBD8');
  grad.addColorStop(0.5, '#EFE4CF');
  grad.addColorStop(1, '#E7D8BC');
  gCtx.fillStyle = grad;
  gCtx.fillRect(0, 0, 512, 680);

  for (let i = 0; i < 1600; i++) {
    const px = Math.random() * 512;
    const py = Math.random() * 680;
    const alpha = Math.random() * 0.04;
    gCtx.fillStyle =
      i % 2 === 0 ? `rgba(180,155,120,${alpha})` : `rgba(255,250,240,${alpha})`;
    gCtx.fillRect(px, py, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  function drawSheet(printProgress) {
    ctx.drawImage(grainCanvas, 0, 0);

    // Clean, refined editorial print layout (no logo) revealed as it exits rollers
    if (printProgress > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, canvas.width, canvas.height * printProgress);
      ctx.clip();

      // Subtle antique-gold border rule
      ctx.strokeStyle = '#D4A64A';
      ctx.lineWidth = 4;
      ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

      // Royal-purple & burgundy editorial blocks (brochure / invitation layout)
      ctx.fillStyle = '#2A1B4D';
      ctx.fillRect(84, 92, canvas.width - 168, 128);

      ctx.fillStyle = '#6E1A33';
      ctx.fillRect(84, 236, 160, 10);
      ctx.fillStyle = '#D4A64A';
      ctx.fillRect(260, 236, 168, 10);

      // Clean typographic lines
      ctx.fillStyle = 'rgba(27, 19, 46, 0.82)';
      ctx.fillRect(84, 286, 344, 14);
      ctx.fillRect(84, 318, 290, 12);
      ctx.fillRect(84, 348, 320, 12);

      // Burgundy accent panel
      ctx.fillStyle = '#6E1A33';
      ctx.fillRect(84, 404, 158, 168);

      // Gold geometric line accents
      ctx.strokeStyle = '#D4A64A';
      ctx.lineWidth = 3;
      ctx.strokeRect(268, 404, 160, 168);

      ctx.fillStyle = 'rgba(27, 19, 46, 0.72)';
      ctx.fillRect(288, 434, 120, 10);
      ctx.fillRect(288, 460, 96, 10);
      ctx.fillRect(288, 486, 112, 10);

      ctx.restore();
    }

    texture.needsUpdate = true;
  }

  drawSheet(0);

  const width = 1.12;
  const height = 1.44;
  const shape = createRoundedRectShape(width, height, 0.055);
  const sheetGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 10,
  });
  sheetGeo.center();

  const pos = sheetGeo.attributes.position;
  const uv = sheetGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x + width / 2) / width, (y + height / 2) / height);
  }
  uv.needsUpdate = true;
  sheetGeo.computeVertexNormals();

  const frontMat = new THREE.MeshStandardMaterial({
    map: texture,
    color: 0xffffff,
    roughness: 0.86,
    metalness: 0.02,
  });
  const edgeMat = new THREE.MeshStandardMaterial({
    color: PALETTE.ivory,
    roughness: 0.9,
    metalness: 0.02,
  });

  const mesh = new THREE.Mesh(sheetGeo, [frontMat, edgeMat]);
  group.add(mesh);

  // Starts tucked seamlessly at the bottom of the unrolling web, invisible until press feed
  group.position.set(0, 0.42, -1.25);
  group.rotation.set(-Math.PI / 2, 0, 0);
  group.scale.setScalar(0.001);

  const state = { printProgress: 0 };
  let lastPrint = -1;

  function syncDrawing() {
    if (Math.abs(state.printProgress - lastPrint) > 0.015) {
      lastPrint = state.printProgress;
      drawSheet(state.printProgress);
    }
  }

  function dispose() {
    sheetGeo.dispose();
    frontMat.dispose();
    edgeMat.dispose();
    texture.dispose();
  }

  return { group, state, syncDrawing, dispose };
}
