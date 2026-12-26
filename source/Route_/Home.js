import { useExtend } from '@pixi/react';
import * as pixiJs from 'pixi.js';
import { Container, Texture, Assets, AnimatedSprite, Graphics } from 'pixi.js';
import { useShallow } from 'zustand/react/shallow';
import { useRef, useMemo, useState, useEffect } from 'react';

import useStore from '#/store/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

const Entity = ({
  entityDefinition: { index, scale, dimension, position },
  textureCollection
}) => {
  useExtend({ Container, AnimatedSprite, Graphics });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useEffect(() => {
    textureCollection[0].texture !== Texture.EMPTY &&
      /** @type {pixiJs.AnimatedSprite} */ (ref.current.getChildAt(1)).play();
  }, [textureCollection]);

  return (
    <pixiContainer ref={ref} position={position}>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {TupleType<number, 2>} */ (
                Object.values(dimension).map((value) => -value * 0.5)
              ),
              .../** @type {TupleType<number, 2>} */ (Object.values(dimension))
            )
            .stroke({ width: 1, color: 0x0000ff, alignment: 1 })
        }
      />

      <pixiAnimatedSprite
        textures={textureCollection}
        anchor={0.5}
        scale={scale}
        animationSpeed={!index ? 0.5 : 1}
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

  const [textureCollection, textureCollectionSet] = useState([
    { texture: Texture.EMPTY, time: 0 }
  ]);

  useEffect(() => {
    Assets.load('/asset/sprite/0123456789.json').then(
      ({ textures, data: { frames } }) =>
        textureCollectionSet(
          Object.entries(textures).map(([key, texture]) => ({
            texture,
            time: frames[key].duration
          }))
        )
    );
  }, []);

  const entityDefinitionCollection = useMemo(() => {
    const scale = 2;

    return Array.from({ length: 2 }).map((_, index, collection) => {
      const textureDimension = (() => {
        const [
          {
            texture: { width, height }
          }
        ] = /** @type {{ texture: pixiJs.Texture }[]} */ (textureCollection);

        return { width, height };
      })();

      const dimension = Object.fromEntries(
        Object.entries(textureDimension).map(([key, value]) => [
          key,
          value * scale + 10 * 2
        ])
      );

      const position = Object.fromEntries(
        Object.entries({
          x: index % collection.length,
          y: 0
        }).map(([key, value], index) => {
          const _value = Object.values(dimension)[index];

          return [key, _value * 0.5 + value * (_value + 20)];
        })
      );

      return {
        index,
        scale,
        dimension,
        position
      };
    });
  }, [textureCollection]);

  const dimension = useMemo(() => {
    const {
      dimension: { width, height },
      position: { x, y }
    } = entityDefinitionCollection.at(-1);

    return Object.fromEntries(
      Object.entries({ width: x, height: y }).map(([key, value], index) => [
        key,
        value + [width, height][index] * 0.5
      ])
    );
  }, [entityDefinitionCollection]);

  return (
    <pixiContainer
      position={
        /** @type {{ x: number; y: number }} */ (
          Object.fromEntries(
            Object.values(displayDimension).map((value, index) => [
              ['x', 'y'][index],
              (value - Object.values(dimension)[index]) * 0.5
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
              .../** @type {TupleType<number, 2>} */ (Array(2).fill(0)),
              .../** @type {TupleType<number, 2>} */ (
                Object.values(dimension).map((value) => value)
              )
            )
            .stroke({ width: 0, color: 0x00ff00, alignment: 1 })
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
