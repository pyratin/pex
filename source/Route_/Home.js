import { Container, Graphics, Texture, Assets, AnimatedSprite } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';

import useStore from '#/component/useStore';

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

const Entity = ({ displayDimension }) => {
  const padding = 20;

  useExtend({ Container, Graphics, AnimatedSprite });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  const [textureCollection, textureCollectionSet] = useState([Texture.EMPTY]);

  const textureDimension = useMemo(() => {
    const [{ width, height }] = textureCollection;

    return { width, height };
  }, [textureCollection]);

  useEffect(() => {
    Assets.load('/asset/sprite/fighter.json').then(({ textures }) =>
      textureCollectionSet(Object.values(textures))
    );
  }, []);

  useEffect(() => {
    textureCollection[0] !== Texture.EMPTY &&
      /** @type {pixiJs.AnimatedSprite} */ (ref.current.getChildAt(1)).play();
  }, [textureCollection]);

  useGSAP(
    () => {
      gsap.to(ref.current, {
        pixi: { angle: 360 },
        duration: 10,
        ease: 'none',
        repeat: -1
      });
    },
    { dependencies: [] }
  );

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
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {[number, number]} */ (
                Object.values(textureDimension).map(
                  (value) => -value * 0.5 - padding
                )
              ),
              .../** @type {[number, number]} */ (
                Object.values(textureDimension).map(
                  (value) => value + padding * 2
                )
              )
            )
            .stroke({ width: 1, color: 0x00ff00, alignment: 1 })
        }
      />

      <pixiAnimatedSprite
        textures={textureCollection}
        anchor={0.5}
        animationSpeed={0.5}
      />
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
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Entity displayDimension={displayDimension} />
    </pixiContainer>
  );
};

export default Home;
