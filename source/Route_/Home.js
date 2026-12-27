import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import * as pixiJs from 'pixi.js';
import { Container, Graphics, Texture, Assets, Sprite } from 'pixi.js';
import { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/store/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

const palette = niceColorPalettes[0];

const Entity = ({
  entityDefinition: { textureIndex, position },
  textureCollection
}) => {
  useExtend({ Container, Sprite });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useGSAP(
    () => {
      gsap.to(ref.current, {
        pixi: { angle: 360 },
        duration: 5,
        ease: 'none',
        repeat: -1
      });
    },
    { dependencies: [] }
  );

  return (
    <pixiContainer ref={ref} position={position}>
      <pixiSprite
        texture={textureCollection[textureIndex]}
        anchor={0.5}
        tint={(() => Math.random() * 0xffffff)()}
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

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  const [textureCollection, textureCollectionSet] = useState([Texture.EMPTY]);

  const entityDefinitionCollection = useMemo(() => {
    return Array.from({ length: 100 }).map((_, index) => {
      const textureIndex = index % textureCollection.length;

      const texture = textureCollection[textureIndex];

      const textureDimension = (() => {
        const { width, height } = texture;

        return { width, height };
      })();

      const position = Object.fromEntries(
        Object.values(displayDimension).map((value, index) => {
          const _value = Object.values(textureDimension)[index];

          return [['x', 'y'][index], (value - _value) * (-0.5 + Math.random())];
        })
      );

      return {
        index,
        textureIndex,
        position
      };
    });
  }, [textureCollection, displayDimension]);

  useEffect(() => {
    Assets.load('/asset/sprite/monsters.json').then(({ textures }) =>
      textureCollectionSet(Object.values(textures))
    );
  }, []);

  useGSAP(
    () => {
      /** @type {(_: number, __: number, frame: number) => object} */
      const fn = (_, __, frame) =>
        Object.assign(
          ref.current,
          /** @type {pixiJs.ContainerOptions} */ ({
            scale: Math.sin(frame * 0.01),
            rotation: frame * 0.01
          })
        );

      gsap.ticker.add(fn);

      return () => gsap.ticker.remove(fn);
    },
    { dependencies: [] }
  );

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onPointerTapHandle = (event) => {
    event.stopPropagation();

    const { currentTarget } = event;

    currentTarget.cacheAsTexture(!currentTarget.isCachedAsTexture);
  };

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
      eventMode='static'
      cursor='pointer'
      onPointerTap={onPointerTapHandle}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {TupleType<number, 2>} */ (
                Object.values(displayDimension).map((value) => -value * 0.5)
              ),
              .../** @type {TupleType<number, 2>} */ (
                Object.values(displayDimension)
              )
            )
            .fill({ color: palette[0] })
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      {entityDefinitionCollection.map((entityDefinition) => (
        <Entity
          key={entityDefinition.index}
          entityDefinition={entityDefinition}
          textureCollection={textureCollection}
        />
      ))}
    </pixiContainer>
  );
};

export default Home;
