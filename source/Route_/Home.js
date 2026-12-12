import { Container, Graphics, Texture, Assets, AnimatedSprite } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useState, useEffect } from 'react';

import useStore from '#/component/useStore';

const Entity = ({
  entityDefinition: { scale, dimension, position, rotation },
  textureCollection
}) => {
  useExtend({ Container, Graphics, AnimatedSprite });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useEffect(() => {
    /** @type {pixiJs.AnimatedSprite} */ (
      ref.current.getChildAt(1)
    ).gotoAndPlay(Math.floor(Math.random() * textureCollection.length));
  }, [textureCollection]);

  return (
    <pixiContainer ref={ref} position={position} rotation={rotation}>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {[number, number]} */ (
                Object.values(dimension).map((value) => -value * 0.5)
              ),
              .../** @type {[number, number]} */ (Object.values(dimension))
            )
            .stroke({ width: 1, color: 0x00ff00, alignment: 1, alpha: 0 })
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

  const [textureCollection, textureCollectionSet] = useState([Texture.EMPTY]);

  useEffect(() => {
    Assets.load('/asset/sprite/mc.json').then(({ textures }) =>
      textureCollectionSet(Object.values(textures))
    );
  }, []);

  const entityDefinitionCollection = useMemo(() => {
    const scale = Math.random() + 1;

    const dimension = (() => {
      const [{ width, height }] = textureCollection;

      return Object.entries({ width, height }).reduce(
        (memo, [key, value]) => ({
          ...memo,
          [key]: value * scale
        }),
        {}
      );
    })();

    return Array.from({ length: 50 }).map((_, index) => {
      const position = Object.values(displayDimension).reduce(
        (memo, value, index) => {
          const key = ['x', 'y'][index];

          return {
            ...memo,
            [key]: Math.random() * value
          };
        },
        {}
      );

      const rotation = Math.random() * (Math.PI * 2);

      return {
        index,
        scale,
        dimension,
        position,
        rotation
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
              .../** @type {[number, number]} */ (Array(2).fill(0)),
              .../** @type {[number, number]} */ (
                Object.values(displayDimension)
              )
            )
            .stroke({ width: 1, color: 0xff0000, alignment: 0 })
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
