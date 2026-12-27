import { useExtend, useApplication } from '@pixi/react';
import * as pixiJs from 'pixi.js';
import {
  Container,
  Graphics,
  BlurFilter,
  Texture,
  Rectangle,
  Sprite,
  Assets
} from 'pixi.js';
import { useShallow } from 'zustand/react/shallow';
import { useRef, useState, useEffect } from 'react';

import useStore from '#/store/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

const Sprite_ = () => {
  useExtend({ Sprite });

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  const [texture, textureSet] = useState(Texture.EMPTY);

  useEffect(() => {
    Assets.load('/asset/image/bg_grass.jpg').then(textureSet);
  }, []);

  return <pixiSprite texture={texture} {...displayDimension} />;
};

const Entity = () => {
  const radius = 90;

  const blurFilterStrength = 10;

  const dimension = (radius + blurFilterStrength) * 2;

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
          .../** @type {TupleType<number, 2>} */ (Array(2).fill(0)),
          .../** @type {TupleType<number, 2>} */ (Array(2).fill(dimension))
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
            .clear()
            .circle(
              .../** @type {TupleType<number, 2>} */ (
                Array(2).fill(dimension * 0.5)
              ),
              radius
            )
            .fill({ color: 0xffffff })
        }
        filters={[new BlurFilter({ strength: blurFilterStrength })]}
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
    ref.current.getChildAt(0).setMask({
      mask: ref.current.getChildAt(1).getChildAt(1)
    });
  }, []);

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onPointerMoveHandle = ({ client: { x, y }, currentTarget }) => {
    const element = currentTarget.getChildAt(1);

    const { width, height } = element.getChildAt(1);

    Object.assign(
      element,
      /** @type {pixiJs.ContainerOptions} */ ({
        position: /** @type {{ x: number; y: number }} */ (
          Object.fromEntries(
            Object.entries({ x, y }).map(([key, value], index) => [
              key,
              value - [width, height][index] * 0.5
            ])
          )
        )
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
      <Sprite_ />

      <Entity />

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
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />
    </pixiContainer>
  );
};

export default Home;
