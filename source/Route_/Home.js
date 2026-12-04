import {
  Container,
  Graphics,
  Assets,
  Texture,
  Sprite,
  TextStyle,
  CanvasTextMetrics,
  Text
} from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import 'pixi.js/advanced-blend-modes';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useRef, useState, useEffect } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { useGSAP } from '@gsap/react';

import useStore from '#/component/useStore';

gsap.registerPlugin(PixiPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

const Entity = ({
  entityDefinition: { blendMode, dimension, position, textDimension },
  textStyle
}) => {
  const textPadding = useMemo(() => 5, []);

  useExtend({ Container, Graphics, Sprite, Text });

  const ref = useRef(/** @type {pixiJs.Container} */ (undefined));

  const [textureCollection, textureCollectionSet] = useState(
    Array.from({ length: 2 }).map(() => Texture.EMPTY)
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
            .rect(-dimension * 0.5, -dimension * 0.5, dimension, dimension)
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
      />

      <pixiSprite
        texture={textureCollection[1]}
        anchor={0.5}
        width={dimension}
        height={dimension}
        blendMode={blendMode}
      />

      <pixiContainer
        position={(() => {
          const { height } = textDimension;

          return { x: 0, y: (dimension - (height + textPadding * 2)) * 0.5 };
        })()}
      >
        <pixiGraphics
          draw={(graphics) =>
            graphics
              .clear()
              .rect(
                ...(() => {
                  const { width, height } = textDimension;

                  return /** @type {const} */ ([
                    -(width * 0.5 + textPadding),
                    -(height * 0.5 + textPadding),
                    width + textPadding * 2,
                    height + textPadding * 2
                  ]);
                })()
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

  const { _displayDimension, displayScaleFactor } = useStore(
    useShallow(
      ({
        displayDefinition: {
          widthMaximum,
          dimension: { width },
          scaleFactor
        }
      }) => ({
        _displayDimension: Math.min(widthMaximum, width),
        displayScaleFactor: scaleFactor
      })
    )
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

    return Array.from({ length: rowColumnCount ** 2 }).map((_, index) => {
      const blendMode = [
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
      ][index];

      const dimension = Math.floor(_displayDimension / rowColumnCount);

      const position = Object.entries({
        x: index % rowColumnCount,
        y: Math.floor(index / rowColumnCount)
      }).reduce(
        (memo, [key, value]) => ({
          ...memo,
          [key]: value * dimension + dimension * 0.5
        }),
        {}
      );

      const textDimension = (() => {
        const { width, height } = CanvasTextMetrics.measureText(
          blendMode,
          textStyle
        );

        return { width, height };
      })();

      return {
        index,
        blendMode,
        dimension,
        position,
        textDimension
      };
    });
  }, [_displayDimension, textStyle]);

  return (
    <pixiContainer
      position={Object.values(displayDimension).reduce(
        (memo, value, index) => ({
          ...memo,
          [!index ? 'x' : 'y']: (value - _displayDimension) * 0.5
        }),
        /** @type {{ x: number; y: number }} */ ({})
      )}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(0, 0, _displayDimension, _displayDimension)
            .stroke({
              width: 1,
              color: 0x00ff00,
              alignment: 1
            })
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
                0,
                0,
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
