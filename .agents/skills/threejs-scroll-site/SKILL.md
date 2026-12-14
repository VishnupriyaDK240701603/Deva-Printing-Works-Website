---
name: threejs-scroll-site
description: Use when building or editing the scroll-driven Three.js printing press website: scenes, camera path, GSAP/Lenis setup, performance, or the contact form.
---

# Instructions
1. Read PROJECT_SPEC.md before making changes.
2. Keep each scene in its own file under src/scenes/.
3. Never create a second requestAnimationFrame loop; use the GSAP ticker.
4. Dispose geometries, materials and textures when removing objects.
5. After changes, run the dev server and tell me what to check in the browser.
6. Work on one milestone at a time; do not build ahead.