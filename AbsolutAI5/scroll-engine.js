/* ===================================
   AbsolutAI5 — Scroll Engine
   GSAP ScrollTrigger Camera + Overlay Sync
   =================================== */

export class ScrollEngine {
  constructor(gallery, overlayPanels, heroOverlay, ctaSection) {
    this.gallery = gallery;
    this.overlayPanels = overlayPanels; // Array of 6 DOM elements
    this.heroOverlay = heroOverlay;
    this.ctaSection = ctaSection;
    this.currentRoom = -1;
    this.progressBar = document.getElementById('scroll-progress-fill');
    this.roomNumberEl = document.getElementById('room-number');
    this.roomTotalEl = document.getElementById('room-total');

    if (this.roomTotalEl) this.roomTotalEl.textContent = '6';

    this._initScrollTrigger();
  }

  _initScrollTrigger() {
    const spacer = document.getElementById('scroll-spacer');
    if (!spacer) return;

    if (!window.gsap || !window.ScrollTrigger) {
      this._initNativeScrollFallback();
      return;
    }

    // Use GSAP ScrollTrigger when available.
    window.gsap.registerPlugin(window.ScrollTrigger);

    // Master scroll trigger — maps entire scroll to camera progress
    window.ScrollTrigger.create({
      trigger: spacer,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      onUpdate: (self) => {
        const progress = self.progress;
        this.gallery.setScrollProgress(progress);
        this._updateOverlays(progress);
        this._updateProgress(progress);
      },
    });

    // Hero overlay fade-out
    if (this.heroOverlay) {
      window.gsap.to(this.heroOverlay, {
        scrollTrigger: {
          trigger: spacer,
          start: 'top top',
          end: '5% top',
          scrub: true,
        },
        opacity: 0,
        y: -60,
        scale: 0.95,
        pointerEvents: 'none',
      });
    }

    // CTA section fade-in at the end
    if (this.ctaSection) {
      window.gsap.from(this.ctaSection, {
        scrollTrigger: {
          trigger: spacer,
          start: '92% top',
          end: '98% top',
          scrub: true,
        },
        opacity: 0,
        y: 60,
      });
    }
  }

  _initNativeScrollFallback() {
    let raf = null;
    const update = () => {
      raf = null;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      this.gallery.setScrollProgress(progress);
      this._updateOverlays(progress);
      this._updateProgress(progress);

      if (this.heroOverlay) {
        const heroOut = this._easeOutCubic(Math.min(1, progress / 0.08));
        this.heroOverlay.style.opacity = 1 - heroOut;
        this.heroOverlay.style.transform = `translate3d(0, ${-70 * heroOut}px, 0) scale(${1 - heroOut * 0.05})`;
        this.heroOverlay.style.pointerEvents = heroOut > 0.7 ? 'none' : 'auto';
      }

      if (this.ctaSection) {
        const ctaIn = this._easeOutCubic(Math.max(0, Math.min(1, (progress - 0.88) / 0.09)));
        this.ctaSection.style.opacity = ctaIn;
        this.ctaSection.style.transform = `translate3d(0, ${70 * (1 - ctaIn)}px, 0)`;
      }
    };

    const requestUpdate = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
  }

  _updateOverlays(progress) {
    const totalRooms = 6;
    const roomSize = 1 / totalRooms;
    this.overlayPanels.forEach((panel, index) => {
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
      let translateY = 40;

      if (progress >= fadeInStart && progress <= fadeInEnd) {
        // Fading in
        const t = (progress - fadeInStart) / (fadeInEnd - fadeInStart);
        opacity = this._easeOutCubic(t);
        translateY = 40 * (1 - this._easeOutCubic(t));
      } else if (progress > fadeInEnd && progress < fadeOutStart) {
        // Fully visible
        opacity = 1;
        translateY = 0;
      } else if (progress >= fadeOutStart && progress <= fadeOutEnd) {
        // Fast fade-out — easeOut makes content vanish quickly
        const t = this._easeOutCubic((progress - fadeOutStart) / (fadeOutEnd - fadeOutStart));
        opacity = 1 - t;
        translateY = -30 * t;
      }

      panel.style.opacity = opacity;
      panel.style.setProperty('--room-y', `${translateY}px`);
      panel.style.setProperty('--room-scale', `${0.96 + opacity * 0.04}`);
      panel.style.setProperty('--room-tilt', `${(1 - opacity) * 7}deg`);
      panel.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none';
      panel.classList.toggle('active-room', opacity > 0.5);
    });

    // Update current room index
    const newRoom = Math.min(Math.floor(progress * totalRooms), totalRooms - 1);
    if (newRoom !== this.currentRoom && progress > 0.01) {
      this.currentRoom = newRoom;
      if (this.roomNumberEl) {
        this.roomNumberEl.textContent = (this.currentRoom + 1).toString().padStart(2, '0');
      }
      // Dispatch custom event for audio engine
      window.dispatchEvent(new CustomEvent('roomChange', { detail: { room: this.currentRoom } }));
    }
  }

  _updateProgress(progress) {
    if (this.progressBar) {
      this.progressBar.style.height = `${progress * 100}%`;
    }
  }

  _easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }
}
