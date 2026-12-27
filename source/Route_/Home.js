import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import * as pixiJs from 'pixi.js';
import { Container, Graphics } from 'pixi.js';
import { useRef, useEffect } from 'react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/store/useStore';

/**
 * @import {
 *   Tuple,
 *   Tuple as TupleType
 * } from '#/type/tuple'
 */

const palette = niceColorPalettes[0];

const Entity = () => {
  const dimension = 300;

  useExtend({ Container, Graphics });

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useEffect(() => {
    /** @type {pixiJs.Graphics} */ (ref.current.getChildAt(0)).setMask({
      mask: ref.current.getChildAt(1),
      inverse: true
    });
  }, []);

  return (
    <pixiContainer
      ref={ref}
      position={
        /** @type {{ x: number; y: number }} */ (
          Object.fromEntries(
            Object.values(displayDimension).map((value, index) => [
              ['x', 'y'][index],
              value * 0.5
            ])
          )
        )
      }
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {TupleType<number, 2>} */ (
                Array(2).fill(-dimension * 0.5)
              ),
              .../** @type {TupleType<number, 2>} */ (Array(2).fill(dimension))
            )
            .fill({ color: palette[1] })
            .stroke({ width: 1, color: 0x00ff00, alignment: 1 })
        }
      />

      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .star(
              .../** @type {TupleType<number, 2>} */ (Array(2).fill(0)),
              5,
              dimension * 0.4
            )
            .fill({ color: palette[2] })
            .stroke({ width: 1, color: 0x0000ff, alignment: 1 })
        }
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
              .../** @type {Tuple<number, 2>} */ ([0, 0]),
              .../** @type {TupleType<number, 2>} */ (
                Object.values(displayDimension)
              )
            )
            .fill({ color: palette[0] })
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Entity />
    </pixiContainer>
  );
};

export default Home;
