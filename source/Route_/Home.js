import { Container, Graphics } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { DropShadowFilter } from 'pixi-filters';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/component/useStore';

gsap.registerPlugin(PixiPlugin, useGSAP);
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

  useExtend({ Container, Graphics });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  return (
    <pixiContainer ref={ref} position={position}>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .roundRect(
              .../** @type {[number, number]} */ (
                Array(2).fill(-dimension * 0.5)
              ),
              .../** @type {[number, number]} */ (Array(2).fill(dimension)),
              8
            )
            .fill({ color: palette[3] })
            .stroke({ width: 4, color: 0xffffff, alignment: 1 })
        }
        filters={filters}
      />
    </pixiContainer>
  );
};

const Container_ = ({ displayDimension }) => {
  useExtend({ Container });

  const entityDefinitionCollection = useMemo(() => {
    const dimension = 100;

    return Array.from({ length: 3 }).map((_, index, collection) => {
      const position = Object.entries({
        x: 0,
        y: index % collection.length
      }).reduce(
        (memo, [key, value]) => ({
          ...memo,
          [key]: value * (dimension + 40) + dimension * 0.5
        }),
        /** @type {{ x: number; y: number }} */ ({})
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
      position: { y }
    } = entityDefinitionCollection.at(-1);

    return { width: dimension, height: y + dimension * 0.5 };
  }, [entityDefinitionCollection]);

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
        .to(ref.current.getChildAt(0), {
          pixi: { angle: -360 },
          duration: 2
        })
        .to(ref.current.getChildAt(1), {
          pixi: { x: '-=100' },
          duration: 1,
          ease: 'elastic'
        })
        .to(ref.current.getChildAt(2), {
          pixi: { x: '+=100', angle: 360 },
          duration: 2,
          ease: 'expo'
        });
    },
    { dependencies: [] }
  );

  return (
    <pixiContainer
      ref={ref}
      position={Object.values(displayDimension).reduce((memo, value, index) => {
        const key = ['x', 'y'][index];

        const _value = Object.values(dimension)[index];

        return {
          ...memo,
          [key]: (value - _value) * 0.5
        };
      }, {})}
    >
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
