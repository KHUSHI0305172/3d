// Reads a STEP/STP file in the background (so the page never freezes) and returns the triangles as a flat
// Float32Array: 9 numbers (3 corners x xyz) per triangle, in millimetres - the same layout the STL analysis uses.
// The file never leaves the visitor's device. occt-import-js is LGPL-2.1 (licence files are in this folder).
importScripts('/occt/occt-import-js.js');
let ready = null;
self.onmessage = async (ev) => {
  try {
    ready = ready || occtimportjs({ locateFile: (p) => '/occt/' + p });
    const occt = await ready;
    const r = occt.ReadStepFile(new Uint8Array(ev.data.buffer), { linearUnit: 'millimeter', linearDeflection: 0.1, angularDeflection: 0.5 });
    if (!r || !r.success || !r.meshes || !r.meshes.length) throw new Error('Could not read STEP file');
    let tri = 0;
    for (const m of r.meshes) tri += m.index.array.length / 3;
    const pos = new Float32Array(tri * 9);
    let o = 0;
    for (const m of r.meshes) {
      const p = m.attributes.position.array, ix = m.index.array;
      for (let i = 0; i < ix.length; i++) { const a = ix[i] * 3; pos[o++] = p[a]; pos[o++] = p[a + 1]; pos[o++] = p[a + 2]; }
    }
    self.postMessage({ pos }, [pos.buffer]);
  } catch (e) {
    self.postMessage({ error: String((e && e.message) || e) });
  }
};
