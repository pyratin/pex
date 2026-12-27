import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import * as pixiJs from 'pixi.js';
import {
  Container,
  Graphics,
  Texture,
  Assets,
  Sprite,
  Rectangle
} from 'pixi.js';
import { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';
import _ from 'lodash';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/store/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

const palette = niceColorPalettes[0];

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
  entityDefinition: { dimension, position, rotation },
  texture
}) => {
  useExtend({ Container, Sprite });

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useGSAP(
    () => {
      const rotationDelta = Math.random() * 0.002 + 0.001;

      const speed = Math.random() * 0.75 + 0.75;

      const fn = () => {
        const rotation = (() => {
          const { rotation } = ref.current;

          return rotation + rotationDelta;
        })();

        const _position = (() => {
          const {
            position: { x, y }
          } = ref.current;

          return /** @type {{ x: number; y: number }} */ (
            Object.fromEntries(
              Object.entries({ x, y }).map(([key, value], index) => [
                key,
                value + Math[['cos', 'sin'][index]](rotation) * speed
              ])
            )
          );
        })();

        const position = {
          ..._position,
          ...(() => {
            const rectanle = rectangleGet(texture, displayDimension);

            switch (true) {
              case _position.x < rectanle.x:
                return { x: _position.x + rectanle.width };

              case _position.x > rectanle.x + rectanle.width:
                return { x: _position.x - rectanle.width };

              case _position.y < rectanle.y:
                return { y: _position.y + rectanle.height };

              case _position.y > rectanle.y + rectanle.height:
                return { y: _position.y - rectanle.height };
            }
          })()
        };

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
    <pixiContainer ref={ref} position={position} rotation={rotation}>
      <pixiSprite
        {...dimension}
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

  const entityDefinitionCollection = useMemo(() => {
    return Array.from({ length: 20 }).map((_, index) => {
      const scale = Math.random() * 0.5 + 1;

      const dimension = (() => {
        const { width, height } = texture;

        return Object.fromEntries(
          Object.entries({ width, height }).map(([key, value]) => [
            key,
            value * scale
          ])
        );
      })();

      const position = Object.fromEntries(
        Object.values(displayDimension).map((value, index) => {
          const _value = Object.values(dimension)[index];

          return [
            ['x', 'y'][index],
            _value * 0.5 + (value - _value) * Math.random()
          ];
        })
      );

      return {
        index,
        scale,
        dimension,
        position,
        rotation: Math.random() * (Math.PI * 2)
      };
    });
  }, [texture, displayDimension]);

  useEffect(() => {
    Assets.load('/asset/image/eggHead.png').then(textureSet);
  }, []);

  return (
    <pixiContainer>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {TupleType<number, 2>} */ ([0, 0]),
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
          texture={texture}
        />
      ))}
    </pixiContainer>
  );
};

export default Home;
