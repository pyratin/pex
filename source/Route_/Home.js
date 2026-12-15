import {
  Container,
  Graphics,
  Texture,
  Assets,
  PerspectiveMesh,
  Rectangle
} from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/component/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

const palette = niceColorPalettes[0];

const cornerGet = (
  { current: { x, y } },
  { x0, y0, x1, y1, x2, y2, x3, y3 }
) => {
  const [cosX, sinX, cosY, sinY] = [x, y].flatMap((value) =>
    ['cos', 'sin'].map((operator) => Math[operator](value))
  );

  return [
    { x: x0, y: y0 },
    { x: x1, y: y1 },
    { x: x2, y: y2 },
    { x: x3, y: y3 }
  ].flatMap(({ x, y }) => {
    const _x = cosY * x;

    const z = sinY * x;

    const _y = cosX * y - sinX * z;

    const _z = cosX * z + sinX * y;

    return [_x, _y].map((value) => value * (400 / (400 + _z)));
  });
};

const Entity = ({ displayDimension }) => {
  useExtend({ PerspectiveMesh });

  const ref = useRef(/** @type {pixiJs.PerspectiveMesh} */ (undefined));

  const rotationRef = useRef({ x: 0, y: 0 });

  const gsapQuickToDefinitionRef = useRef(undefined);

  const [texture, textureSet] = useState(Texture.EMPTY);

  const textureDimension = useMemo(() => {
    const { width, height } = texture;

    return { width, height };
  }, [texture]);

  const cornerDefinition = useMemo(() => {
    const [x, y] = Object.values(textureDimension).map((value) => value * 0.5);

    return { x0: -x, y0: -y, x1: x, y1: -y, x2: x, y2: y, x3: -x, y3: y };
  }, [textureDimension]);

  useEffect(() => {
    Assets.load('/asset/image/eggHead.png').then(textureSet);
  }, []);

  useEffect(() => {
    const onUpdate = () =>
      ref.current.setCorners(
        .../** @type {TupleType<number, 8>} */ (
          cornerGet(rotationRef, cornerDefinition)
        )
      );

    Object.assign(gsapQuickToDefinitionRef, {
      current: Object.fromEntries(
        ['x', 'y'].map((key) => [
          key,
          gsap.quickTo(rotationRef.current, key, {
            duration: 0.4,
            ease: 'power3.out',
            onUpdate
          })
        ])
      )
    });
  }, [cornerDefinition]);

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onPointerMoveHandle = ({ global, currentTarget }) => {
    const { x, y } = currentTarget.toLocal(global);

    Object.entries({ x: y, y: x })
      .map(([key, value], index) => [
        key,
        (value / (Object.values(textureDimension).reverse()[index] * 0.5)) * 0.4
      ])
      .map(([key, value]) => gsapQuickToDefinitionRef.current[key](value));
  };

  const onPointerOutHandle = () =>
    ['x', 'y'].map((key) => gsapQuickToDefinitionRef.current[key](0));

  return (
    texture !== Texture.EMPTY && (
      <pixiPerspectiveMesh
        ref={ref}
        texture={texture}
        verticesX={20}
        verticesY={20}
        {...cornerDefinition}
        position={
          /** @type {{ x: number; y: number }} */ (
            Object.fromEntries(
              Object.values(displayDimension).map((value, index) => [
                ['x', 'y'][index],
                value * 0.5
              ])
            )
          )
        }
        hitArea={
          new Rectangle(
            .../** @type {TupleType<number, 2>} */ (
              Object.values(cornerDefinition).slice(0, 2)
            ),
            .../** @type {TupleType<number, 2>} */ (
              Object.values(textureDimension)
            )
          )
        }
        eventMode='static'
        cursor='pointer'
        onPointerMove={onPointerMoveHandle}
        onPointerOut={onPointerOutHandle}
      />
    )
  );
};

const Home = () => {
  useExtend({ Container, Graphics });

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  return (
    <pixiContainer>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {TupleType<number, 2>} */ (Array(2).fill(0)),
              .../** @type {TupleType<number, 2>} */ (
                Object.values(displayDimension)
              )
            )
            .fill({ color: palette[0] })
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Entity displayDimension={displayDimension} />
    </pixiContainer>
  );
};

export default Home;
