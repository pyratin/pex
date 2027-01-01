import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import * as pixiJs from 'pixi.js';
import {
  Container,
  Graphics,
  Assets,
  TextStyle,
  CanvasTextMetrics,
  Text
} from 'pixi.js';
import { DropShadowFilter } from 'pixi-filters';
import { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';
import _ from 'lodash';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/store/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

gsap.registerPlugin(useGSAP, PixiPlugin);
PixiPlugin.registerPIXI(pixiJs);

const palette = niceColorPalettes[0];

const Entity = ({
  entityDefinition: { text, dimension, position },
  textStyle
}) => {
  const filters = useMemo(
    () => [
      new DropShadowFilter({
        offset: { x: 0, y: 10 },
        blur: 2,
        alpha: 0.25,
        antialias: true
      })
    ],
    []
  );

  useExtend({ Container, Graphics, Text });

  return (
    <pixiContainer position={position}>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .roundRect(
              .../** @type {TupleType<number, 2>} */ (
                Object.values(dimension).map((value) => value * -0.5)
              ),
              .../** @type {TupleType<number, 2>} */ (Object.values(dimension)),
              8
            )
            .fill({ color: palette[3] })
            .stroke({ width: 4, color: 0xffffff, alignment: 1 })
        }
        filters={filters}
      />

      <pixiText text={text} anchor={0.5} style={textStyle} />
    </pixiContainer>
  );
};

const Container_ = () => {
  const textStyle = useMemo(
    () =>
      new TextStyle({
        fontFamily: 'Grandstander',
        fontSize: 56,
        fontWeight: 'bolder',
        fill: 0xffffff
      }),
    []
  );

  const entityDefinitionCollection = useMemo(() => {
    return ['PixiJS', '&', 'GSAP', '💚'].reduce((memo, text, index) => {
      const dimension = (() => {
        const { width, height } = CanvasTextMetrics.measureText(
          text,
          textStyle
        );

        return Object.fromEntries(
          Object.entries({ width, height }).map(([key, value], index) => [
            key,
            value + [20, 10][index] * 2
          ])
        );
      })();

      const position = (() => {
        const x = memo
          .map(({ dimension: { width } = {} } = {}) => width + 20)
          .reduce(_.add, 0);

        return Object.fromEntries(
          Object.values(dimension).map((value, index) => [
            ['x', 'y'][index],
            value * 0.5 + [x, 0][index]
          ])
        );
      })();

      return [
        ...memo,
        {
          index,
          text,
          dimension,
          position
        }
      ];
    }, []);
  }, [textStyle]);

  const dimension = useMemo(() => {
    const {
      dimension: { width, height },
      position: { x, y }
    } = entityDefinitionCollection.at(-1);

    return Object.fromEntries(
      Object.entries({ width, height }).map(([key, value], index) => [
        key,
        value * 0.5 + [x, y][index]
      ])
    );
  }, [entityDefinitionCollection]);

  useExtend({ Container });

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useGSAP(() => {
    gsap.from(ref.current.children, {
      pixi: { y: -100, angle: 'random(-80, 80)', alpha: 0 },
      duration: 1,
      stagger: 0.1,
      ease: 'back',
      repeat: -1,
      yoyo: true,
      repeatDelay: 1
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
          textStyle={textStyle}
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

  const [fontLoadedFlag, fontLoadedFlagSet] = useState(false);

  useEffect(() => {
    Assets.load({
      alias: 'Grandstander',
      src: '/asset/font/Grandstander-VariableFont_wght.ttf',
      data: { family: 'Grandstander' }
    }).then(() => fontLoadedFlagSet(true));
  }, []);

  return (
    fontLoadedFlag && (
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
    )
  );
};

export default Home;
