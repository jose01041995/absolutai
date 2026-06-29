# AbsolutAI5 — Codex & Architecture Documentation

## Project Overview
**AbsolutAI5** is a premium, high-end website built to showcase 6 core AI digitalization services. The defining feature of this project is its immersive, scroll-driven 3D WebGL gallery homepage, inspired by top-tier creative agency work (e.g., Cartier's $500k interactive experiences).

## Core Tech Stack
This project uses vanilla web technologies augmented with powerful CDN-hosted libraries. **No build tools (Webpack, Vite, npm) are required.**

- **Structure & Styling:** HTML5, CSS3 (Vanilla, CSS Variables, Glassmorphism)
- **Logic:** Vanilla JavaScript (ES6 Modules)
- **3D Rendering:** [Three.js (r162)](https://threejs.org/)
- **Scroll Animation:** [GSAP 3.12.5 + ScrollTrigger](https://gsap.com/)
- **Audio:** Web Audio API (Procedural Synthesis)
- **Icons:** Font Awesome 6.4.0
- **Typography:** Google Fonts (Inter, Outfit)

---

## Architecture & File Structure

### 1. 3D Engine (`gallery.js`)
Handles the entire WebGL scene rendering.
- **Scene Setup:** Creates a `THREE.Scene` with `FogExp2` for atmospheric depth.
- **Camera Path:** Uses `THREE.CatmullRomCurve3` to generate a winding spline path through the 3D space.
- **Room Generation:** Procedurally builds 6 distinct "alcoves" along the Z-axis. Each room has:
  - Custom base and accent colors.
  - Emissive geometric walls.
  - A central floating 3D wireframe object representing the service (e.g., Cone, Icosahedron, Torus).
  - A unique `THREE.Points` particle system with individual velocities.
  - Point and Spot lights.
- **Post-Processing:** Implements `UnrealBloomPass` for high-end glowing effects (disabled on low-end devices for performance).
- **Graceful Degradation:** Detects low-end GPUs and disables antialiasing, bloom, and reduces particle counts automatically.

### 2. Scroll Orchestration (`scroll-engine.js`)
Bridges the HTML DOM and the 3D WebGL canvas.
- Creates a `2600vh` spacer div to generate native scroll distance without making each service feel too slow.
- Uses `GSAP ScrollTrigger` to map the page scroll progress (0.0 to 1.0) to the Three.js camera position on the spline path.
- Handles the fade-in, fade-out, and parallax vertical translation of the 6 HTML glassmorphism panels (`.room-overlay`) based on precise scroll thresholds.
- Updates the active room indicator (`01/06`).

### 3. Audio Engine (`audio-engine.js`)
A procedural ambient soundscape generator using the native browser `Web Audio API` (no external audio files required).
- Generates a unique drone/pad for each of the 6 rooms using multiple oscillators (Sine, Sine, Square, Triangle) and low-pass filters.
- Uses LFOs to modulate detuning for a "living" organic sound.
- Listens for a custom `roomChange` event triggered by the `scroll-engine` to smoothly crossfade between room frequencies.

### 4. HTML Structure (`index.html`)
The main entry point containing the layered architecture:
- **Layer 0 (Background):** `<canvas id="gallery-canvas">`
- **Layer 1 (Scroll):** `<div id="scroll-spacer">` (invisible, generates scroll height)
- **Layer 2 (Overlays):** Fixed positioning `.room-overlay` panels containing the text content, Hero section, and final CTA section.
- **Layer 3 (UI):** Fixed Navigation, Sound Toggle, Scroll Progress Bar.

### 5. Styling System (`styles.css` & `script.js`)
- **Theme Engine:** A robust CSS-variable based light/dark theme system. However, for the `index.html` (3D Gallery), **dark mode is forced** via JavaScript, as the emissive WebGL lighting requires a dark backdrop.
- **Sub-pages:** Traditional flat pages (`services.html`, `packages.html`, `roi.html`, etc.) inherit the theme system and allow users to toggle between light and dark modes.
- **ROI Calculator:** Complex business logic inside `script.js` that calculates projected revenue recovery and cost savings based on user inputs.

---

## Interaction Flow (The User Journey)
1. **Landing:** User lands on `index.html`. The 3D scene renders behind a "Digitalize Your Business" hero overlay.
2. **Scrolling:** As the user scrolls down, the hero text fades out. The camera begins moving forward along the 3D spline.
3. **Room 1 (Sales):** The camera parks in the first alcove. The HTML panel for "Sales Automation" fades in via GSAP.
4. **Transition:** Scrolling further fades out the HTML panel and moves the camera to the next room. If audio is enabled, the ambient tone crossfades to the next frequency.
5. **Completion:** After Room 6, the camera looks out into the void, and a final CTA HTML section scrolls up from the bottom.

## Fallback Strategy
If a user visits from a browser without WebGL support (or has it disabled), the `index.html` inline script detects the failure and immediately hides the canvas and scroll spacer, displaying a `.webgl-fallback` `div` that prompts the user to visit the standard `services.html` page instead.
