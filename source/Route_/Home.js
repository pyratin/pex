import { Container, Graphics } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useEffect } from 'react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/component/useStore';

const palette = niceColorPalettes[0];

const Entity = () => {
  const dimension = useMemo(() => 300, []);

  useExtend({ Container, Graphics });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useEffect(() => {
    ref.current.getChildAt(0).setMask({
      mask: ref.current.getChildAt(1),
      inverse: true
    });
  }, []);

  return (
    <pixiContainer ref={ref}>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(-dimension * 0.5, -dimension * 0.5, dimension, dimension)
            .fill({ color: palette[3] })
        }
      />

      <pixiGraphics
        draw={(graphics) =>
          graphics.star(0, 0, 5, dimension * 0.4).fill({ color: 0xffffff })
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
    <pixiContainer
      position={Object.values(displayDimension).reduce(
        (memo, value, index) => ({
          ...memo,
          [!index ? 'x' : 'y']: value * 0.5
        }),
        /** @type {{ x: number; y: number }} */ ({})
      )}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              ...(() => {
                const { width, height } = displayDimension;

                return /** @type {const} */ ([
                  -width * 0.5,
                  -height * 0.5,
                  width,
                  height
                ]);
              })()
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
