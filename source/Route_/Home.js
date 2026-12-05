import { Container, Graphics, Texture, Assets, Sprite } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend, useApplication } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useState, useEffect } from 'react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/component/useStore';

const palette = niceColorPalettes[0];

const dragDefinitionInitial = {
  pointerId: undefined,
  offset: { x: undefined, y: undefined }
};

const Entity = ({ entityDefinition: { dimension, position }, texture }) => {
  useExtend({ Container, Graphics, Sprite });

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

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onPointerMoveHandle = ({ pointerId, global }) => {
    const {
      current: { pointerId: _pointerId, offset }
    } = dragDefinitionRef;

    pointerId === _pointerId &&
      Object.assign(
        ref.current,
        /** @type {pixiJs.ContainerOptions} */ ({
          position: (() => {
            const { x, y } = ref.current.parent.toLocal(global);

            const { x: _x, y: _y } = offset;

            return { x: x + _x, y: y + _y };
          })()
        })
      );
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

    Object.assign(
      currentTarget,
      /** @type {pixiJs.ContainerOptions} */ ({
        alpha: 0.75
      })
    );
  };

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onPointerUpHandle = ({ pointerId, currentTarget }) => {
    const {
      current: { pointerId: _pointerId }
    } = dragDefinitionRef;

    pointerId === _pointerId &&
      (() => {
        Object.assign(dragDefinitionRef, { current: dragDefinitionInitial });

        stage.off('pointermove', onPointerMoveHandle);

        Object.assign(
          currentTarget,
          /** @type {pixiJs.ContainerOptions} */ ({
            alpha: 1
          })
        );
      })();
  };

  return (
    <pixiContainer
      ref={ref}
      position={position}
      eventMode='static'
      cursor='pointer'
      onPointerDown={onPointerDownHandle}
      onPointerUp={onPointerUpHandle}
      onPointerUpOutside={onPointerUpHandle}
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
            .stroke({ width: 1, color: 0x0000ff, alignment: 1, alpha: 0 })
        }
      />

      <pixiSprite texture={texture} anchor={0.5} />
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

  const entityDefinitionCollection = useMemo(() => {
    return Array.from({ length: 20 }).map((_, index) => {
      const dimension = (() => {
        const { width, height } = texture;

        return { width, height };
      })();

      const position = Object.values(displayDimension).reduce(
        (memo, value, index) => {
          const key = !index ? 'x' : 'y';

          const _value = Object.values(dimension)[index];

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
