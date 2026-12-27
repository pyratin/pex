import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import * as pixiJs from 'pixi.js';
import {
  Container,
  Graphics,
  Texture,
  Assets,
  Sprite,
  Text,
  TextStyle,
  CanvasTextMetrics
} from 'pixi.js';
import 'pixi.js/advanced-blend-modes';
import { useMemo, useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/store/useStore';

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

/** @import {Tuple as TupleType} from '#/type/tuple' */

const palette = niceColorPalettes[0];

const Entity = ({
  entityDefinition: { blendMode, textDimension, dimension, position },
  textStyle
}) => {
  useExtend({ Container, Graphics, Sprite, Text });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  const [textureCollection, textureCollectionSet] = useState(
    Array(2).fill(Texture.EMPTY)
  );

  useEffect(() => {
    const assetAliasCollection = ['panda', 'rainbow-gradient'];

    Assets.load(
      assetAliasCollection.map((alias) => ({
        alias,
        src: `/asset/image/${alias}.png`
      }))
    ).then((assetObject) =>
      textureCollectionSet(
        assetAliasCollection.map((alias) => assetObject[alias])
      )
    );
  }, []);

  useGSAP(
    () => {
      gsap.to(ref.current.getChildAt(1), {
        pixi: { angle: 360 },
        duration: 10,
        ease: 'none',
        repeat: -1
      });
    },
    { dependencies: [] }
  );

  return (
    <pixiContainer ref={ref} position={position}>
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {TupleType<number, 2>} */ (
                Array(2).fill(-dimension * 0.5)
              ),
              .../** @type {TupleType<number, 2>} */ (Array(2).fill(dimension))
            )
            .fill({ color: palette[2] })
            .stroke({ width: 1, color: 0x0000ff, alignment: 1 })
        }
      />

      <pixiSprite
        texture={textureCollection[0]}
        anchor={0.5}
        position={{ x: 0, y: -dimension * 0.1 }}
        scale={0.4}
      />

      <pixiSprite
        texture={textureCollection[1]}
        anchor={0.5}
        {...Object.fromEntries(
          ['width', 'height'].map((key) => [key, dimension])
        )}
        blendMode={blendMode}
      />

      <pixiContainer position={{ x: 0, y: dimension * 0.375 }}>
        <pixiGraphics
          draw={(graphics) =>
            graphics
              .clear()
              .rect(
                .../** @type {TupleType<number, 2>} */ (
                  Object.values(textDimension).map((value) => -value * 0.5)
                ),
                .../** @type {TupleType<number, 2>} */ (
                  Object.values(textDimension)
                )
              )
              .fill({ color: palette[3] })
              .stroke({ width: 1, color: 0x0000ff, alignment: 1 })
          }
        />

        <pixiText text={blendMode} anchor={0.5} style={textStyle} />
      </pixiContainer>
    </pixiContainer>
  );
};

const Container_ = ({ displayDimension }) => {
  const textStyle = useMemo(
    () =>
      new TextStyle({
        fontSize: 14,
        fontWeight: 'bolder',
        fill: 0x000000
      }),
    []
  );

  useExtend({ Container, Graphics });

  const { containerDimension } = useStore(
    useShallow(({ displayDefinition: { widthMaximum } }) => ({
      containerDimension: widthMaximum
    }))
  );

  const entityDefinitionCollection = useMemo(() => {
    const rowColumnCount = 5;

    const dimension = containerDimension / rowColumnCount;

    return Array.from({ length: rowColumnCount ** 2 }).map((_, index) => {
      const blendMode = /** @type {pixiJs.BLEND_MODES} */ (
        [
          'normal',
          'add',
          'screen',
          'darken',
          'lighten',
          'color-dodge',
          'color-burn',
          'linear-burn',
          'linear-dodge',
          'linear-light',
          'hard-light',
          'soft-light',
          'pin-light',
          'difference',
          'exclusion',
          'overlay',
          'saturation',
          'color',
          'luminosity',
          'add-npm',
          'subtract',
          'divide',
          'vivid-light',
          'hard-mix',
          'negation'
        ][index]
      );

      const textDimension = (() => {
        const { width, height } = CanvasTextMetrics.measureText(
          blendMode,
          textStyle
        );

        return Object.fromEntries(
          Object.entries({ width, height }).map(([key, value], index) => [
            key,
            value + [10, 5][index] * 2
          ])
        );
      })();

      const position = Object.fromEntries(
        Object.entries({
          x: index % rowColumnCount,
          y: Math.floor(index / rowColumnCount)
        }).map(([key, value]) => [key, dimension * 0.5 + value * dimension])
      );

      return {
        index,
        blendMode,
        textDimension,
        dimension,
        position
      };
    });
  }, [containerDimension, textStyle]);

  return (
    <pixiContainer
      position={
        /** @type {{ x: number; y: number }} */ (
          Object.fromEntries(
            Object.values(displayDimension).map((value, index) => [
              ['x', 'y'][index],
              (value - containerDimension) * 0.5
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
              .../** @type {TupleType<number, 2>} */ ([0, 0]),
              .../** @type {TupleType<number, 2>} */ (
                Array(2).fill(containerDimension)
              )
            )
            .fill({ color: palette[1] })
            .stroke({ width: 1, color: 0x00ff00, alignment: 1 })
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
      src: '/asset/font/Grandstander-VariableFont_wght.ttf'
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
                .../** @type {TupleType<number, 2>} */ ([0, 0]),
                .../** @type {TupleType<number, 2>} */ (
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
