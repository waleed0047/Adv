# Water effect integration guide

This project’s exterior water/rain implementation is a working, attached-file design. Treat it as protected: do not rewrite, simplify, or replace the effect unless the user explicitly asks. In particular, do not modify `assets/water-effect.js` as part of unrelated work.

## Current implementation

- `assets/water-effect.js` exports `createWetGround(source)` and returns `{ canvas, update, rain }`.
- `canvas` is a 1600×155 WebGL canvas for facade image rows 745–900. It renders the wet-pavement shader; it is not a Three.js `CanvasTexture` in this project.
- `update(timeInSeconds, sourceCanvas)` uploads the supplied 1600×900 source and draws the effect. Pass `null` to reuse the last uploaded source. It returns `false` if WebGL or source data is unavailable.
- `rain(ctx)` draws 2D rain and impacts in the same 1600×900 image-coordinate space. Clear the separate `#photoRain` canvas before drawing each frame.

## App integration points

- Import `createWetGround` from `./water-effect.js?v=N` in `assets/app.js`. Increment this query version when that module changes.
- `initFacadeLayer()` creates the effect from the loaded `#facadeImage`, creates the 1600×900 source-composite canvas, then places `wet.canvas` absolutely at `(0,745)` with size `1600×155` above the facade.
- While outside (`p < .55`), the normal `tick()` composites the facade, the lifted shutter, and facade details into `wetSourceCanvas`; passes that canvas to `wetGround.update(now/1000, wetSourceCanvas)`; then clears and paints the rain overlay using `wetGround.rain(photoRainContext)`.
- `initCinematicFallback()` has a corresponding exterior animation path. Keep its pavement and rain updates aligned with the fallback facade transform.
- Both effect calls must stop once the camera enters (`p >= .55`). Do not change the interior Three.js scene, camera path, store controls, or scroll-to-enter/exit behavior to adjust this exterior effect.
- The facade is positioned/scaled by `alignDoorway()` in the normal path, which cover-scales it for the viewport; the fallback also cover-scales it. Keep the pavement canvas attached to `#facadeLayer` so it follows that positioning and remains visible on wide screens.
- `#photoRain` is a fixed, screen-sized overlay; its context transform maps the facade’s transformed bounds into facade image coordinates. Preserve that alignment.

## Safe-change checklist

1. Keep the attached `assets/water-effect.js` implementation intact unless the user specifically requests edits to it.
2. Limit requested water changes to exterior integration; do not add unrelated effects to the footpath, its edge, or corners.
3. Preserve calls to both `wetGround.update(...)` and `wetGround.rain(...)` on exterior frames and make sure they are not called once inside.
4. Do not touch interior scene construction, camera movement, or scroll-driven transitions.
5. If changing module code, increment the `water-effect.js?v=` import token. If changing app code, increment the `/assets/app.js?v=` token in `index.html`.
6. Run `node --check assets/app.js`, `node --check assets/water-effect.js`, and `git diff --check`. Do not claim visual/browser verification unless a browser actually runs and the exterior is inspected.
