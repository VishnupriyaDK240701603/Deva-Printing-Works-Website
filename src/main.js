import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createStudioScene } from './scenes/studio.js';
import { createPressScene } from './scenes/press.js';
import { createPaperSheetScene } from './scenes/paperSheet.js';
import { createPaperRollScene } from './scenes/paperRoll.js';
import { createProductsScene } from './scenes/products.js';

gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById('webgl-canvas');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.innerWidth < 768;

// Renderer (pixel ratio capped at 1.5, no real-time shadows)
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const { scene, camera, update: updateStudio, dispose: disposeStudio } =
  createStudioScene({ isMobile, reducedMotion });

const press = createPressScene();
press.group.position.set(0, -2.5, 0);
press.group.scale.setScalar(0.001);
scene.add(press.group);

const paperRoll = createPaperRollScene();
scene.add(paperRoll.group);

const paper = createPaperSheetScene();
scene.add(paper.group);

const products = createProductsScene();
scene.add(products.group);

// Lenis smooth scroll synced to GSAP ticker and ScrollTrigger
let lenis = null;
if (!reducedMotion) {
  lenis = new Lenis({
    duration: 1.2,
    smoothWheel: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
}

// Single master scroll-scrubbed timeline across Acts 01-07
// The golden-capped roll stands static; only the continuous paper falls vertically into the press.
const lookTarget = new THREE.Vector3(0, 1.45, -1.25);

const masterTl = gsap.timeline({
  scrollTrigger: {
    trigger: '#story',
    start: 'top top',
    end: 'bottom bottom',
    scrub: reducedMotion ? true : 1.1,
  },
});

masterTl
  // Act 01 -> Act 02: golden rod stays static; continuous paper unrolls vertically down into the rising press
  .to(paperRoll.rollMesh.rotation, { x: Math.PI * 2.5, duration: 1, ease: 'none' }, 0)
  .to(paperRoll.state, { unrollLength: 1.65, duration: 1, ease: 'none' }, 0)
  .to(press.group.position, { y: 0, duration: 0.7, ease: 'none' }, 0.3)
  .to(press.group.scale, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'none' }, 0.3)
  .to(paper.group.scale, { x: 1, y: 1, z: 1, duration: 0.15, ease: 'none' }, 0.88)
  .to(camera.position, { x: 1.55, y: 1.75, z: 4.5, duration: 0.9, ease: 'none' }, 0.35)
  .to(lookTarget, { x: 0, y: 0.85, z: 0.1, duration: 0.9, ease: 'none' }, 0.35)
  // Act 02 -> Act 03: press stays static while rollers turn; paper enters back, prints, exits front
  .to(press.plate.position, { y: 1.2, duration: 0.35, ease: 'none' }, 1.1)
  .to(press.rollers.upper.rotation, { x: Math.PI * 6, duration: 1.0, ease: 'none' }, 1.15)
  .to(press.rollers.lower.rotation, { x: -Math.PI * 6, duration: 1.0, ease: 'none' }, 1.15)
  .to(
    press.cranks.map((c) => c.rotation),
    { x: Math.PI * 6, duration: 1.0, ease: 'none' },
    1.15
  )
  .to(paper.group.position, { x: 0, y: 0.89, z: 0.16, duration: 0.45, ease: 'none' }, 1.15)
  .to(paper.group.position, { x: 0, y: 0.44, z: 1.15, duration: 0.45, ease: 'none' }, 1.6)
  .to(paper.group.position, { x: 0, y: 0.55, z: 1.65, duration: 0.25, ease: 'none' }, 2.05)
  .to(press.nipGlowMat, { emissiveIntensity: 2.0, duration: 0.2, ease: 'none' }, 1.4)
  .to(press.nipGlowMat, { emissiveIntensity: 0, duration: 0.25, ease: 'none' }, 1.75)
  .to(paper.state, { printProgress: 1, duration: 0.55, ease: 'none' }, 1.35)
  .to(press.plate.position, { y: 1.38, duration: 0.25, ease: 'none' }, 2.05)
  // Act 03 -> Act 04: emerging card splits into the 6 orbiting product varieties
  .to(paper.group.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.25, ease: 'none' }, 2.25)
  .to(products.state, { splitProgress: 1, duration: 0.85, ease: 'none' }, 2.25)
  .to(products.state, { orbitAngle: Math.PI * 1.35, duration: 1.9, ease: 'none' }, 2.3)
  .to(camera.position, { x: 0.9, y: 1.65, z: 5.2, duration: 0.9, ease: 'none' }, 2.25)
  .to(lookTarget, { x: 0, y: 1.0, z: 2.0, duration: 0.9, ease: 'none' }, 2.25)
  // Act 04 -> Act 05: subtle close-up on orbiting finishes & edges
  .to(camera.position, { x: 0.55, y: 1.45, z: 4.45, duration: 0.9, ease: 'none' }, 3.2)
  .to(lookTarget, { x: 0, y: 1.02, z: 2.1, duration: 0.9, ease: 'none' }, 3.2)
  // Act 05 -> Act 06: luxury box opens, orbiting varieties pack inside, lid closes
  .to(products.state, { boxAppear: 1, duration: 0.4, ease: 'none' }, 4.15)
  .to(products.state, { packProgress: 1, duration: 0.65, ease: 'none' }, 4.35)
  .to(products.state, { lidClose: 1, duration: 0.4, ease: 'none' }, 4.95)
  .to(camera.position, { x: 1.05, y: 1.55, z: 4.65, duration: 1.1, ease: 'none' }, 4.2)
  .to(lookTarget, { x: 0, y: 0.55, z: 2.15, duration: 1.1, ease: 'none' }, 4.2)
  // Act 06 -> Act 07: shift packed box aside and pull back so the order slip has clear space
  .to(products.boxGroup.position, { x: 0.9, y: 0.36, z: 1.4, duration: 0.7, ease: 'none' }, 5.35)
  .to(camera.position, { x: 1.35, y: 1.85, z: 5.8, duration: 0.7, ease: 'none' }, 5.35)
  .to(lookTarget, { x: 0.25, y: 0.55, z: 1.6, duration: 0.7, ease: 'none' }, 5.35);

// Interactive pointer parallax so the 3D scene responds to mouse depth
const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
function onPointerMove(e) {
  if (reducedMotion || isMobile) return;
  pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 0.55;
  pointer.targetY = (e.clientY / window.innerHeight - 0.5) * -0.3;
}
window.addEventListener('pointermove', onPointerMove, { passive: true });

// Single animation loop driven by GSAP ticker
const clock = new THREE.Clock();
const baseCamPos = new THREE.Vector3();

function onTick(time) {
  if (lenis) {
    lenis.raf(time * 1000);
  }
  updateStudio(clock.getElapsedTime());
  paperRoll.updateRoll();
  paper.syncDrawing();
  products.updateProducts();

  // Smoothly apply pointer parallax around the scroll-driven camera position
  pointer.x += (pointer.targetX - pointer.x) * 0.06;
  pointer.y += (pointer.targetY - pointer.y) * 0.06;
  baseCamPos.copy(camera.position);
  camera.position.x += pointer.x;
  camera.position.y += pointer.y;
  camera.lookAt(lookTarget);

  renderer.render(scene, camera);

  // Restore scroll-controlled camera position so GSAP scrubbing stays exact
  camera.position.copy(baseCamPos);
}

gsap.ticker.add(onTick);
gsap.ticker.lagSmoothing(0);

// Resize handling
function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  if (w >= 768) {
    camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
  } else {
    camera.clearViewOffset();
  }
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(w, h);
  ScrollTrigger.refresh();
}
window.addEventListener('resize', onResize);

// Quote-slip form submission -> sends formatted quote details directly to WhatsApp +91 9444061189
const form = document.getElementById('order-form');
const statusEl = document.getElementById('form-status');
const WHATSAPP_NUMBER = '919444061189';

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const email = String(data.get('email') || '').trim();
  const service = String(data.get('service') || '').trim();
  const phone = String(data.get('phone') || '').trim() || 'Not provided';
  const details = String(data.get('details') || '').trim();

  const text = [
    '*Deva Printing Works — Print Quote Request*',
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `Service: ${service}`,
    `Specifications: ${details}`,
  ].join('\n');

  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');

  statusEl.innerHTML = `Opening WhatsApp to send your quote to +91 94440 61189. <a href="${waUrl}" target="_blank" rel="noopener noreferrer">Click here if it didn't open</a>.`;
  form.reset();
});

// Cleanup on hot-reload / unload
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    gsap.ticker.remove(onTick);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
    lenis?.destroy();
    masterTl.kill();
    press.dispose();
    paperRoll.dispose();
    paper.dispose();
    products.dispose();
    disposeStudio();
    renderer.dispose();
  });
}
