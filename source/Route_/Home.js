import { Container, Graphics, Assets, Texture, Sprite } from 'pixi.js';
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
  entityDefinition: { textureIndex, position },
  textureCollection
}) => {
  useExtend({ Sprite });

  const ref = useRef(undefined);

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
    <pixiSprite
      ref={ref}
      texture={textureCollection[textureIndex]}
      anchor={0.5}
      position={position}
      tint={(() => Math.random() * 0xffffff)()}
    />
  );
};

const Home = () => {
  useExtend({ Container, Graphics, Sprite });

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

      const position = Object.values(displayDimension).reduce(
        (memo, value, index) => {
          const _value = (() => {
            const { width, height } = textureCollection[textureIndex];

            return !index ? width : height;
          })();

          return {
            ...memo,
            [!index ? 'x' : 'y']: (value - _value) * (Math.random() - 0.5)
          };
        },
        /** @type {{ x: number; y: number }} */ ({})
      );

      return {
        index,
        textureIndex,
        position
      };
    });
  }, [textureCollection, displayDimension]);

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
      position={Object.values(displayDimension).reduce(
        (memo, value, index) => ({
          ...memo,
          [!index ? 'x' : 'y']: value * 0.5
        }),
        /** @type {{ x: number; y: number }} */ ({})
      )}
      eventMode='static'
      cursor='pointer'
      onPointerTap={onPointerTapHandle}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              ...(() => {
                const { width, height } = displayDimension;

                return /** @type {const} */ ([
                  -width * 0.5,
                  -height * 0.5,
                  width,
                  height
                ]);
              })()
            )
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
