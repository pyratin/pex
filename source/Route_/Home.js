import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import * as pixiJs from 'pixi.js';
import { Container, Graphics } from 'pixi.js';
import { DropShadowFilter } from 'pixi-filters';
import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { PixiPlugin } from 'gsap/PixiPlugin';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/store/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

gsap.registerPlugin(useGSAP, PixiPlugin);
PixiPlugin.registerPIXI(pixiJs);

const palette = niceColorPalettes[0];

const Entity = ({ entityDefinition: { dimension, position } }) => {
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

  useExtend({ Graphics });

  return (
    <pixiGraphics
      draw={(graphics) =>
        graphics
          .clear()
          .roundRect(
            .../** @type {TupleType<number, 2>} */ (
              Array(2).fill(-dimension * 0.5)
            ),
            .../** @type {TupleType<number, 2>} */ (Array(2).fill(dimension)),
            8
          )
          .fill({ color: palette[3] })
          .stroke({ width: 4, color: 0xffffff, alignment: 1 })
      }
      position={position}
      filters={filters}
    />
  );
};

const Container_ = () => {
  const entityDefinitionCollection = useMemo(() => {
    const dimension = 100;

    return Array.from({ length: 3 }).map((_, index, collection) => {
      const position = Object.fromEntries(
        Object.entries({ x: 0, y: index % collection.length }).map(
          ([key, value]) => [key, value * (dimension + 40) + dimension * 0.5]
        )
      );

      return {
        index,
        dimension,
        position
      };
    });
  }, []);

  const dimension = useMemo(() => {
    const {
      dimension,
      position: { x, y }
    } = entityDefinitionCollection.at(-1);

    return Object.fromEntries(
      Object.entries({ width: x, height: y }).map(([key, value]) => [
        key,
        value + dimension * 0.5
      ])
    );
  }, [entityDefinitionCollection]);

  useExtend({ Container, Graphics });

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useGSAP(
    () => {
      gsap
        .timeline({
          delay: 2,
          repeat: -1,
          yoyo: true,
          repeatDelay: 1
        })
        .to(ref.current.getChildAt(1), { pixi: { angle: -360 }, duration: 2 })
        .to(ref.current.getChildAt(2), {
          pixi: { x: '-=100' },
          duration: 1,
          ease: 'elastic'
        })
        .to(ref.current.getChildAt(3), {
          pixi: { x: '+=100', rotation: 360 },
          duration: 2,
          ease: 'expo'
        });
    },
    { dependencies: [] }
  );

  return (
    <pixiContainer
      ref={ref}
      position={
        /** @type {{ x: number; y: number }} */ (
          Object.fromEntries(
            Object.values(displayDimension).map((value, index) => [
              ['x', 'y'][index],
              (value - Object.values(dimension)[index]) * 0.5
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
              .../** @type {TupleType<number, 2>} */ (Array(2).fill(0)),
              .../** @type {TupleType<number, 2>} */ (Object.values(dimension))
            )
            .stroke({ width: 0, color: 0x00ff00, alignment: 1 })
        }
      />

      {entityDefinitionCollection.map((entityDefinition) => (
        <Entity
          key={entityDefinition.index}
          entityDefinition={entityDefinition}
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
              .../** @type {TupleType<number, 2>} */ (Array(2).fill(0)),
              .../** @type {TupleType<number, 2>} */ (
                Object.values(displayDimension)
              )
            )
            .fill({ color: palette[0] })
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Container_ />
    </pixiContainer>
  );
};

export default Home;
