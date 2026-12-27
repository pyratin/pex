import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import * as pixiJs from 'pixi.js';
import { Container, Graphics } from 'pixi.js';
import React, { useMemo, useRef, useState, useEffect } from 'react';
import ReactDomClient, { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/store/useStore';
import style from './index.module.scss';

/** @import {Tuple as TupleType} from '#/type/tuple' */

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

const palette = niceColorPalettes[0];

const Grid = () => {
  useExtend({ Graphics });

  const {
    displayDimension: { width, height }
  } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  return (
    <pixiGraphics
      draw={(graphics) => {
        graphics.clear();

        const gridDimension = 50;

        const gridOffsetGet = (/** @type {number} */ index) =>
          index * gridDimension;

        Array.from({ length: Math.ceil(width / gridDimension) }).map(
          (_, index) => {
            const x = gridOffsetGet(index);

            graphics.moveTo(x, 0).lineTo(x, height);
          }
        );

        Array.from({ length: Math.ceil(height / gridDimension) }).map(
          (_, index) => {
            const y = gridOffsetGet(index);

            graphics.moveTo(0, y).lineTo(width, y);
          }
        );

        graphics.stroke({ width: 1, color: 0xbbbbbb });
      }}
    />
  );
};

const entityDimension = { width: 150, height: 100 };

const entityPosition = { x: 100, y: 100 };

const Entity = () => {
  useExtend({ Container, Graphics });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useGSAP(
    () => {
      gsap.to(ref.current, {
        pixi: { angle: 360 },
        duration: 10,
        ease: 'none',
        repeat: -1
      });
    },
    { dependencies: [] }
  );

  return (
    <pixiContainer ref={ref} position={entityPosition}>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {TupleType<number, 2>} */ ([0, 0]),
              .../** @type {TupleType<number, 2>} */ (
                Object.values(entityDimension)
              )
            )
            .fill({ color: palette[0] })
            .stroke({ width: 4, color: 0x000000, alignment: 1 })
        }
      />

      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .moveTo(-10, 0)
            .lineTo(10, 0)
            .moveTo(0, -10)
            .lineTo(0, 10)
            .stroke({ width: 4, color: 0xff0000 })
        }
      />
    </pixiContainer>
  );
};

const originCoordinateInitial = /** @type {{ x: number; y: number }} */ (
  Object.fromEntries(
    Object.values(entityDimension).map((value, index) => [
      ['x', 'y'][index],
      value * 0.5
    ])
  )
);

const Control = ({
  originToggleFlag,
  originCoordinate,
  originToggleFlagSet,
  originCoordinateSet
}) => {
  const definitionCollection = ['x', 'y'].map((key, index) => ({
    key,
    value: Object.values(originCoordinate)[index],
    max: Object.values(entityDimension)[index]
  }));

  return (
    <div className={style.Control}>
      <h3>Adjust Origin</h3>

      <div>
        <input
          type='checkbox'
          id='originToggleFlag'
          className='check'
          checked={originToggleFlag}
          onChange={({ target: { checked } }) => originToggleFlagSet(checked)}
        />

        <label htmlFor='originToggleFlag'>Use Origin</label>
      </div>

      <div>
        {definitionCollection.map(({ key, value, max }) => (
          <div key={key}>
            <label htmlFor={key} className='form-label'>
              {key}:
            </label>

            <div className='form-range'>
              <input
                type='range'
                className='form-range-input'
                id={key}
                value={value}
                min={0}
                max={max}
                step={5}
                onChange={({ target: { valueAsNumber } }) =>
                  originCoordinateSet(
                    (/** @type {object} */ originCoordinate) => ({
                      ...originCoordinate,
                      [key]: valueAsNumber
                    })
                  )
                }
              />
            </div>
          </div>
        ))}
      </div>

      <button
        className='btn btn-sm btn-outline-secondary'
        onClick={() => originCoordinateSet(originCoordinateInitial)}
      >
        Reset
      </button>
    </div>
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

  const rootRef = useRef(/** @type {ReactDomClient.Root} */ (undefined));

  const [originToggleFlag, originToggleFlagSet] = useState(true);

  const [originCoordinate, originCoordinateSet] = useState(
    originCoordinateInitial
  );

  const key = useMemo(
    () => ['pivot', 'origin'][Number(originToggleFlag)],
    [originToggleFlag]
  );

  useEffect(() => {
    const element = ref.current.getChildAt(2);

    Object.assign(
      element,
      /** @type {pixiJs.ContainerOptions} */ ({
        [key]: originCoordinate
      })
    );

    Object.assign(
      element.getChildAt(1),
      /** @type {pixiJs.GraphicsOptions} */ ({
        position: originCoordinate
      })
    );
  }, [key, originCoordinate]);

  useEffect(() => {
    const element = document.createElement('div');

    document.body.appendChild(element);

    Object.assign(
      element.style,
      /** @type {React.CSSProperties} */ ({
        position: 'absolute',
        top: 0,
        right: 0
      })
    );

    Object.assign(rootRef, { current: createRoot(element) });

    const rootRefCurrent = rootRef.current;

    return () => {
      rootRefCurrent.unmount();

      element.remove();
    };
  }, []);

  useEffect(() => {
    rootRef.current.render(
      <Control
        originToggleFlag={originToggleFlag}
        originCoordinate={originCoordinate}
        originToggleFlagSet={originToggleFlagSet}
        originCoordinateSet={originCoordinateSet}
      />
    );
  }, [originToggleFlag, originCoordinate]);

  return (
    <pixiContainer ref={ref}>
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
            .fill({ color: palette[2] })
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Grid />

      <Entity key={key} />

      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .circle(0, 0, 8)
            .fill({ color: 0xff0000 })
            .circle(0, 0, 3)
            .fill({ color: 0xffffff })
        }
        position={entityPosition}
      />
    </pixiContainer>
  );
};

export default Home;
