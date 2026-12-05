import { Container, Graphics, Texture, Assets, Sprite } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend, useApplication } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useRef, useState, useEffect } from 'react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/component/useStore';

const controlDimension = (() => {
  const height = 24;

  return { width: height * (height * 0.5), height };
})();

const controlStrokeWidth = 2;

const palette = niceColorPalettes[0];

const Sprite_ = ({ scaleFactor, displayDimension }) => {
  useExtend({ Container, Sprite });

  const [texture, textureSet] = useState(Texture.EMPTY);

  useEffect(() => {
    Assets.load('/asset/image/bunny.png').then((texture) => {
      Object.assign(
        texture.source,
        /** @type {pixiJs.TextureSourceOptions} */ ({
          scaleMode: 'nearest',
          resolution: 1 / 3
        })
      );

      /** @type {pixiJs.Texture} */ (texture).update();

      textureSet(texture);
    });
  }, []);

  return (
    <pixiContainer
      position={Object.values(displayDimension).reduce((memo, value, index) => {
        const key = !index ? 'x' : 'y';

        const _value = !index ? 0.5 : 1;

        const __value = (() => {
          const { height } = controlDimension;

          return !index ? 0 : height + 10;
        })();

        return {
          ...memo,
          [key]: value * _value - __value
        };
      }, {})}
    >
      <pixiSprite
        texture={texture}
        anchor={{ x: 0.5, y: 1 }}
        scale={1}
        {...(() => {
          const { width, height } = texture;

          return Object.entries({ width, height }).reduce(
            (memo, [key, value]) => ({
              ...memo,
              [key]: scaleFactor * value + value
            }),
            {}
          );
        })()}
      />
    </pixiContainer>
  );
};

const dragDefinitionInitial = {
  pointerId: undefined,
  offset: { x: undefined, y: undefined }
};

const Control = ({ displayDimension, scaleFactorSet }) => {
  useExtend({ Container, Graphics });

  const {
    app: { stage, screen }
  } = useApplication();

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  const dragDefinitionRef = useRef(dragDefinitionInitial);

  useEffect(() => {
    Object.assign(
      stage,
      /** @type {pixiJs.ContainerOptions} */ ({
        eventMode: 'static',
        hitArea: screen
      })
    );
  }, [stage, screen]);

  useEffect(() => {
    Object.assign(
      ref.current.getChildAt(1),
      /** @type {pixiJs.ContainerOptions} */ ({
        position: (() => {
          const { width, height } = controlDimension;

          return { x: (width - height) * 0.5, y: 0 };
        })()
      })
    );
  }, []);

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onPointerMoveHandle = ({ pointerId, global }) => {
    const {
      current: { pointerId: _pointerId, offset }
    } = dragDefinitionRef;

    pointerId === _pointerId &&
      (() => {
        const element = ref.current.getChildAt(1);

        Object.assign(
          element,
          /** @type {pixiJs.ContainerOptions} */ ({
            position: (() => {
              const _x = (() => {
                const { x } = element.parent.toLocal(global);

                const { x: _x } = offset;

                return x + _x;
              })();

              const { width, height } = controlDimension;

              const x = Math.max(0, Math.min(_x, width - height));

              scaleFactorSet((x / (width - height) - 0.5) * 2 + 1);

              return { x, y: 0 };
            })()
          })
        );
      })();
  };

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onPointerDownHandle = ({ pointerId, global, currentTarget }) => {
    Object.assign(dragDefinitionRef, {
      current: /** @type {typeof dragDefinitionInitial} */ ({
        pointerId,
        offset: (() => {
          const {
            position: { x, y }
          } = currentTarget;

          const { x: _x, y: _y } = currentTarget.parent.toLocal(global);

          return { x: x - _x, y: y - _y };
        })()
      })
    });

    stage.on('pointermove', onPointerMoveHandle);
  };

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onPointerUpHandle = ({ pointerId }) => {
    const {
      current: { pointerId: _pointerId }
    } = dragDefinitionRef;

    pointerId === _pointerId &&
      (() => {
        Object.assign(dragDefinitionRef, { current: dragDefinitionInitial });

        stage.off('pointermove', onPointerMoveHandle);
      })();
  };

  return (
    <pixiContainer
      ref={ref}
      position={Object.values(displayDimension).reduce((memo, value, index) => {
        const key = !index ? 'x' : 'y';

        const _value = Object.values(controlDimension)[index];

        const __value = !index ? 0.5 : 1;

        return {
          ...memo,
          [key]: (value - _value) * __value
        };
      }, {})}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              ...(() => {
                const { width, height } = controlDimension;

                return /** @type {const} */ ([0, 0, width, height]);
              })()
            )
            .stroke({
              width: controlStrokeWidth,
              color: 0xffffff,
              alignment: 1
            })
        }
      />

      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              ...(() => {
                const { height } = controlDimension;

                return /** @type {const} */ ([
                  controlStrokeWidth,
                  controlStrokeWidth,
                  height - controlStrokeWidth * 2,
                  height - controlStrokeWidth * 2
                ]);
              })()
            )
            .fill({ color: 0xffffff })
            .stroke({ width: 1, color: 0x000000, alignment: 1 })
        }
        eventMode='static'
        cursor='pointer'
        onPointerDown={onPointerDownHandle}
        onPointerUp={onPointerUpHandle}
        onPointerUpOutside={onPointerUpHandle}
      />
    </pixiContainer>
  );
};

const Container_ = ({ displayDimension }) => {
  useExtend({ Container });

  const [scaleFactor, scaleFactorSet] = useState(1);

  return (
    <pixiContainer position={{ x: 0, y: -200 }}>
      <Sprite_ scaleFactor={scaleFactor} displayDimension={displayDimension} />

      <Control
        displayDimension={displayDimension}
        scaleFactorSet={scaleFactorSet}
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
            .fill({ color: palette[0] })
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Container_ displayDimension={displayDimension} />
    </pixiContainer>
  );
};

export default Home;
