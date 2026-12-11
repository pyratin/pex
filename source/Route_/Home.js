import { Container, Graphics, Texture, Assets, PerspectiveMesh } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/component/useStore';

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

const palette = niceColorPalettes[0];

const Entity = ({ displayDimension }) => {
  useExtend({ PerspectiveMesh });

  const ref = useRef(/** @type {pixiJs.PerspectiveMesh} */ (undefined));

  const [texture, textureSet] = useState(Texture.EMPTY);

  const textureDimension = useMemo(() => {
    const { width, height } = texture;

    return { width, height };
  }, [texture]);

  const cornerDefinition = useMemo(() => {
    const [x, y] = Object.values(textureDimension).map((value) => value * 0.5);

    return {
      x0: -x,
      y0: -y,
      x1: x,
      y1: -y,
      x2: x,
      y2: y,
      x3: -x,
      y3: y
    };
  }, [textureDimension]);

  useEffect(() => {
    Assets.load('/asset/image/eggHead.png').then(textureSet);
  }, []);

  return (
    texture !== Texture.EMPTY && (
      <pixiPerspectiveMesh
        ref={ref}
        texture={texture}
        {...cornerDefinition}
        verticesX={20}
        verticesY={20}
        position={Object.values(displayDimension).reduce(
          (memo, value, index) => {
            const key = ['x', 'y'][index];

            return {
              ...memo,
              [key]: value * 0.5
            };
          },
          {}
        )}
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
              .../** @type {[number, number]} */ (Array(2).fill(0)),
              .../** @type {[number, number]} */ (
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
