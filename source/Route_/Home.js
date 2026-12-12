import {
  Container,
  Graphics,
  Texture,
  Assets,
  Sprite,
  TextStyle,
  CanvasTextMetrics,
  Text
} from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';
import 'pixi.js/advanced-blend-modes';

import useStore from '#/component/useStore';

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

const Entity = ({
  entityDefinition: { index, blendMode, dimension, position, textDimension },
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
        pixi: { angle: 360 * [1, -1][index % 2] },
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
              .../** @type {[number, number]} */ (
                Array(2).fill(-dimension * 0.5)
              ),
              .../** @type {[number, number]} */ (Array(2).fill(dimension))
            )
            .fill({ color: 0xffffff })
            .stroke({ width: 1, color: 0x000000, alignment: 1 })
        }
      />

      <pixiSprite
        texture={textureCollection[0]}
        anchor={0.5}
        {...Object.fromEntries(
          ['width', 'height'].map((key) => [key, dimension * 0.75])
        )}
        position={{ x: 0, y: -dimension * 0.1 }}
      />

      <pixiSprite
        texture={textureCollection[1]}
        anchor={0.5}
        {...Object.fromEntries(
          ['width', 'height'].map((key) => [key, dimension])
        )}
        blendMode={blendMode}
      />

      <pixiContainer
        position={{
          x: 0,
          y: dimension * 0.4
        }}
      >
        <pixiGraphics
          draw={(graphics) =>
            graphics
              .clear()
              .rect(
                .../** @type {[number, number]} */ (
                  Object.values(textDimension).map((value) => -value * 0.5)
                ),
                .../** @type {[number, number]} */ (
                  Object.values(textDimension)
                )
              )
              .fill({ color: 0xffffff })
              .stroke({ width: 1, color: 0x000000, alignment: 1 })
          }
        />

        <pixiText text={blendMode} anchor={0.5} style={textStyle} />
      </pixiContainer>
    </pixiContainer>
  );
};

const Container_ = ({ displayDimension }) => {
  useExtend({ Container, Graphics });

  const { displayWidthMaximum } = useStore(
    useShallow(({ displayDefinition: { widthMaximum, scaleFactor } }) => ({
      displayWidthMaximum: widthMaximum,
      displayScaleFactor: scaleFactor
    }))
  );

  const dimension = useMemo(() => {
    const { width } = displayDimension;

    return Math.min(displayWidthMaximum, width);
  }, [displayWidthMaximum, displayDimension]);

  const displayScaleFactor = useMemo(
    () => dimension / displayWidthMaximum,
    [dimension, displayWidthMaximum]
  );

  const textStyle = useMemo(
    () =>
      new TextStyle({
        fontFamily: 'Grandstander',
        fontSize: 12 * displayScaleFactor,
        fontWeight: 'bolder',
        fill: 0x000000
      }),
    [displayScaleFactor]
  );

  const entityDefinitionCollection = useMemo(() => {
    const rowColumnCount = 5;

    const _dimension = dimension / rowColumnCount;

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

      const position = Object.entries({
        x: index % rowColumnCount,
        y: Math.floor(index / rowColumnCount)
      }).reduce(
        (memo, [key, value]) => ({
          ...memo,
          [key]: value * _dimension + _dimension * 0.5
        }),
        {}
      );

      const textDimension = (() => {
        const { width, height } = CanvasTextMetrics.measureText(
          blendMode,
          textStyle
        );

        return Object.entries({ width, height }).reduce(
          (memo, [key, value], index) => ({
            ...memo,
            [key]: value + [5, 2][index] * displayScaleFactor * 2
          }),
          {}
        );
      })();

      return {
        index,
        blendMode,
        dimension: _dimension,
        position,
        textDimension
      };
    });
  }, [dimension, textStyle]);

  return (
    <pixiContainer
      position={Object.values(displayDimension).reduce((memo, value, index) => {
        const key = ['x', 'y'][index];

        return {
          ...memo,
          [key]: (value - dimension) * 0.5
        };
      }, {})}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {[number, number]} */ (Array(2).fill(0)),
              .../** @type {[number, number]} */ (Array(2).fill(dimension))
            )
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
              .stroke({ width: 1, color: 0xff0000, alignment: 1 })
          }
        />

        <Container_ displayDimension={displayDimension} />
      </pixiContainer>
    )
  );
};

export default Home;
