/* ===================================
   AbsolutAI5 — 3D Gallery Engine
   Three.js WebGL Scene with 6 Rooms
   =================================== */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.162.0/build/three.module.js';
import { EffectComposer } from 'https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://cdn.jsdelivr.net/npm/three@0.162.0/examples/jsm/postprocessing/UnrealBloomPass.js';

// ── Room Definitions ──
const ROOMS = [
  {
    id: 'sales',
    name: 'Sales Automation',
    color: new THREE.Color('#00e5ff'),
    accent: new THREE.Color('#3d7aed'),
    fogColor: new THREE.Color('#020810'),
    fogDensity: 0.018,
    particleCount: 300,
    particleSpeed: 0.8,
  },
  {
    id: 'extraction',
    name: 'Data Extraction',
    color: new THREE.Color('#8b5cf6'),
    accent: new THREE.Color('#d946ef'),
    fogColor: new THREE.Color('#0a0520'),
    fogDensity: 0.02,
    particleCount: 400,
    particleSpeed: 1.2,
  },
  {
    id: 'knowledge',
    name: 'Knowledge AI',
    color: new THREE.Color('#22d3ee'),
    accent: new THREE.Color('#00e5ff'),
    fogColor: new THREE.Color('#021015'),
    fogDensity: 0.015,
    particleCount: 500,
    particleSpeed: 0.5,
  },
  {
    id: 'support',
    name: 'Customer Support',
    color: new THREE.Color('#3d7aed'),
    accent: new THREE.Color('#8b5cf6'),
    fogColor: new THREE.Color('#050820'),
    fogDensity: 0.017,
    particleCount: 350,
    particleSpeed: 0.6,
  },
  {
    id: 'ecommerce',
    name: 'E-commerce SEO',
    color: new THREE.Color('#d946ef'),
    accent: new THREE.Color('#00e5ff'),
    fogColor: new THREE.Color('#100520'),
    fogDensity: 0.019,
    particleCount: 300,
    particleSpeed: 1.0,
  },
  {
    id: 'multilingual',
    name: 'Multilingual',
    color: new THREE.Color('#00e5ff'),
    accent: new THREE.Color('#8b5cf6'),
    fogColor: new THREE.Color('#030815'),
    fogDensity: 0.016,
    particleCount: 450,
    particleSpeed: 0.7,
  },
];

// ── Gallery Class ──
export class Gallery {
  constructor(canvas) {
    this.canvas = canvas;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.scrollProgress = 0;
    this.targetScrollProgress = 0;
    this.clock = new THREE.Clock();
    this.roomObjects = [];
    this.particleSystems = [];
    this.floatingObjects = [];
    this.lights = [];
    this.isLowEnd = this._detectLowEnd();

    this._initRenderer();
    this._initScene();
    this._initCamera();
    this._initCameraPath();
    this._buildRooms();
    this._initPostProcessing();
    this._initResize();
    this._animate();
  }

  _detectLowEnd() {
    const gl = document.createElement('canvas').getContext('webgl');
    if (!gl) return true;
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
      if (/SwiftShader|llvmpipe|Software/i.test(renderer)) return true;
    }
    return window.innerWidth < 768 || navigator.hardwareConcurrency < 4;
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.isLowEnd,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isLowEnd ? 1 : 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#06080f');
    this.scene.fog = new THREE.FogExp2('#06080f', 0.015);

    // Ambient light
    const ambient = new THREE.AmbientLight(0xffffff, 0.08);
    this.scene.add(ambient);
  }

  _initCamera() {
    this.camera = new THREE.PerspectiveCamera(60, this.width / this.height, 0.1, 1000);
    this.camera.position.set(0, 2, 0);
  }

  _initCameraPath() {
    // The camera travels along a winding path through rooms arranged in a line along -Z
    const roomSpacing = 30;
    const points = [];

    // Entry point (hero)
    points.push(new THREE.Vector3(0, 2.5, 10));

    // Through each room
    for (let i = 0; i < ROOMS.length; i++) {
      const z = -i * roomSpacing;
      // Approach
      points.push(new THREE.Vector3(Math.sin(i * 0.8) * 3, 2.5 + Math.sin(i * 0.5) * 0.5, z + 8));
      // Center
      points.push(new THREE.Vector3(0, 2, z));
      // Exit
      points.push(new THREE.Vector3(Math.sin((i + 0.5) * 0.8) * 2, 2.5, z - 8));
    }

    // Final exit
    const lastZ = -(ROOMS.length - 1) * roomSpacing;
    points.push(new THREE.Vector3(0, 2.5, lastZ - 20));

    this.cameraPath = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.3);

    // Look-at path (slightly ahead of camera)
    this.lookAtPath = new THREE.CatmullRomCurve3(
      points.map((p, i) => {
        const next = points[Math.min(i + 1, points.length - 1)];
        return new THREE.Vector3(
          (p.x + next.x) * 0.5,
          (p.y + next.y) * 0.5 - 0.3,
          p.z - 5
        );
      }),
      false, 'catmullrom', 0.3
    );
  }

  _buildRooms() {
    const roomSpacing = 30;

    ROOMS.forEach((room, index) => {
      const group = new THREE.Group();
      const z = -index * roomSpacing;
      group.position.set(0, 0, z);

      // ── Room Structure ──
      this._buildRoomGeometry(group, room);

      // ── Central Feature Object ──
      this._buildFeatureObject(group, room, index);

      // ── Lights ──
      this._buildRoomLights(group, room);

      // ── Particles ──
      this._buildParticleSystem(group, room, index);

      // ── Floor Grid ──
      this._buildFloorGrid(group, room);

      this.scene.add(group);
      this.roomObjects.push(group);
    });
  }

  _buildRoomGeometry(group, room) {
    // Alcove walls with emissive edges
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x080c18,
      metalness: 0.8,
      roughness: 0.3,
      emissive: room.color,
      emissiveIntensity: 0.03,
    });

    // Left wall
    const wallGeo = new THREE.BoxGeometry(0.15, 8, 20);
    const leftWall = new THREE.Mesh(wallGeo, wallMat);
    leftWall.position.set(-8, 4, 0);
    group.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(wallGeo, wallMat);
    rightWall.position.set(8, 4, 0);
    group.add(rightWall);

    // Ceiling
    const ceilGeo = new THREE.BoxGeometry(16.3, 0.15, 20);
    const ceil = new THREE.Mesh(ceilGeo, wallMat);
    ceil.position.set(0, 8, 0);
    group.add(ceil);

    // Glowing edge strips
    const edgeMat = new THREE.MeshBasicMaterial({
      color: room.color,
      transparent: true,
      opacity: 0.6,
    });

    const edgeGeo = new THREE.BoxGeometry(0.05, 0.05, 20);
    // Top-left edge
    const tl = new THREE.Mesh(edgeGeo, edgeMat);
    tl.position.set(-8, 8, 0);
    group.add(tl);
    // Top-right edge
    const tr = new THREE.Mesh(edgeGeo, edgeMat);
    tr.position.set(8, 8, 0);
    group.add(tr);
    // Bottom-left edge
    const bl = new THREE.Mesh(edgeGeo, edgeMat);
    bl.position.set(-8, 0, 0);
    group.add(bl);
    // Bottom-right edge
    const br = new THREE.Mesh(edgeGeo, edgeMat);
    br.position.set(8, 0, 0);
    group.add(br);
  }

  _buildFeatureObject(group, room, index) {
    let geometry;
    const geometries = [
      () => new THREE.ConeGeometry(1.2, 2.5, 6),         // Sales - funnel
      () => new THREE.OctahedronGeometry(1.5, 0),         // Data - crystal
      () => new THREE.IcosahedronGeometry(1.5, 1),        // Knowledge - brain
      () => new THREE.TorusGeometry(1.2, 0.4, 16, 32),   // Support - ring
      () => new THREE.BoxGeometry(1.8, 1.8, 1.8),        // E-commerce - box
      () => new THREE.SphereGeometry(1.5, 32, 16),       // Multilingual - globe
    ];

    geometry = geometries[index]();

    const mat = new THREE.MeshStandardMaterial({
      color: room.color,
      emissive: room.color,
      emissiveIntensity: 0.3,
      metalness: 0.9,
      roughness: 0.1,
      wireframe: index !== 5, // Globe is solid
      transparent: true,
      opacity: 0.8,
    });

    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(0, 3, 0);
    group.add(mesh);

    // Outer glow ring
    const ringGeo = new THREE.TorusGeometry(2.5, 0.02, 8, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: room.accent,
      transparent: true,
      opacity: 0.4,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(0, 3, 0);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);

    this.floatingObjects.push({ mesh, ring, speed: 0.3 + index * 0.1 });
  }

  _buildRoomLights(group, room) {
    // Main point light
    const light1 = new THREE.PointLight(room.color, 3, 25, 1.5);
    light1.position.set(0, 5, 0);
    group.add(light1);

    // Accent point light
    const light2 = new THREE.PointLight(room.accent, 1.5, 20, 1.5);
    light2.position.set(-4, 3, -3);
    group.add(light2);

    // Dramatic spot
    const spot = new THREE.SpotLight(room.color, 2, 30, Math.PI / 6, 0.5, 1);
    spot.position.set(0, 8, 2);
    spot.target.position.set(0, 0, 0);
    group.add(spot);
    group.add(spot.target);

    this.lights.push({ light1, light2, spot, room });
  }

  _buildParticleSystem(group, room, index) {
    const count = this.isLowEnd ? Math.floor(room.particleCount / 3) : room.particleCount;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = Math.random() * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
      velocities[i * 3] = (Math.random() - 0.5) * 0.01;
      velocities[i * 3 + 1] = Math.random() * 0.02 * room.particleSpeed;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
      sizes[i] = Math.random() * 3 + 1;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      color: room.color,
      size: 0.08,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(geo, mat);
    group.add(particles);

    this.particleSystems.push({ particles, velocities, count, room });
  }

  _buildFloorGrid(group, room) {
    // Reflective floor plane
    const floorGeo = new THREE.PlaneGeometry(16, 20);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x040610,
      metalness: 0.95,
      roughness: 0.1,
      emissive: room.color,
      emissiveIntensity: 0.015,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    group.add(floor);

    // Grid lines
    const gridHelper = new THREE.GridHelper(16, 16, room.color, room.color);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.08;
    gridHelper.position.y = 0.01;
    group.add(gridHelper);
  }

  _initPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    if (!this.isLowEnd) {
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(this.width, this.height),
        0.8,   // strength
        0.4,   // radius
        0.85   // threshold
      );
      this.composer.addPass(bloomPass);
      this.bloomPass = bloomPass;
    }
  }

  _initResize() {
    window.addEventListener('resize', () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(this.width, this.height);
      this.composer.setSize(this.width, this.height);
    });
  }

  // ── Public API ──

  setScrollProgress(progress) {
    this.targetScrollProgress = Math.max(0, Math.min(1, progress));
  }

  getCurrentRoom() {
    const roomIndex = Math.floor(this.scrollProgress * ROOMS.length);
    return Math.min(roomIndex, ROOMS.length - 1);
  }

  getRoomProgress() {
    const perRoom = 1 / ROOMS.length;
    const roomIndex = this.getCurrentRoom();
    return (this.scrollProgress - roomIndex * perRoom) / perRoom;
  }

  // ── Animation Loop ──

  _animate() {
    requestAnimationFrame(() => this._animate());

    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    // Smooth scroll interpolation
    this.scrollProgress += (this.targetScrollProgress - this.scrollProgress) * 0.06;

    // Update camera position along path
    const t = Math.max(0.001, Math.min(0.999, this.scrollProgress));
    const pos = this.cameraPath.getPointAt(t);
    const lookAt = this.lookAtPath.getPointAt(Math.min(t + 0.02, 0.999));

    this.camera.position.copy(pos);
    this.camera.lookAt(lookAt);

    // Update fog based on current room
    const roomIndex = this.getCurrentRoom();
    const currentRoom = ROOMS[roomIndex];
    if (currentRoom) {
      this.scene.fog.color.lerp(currentRoom.fogColor, 0.03);
      this.scene.fog.density += (currentRoom.fogDensity - this.scene.fog.density) * 0.03;
      this.scene.background.lerp(currentRoom.fogColor, 0.03);
    }

    // Animate floating objects
    this.floatingObjects.forEach((obj, i) => {
      if (obj.mesh) {
        obj.mesh.rotation.y += delta * obj.speed * 0.5;
        obj.mesh.rotation.x += delta * obj.speed * 0.3;
        obj.mesh.position.y = 3 + Math.sin(elapsed * obj.speed) * 0.4;
      }
      if (obj.ring) {
        obj.ring.rotation.z += delta * 0.2;
        obj.ring.material.opacity = 0.2 + Math.sin(elapsed * 0.5 + i) * 0.2;
      }
    });

    // Animate particles
    this.particleSystems.forEach(sys => {
      const positions = sys.particles.geometry.attributes.position.array;
      for (let i = 0; i < sys.count; i++) {
        positions[i * 3] += sys.velocities[i * 3];
        positions[i * 3 + 1] += sys.velocities[i * 3 + 1];
        positions[i * 3 + 2] += sys.velocities[i * 3 + 2];

        // Reset particles that go too high
        if (positions[i * 3 + 1] > 8) {
          positions[i * 3 + 1] = 0;
          positions[i * 3] = (Math.random() - 0.5) * 14;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
        }
      }
      sys.particles.geometry.attributes.position.needsUpdate = true;
    });

    // Animate lights with subtle pulsing
    this.lights.forEach((lightSet, i) => {
      lightSet.light1.intensity = 3 + Math.sin(elapsed * 0.5 + i) * 0.5;
      lightSet.light2.intensity = 1.5 + Math.cos(elapsed * 0.7 + i) * 0.3;
    });

    // Render
    this.composer.render();
  }

  // ── Cleanup ──
  destroy() {
    this.renderer.dispose();
    this.scene.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach(m => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}

export { ROOMS };
