import { Container, Graphics, Texture, Assets, Sprite } from 'pixi.js';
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
  useExtend({ Container, Graphics, Sprite });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  const gsapQuickToDefinitionRef = useRef(undefined);

  const [texture, textureSet] = useState(Texture.EMPTY);

  const textureDimension = useMemo(() => {
    const { width, height } = texture;

    return { width, height };
  }, [texture]);

  useEffect(() => {
    Object.assign(gsapQuickToDefinitionRef, {
      current: ['x', 'y'].reduce(
        (memo, key) => ({
          ...memo,
          [key]: gsap.quickTo(ref.current, key, {
            duration: 0.5,
            ease: 'power3'
          })
        }),
        {}
      )
    });
  }, []);

  useEffect(() => {
    Assets.load('/asset/image/bunny.png').then((texture) => {
      Object.assign(
        texture.source,
        /** @type {pixiJs.TextureSourceOptions} */ ({
          scaleMode: 'nearest',
          resolution: 1 / 3
        })
      );

      /** @type {pixiJs.Texture} */ (texture).update();

      textureSet(texture);
    });
  }, [textureDimension]);

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onGlobalPointerMoveHandle = ({ client: { x, y } }) => {
    Object.entries({ x, y }).map(([key, value]) =>
      gsapQuickToDefinitionRef.current[key](value)
    );
  };

  return (
    <pixiContainer
      ref={ref}
      position={Object.values(displayDimension).reduce((memo, value, index) => {
        const key = ['x', 'y'][index];

        return {
          ...memo,
          [key]: value * 0.5
        };
      }, {})}
      eventMode='static'
      cursor='pointer'
      onGlobalPointerMove={onGlobalPointerMoveHandle}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {[number, number]} */ (
                Object.values(textureDimension).map((value) => -value * 0.5)
              ),
              .../** @type {[number, number]} */ (
                Object.values(textureDimension)
              )
            )
            .stroke({ width: 1, color: 0x00ff00, alignment: 1 })
        }
      />

      <pixiSprite texture={texture} anchor={0.5} />
    </pixiContainer>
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
