import {
  Container,
  Graphics,
  BlurFilter,
  Texture,
  Sprite,
  Rectangle,
  Assets
} from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend, useApplication } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useRef, useState, useEffect } from 'react';

import useStore from '#/component/useStore';

const Sprite_ = ({ displayDimension }) => {
  useExtend({ Sprite });

  const [texture, textureSet] = useState(Texture.EMPTY);

  useEffect(() => {
    Assets.load('/asset/image/bg_grass.jpg').then(textureSet);
  }, []);

  return <pixiSprite texture={texture} {...displayDimension} />;
};

const Entity = () => {
  const radius = 90;

  const blurStrength = 10;

  const dimension = (radius + blurStrength) * 2;

  const filters = [new BlurFilter({ strength: blurStrength })];

  useExtend({ Container, Graphics, Sprite });

  const {
    app: { renderer }
  } = useApplication();

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  const [texture, textureSet] = useState(Texture.EMPTY);

  useEffect(() => {
    const element = ref.current.getChildAt(0);

    textureSet(
      renderer.generateTexture({
        target: element,
        frame: new Rectangle(
          .../** @type {[number, number]} */ (Array(2).fill(0)),
          .../** @type {[number, number]} */ (Array(2).fill(dimension))
        )
      })
    );

    Object.assign(
      element,
      /** @type {pixiJs.GraphicsOptions} */ ({
        visible: false
      })
    );
  }, [dimension, renderer]);

  return (
    <pixiContainer ref={ref}>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .circle(
              .../** @type {[number, number]} */ (
                Array(2).fill(dimension * 0.5)
              ),
              radius
            )
            .fill({ color: 0xffffff })
        }
        filters={filters}
      />

      <pixiSprite texture={texture} />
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

  useEffect(() => {
    ref.current.getChildAt(1).setMask({
      mask: ref.current.getChildAt(2).getChildAt(1)
    });
  }, []);

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onPointerMoveHandle = ({ client, currentTarget }) => {
    const element = currentTarget.getChildAt(2);

    Object.assign(
      element,
      /** @type {pixiJs.ContainerOptions} */ ({
        position: (() => {
          const { x, y } = client;

          return Object.entries({ x, y }).reduce(
            (memo, [key, value], index) => {
              const _value = (() => {
                const { width, height } = element.getChildAt(1);

                return [width, height][index];
              })();

              return {
                ...memo,
                [key]: value - _value * 0.5
              };
            },
            {}
          );
        })()
      })
    );
  };

  return (
    <pixiContainer
      ref={ref}
      eventMode='static'
      cursor='pointer'
      onPointerMove={onPointerMoveHandle}
    >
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
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Sprite_ displayDimension={displayDimension} />

      <Entity />
    </pixiContainer>
  );
};

export default Home;
