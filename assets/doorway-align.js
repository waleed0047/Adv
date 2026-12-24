// Keeps the facade's pavement and opening locked to the 3D store doorway.
// Call once per frame, after the camera has moved and before renderer.render().
import * as THREE from 'three';

const START = { pos: [0, 3.25, 11.4], look: [0, 3.25, 2.2] }; // outside camera from buildScene/scroll spline
const END_Z = 3.2;                                           // finish projection correction as facade fades away
const DOOR = { left: -2.35, right: 2.35, floorY: 0, z: 2.2 }; // facade aperture; floor top is y=0
const IMG = { w: 1600, h: 900, left: 487, right: 1113, bottom: 745 }; // facade px
const FOCUS_Y = 0.7;                                         // vertical crop anchor

function doorway(cam, W, H) {
  const at = x => {
    const v = new THREE.Vector3(x, DOOR.floorY, DOOR.z).project(cam);
    return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H];
  };
  const [l, b] = at(DOOR.left), [r] = at(DOOR.right);
  return { l, r, b };
}

export function alignDoorway(camera, facadeEl, W = innerWidth, H = innerHeight) {
  // where the opening sits when the facade covers the screen
  const s = Math.max(W / IMG.w, H / IMG.h);
  const fx = (W - IMG.w * s) * 0.5, fy = (H - IMG.h * s) * FOCUS_Y;

  // correction needed at the outside camera
  const start = camera.clone();
  start.clearViewOffset();
  start.position.set(...START.pos);
  start.lookAt(...START.look);
  start.updateMatrixWorld();
  const d0 = doorway(start, W, H);
  const zoom = (IMG.right - IMG.left) * s / (d0.r - d0.l);
  const tx = fx + IMG.left * s - zoom * d0.l, ty = fy + IMG.bottom * s - zoom * d0.b;

  // fade the correction out as the camera goes inside (final view is unchanged)
  const k = THREE.MathUtils.clamp((camera.position.z - END_Z) / (START.pos[2] - END_Z), 0, 1);
  const scale = 1 + (zoom - 1) * k;
  if (k > 0) camera.setViewOffset(W, H, -tx * k / scale, -ty * k / scale, W / scale, H / scale);
  else camera.clearViewOffset();

  // move the facade with the projected doorway
  const opacity = THREE.MathUtils.clamp((camera.position.z - 3.2) / 1.3, 0, 1);
  facadeEl.style.opacity = opacity;
  facadeEl.style.visibility = opacity > 0 ? 'visible' : 'hidden';
  if (opacity === 0) return;
  camera.updateMatrixWorld();
  const d = doorway(camera, W, H);
  const sc = (d.r - d.l) / (IMG.right - IMG.left);
  facadeEl.style.transformOrigin = '0 0';
  facadeEl.style.transform = `translate(${d.l - IMG.left * sc}px, ${d.b - IMG.bottom * sc}px) scale(${sc})`;
}
