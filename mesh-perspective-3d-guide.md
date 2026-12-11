# `PerspectiveMesh` 3D Tutorial Breakdown (`pex` Style + React + GSAP)

Reference: [PixiJS v8 `mesh_perspective_3d` Example](https://pixijs.com/8.x/examples?example=mesh_perspective_3d)

---

## 1. Project Setup Checklist (`Project/pex`)

Before implementing the tutorial in `source/Route_/Home.js`, wire up the base stack to match `~/Documents/Dump/pex`:

1. **Install dependencies** in `package.json`:
   - `pixi.js`
   - `@pixi/react`
   - `gsap`
   - `@gsap/react`
   - *(Optional, if matching `Dump/pex`)* `@pixi/layout`, `pixi-stats`
2. **Application wrapper**:
   - Add `Application_.js` (and `Stats_.js` if desired) in `source/Route_/`.
   - Wrap `<Outlet />` with `<Application_>` in `source/Route_/index.js`.
3. **Window resize store**:
   - Wire up `onWindowResizeHandle` and `window.addEventListener('resize', ...)` in `source/component/useStore.js` so `displayDimension` updates reactively.
4. **Type definitions** *(for `checkJs: true` in `tsconfig.json`)*:
   - Add `source/type/pixi.d.ts` (if using custom `@pixi/react` JSX elements like `pixiPerspectiveMesh` or `pixiLayoutContainer`) and `source/type/gsap.d.ts` if needed.

---

## 2. How `PerspectiveMesh` 3D Works

`PerspectiveMesh` (PixiJS v8.3+) is a 2D subdivided quad (`verticesX`, `verticesY`) that computes UV-level perspective projection from 4 corner coordinates ordered **clockwise** from top-left:

1. `(x0, y0)` — Top-Left
2. `(x1, y1)` — Top-Right
3. `(x2, y2)` — Bottom-Right
4. `(x3, y3)` — Bottom-Left

To simulate 3D rotation without a full 3D engine:

1. Define 4 base corner points centered around `(0, 0)` (e.g. `[-w / 2, -h / 2]` through `[-w / 2, h / 2]`).
2. Rotate each point in 3D space around the Y-axis (`angleY`, yaw) and X-axis (`angleX`, pitch).
3. Project 3D `(x, y, z)` back into 2D using a focal length:
   ```js
   const scale = focalLength / (focalLength + z);
   ```
4. Apply the projected coordinates with `mesh.setCorners(x0, y0, x1, y1, x2, y2, x3, y3)`.

---

## 3. Implementation Breakdown (`source/Route_/Home.js`)

### A. Imports & Plugin Registration

Register `PixiPlugin` and `useGSAP` once at module scope:

```js
import { Assets, PerspectiveMesh, Texture } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';

import useStore from '#/component/useStore';

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);
```

### B. Pure 3D Projection Helpers (Module Scope)

Keep math helpers outside React components and avoid React state updates per frame:

```js
const focalLength = 400;

const basePointsCreate = (width, height) => [
  { x: -width * 0.5, y: -height * 0.5 },
  { x: width * 0.5, y: -height * 0.5 },
  { x: width * 0.5, y: height * 0.5 },
  { x: -width * 0.5, y: height * 0.5 }
];

const cornersProject = (points, angleX, angleY, focal) => {
  const cosX = Math.cos(angleX);
  const sinX = Math.sin(angleX);
  const cosY = Math.cos(angleY);
  const sinY = Math.sin(angleY);

  return points.flatMap(({ x, y }) => {
    const x1 = cosY * x;
    const z1 = sinY * x;

    const y2 = cosX * y - sinX * z1;
    const z2 = sinX * y + cosX * z1;

    const scale = focal / (focal + z2);

    return [x1 * scale, y2 * scale];
  });
};
```

### C. Entity Component (`<pixiPerspectiveMesh />`)

- Call `useExtend({ PerspectiveMesh })` inside the component.
- Store the mesh instance in `meshRef` (`/** @type {pixiJs.PerspectiveMesh} */ (undefined)`).
- Store animated angles in a plain `rotationRef = useRef({ angleX: 0, angleY: 0 })`.
- Load the texture in `useEffect` via `Assets.load(...)` into `[texture, textureSet] = useState(Texture.EMPTY)`.
- Center the mesh using `displayDimension`:
  ```jsx
  <pixiPerspectiveMesh
    ref={meshRef}
    texture={texture}
    verticesX={20}
    verticesY={20}
    position={{ x: width * 0.5, y: height * 0.5 }}
  />
  ```

---

## 4. Replacing Pixi `ticker` / `useTick` with GSAP

### Option 1: Looping 3D Rotation (`useGSAP` + `gsap.to`)

Tween `rotationRef.current` and update corners in `onUpdate`:

```js
useGSAP(
  () => {
    if (!meshRef.current) return;

    gsap.to(rotationRef.current, {
      angleY: Math.PI * 2,
      duration: 4,
      ease: 'none',
      repeat: -1,
      onUpdate: () => {
        const { angleX, angleY } = rotationRef.current;
        const [x0, y0, x1, y1, x2, y2, x3, y3] = cornersProject(
          basePoints,
          angleX,
          angleY,
          focalLength
        );

        meshRef.current?.setCorners(x0, y0, x1, y1, x2, y2, x3, y3);
      }
    });
  },
  { dependencies: [basePoints, texture] }
);
```

### Option 2: Pointer-Driven 3D Tilt (`gsap.quickTo` + `onGlobalPointerMove`)

- Create `gsap.quickTo` setters on `rotationRef.current` for `angleX` and `angleY` with `{ duration: 0.4, ease: 'power3', onUpdate }`.
- In `onGlobalPointerMove`, map pointer `(x, y)` relative to the center of `displayDimension` into target angles and pass them to the `quickTo` setters.

### Option 3: Custom Frame Loop (`gsap.ticker`)

When a raw per-frame callback is needed without fixed tween durations, register with `gsap.ticker.add(onTick)` inside `useGSAP` / `useEffect` and clean up with `gsap.ticker.remove(onTick)`.
