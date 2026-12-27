// Browser-side STL / STEP analysis: size, volume, watertight check and a 3D thumbnail.
// Files never leave the user's device.
let renderer = null;

// STEP/STP files are read in a background worker (public/occt/step-worker.js) into plain triangles.
// Each file is parsed only once: the analysis and the 3D preview share the result. Files are parsed one at a time.
const stepCache = new WeakMap();
let stepQueue = Promise.resolve();
function readStep(file) {
  const run = async () => {
    const buffer = await file.arrayBuffer();
    return new Promise((ok, fail) => {
      const w = new Worker('/occt/step-worker.js');
      w.onmessage = (e) => { w.terminate(); if (e.data.error) fail(new Error(e.data.error)); else ok(e.data.pos); };
      w.onerror = () => { w.terminate(); fail(new Error('STEP reader failed')); };
      w.postMessage({ buffer }, [buffer]);
    });
  };
  if (!stepCache.has(file)) {
    const p = stepQueue.then(run);
    stepQueue = p.catch(() => {});
    stepCache.set(file, p);
  }
  return stepCache.get(file);
}

async function loadGeo(T, file) {
  if (/\.(step|stp)$/i.test(file.name)) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(await readStep(file), 3));
    return g;
  }
  const { STLLoader } = await import('three/examples/jsm/loaders/STLLoader.js');
  return new STLLoader().parse(await file.arrayBuffer());
}

async function thumbnail(T, geo, bb) {
  try {
    if (!renderer) {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setSize(200, 160);
      renderer.setClearColor(0xffffff, 0);
    }
    const scene = new T.Scene();
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0x178aa1, metalness: 0.25, roughness: 0.45 }));
    const c = new T.Vector3(); bb.getCenter(c); mesh.position.sub(c);
    scene.add(mesh, new T.AmbientLight(0xffffff, 0.75));
    const dl = new T.DirectionalLight(0xffffff, 0.9); dl.position.set(3, 5, 4); scene.add(dl);
    const sz = bb.getSize(new T.Vector3());
    const r = Math.max(sz.x, sz.y, sz.z) || 1;
    const cam = new T.PerspectiveCamera(35, 200 / 160, r / 100, r * 30);
    cam.position.set(r * 1.5, r * 1.3, r * 1.9); cam.lookAt(0, 0, 0);
    renderer.render(scene, cam);
    const url = renderer.domElement.toDataURL('image/webp', 0.75);
    mesh.material.dispose();
    return url;
  } catch (e) { return null; }
}

export async function analyseStl(file) {
  const { T } = await import('./threeCar'); // same trimmed three.js subset the hero car uses
  const geo = await loadGeo(T, file);
  geo.computeVertexNormals(); // recompute: many STL files carry empty or wrong normals
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const size = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z];
  const p = geo.attributes.position.array;
  const tri = p.length / 9;

  let vol = 0, area = 0;
  for (let i = 0; i < p.length; i += 9) {
    const ax = p[i], ay = p[i + 1], az = p[i + 2], bx = p[i + 3], by = p[i + 4], bz = p[i + 5], cx = p[i + 6], cy = p[i + 7], cz = p[i + 8];
    area += Math.hypot((by - ay) * (cz - az) - (bz - az) * (cy - ay), (bz - az) * (cx - ax) - (bx - ax) * (cz - az), (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) / 2;
    vol += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
  }
  const volume = Math.abs(vol) / 1000; // mm³ -> cm³ (assumes the model is in millimetres)

  // Watertight (manifold) check: every edge must be shared by exactly two triangles.
  // STEP files are exact CAD solids and their triangles are made per face, so the edge-sharing test would give false
  // "mesh issues" warnings: skip it for STEP (nothing is shown for it).
  const isStep = /\.(step|stp)$/i.test(file.name);
  let watertight = isStep ? undefined : null;
  if (!isStep && tri <= 120000) {
    const k = (i) => Math.round(p[i] * 1000) + ',' + Math.round(p[i + 1] * 1000) + ',' + Math.round(p[i + 2] * 1000);
    const edges = new Map();
    for (let t = 0; t < tri; t++) {
      const v = [k(t * 9), k(t * 9 + 3), k(t * 9 + 6)];
      for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
        const key = v[a] < v[b] ? v[a] + '|' + v[b] : v[b] + '|' + v[a];
        edges.set(key, (edges.get(key) || 0) + 1);
      }
    }
    watertight = true;
    for (const n of edges.values()) if (n !== 2) { watertight = false; break; }
  }
  const thumb = await thumbnail(T, geo, bb);
  return { size, volume, area: area / 100, triangles: tri, watertight, thumb };
}

// Interactive 3D viewer (drag to rotate, scroll to zoom). Returns a small control object.
export async function mountViewer(el, file) {
  const { T } = await import('./threeCar'); // same trimmed three.js subset the hero car uses
  const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
  const geo = await loadGeo(T, file);
  geo.computeVertexNormals(); geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const w = el.clientWidth || 400, h = el.clientHeight || 300;
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h); renderer.setClearColor(0x14161c);
  el.appendChild(renderer.domElement);
  const scene = new T.Scene();
  const mat = new T.MeshStandardMaterial({ color: 0xd2d6db, metalness: 0.1, roughness: 0.6 });
  const mesh = new T.Mesh(geo, mat);
  mesh.position.sub(bb.getCenter(new T.Vector3()));
  const group = new T.Group(); group.rotation.x = -Math.PI / 2; group.add(mesh); scene.add(group);
  scene.add(new T.AmbientLight(0xffffff, 0.7));
  const dl = new T.DirectionalLight(0xffffff, 0.9); dl.position.set(3, 5, 4); scene.add(dl);
  const r = Math.max(...bb.getSize(new T.Vector3()).toArray()) || 1;
  const cam = new T.PerspectiveCamera(35, w / h, r / 100, r * 60);
  cam.position.set(r * 1.5, r * 1.2, r * 1.9);
  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.enableDamping = true;
  let raf = 0;
  const loop = () => { ctl.update(); renderer.render(scene, cam); raf = requestAnimationFrame(loop); };
  loop();
  const ro = new ResizeObserver(() => {
    const W = el.clientWidth, H = el.clientHeight;
    if (W && H) { renderer.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  });
  ro.observe(el);
  return {
    setScale: (k) => group.scale.setScalar(k),
    setColour: (c) => { if (typeof c === 'string' && c.startsWith('#')) mat.color.set(c); else mat.color.set(0xd2d6db); },
    dispose: () => { cancelAnimationFrame(raf); ro.disconnect(); ctl.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); renderer.domElement.remove(); },
  };
}
