import { Container, Graphics } from 'pixi.js';
import * as pixijs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { DropShadowFilter } from 'pixi-filters';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import Physics2DPlugin from 'gsap/Physics2DPlugin';
import { useGSAP } from '@gsap/react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/component/useStore';

gsap.registerPlugin(PixiPlugin, Physics2DPlugin, useGSAP);
PixiPlugin.registerPIXI(pixijs);

const timelineIdCollection = ['cannon', 'bulletCollection'];

const palette = niceColorPalettes[0];

/**
 * @type {(props: {
 *   timelineRef: { current: GSAPTimeline };
 *   position: object;
 *   filters: object;
 * }) => object}
 */
const Cannon = ({ timelineRef, position, filters }) => {
  useExtend({ Graphics });

  const ref = useRef(/** @type {pixijs.Graphics} */ (undefined));

  useGSAP(
    () => {
      const timeline = /** @type {GSAPTimeline} */ (
        timelineRef.current.getById(timelineIdCollection[0])
      );

      const angle = 20;

      const duration = 0.5;

      const ease = 'power1.inOut';

      timeline
        .to(ref.current, { pixi: { angle: -angle }, duration, ease })
        .to(ref.current, {
          pixi: { angle: 20 },
          duration: duration * 2,
          ease,
          repeat: 3,
          yoyo: true
        })
        .to(ref.current, { pixi: { angle: 0 }, duration, ease });
    },
    { dependencies: [] }
  );

  return (
    <pixiGraphics
      ref={ref}
      draw={(graphics) =>
        graphics
          .clear()
          .roundPoly(0, 0, 50, 3, 10)
          .fill({ color: palette[3] })
          .stroke({ width: 4, color: 0xffffff, alignment: 1 })
      }
      position={position}
      filters={filters}
    />
  );
};

const Bullet = ({ filters }) => {
  useExtend({ Graphics });

  const ref = useRef(/** @type {pixijs.Graphics} */ (undefined));

  useGSAP(
    () => {
      gsap.set(ref.current, { pixi: { scale: 'random(0.4, 0.6)', alpha: 0 } });
    },
    { dependencies: [] }
  );

  return (
    <pixiGraphics
      ref={ref}
      draw={(graphics) =>
        graphics.clear().circle(0, 0, 30).fill({ color: 0xffffff })
      }
      filters={filters}
    />
  );
};

/**
 * @type {(props: {
 *   timelineRef: { current: GSAPTimeline };
 *   position: object;
 *   filters: object;
 * }) => object}
 */
const BulletCollection = ({ timelineRef, position, filters }) => {
  useExtend({ Container });

  const ref = useRef(/** @type {pixijs.Container} */ (undefined));

  useGSAP(
    () => {
      const timeline = /** @type {GSAPTimeline} */ (
        timelineRef.current.getById(timelineIdCollection[1])
      );

      const duration = timelineRef.current
        .getById(timelineIdCollection[0])
        .duration();

      const elementCollection = ref.current.children;

      timeline
        .to(elementCollection, {
          pixi: { alpha: 1 },
          duration: 0.2,
          stagger: { amount: duration }
        })
        .to(
          elementCollection,
          {
            physics2D: {
              velocity: 'random(600, 860)',
              angle: () =>
                270 +
                Number(
                  gsap.getProperty(ref.current.parent.getChildAt(1), 'angle')
                ),
              gravity: 600
            },
            duration,
            stagger: { amount: duration }
          },
          0
        );
    },
    { dependencies: [] }
  );

  return (
    <pixiContainer ref={ref} position={position}>
      {Array.from({ length: 40 }).map((_, index) => (
        <Bullet key={index} filters={filters} />
      ))}
    </pixiContainer>
  );
};

const Home = () => {
  const filters = useMemo(
    () => [
      new DropShadowFilter({
        offset: { x: 0, y: 10 },
        blur: 4,
        alpha: 0.5,
        antialias: true
      })
    ],
    []
  );

  useExtend({ Container, Graphics });

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  const position = useMemo(() => {
    const { width, height } = displayDimension;

    return { x: width * 0.5, y: height - 125 };
  }, [displayDimension]);

  const timelineRef = useRef(
    (() => {
      const timeline = gsap.timeline();

      timelineIdCollection.map((id) => timeline.add(gsap.timeline({ id })));

      return timeline;
    })()
  );

  const onPointerTapHandle = () => timelineRef.current.restart();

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
        eventMode='static'
        cursor='pointer'
        onPointerTap={onPointerTapHandle}
      />

      <Cannon timelineRef={timelineRef} position={position} filters={filters} />

      <BulletCollection
        timelineRef={timelineRef}
        position={position}
        filters={filters}
      />
    </pixiContainer>
  );
};

export default Home;
