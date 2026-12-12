# `PerspectiveMesh` 3D Guide (`pex` Style + React + GSAP)

Reference: [PixiJS v8 `mesh_perspective_3d` Example](https://pixijs.com/8.x/examples?example=mesh_perspective_3d)

---

## 1. Current Setup (Done)

- `pixi.js`, `@pixi/react`, `@pixi/layout`, `gsap`, `@gsap/react` are installed in `package.json`.
- `Application_.js`, `Stats_.js`, and `useStore.js` (window resize tracking) are wired up.
- In `source/Route_/Home.js`:
  - `gsap.registerPlugin(PixiPlugin, useGSAP)` and `PixiPlugin.registerPIXI(pixiJs)` are registered.
  - `Entity` preloads `/asset/image/eggHead.png` and only mounts `<pixiPerspectiveMesh>` once `texture !== Texture.EMPTY`.
  - `cornerDefinition` centers the 4 corners around `(0, 0)` (`[-w/2, -h/2]` → `[-w/2, h/2]`) without `width`/`height` or `pivot` overrides, keeping `scale = 1`.
  - `ref` (`/** @type {pixiJs.PerspectiveMesh} */`) is attached to `<pixiPerspectiveMesh>`.

---

## 2. 3D Projection Helper (Module Scope)

Add `focalLength` and `cornersProject` above `Entity` in `source/Route_/Home.js`:

```js
const focalLength = 400;

/**
 * @type {(
 *   points: { x: number; y: number }[],
 *   angleX: number,
 *   angleY: number,
 *   focal: number
 * ) => [number, number, number, number, number, number, number, number]}
 */
const cornersProject = (points, angleX, angleY, focal) => {
  const cosX = Math.cos(angleX);
  const sinX = Math.sin(angleX);
  const cosY = Math.cos(angleY);
  const sinY = Math.sin(angleY);

  return /** @type {any} */ (
    points.flatMap(({ x, y }) => {
      const x1 = cosY * x;
      const z1 = sinY * x;

      const y2 = cosX * y - sinX * z1;
      const z2 = sinX * y + cosX * z1;

      const scale = focal / (focal + z2);

      return [x1 * scale, y2 * scale];
    })
  );
};
```

---

## 3. Animate Corners with `useGSAP` (Replacing Ticker)

Inside `Entity`:

1. Derive `basePoints` from `cornerDefinition`:
   ```js
   const basePoints = useMemo(() => {
     const { x0, y0, x1, y1, x2, y2, x3, y3 } = cornerDefinition;

     return [
       { x: x0, y: y0 },
       { x: x1, y: y1 },
       { x: x2, y: y2 },
       { x: x3, y: y3 }
     ];
   }, [cornerDefinition]);
   ```

2. Store angles in `rotationRef` and drive `setCorners(...)` via `useGSAP`:
   ```js
   const rotationRef = useRef({ angleX: 0, angleY: 0 });

   useGSAP(
     () => {
       if (!ref.current) {
         return;
       }

       const cornersUpdate = () => {
         const { angleX, angleY } = rotationRef.current;

         ref.current?.setCorners(
           ...cornersProject(basePoints, angleX, angleY, focalLength)
         );
       };

       gsap.to(rotationRef.current, {
         angleY: Math.PI * 2,
         duration: 4,
         ease: 'none',
         repeat: -1,
         onUpdate: cornersUpdate
       });

       gsap.to(rotationRef.current, {
         angleX: 0.35,
         duration: 2,
         ease: 'sine.inOut',
         yoyo: true,
         repeat: -1
       });
     },
     { dependencies: [texture, basePoints] }
   );
   ```

---

## 4. Optional Next Step: Interactive Pointer Tilt

Replace or combine the looping tweens with `gsap.quickTo` on `rotationRef.current` and `onGlobalPointerMove` to tilt the mesh toward the cursor.
