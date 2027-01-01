# PixiJS 3D (`@pixi/3d`) — Pure 3D Roadmap ([pixijs.com/3d/examples](https://pixijs.com/3d/examples))

## Progress So Far

- **Hello Cube**: `View3D`, `CubeGeometry`, `Material3D`, `useTick` rotation
- **Orbit Camera**: `OrbitCamera`
- **Lighting & Shadows**: `DirectionalLight` (`castShadow`) + `Floor` (`receiveShadow`)
- **3D Pointer Events**: `eventMode='dynamic'`, hover scale, tap color cycle
- **Texturing**: `Assets.load` -> `baseColorTexture` on `Floor`
- **Geometries, PBR & `Container3D` Hierarchy**: `Satellite` (`SphereGeometry`, `TorusGeometry`, `metallic` / `roughness` / `emissive`, nested `<pixiContainer3D>` orbit around global origin)
- **Lights & Fog**: `AmbientLight`, `PointLight`, `fog` on `<pixiView3D>`

---

## Next Small Step: Instancing (`BatchedMesh3D`)

Render a ring of hundreds of 3D meshes (e.g., floating pebbles or pillars around `Floor`) in a single batch without creating a scene node per mesh.

### 1. Imports

Add `BatchedMesh3D`, `RenderPassBit`, `Matrix4`, `Quaternion`, and `IcosahedronGeometry` (or `CubeGeometry`) from `'@pixi/3d'`:

```js
import {
  BatchedMesh3D,
  RenderPassBit,
  Matrix4,
  Quaternion,
  IcosahedronGeometry
} from '@pixi/3d';
```

### 2. Create `<InstancedRing />` with `BatchedMesh3D`

Register `BatchedMesh3D` with `useExtend({ BatchedMesh3D })`, build a shared `geometry` + `material`, and populate each slot in `useEffect`:

```jsx
const COUNT = 200;

const InstancedRing = () => {
  useExtend({ BatchedMesh3D });

  const ref = useRef(/** @type {pixi3D.BatchedMesh3D} */ (undefined));

  const geometry = useMemo(() => new IcosahedronGeometry({ radius: 0.04 }), []);

  const material = useMemo(
    () =>
      new Material3D({ baseColor: palette[2], roughness: 0.4, metallic: 0.6 }),
    []
  );

  useEffect(() => () => geometry.destroy(), [geometry]);

  useEffect(() => () => material.destroy(), [material]);

  useEffect(() => {
    const batched = ref.current;
    const rotation = new Quaternion();
    const matrix = new Matrix4();

    Array.from({ length: COUNT }).forEach((_, i) => {
      const angle = (i / COUNT) * Math.PI * 2;
      const radius = 1.2 + (i % 5) * 0.12;

      rotation.setFromEuler(i * 0.3, angle, 0);
      matrix.compose(
        {
          x: Math.cos(angle) * radius,
          y: 0.06 + (i % 3) * 0.04,
          z: Math.sin(angle) * radius
        },
        rotation,
        { x: 1, y: 1, z: 1 }
      );

      batched.setGeometryAt(i, geometry);
      batched.setMaterialAt(i, material);
      batched.setMatrixAt(i, matrix);
      batched.setPassesAt(i, RenderPassBit.OPAQUE | RenderPassBit.SHADOW);
    });
  }, [geometry, material]);

  useTick(({ deltaTime }) => {
    Object.assign(
      ref.current.rotation,
      /** @type {Partial<pixi3D.PointData3D>} */ ({
        y: ref.current.rotation.y + deltaTime * 0.002
      })
    );
  });

  return <pixiBatchedMesh3D ref={ref} size={COUNT} cull='gpu' />;
};
```

### 3. Add `<InstancedRing />` inside `<pixiView3D>`

Drop `<InstancedRing />` into `Home` next to `<Cube />`, `<Satellite />`, and `<Floor />`.

Key `BatchedMesh3D` tips:

- `size` is fixed at construction; use `batched.setVisibleAt(i, false)` to hide/despawn slots without rebuilding.
- Updating `batched.setMatrixAt(i, matrix)` per frame is just a fast array write—or rotate the parent `<pixiBatchedMesh3D>` to move all slots at once.
- For per-slot colors or shader parameters without extra materials, pass `instanceData` on `BatchedMesh3DOptions` and update via `setInstanceDataAt(i, name, ...)`.

---

## Pure 3D Roadmap (Before 2D + 3D Integration)

1. ~~**Geometries, PBR & Hierarchy**~~: `SphereGeometry`, `TorusGeometry`, `metallic` / `roughness` / `emissive`, `Container3D`
2. ~~**Lights & Fog**~~: `AmbientLight`, `PointLight` / `SpotLight`, `Fog`
3. **Instancing (`BatchedMesh3D`)** _(current step)_: render hundreds of 3D meshes in one draw
4. **Models & Animation (`Model3D`)**: load `.glb` / `.gltf` with `Assets.load` and play `AnimationPlayer`
5. **Post-Processing (`Pass3D`)**: bloom / screen-space effects
6. **2D + 3D Integration** _(saved for last)_: `ContainerTexture`, `Filters`, `Screen and World`
