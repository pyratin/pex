import { useExtend } from '@pixi/react';
import * as pixiJs from 'pixi.js';
import { Container, Texture, Assets, AnimatedSprite, Graphics } from 'pixi.js';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';

import useStore from '#/store/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

const Entity = () => {
  const padding = 20;

  useExtend({ Container, AnimatedSprite, Graphics });

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  const [textureCollection, textureCollectionSet] = useState([Texture.EMPTY]);

  const dimension = useMemo(() => {
    const [{ width, height }] = /** @type {pixiJs.Texture[]} */ (
      textureCollection
    );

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
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {TupleType<number, 2>} */ (
                Object.values(dimension).map(
                  (value) => -(value * 0.5 + padding)
                )
              ),
              .../** @type {TupleType<number, 2>} */ (
                Object.values(dimension).map((value) => value + padding * 2)
              )
            )
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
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
  useExtend({ Container });

  return (
    <pixiContainer>
      <Entity />
    </pixiContainer>
  );
};

export default Home;
