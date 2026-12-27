// Only the three.js parts the hero car needs. Importing them by name lets the bundler drop the rest of the
// library, so the 3D chunk is much smaller than a full `import('three')`.
import {
  AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, EdgesGeometry,
  ExtrudeGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PerspectiveCamera, Plane, PlaneGeometry, PointLight, Scene, Shape, SphereGeometry, Vector3, WebGLRenderer,
} from 'three';

export const T = {
  AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, EdgesGeometry,
  ExtrudeGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PerspectiveCamera, Plane, PlaneGeometry, PointLight, Scene, Shape, SphereGeometry, Vector3, WebGLRenderer,
};
