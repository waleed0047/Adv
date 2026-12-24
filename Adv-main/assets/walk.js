// Scroll walk-through: outside -> shutter opens -> into the empty shop (and back).
import * as THREE from 'three';
import { alignDoorway } from './doorway-align.js';
import { createWetGround } from './water-effect.js';

const CLUTTER = ['clothes-rail', 'rail-upright', 'wood-bench', 'fold-table', 'look-coat', 'look-knit', 'look-shirt'];
const clamp = THREE.MathUtils.clamp;
const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

export function createWalk({ scene, camera, room, front, productIds, onInside }) {
  // empty shop, and no old 3D storefront
  front.visible = false;
  for (const o of [...room.children, ...scene.children]) {
    if (o.isLight || o === room) continue;
    if (CLUTTER.includes(o.name) || productIds.includes(o.name) || o.userData.hotspot || o.isLineSegments || o.position.z > 1.9) o.visible = false;
  }

  const layer = document.getElementById('facadeLayer'), g = layer.getContext('2d');
  const load = src => Object.assign(new Image(), { src });
  const facade = load('/assets/images/facade.png'), shutter = load('/assets/images/shutter.png');
  const wet = createWetGround(facade);

  let target = 0, p = 0, yaw = 0, yawT = 0, pitch = 0, pitchT = 0, inside = false, drag = null;
  const go = v => { target = v; if (!v) yawT = pitchT = 0; };
  const move = d => { target = clamp(target + d, 0, 1); };
  const look = (dx, dy = 0) => { if (!inside) return; yawT = clamp(yawT + dx, -.8, .8); pitchT = clamp(pitchT + dy, -.22, .22); };
  const onUi = e => e.target.closest('button, input, a, #cartDrawer, #searchOverlay, #checkoutOverlay');

  addEventListener('wheel', e => { if (!onUi(e)) move(e.deltaY * (e.deltaMode === 1 ? 16 : 1) * .0005); }, { passive: true });
  addEventListener('pointerdown', e => { if (!onUi(e)) drag = { x: e.clientX, y: e.clientY }; });
  addEventListener('pointerup', () => drag = null);
  addEventListener('pointercancel', () => drag = null);
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (e.pointerType === 'touch') { move(-dy * .0022); look(dx * .003); }
    else look(dx * .0025, dy * .0012);
    drag = { x: e.clientX, y: e.clientY };
  });
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (e.target.matches('input')) return;
    if (k === 'arrowup' || k === 'w') move(.06);
    if (k === 'arrowdown' || k === 's') move(-.06);
    if (k === 'arrowleft' || k === 'a') look(.15);
    if (k === 'arrowright' || k === 'd') look(-.15);
  });

  function drawFacade(t, open) {
    g.clearRect(0, 0, 1600, 900);
    if (!facade.complete || !facade.naturalWidth) return;
    g.save(); g.beginPath(); g.rect(487, 223, 626, 522); g.clip();
    g.drawImage(shutter, 487, 223 - open * 522, 626, 522);
    g.restore();
    g.drawImage(facade, 0, 0);
    if (wet.update(t, layer)) g.drawImage(wet.canvas, 0, 745);
    wet.rain(g);
  }

  function update(dt, t) {
    const follow = 1 - Math.exp(-dt * 4.5);          // same smoothness at any frame rate
    p += (target - p) * follow;
    const z = THREE.MathUtils.lerp(10, -1.8, ease((p - .22) / .78));
    const y = 2.3 - .3 * ease((1.5 - z) / 3);
    const turn = clamp((1 - z) / 2, 0, 1);           // look around only when inside
    yaw += (yawT * turn - yaw) * follow; pitch += (pitchT * turn - pitch) * follow;
    camera.position.set(0, y, z);
    camera.lookAt(Math.sin(yaw) * 5, y + pitch * 5, z - Math.cos(yaw) * 5);
    alignDoorway(camera, layer);
    if (z > 3.2) drawFacade(t, ease(p / .28));
    if (inside !== z < 1) { inside = z < 1; onInside(inside); }
  }

  return { go, update };
}
