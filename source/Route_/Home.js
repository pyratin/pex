import { Container, Graphics, Texture, Assets, Sprite } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend, useApplication } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useRef, useState, useEffect, useMemo } from 'react';

import useStore from '#/component/useStore';

const controlStrokeWidth = 2;

const Sprite_ = ({
  scaleFactor,
  texture,
  controlDimension,
  displayDimension
}) => {
  useExtend({ Sprite });

  return (
    <pixiSprite
      texture={texture}
      anchor={{ x: 0.5, y: 1 }}
      position={(() => {
        const { width, height } = displayDimension;

        const { height: _height } = controlDimension;

        return { x: width * 0.5, y: height - (_height + 10) };
      })()}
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
  );
};

const dragDefinitionInitial = {
  pointerId: undefined,
  offset: { x: undefined, y: undefined }
};

const Control = ({ controlDimension, displayDimension, scaleFactorSet }) => {
  useExtend({ Container, Graphics });

  const {
    app: { stage, screen }
  } = useApplication();

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  const dragDefinitionRef = useRef(dragDefinitionInitial);

  useEffect(() => {
    Object.assign(
      ref.current.getChildAt(1),
      /** @type {pixiJs.GraphicsOptions} */ ({
        position: (() => {
          const { width, height } = controlDimension;

          return { x: (width - height) * 0.5, y: 0 };
        })()
      })
    );
  }, [controlDimension]);

  useEffect(() => {
    Object.assign(
      stage,
      /** @type {pixiJs.ContainerOptions} */ ({
        eventMode: 'static',
        hitArea: screen
      })
    );
  }, [stage, screen]);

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
          /** @type {pixiJs.GraphicsOptions} */ ({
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
            position: { x }
          } = currentTarget;

          const { x: _x } = currentTarget.parent.toLocal(global);

          return { x: x - _x };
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
      position={(() => {
        const { width, height } = displayDimension;

        const { width: _width, height: _height } = controlDimension;

        return { x: (width - _width) * 0.5, y: height - _height };
      })()}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {[number, number]} */ (Array(2).fill(0)),
              .../** @type {[number, number]} */ (
                Object.values(controlDimension)
              )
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

                const _height = height - controlStrokeWidth * 2;

                return /** @type {const} */ ([
                  controlStrokeWidth,
                  controlStrokeWidth,
                  _height,
                  _height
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
  const controlDimension = useMemo(() => {
    const height = 24;

    return { width: height * (height * 0.5), height };
  }, []);

  useExtend({ Container });

  const [texture, textureSet] = useState(Texture.EMPTY);

  const [scaleFactor, scaleFactorSet] = useState(1);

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
      position={{
        x: 0,
        y: -100
      }}
    >
      <Sprite_
        scaleFactor={scaleFactor}
        texture={texture}
        controlDimension={controlDimension}
        displayDimension={displayDimension}
      />

      <Control
        controlDimension={controlDimension}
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
              .../** @type {[number, number]} */ (Array(2).fill(0)),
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
