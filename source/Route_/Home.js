import { Assets, Texture, Container, Graphics, AnimatedSprite } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useState, useEffect } from 'react';

import useStore from '#/component/useStore';

const Entity = ({
  entityDefinition: { scale, textureDimension, position, roration },
  textureCollection
}) => {
  useExtend({ Container, Graphics, AnimatedSprite });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useEffect(() => {
    textureCollection[0] !== Texture.EMPTY &&
      /** @type {pixiJs.AnimatedSprite} */ (
        ref.current.getChildAt(1)
      ).gotoAndPlay(Math.floor(Math.random() * textureCollection.length));
  }, [textureCollection]);

  return (
    <pixiContainer ref={ref} position={position} rotation={roration}>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              ...(() => {
                const { width, height } = textureDimension;

                return /** @type {const} */ ([
                  -width * 0.5,
                  -height * 0.5,
                  width,
                  height
                ]);
              })()
            )
            .stroke({ width: 0, color: 0x00ff00, alignment: 1 })
        }
      />

      <pixiAnimatedSprite
        textures={textureCollection}
        anchor={0.5}
        scale={scale}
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

  const [textureCollection, textureCollectionSet] = useState(
    /** @type {pixiJs.Texture[]} */ ([Texture.EMPTY])
  );

  useEffect(() => {
    Assets.load('/asset/sprite/mc.json').then(({ textures }) =>
      textureCollectionSet(Object.values(textures))
    );
  }, []);

  const entityDefinitionCollection = useMemo(() => {
    return Array.from({ length: 50 }).map((_, index) => {
      const scale = Math.random() + 1;

      const textureDimension = (() => {
        const [{ width, height }] = textureCollection;

        return Object.entries({ width, height }).reduce(
          (memo, [key, value]) => ({
            ...memo,
            [key]: value * scale
          }),
          /** @type {{ x: number; y: number }} */ ({})
        );
      })();

      const dimension = textureDimension;

      const position = Object.values(displayDimension).reduce(
        (memo, value, index) => {
          const key = !index ? 'x' : 'y';

          return {
            ...memo,
            [key]: Math.random() * value
          };
        },
        {}
      );

      return {
        index,
        scale,
        textureDimension,
        dimension,
        position,
        roration: Math.random() * (Math.PI * 2)
      };
    });
  }, [textureCollection, displayDimension]);

  return (
    <pixiContainer>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              0,
              0,
              .../** @type {[number, number]} */ (
                Object.values(displayDimension)
              )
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
