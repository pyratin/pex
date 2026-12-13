import { Container, Graphics } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import React, { useMemo, useRef, useState, useEffect } from 'react';
import ReactDomClient, { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/component/useStore';
import style from './index.module.scss';

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

const palette = niceColorPalettes[0];

const Grid = ({ displayDimension }) => {
  useExtend({ Graphics });

  return (
    <pixiGraphics
      draw={(graphics) => {
        const gridDimension = 50;

        /** @type {(index: number) => number} */
        const gridOffsetGet = (index) => index * gridDimension;

        const { width, height } = displayDimension;

        graphics.clear();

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

        graphics.stroke({ width: 1, color: 0xcccccc });
      }}
    />
  );
};

const entityPosition = { x: 100, y: 100 };

const entityDimension = { x: 150, y: 100 };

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
            .rect(
              .../** @type {[number, number]} */ (Array(2).fill(0)),
              .../** @type {[number, number]} */ (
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

const entityOriginPositionInitial = Object.values(entityDimension).reduce(
  (memo, value, index) => {
    const key = ['x', 'y'][index];

    return {
      ...memo,
      [key]: value * 0.5
    };
  },
  {}
);

const Control = ({
  entityOriginToggleFlag,
  entityOriginPosition,
  entityOriginToggleFlagSet,
  entityOriginPositionSet
}) => {
  const definitionCollection = ['x', 'y'].map((key, index) => ({
    key,
    value: Object.values(entityOriginPosition)[index],
    max: Object.values(entityDimension)[index]
  }));

  return (
    <div className={style.Control}>
      <h3>Origin Adjust</h3>

      <div>
        <input
          type='checkbox'
          id='entityOriginToggleFlag'
          className='check'
          checked={entityOriginToggleFlag}
          aria-label='...'
          onChange={({ target: { checked } }) =>
            entityOriginToggleFlagSet(checked)
          }
        />

        <label htmlFor='entityOriginToggleFlag'>Use Origin</label>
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
                  entityOriginPositionSet(
                    /** @type {(entityOriginPosition: object) => object} */
                    (entityOriginPosition) => ({
                      ...entityOriginPosition,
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
        className='btn btn-outline-secondary btn-sm'
        onClick={() => entityOriginPositionSet(entityOriginPositionInitial)}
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

  const [entityOriginToggleFlag, entityOriginToggleFlagSet] = useState(true);

  const [entityOriginPosition, entityOriginPositionSet] = useState(
    entityOriginPositionInitial
  );

  const key = useMemo(
    () => ['origin', 'pivot'][Number(!entityOriginToggleFlag)],
    [entityOriginToggleFlag]
  );

  useEffect(() => {
    const entityElement = ref.current.getChildAt(2);

    Object.assign(
      entityElement,
      /** @type {pixiJs.ContainerOptions} */ ({
        [key]: entityOriginPosition
      })
    );

    Object.assign(
      entityElement.getChildAt(1),
      /** @type {pixiJs.GraphicsOptions} */ ({
        position: entityOriginPosition
      })
    );
  }, [key, entityOriginPosition]);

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
        entityOriginToggleFlag={entityOriginToggleFlag}
        entityOriginPosition={entityOriginPosition}
        entityOriginToggleFlagSet={entityOriginToggleFlagSet}
        entityOriginPositionSet={entityOriginPositionSet}
      />
    );
  }, [entityOriginToggleFlag, entityOriginPosition]);

  return (
    <pixiContainer ref={ref}>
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
            .fill({ color: 0xffffff })
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Grid displayDimension={displayDimension} />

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
