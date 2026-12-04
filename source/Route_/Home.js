import { Assets, Texture, Container, Graphics, AnimatedSprite } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useState, useEffect } from 'react';

import useStore from '#/component/useStore';

const Entity = ({
  entityDefinition: { index, scale, textureDimension, dimension, position },
  textureCollection
}) => {
  useExtend({ Container, Graphics, AnimatedSprite });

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
            .rect(
              ...(() => {
                const { width, height } = dimension;

                return /** @type {const} */ ([
                  -width * 0.5,
                  -height * 0.5,
                  width,
                  height
                ]);
              })()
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

const Container_ = ({ displayDimension }) => {
  useExtend({ Container, Graphics });

  const [textureCollection, textureCollectionSet] = useState(
    /** @type {{ texture: pixiJs.Texture; time: number }[]} */ ([
      { texture: Texture.EMPTY, time: 0 }
    ])
  );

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
    return Array.from({ length: 2 }).map((_, index, collection) => {
      const scale = 2;

      const textureDimension = (() => {
        const [
          {
            texture: { width, height }
          }
        ] = textureCollection;

        return Object.entries({ width, height }).reduce(
          (memo, [key, value]) => ({
            ...memo,
            [key]: value * scale
          }),
          /** @type {{ width: number; height: number }} */ ({})
        );
      })();

      const dimension = Object.entries(textureDimension).reduce(
        (memo, [key, value]) => ({
          ...memo,
          [key]: value + 10 * 2
        }),
        /** @type {{ width: number; height: number }} */ ({})
      );

      const position = Object.entries({
        x: index % collection.length,
        y: 0
      }).reduce((memo, [key, value], index) => {
        const _value = Object.values(dimension)[index];

        return {
          ...memo,
          [key]: value * (_value + 10) + _value * 0.5
        };
      }, /** @type {{ x: number; y: number }} */ ({}));

      return {
        index,
        scale,
        textureDimension,
        dimension,
        position
      };
    });
  }, [textureCollection]);

  const dimension = useMemo(() => {
    const {
      dimension: { width, height },
      position: { x }
    } = entityDefinitionCollection.at(-1);

    return { width: x + width * 0.5, height };
  }, [entityDefinitionCollection]);

  return (
    <pixiContainer
      position={Object.values(displayDimension).reduce((memo, value, index) => {
        const key = !index ? 'x' : 'y';

        const _value = Object.values(dimension)[index];

        return {
          ...memo,
          [key]: (value - _value) * 0.5
        };
      }, {})}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              0,
              0,
              .../** @type {[number, number]} */ (Object.values(dimension))
            )
            .stroke({ width: 1, color: 0x00ff00, alignment: 1 })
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
              0,
              0,
              .../** @type {[number, number]} */ (
                Object.values(displayDimension)
              )
            )
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Container_ displayDimension={displayDimension} />
    </pixiContainer>
  );
};

export default Home;
