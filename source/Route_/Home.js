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
PixiPlugin.registerPIXI(PixiPlugin);

const textStyle = new TextStyle({
  fontFamily: 'Grandstander',
  fontSize: 56,
  fontWeight: 'bolder',
  fill: 0xffffff
});

const palette = niceColorPalettes[0];

const Entity = ({
  entityDefinition: { text, dimension, position },
  textStyle
}) => {
  const filters = [
    new DropShadowFilter({
      offset: { x: 0, y: 10 },
      blur: 4,
      alpha: 0.5,
      antialias: true
    })
  ];

  useExtend({ Container, Graphics, Text });

  return (
    <pixiContainer position={position}>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .roundRect(
              ...(() => {
                const { width, height } = dimension;

                return /** @type {const} */ ([
                  -width * 0.5,
                  -height * 0.5,
                  width,
                  height,
                  8
                ]);
              })()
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
  useExtend({ Container });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  useGSAP(
    () => {
      gsap.from(ref.current.children, {
        pixi: { y: -100, angle: 'random(-80, 80)', alpha: 0 },
        duration: 1,
        stagger: 0.1,
        repeat: -1,
        yoyo: true,
        repeatDelay: 1,
        ease: 'back'
      });
    },
    { dependencies: [] }
  );

  const entityDefinitionCollection = useMemo(() => {
    return ['PixiJS', '&', 'GSAP', '💚'].reduce((memo, text, index) => {
      const textDimension = (() => {
        const { width, height } = CanvasTextMetrics.measureText(
          text,
          textStyle
        );

        return { width, height };
      })();

      const dimension = Object.entries(textDimension).reduce(
        (_memo, [key, value]) => ({
          ..._memo,
          [key]: value + 14 * 2
        }),
        {}
      );

      const position = (() => {
        const x = memo.reduce(
          (_memo, { dimension: { width } }) => _memo + width + 20,
          0
        );

        return Object.entries({ x, y: 0 }).reduce(
          (_memo, [key, value], index) => {
            const _value = Object.values(dimension)[index];

            return {
              ..._memo,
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
          textDimension,
          dimension,
          position
        }
      ];
    }, []);
  }, []);

  const dimension = useMemo(() => {
    const {
      dimension: { width, height },
      position: { x }
    } = entityDefinitionCollection.at(-1);

    return { width: x + width * 0.5, y: height };
  }, [entityDefinitionCollection]);

  return (
    <pixiContainer
      ref={ref}
      position={Object.values(displayDimension).reduce((memo, value, index) => {
        const key = !index ? 'x' : 'y';

        const _value = Object.values(dimension)[index];

        return {
          ...memo,
          [key]: (value - _value) * 0.5
        };
      }, /** @type {{ x: number; y: number }} */ ({}))}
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
                0,
                0,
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
