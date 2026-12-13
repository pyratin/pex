import {
  Container,
  Graphics,
  Assets,
  TextStyle,
  CanvasTextMetrics,
  Text
} from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { DropShadowFilter } from 'pixi-filters';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/component/useStore';

gsap.registerPlugin(PixiPlugin, useGSAP);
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
        blur: 4,
        alpha: 0.5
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
              .../** @type {[number, number]} */ (
                Object.values(dimension).map((value) => -value * 0.5)
              ),
              .../** @type {[number, number]} */ (Object.values(dimension)),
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

const Container_ = ({ displayDimension }) => {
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

  useExtend({ Container });

  const entityDefinitionCollection = useMemo(() => {
    return ['PixiJs', '&', 'GSAP', '💚'].reduce((memo, text, index) => {
      const dimension = (() => {
        const { width, height } = CanvasTextMetrics.measureText(
          text,
          textStyle
        );

        return Object.entries({ width, height }).reduce(
          (memo, [key, value], _index) => {
            const padding = [15, 7][_index];

            return {
              ...memo,
              [key]: value + padding * 2
            };
          },
          {}
        );
      })();

      const position = (() => {
        const width = memo.reduce(
          (_memo, { dimension: { width } }) => _memo + width + 20,
          0
        );

        return Object.entries({ x: width, y: 0 }).reduce(
          (memo, [key, value], _index) => {
            const _value = Object.values(dimension)[_index];

            return {
              ...memo,
              [key]: value + _value * 0.5
            };
          },
          {}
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
      position: { x }
    } = entityDefinitionCollection.at(-1);

    return { width: x + width * 0.5, height };
  }, [entityDefinitionCollection]);

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useGSAP(
    () => {
      gsap.from(ref.current.children, {
        pixi: { y: -100, angle: 'random(-80, 80)', alpha: 0 },
        duration: 1,
        stagger: 0.1,
        ease: 'back',
        repeat: -1,
        yoyo: true,
        repeatDelay: 1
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

  const [textLoadedFlag, textLoadedFlagSet] = useState(false);

  useEffect(() => {
    Assets.load({
      alias: 'Grandstander',
      src: '/asset/font/Grandstander-VariableFont_wght.ttf',
      data: { family: 'Grandstander' }
    }).then(() => textLoadedFlagSet(true));
  }, []);

  return (
    textLoadedFlag && (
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
    )
  );
};

export default Home;
