import { useExtend } from '@pixi/react';
import * as pixiJs from 'pixi.js';
import { Container, Texture, Assets, AnimatedSprite, Graphics } from 'pixi.js';
import { useShallow } from 'zustand/react/shallow';
import { useRef, useMemo, useState, useEffect } from 'react';

import useStore from '#/store/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

const Entity = ({
  entityDefinition: { scale, dimension, position, angle },
  textureCollection
}) => {
  useExtend({ Container, AnimatedSprite, Graphics });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useEffect(() => {
    textureCollection[0] !== Texture.EMPTY &&
      /** @type {pixiJs.AnimatedSprite} */ (
        ref.current.getChildAt(1)
      ).gotoAndPlay(Math.floor(Math.random() * textureCollection.length));
  }, [textureCollection]);

  return (
    <pixiContainer ref={ref} position={position} angle={angle}>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .rect(
              .../** @type {TupleType<number, 2>} */ (
                Object.values(dimension).map((value) => -value * 0.5)
              ),
              .../** @type {TupleType<number, 2>} */ (Object.values(dimension))
            )
            .stroke({ width: 0, color: 0xff0000, alignment: 1 })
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
  useExtend({ Container });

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
    return Array.from({ length: 50 }).map((_, index) => {
      const scale = Math.random() + 1;

      const dimension = (() => {
        const [{ width, height }] = /** @type {pixiJs.Texture[]} */ (
          textureCollection
        );

        return Object.fromEntries(
          Object.entries({ width, height }).map(([key, value]) => [
            key,
            value * scale
          ])
        );
      })();

      const position = Object.fromEntries(
        Object.values(displayDimension).map((value, index) => [
          ['x', 'y'][index],
          Math.random() * value
        ])
      );

      const angle = Math.random() * (Math.PI * 2);

      return {
        index,
        scale,
        dimension,
        position,
        angle
      };
    });
  }, [textureCollection, displayDimension]);

  return (
    <pixiContainer>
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
