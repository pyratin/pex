import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import * as pixiJs from 'pixi.js';
import { Container, Texture, Assets, Sprite, Graphics } from 'pixi.js';
import { useMemo, useState, useEffect } from 'react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/store/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

const assetAliasCollection = ['flowerTop', 'eggHead'];

const palette = niceColorPalettes[0];

const Entity = () => {
  const padding = 20;

  useExtend({ Container, Sprite, Graphics });

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  const [assetAliasIndex, assetAliasIndexSet] = useState(0);

  const [texture, textureSet] = useState(Texture.EMPTY);

  const textureDimension = useMemo(() => {
    const { width, height } = texture;

    return { width, height };
  }, [texture]);

  useEffect(() => {
    Assets.add(
      assetAliasCollection.map((alias) => ({
        alias,
        src: `/asset/image/${alias}.png`
      }))
    );

    Assets.backgroundLoad(assetAliasCollection);
  }, []);

  useEffect(() => {
    Assets.load(assetAliasCollection[assetAliasIndex]).then(textureSet);
  }, [assetAliasIndex]);

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onPointerTapHandle = () =>
    assetAliasIndexSet((assetAliasIndex) => Number(!assetAliasIndex));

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
