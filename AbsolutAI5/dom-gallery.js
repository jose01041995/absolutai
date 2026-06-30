/* ===================================
   AbsolutAI5 — Dependency-Free Gallery Fallback
   Keeps scroll content/animations alive if WebGL or GSAP fail
   =================================== */

document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  if (!body.classList.contains('gallery-page')) return;

  const spacer = document.getElementById('scroll-spacer');
  const hero = document.getElementById('hero-overlay');
  const scene = document.getElementById('fallback-gallery-scene');
  const panels = Array.from(document.querySelectorAll('.room-overlay'));
  const progressBar = document.getElementById('scroll-progress-fill');
  const roomNumber = document.getElementById('room-number');
  const cta = document.getElementById('gallery-cta');

  if (!spacer || !hero || !panels.length) return;

  let currentRoom = -1;
  let raf = null;

  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeInOut = (t) => {
    const x = clamp(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  const getProgress = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return clamp(window.scrollY / maxScroll);
  };

  const setPanelState = (panel, opacity, y, scale = 1) => {
    panel.style.opacity = opacity.toFixed(3);
    panel.style.setProperty('--room-y', `${y.toFixed(1)}px`);
    panel.style.setProperty('--room-scale', scale.toFixed(3));
    panel.style.setProperty('--room-tilt', `${((1 - opacity) * 7).toFixed(2)}deg`);
    panel.style.pointerEvents = opacity > 0.55 ? 'auto' : 'none';
    panel.classList.toggle('active-room', opacity > 0.55);
  };

  const update = () => {
    raf = null;
    const progress = getProgress();
    const totalRooms = panels.length;
    const roomSize = 1 / totalRooms;

    if (progressBar) {
      progressBar.style.height = `${progress * 100}%`;
    }

    if (scene) {
      scene.style.setProperty('--gallery-progress', progress.toFixed(4));
      scene.style.setProperty('--gallery-shift', `${(-progress * 220).toFixed(1)}px`);
      scene.style.setProperty('--gallery-rotate', `${(progress * 42).toFixed(1)}deg`);
    }

    const heroOut = easeOut(progress / 0.08);
    hero.style.opacity = (1 - heroOut).toFixed(3);
    hero.style.transform = `translate3d(0, ${(-70 * heroOut).toFixed(1)}px, 0) scale(${(1 - heroOut * 0.05).toFixed(3)})`;
    hero.style.pointerEvents = heroOut > 0.7 ? 'none' : 'auto';

    panels.forEach((panel, index) => {
      const roomStart = index * roomSize;
      const roomEnd = (index + 1) * roomSize;
      // Tight crossfade: 15% overlap — enough to prevent dead zones,
      // short enough that two rooms don't linger together for too long.
      const overlap = roomSize * 0.15;
      const fadeInStart = index === 0 ? 0 : roomStart - overlap;
      const fadeInEnd   = index === 0 ? roomSize * 0.10 : roomStart + roomSize * 0.05;
      const fadeOutStart = roomEnd - roomSize * 0.05;
      const fadeOutEnd   = index === totalRooms - 1 ? 1 : roomEnd + overlap;

      let opacity = 0;
      let y = 52;
      let scale = 0.96;

      if (progress >= fadeInStart && progress <= fadeInEnd) {
        const t = easeOut((progress - fadeInStart) / (fadeInEnd - fadeInStart));
        opacity = t;
        y = 52 * (1 - t);
        scale = 0.96 + t * 0.04;
      } else if (progress > fadeInEnd && progress < fadeOutStart) {
        opacity = 1;
        y = 0;
        scale = 1;
      } else if (progress >= fadeOutStart && progress <= fadeOutEnd) {
        // Fast fade-out — easeOut makes content vanish quickly
        const t = easeOut(clamp((progress - fadeOutStart) / (fadeOutEnd - fadeOutStart)));
        opacity = 1 - t;
        y = -42 * t;
        scale = 1 - t * 0.04;
      }

      setPanelState(panel, opacity, y, scale);
    });

    const nextRoom = Math.min(Math.floor(progress * totalRooms), totalRooms - 1);
    if (nextRoom !== currentRoom && progress > 0.015) {
      currentRoom = nextRoom;
      if (roomNumber) roomNumber.textContent = String(currentRoom + 1).padStart(2, '0');
      window.dispatchEvent(new CustomEvent('roomChange', { detail: { room: currentRoom } }));
    }

    if (cta) {
      const ctaIn = easeOut((progress - 0.88) / 0.09);
      cta.style.opacity = ctaIn.toFixed(3);
      cta.style.transform = `translate3d(0, ${(70 * (1 - ctaIn)).toFixed(1)}px, 0)`;
    }
  };

  const requestUpdate = () => {
    if (raf) return;
    raf = requestAnimationFrame(update);
  };

  body.classList.add('dom-gallery-ready');
  update();
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
});
