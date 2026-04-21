/* ===== Three.js Hero Scene ===== */
(function () {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 6);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lights
  scene.add(new THREE.AmbientLight(0x111122, 0.5));
  const pl1 = new THREE.PointLight(0x00f0ff, 0.6, 50);
  pl1.position.set(10, 10, 10);
  scene.add(pl1);
  const pl2 = new THREE.PointLight(0x8b5cf6, 0.35, 50);
  pl2.position.set(-10, -10, -5);
  scene.add(pl2);

  // ---- Particles ----
  const PCOUNT = 500;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(PCOUNT * 3);
  for (let i = 0; i < PCOUNT; i++) {
    pPos[i * 3]     = (Math.random() - 0.5) * 22;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 22;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 22;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.035, color: 0x00f0ff, transparent: true, opacity: 0.8,
    sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // ---- Stars ----
  const sGeo = new THREE.BufferGeometry();
  const SCOUNT = 800;
  const sPos = new Float32Array(SCOUNT * 3);
  for (let i = 0; i < SCOUNT; i++) {
    sPos[i * 3]     = (Math.random() - 0.5) * 80;
    sPos[i * 3 + 1] = (Math.random() - 0.5) * 80;
    sPos[i * 3 + 2] = (Math.random() - 0.5) * 80;
  }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const sMat = new THREE.PointsMaterial({
    size: 0.08, color: 0xffffff, transparent: true, opacity: 0.4,
    sizeAttenuation: true, depthWrite: false
  });
  scene.add(new THREE.Points(sGeo, sMat));

  // ---- Wireframe shapes ----
  const shapes = [];
  const shapeConfigs = [
    { geo: new THREE.IcosahedronGeometry(1, 0), pos: [-3, 1, -2], color: 0x00f0ff, speed: 0.24, axis: 'y' },
    { geo: new THREE.OctahedronGeometry(0.8, 0), pos: [3, -0.5, -3], color: 0x0ea5e9, speed: 0.36, axis: 'x' },
    { geo: new THREE.BoxGeometry(0.8, 0.8, 0.8), pos: [0, 2, -4], color: 0x8b5cf6, speed: 0.18, axis: 'z' },
    { geo: new THREE.IcosahedronGeometry(0.7, 0), pos: [-5, -1, -5], color: 0x00f0ff, speed: 0.3, axis: 'x' },
    { geo: new THREE.OctahedronGeometry(0.9, 0), pos: [5, 1.5, -6], color: 0x0ea5e9, speed: 0.27, axis: 'z' },
    { geo: new THREE.BoxGeometry(0.6, 0.6, 0.6), pos: [-2, -2, -4], color: 0x8b5cf6, speed: 0.33, axis: 'y' },
    { geo: new THREE.IcosahedronGeometry(0.85, 0), pos: [4, -1.5, -5], color: 0x00f0ff, speed: 0.21, axis: 'z' },
  ];
  shapeConfigs.forEach(c => {
    const mat = new THREE.MeshBasicMaterial({ color: c.color, wireframe: true, transparent: true, opacity: 0.35 });
    const mesh = new THREE.Mesh(c.geo, mat);
    mesh.position.set(c.pos[0], c.pos[1], c.pos[2]);
    mesh.userData = { speed: c.speed, axis: c.axis, baseY: c.pos[1], baseX: c.pos[0] };
    scene.add(mesh);
    shapes.push(mesh);
  });

  // ---- Grid floor ----
  const grid = new THREE.GridHelper(40, 40, 0x00f0ff, 0x0ea5e9);
  grid.position.y = -4;
  grid.material.transparent = true;
  grid.material.opacity = 0.12;
  scene.add(grid);

  // ---- Mouse tracking ----
  let mx = 0, my = 0;
  window.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth) * 2 - 1;
    my = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  // ---- Animate ----
  function animate() {
    requestAnimationFrame(animate);
    const t = performance.now() * 0.001;

    // Particles rotation + mouse parallax
    particles.rotation.y = t * 0.02 + mx * 0.03;
    particles.rotation.x = Math.sin(t * 0.01) * 0.1 + my * 0.015;

    // Shapes floating + rotation
    shapes.forEach(s => {
      const d = s.userData;
      const sp = d.speed;
      if (d.axis === 'y') { s.rotation.y = t * sp; s.rotation.x = t * sp * 0.5; }
      else if (d.axis === 'x') { s.rotation.x = t * sp; s.rotation.z = t * sp * 0.3; }
      else { s.rotation.z = t * sp; s.rotation.y = t * sp * 0.4; }
      s.position.y = d.baseY + Math.sin(t * sp * 1.7) * 0.5;
      s.position.x = d.baseX + Math.cos(t * sp) * 0.2;
    });

    // Grid pulse
    grid.material.opacity = 0.12 + Math.sin(t * 0.5) * 0.04;

    renderer.render(scene, camera);
  }
  animate();

  // ---- Resize ----
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

/* ===== Navbar scroll effect ===== */
(function () {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });
})();

/* ===== Scroll reveal ===== */
(function () {
  const els = document.querySelectorAll('.reveal, .card, .section-title');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => obs.observe(el));
})();