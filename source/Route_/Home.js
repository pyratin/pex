import { Container, Graphics } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useRef, useEffect } from 'react';

import useStore from '#/component/useStore';

const Entity = ({ displayDimension }) => {
  const dimension = 300;

  useExtend({ Container, Graphics });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useEffect(() => {
    ref.current.getChildAt(0).setMask({
      mask: ref.current.getChildAt(1),
      inverse: true
    });
  }, []);

  return (
    <pixiContainer
      ref={ref}
      position={Object.values(displayDimension).reduce((memo, value, index) => {
        const key = ['x', 'y'][index];

        return {
          ...memo,
          [key]: value * 0.5
        };
      }, /** @type {{ x: number; y: number }} */ ({}))}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {[number, number]} */ (
                Array(2).fill(-dimension * 0.5)
              ),
              .../** @type {[number, number]} */ (Array(2).fill(dimension))
            )
            .fill({ color: 0x00ff00 })
            .stroke({ width: 1, color: 0x00ff00, alignment: 1 })
        }
      />

      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .star(0, 0, 5, dimension * 0.4)
            .fill({ color: 0x0000ff })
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
              .../** @type {[number, number]} */ (Array(2).fill(0)),
              .../** @type {[number, number]} */ (
                Object.values(displayDimension)
              )
            )
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Entity displayDimension={displayDimension} />
    </pixiContainer>
  );
};

export default Home;
