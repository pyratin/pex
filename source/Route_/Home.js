import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { Container, Texture, Assets, Sprite, Graphics } from 'pixi.js';
import { useMemo, useState, useEffect } from 'react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/store/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

/** @type {[string, string[]][]} */
const bundleDefinitionCollection = [
  ['start-screen', ['flowerTop']],
  ['game-screen', ['eggHead']]
];

const palette = niceColorPalettes[0];

const Entity = () => {
  const padding = 20;

  useExtend({ Container, Sprite, Graphics });

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  const [bundleDefinitionIndex, bundleDefinitionIndexSet] = useState(0);

  const [texture, textureSet] = useState(Texture.EMPTY);

  const textureDimension = useMemo(() => {
    const { width, height } = texture;

    return { width, height };
  }, [texture]);

  useEffect(() => {
    Assets.init({
      manifest: {
        bundles: bundleDefinitionCollection.map(
          ([name, assetAliasCollection]) => ({
            name,
            assets: assetAliasCollection.map((alias) => ({
              alias,
              src: `/asset/image/${alias}.png`
            }))
          })
        )
      }
    });

    Assets.backgroundLoadBundle(
      bundleDefinitionCollection.map(([name]) => name)
    );
  }, []);

  useEffect(() => {
    const [name, assetAliasCollection] =
      bundleDefinitionCollection[bundleDefinitionIndex];

    Assets.loadBundle(name)
      .then((bundleObject) =>
        assetAliasCollection.map((alias) => bundleObject[alias])
      )
      .then(([texture]) => textureSet(texture));
  }, [bundleDefinitionIndex]);

  const onPointerTapHandle = () =>
    bundleDefinitionIndexSet((bundleDefinitionIndex) =>
      Number(!bundleDefinitionIndex)
    );

  return (
    <pixiContainer
      position={
        /** @type {{ x: number; y: number }} */ (
          Object.fromEntries(
            Object.values(displayDimension).map((value, index) => [
              ['x', 'y'][index],
              value * 0.5
            ])
          )
        )
      }
      eventMode='static'
      cursor='pointer'
      onPointerTap={onPointerTapHandle}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              .../** @type {TupleType<number, 2>} */ (
                Object.values(textureDimension).map(
                  (value) => -(value * 0.5 + padding)
                )
              ),
              .../** @type {TupleType<number, 2>} */ (
                Object.values(textureDimension).map(
                  (value) => value + padding * 2
                )
              )
            )
            .fill({ color: palette[1] })
            .stroke({ width: 1, color: 0x00ff00, alignment: 1 })
        }
      />

      <pixiSprite texture={texture} anchor={0.5} />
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
              .../** @type {TupleType<number, 2>} */ ([0, 0]),
              .../** @type {TupleType<number, 2>} */ (
                Object.values(displayDimension)
              )
            )
            .fill({ color: palette[0] })
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Entity />
    </pixiContainer>
  );
};

export default Home;
