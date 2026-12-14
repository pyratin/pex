import { Container, Graphics, Texture, Assets, Sprite } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useRef, useState, useEffect, useMemo } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { useGSAP } from '@gsap/react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/component/useStore';

gsap.registerPlugin(PixiPlugin, InertiaPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

const palette = niceColorPalettes[0];

const Entity = ({
  pointerPositionDeltaRef,
  entityDefinition: { dimension, position },
  texture
}) => {
  useExtend({ Container, Graphics, Sprite });

  const { contextSafe } = useGSAP();

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  const onPointerOverHandle = contextSafe(() => {
    const element = ref.current.getChildAt(1);

    gsap
      .timeline({
        defaults: { overwrite: 'auto' }
      })
      .timeScale(1.2)
      .to(element, {
        inertia: Object.entries(pointerPositionDeltaRef.current).reduce(
          (memo, [key, value]) => ({
            ...memo,
            [key]: /** @type {gsap.InertiaObject} */ ({
              velocity: value * 30,
              end: 0
            })
          }),
          {}
        )
      })
      .fromTo(
        element,
        { pixi: { angle: 0 } },
        {
          pixi: { angle: 'random(-15, 15)' },
          duration: 0.5,
          ease: 'power1.inOut',
          repeat: 1,
          yoyo: true
        },
        '<'
      );
  });

  return (
    <pixiContainer
      ref={ref}
      position={position}
      eventMode='static'
      cursor='pointer'
      onPointerOver={onPointerOverHandle}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {[number, number]} */ (
                Object.values(dimension).map((value) => -value * 0.5)
              ),
              .../** @type {[number, number]} */ (Object.values(dimension))
            )
            .stroke({ width: 1, color: 0x0000ff, alignment: 1, alpha: 0 })
        }
      />

      <pixiSprite texture={texture} anchor={0.5} />
    </pixiContainer>
  );
};

const pointerPositionInitial = { x: 0, y: 0 };

const Container_ = ({ displayDimension }) => {
  useExtend({ Container, Graphics });

  const pointerPositionRef = useRef(pointerPositionInitial);

  const pointerPositionDeltaRef = useRef(pointerPositionInitial);

  const [texture, textureSet] = useState(Texture.EMPTY);

  useEffect(() => {
    Assets.load('/asset/image/bunny.png').then(textureSet);
  }, []);

  const entityDefinitionCollection = useMemo(() => {
    const rowColumnCount = 5;

    const dimension = (() => {
      const { width, height } = texture;

      return Object.entries({ width, height }).reduce(
        (memo, [key, value]) => ({
          ...memo,
          [key]: value + 10 * 2
        }),
        {}
      );
    })();

    return Array.from({ length: rowColumnCount ** 2 }).map((_, index) => {
      const position = Object.entries({
        x: index % rowColumnCount,
        y: Math.floor(index / rowColumnCount)
      }).reduce((memo, [key, value], index) => {
        const _value = Object.values(dimension)[index];

        return {
          ...memo,
          [key]: value * _value + _value * 0.5
        };
      }, /** @type {{ x: number; y: number }} */ ({}));

      return {
        index,
        dimension,
        position
      };
    });
  }, [texture]);

  const dimension = useMemo(() => {
    const {
      dimension,
      position: { x, y }
    } = entityDefinitionCollection.at(-1);

    return Object.entries({ x, y }).reduce((memo, [key, value], index) => {
      const _value = Object.values(dimension)[index];

      return {
        ...memo,
        [key]: value + _value * 0.5
      };
    }, {});
  }, [entityDefinitionCollection]);

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onGlobalPointerMoveHandle = ({ client }) => {
    Object.assign(pointerPositionDeltaRef, {
      current: /** @type {typeof pointerPositionInitial} */ (
        (() => {
          const { x, y } = client;

          const {
            current: { x: _x, y: _y }
          } = pointerPositionRef;

          return { x: x - _x, y: y - _y };
        })()
      )
    });

    Object.assign(pointerPositionRef, {
      current: /** @type {typeof pointerPositionInitial} */ ({ ...client })
    });
  };

  return (
    <pixiContainer
      position={Object.values(displayDimension).reduce((memo, value, index) => {
        const key = ['x', 'y'][index];

        const _value = Object.values(dimension)[index];

        return {
          ...memo,
          [key]: (value - _value) * 0.5
        };
      }, {})}
      eventMode='static'
      cursor='pointer'
      onGlobalPointerMove={onGlobalPointerMoveHandle}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {[number, number]} */ (Array(2).fill(0)),
              .../** @type {[number, number]} */ (Object.values(dimension))
            )
            .stroke({ width: 1, color: 0x00ff00, alignment: 1, alpha: 0 })
        }
      />

      {entityDefinitionCollection.map((entityDefinition) => (
        <Entity
          key={entityDefinition.index}
          pointerPositionDeltaRef={pointerPositionDeltaRef}
          entityDefinition={entityDefinition}
          texture={texture}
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
              .../** @type {[number, number]} */ (Array(2).fill(0)),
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
