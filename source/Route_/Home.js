import {
  Container,
  Graphics,
  Texture,
  Assets,
  Sprite,
  Rectangle
} from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';
import _ from 'lodash';

import useStore from '#/component/useStore';

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

const rectangleGet = _.memoize(
  ({ width, height }, { width: _width, height: _height }) => {
    const padding = Math.max(width, height);

    return new Rectangle(
      -padding,
      -padding,
      _width + padding * 2,
      _height + padding * 2
    );
  },
  ({ width, height }, { width: _width, height: _height }) =>
    `${width}-${height}--${_width}-${_height}`
);

const Entity = ({
  entityDefinition: { dimension, position },
  texture,
  displayDimension
}) => {
  useExtend({ Container, Graphics, Sprite });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useGSAP(
    () => {
      const rotationDelta = Math.random() * 0.001 + 0.001;

      const speed = Math.random() * 1 + 1;

      const fn = () => {
        const rotation = (() => {
          const { rotation } = ref.current;

          return rotation + rotationDelta;
        })();

        const position = (() => {
          const position = Object.entries(
            (() => {
              const {
                position: { x, y }
              } = ref.current;

              return { x, y };
            })()
          ).reduce((memo, [key, value], index) => {
            const operator = !index ? 'cos' : 'sin';

            return {
              ...memo,
              [key]: value + Math[operator](rotation) * speed
            };
          }, /** @type {{ x: number; y: number }} */ ({}));

          return {
            ...position,
            ...(() => {
              const rectangle = rectangleGet(texture, displayDimension);

              switch (true) {
                case position.x < rectangle.x:
                  return { x: position.x + rectangle.width };

                case position.x > rectangle.x + rectangle.width:
                  return { x: position.x - rectangle.width };

                case position.y < rectangle.y:
                  return { y: position.y + rectangle.height };

                case position.y > rectangle.y + rectangle.height:
                  return { y: position.y - rectangle.height };
              }
            })()
          };
        })();

        Object.assign(
          ref.current,
          /** @type {pixiJs.ContainerOptions} */ ({
            position,
            rotation
          })
        );
      };

      texture !== Texture.EMPTY && gsap.ticker.add(fn);

      return () => gsap.ticker.remove(fn);
    },
    { dependencies: [texture] }
  );

  return (
    <pixiContainer
      ref={ref}
      position={position}
      rotation={(() => Math.random() * (Math.PI * 2))()}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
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
            .stroke({ width: 1, color: 0x00ff00, alignment: 1, alpha: 0 })
        }
      />

      <pixiSprite
        texture={texture}
        anchor={0.5}
        rotation={Math.PI * 0.5}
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

  const [texture, textureSet] = useState(Texture.EMPTY);

  useEffect(() => {
    Assets.load('/asset/image/eggHead.png').then(textureSet);
  }, []);

  const entityDefinitionCollection = useMemo(() => {
    return Array.from({ length: 20 }).map((_, index) => {
      const dimension = (() => {
        const { width, height } = texture;

        return { width, height };
      })();

      const position = Object.values(displayDimension).reduce(
        (memo, value, index) => {
          const key = !index ? 'x' : 'y';

          const _value = (() => {
            const { width, height } = texture;

            return !index ? width : height;
          })();

          return {
            ...memo,
            [key]: Math.random() * (value - _value) + _value * 0.5
          };
        },
        /** @type {{ x: number; y: number }} */ ({})
      );

      return {
        index,
        dimension,
        position
      };
    });
  }, [texture, displayDimension]);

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
          texture={texture}
          displayDimension={displayDimension}
        />
      ))}
    </pixiContainer>
  );
};

export default Home;
