import { useExtend, useApplication } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import * as pixiJs from 'pixi.js';
import { Container, Graphics, Texture, Assets, Sprite } from 'pixi.js';
import niceColorsPalette from 'nice-color-palettes';
import { useMemo, useRef, useState, useEffect } from 'react';

import useStore from '#/store/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

const palette = niceColorsPalette[0];

const dragDefinitionInitial = {
  pointerId: undefined,
  offset: { x: undefined, y: undefined }
};

const Entity = ({ entityDefinition: { position }, texture }) => {
  useExtend({ Sprite });

  const {
    app: { stage, screen }
  } = useApplication();

  const ref = useRef(/** @type {pixiJs.Sprite} */ (undefined));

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
      /** @type {pixiJs.SpriteOptions} */ ({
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
          /** @type {pixiJs.SpriteOptions} */ ({
            alpha: 1
          })
        );
      })();
  };

  return (
    <pixiSprite
      ref={ref}
      texture={texture}
      anchor={0.5}
      position={position}
      eventMode='static'
      cursor='pointer'
      onPointerDown={onPointerDownHandle}
      onPointerUp={onPointerUpHandle}
      onPointerUpOutside={onPointerUpHandle}
    />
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
    const dimension = (() => {
      const { width, height } = texture;

      return { width, height };
    })();

    return Array.from({ length: 10 }).map((_, index) => {
      const position = /** @type {{ x: number; y: number }} */ (
        Object.fromEntries(
          Object.values(displayDimension).map((value, index) => {
            const _value = Object.values(dimension)[index];

            return [
              ['x', 'y'][index],
              _value * 0.5 + (value - _value) * Math.random()
            ];
          })
        )
      );

      return {
        index,
        position
      };
    });
  }, [texture, displayDimension]);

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
    <pixiContainer>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {TupleType<number, 2>} */ (Array(2).fill(0)),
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
