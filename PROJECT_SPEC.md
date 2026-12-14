# Printing Press 3D Site

Brand: Deva Printing Work. Services: visiting cards, flex banners, invitations, letterpads ,billbooks ,pamphlets.
Stack: Vite + vanilla JS, three, gsap (ScrollTrigger), lenis. No React.
Story (scroll order): blank paper -> press roller ->  rollers ink -> products orbit -> packed box -> order-slip contact form.

Rules:
- Follow the karpathy-guidelines skill, but build only the current milestone.
- One fixed full-screen WebGL canvas behind HTML sections.
- Lenis smooth scroll synced to GSAP ticker and ScrollTrigger.
- One GSAP timeline scrubbed by scroll controls camera and objects.
- Pixel ratio capped at 1.5. Use InstancedMesh for repeated objects.
- No real-time shadows. No heavy downloaded 3D models; build from primitives.
- Contact form is real HTML, styled as a paper slip, sent via Formspree or Web3Forms.
- Respect prefers-reduced-motion. Fewer particles on mobile.