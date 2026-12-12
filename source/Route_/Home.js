import { Container, Graphics, Texture, Assets, Sprite } from 'pixi.js';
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

const Entity = ({
  entityDefinition: { textureIndex, textureDimension, position },
  textureCollection
}) => {
  useExtend({ Container, Graphics, Sprite });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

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
    <pixiContainer ref={ref} position={position}>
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
            .stroke({ width: 1, color: 0x00ff00, alignment: 1, alpha: 0 })
        }
      />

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

  useEffect(() => {
    Assets.load('/asset/sprite/monsters.json').then(({ textures }) =>
      textureCollectionSet(Object.values(textures))
    );
  }, []);

  const entityDefinitionCollection = useMemo(() => {
    return Array.from({ length: 100 }).map((_, index) => {
      const textureIndex = index % textureCollection.length;

      const textureDimension = (() => {
        const { width, height } = textureCollection[textureIndex];

        return { width, height };
      })();

      const position = Object.values(displayDimension).reduce(
        (memo, value, index) => {
          const key = ['x', 'y'][index];

          const _value = Object.values(textureDimension)[index];

          return {
            ...memo,
            [key]: (value - _value) * (0.5 - Math.random())
          };
        },
        {}
      );

      return {
        index,
        textureIndex,
        textureDimension,
        position
      };
    });
  }, [textureCollection, displayDimension]);

  useGSAP(
    () => {
      /** @type {(_: number, __: number, frame: number) => object} */
      const fn = (_, __, frame) =>
        Object.assign(ref.current, {
          rotation: frame * 0.01,
          scale: Math.sin(frame * 0.01)
        });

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
      position={Object.values(displayDimension).reduce((memo, value, index) => {
        const key = ['x', 'y'][index];

        return {
          ...memo,
          [key]: value * 0.5
        };
      }, /** @type {{ x: number; y: number }} */ ({}))}
      eventMode='static'
      cursor='pointer'
      onPointerTap={onPointerTapHandle}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {[number, number]} */ (
                Object.values(displayDimension).map((value) => -value * 0.5)
              ),
              .../** @type {[number, number]} */ (
                Object.values(displayDimension)
              )
            )
            .stroke({ width: 1, color: 0xff0000, alignment: 1, alpha: 0 })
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
