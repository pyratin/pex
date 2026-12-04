import { Texture, Assets, Container, Graphics, Sprite } from 'pixi.js';
import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useState, useEffect } from 'react';

import useStore from '#/component/useStore';

const Entity = ({ displayDimension }) => {
  const assetAliasCollection = useMemo(() => ['flowerTop', 'eggHead'], []);

  useExtend({ Container, Graphics, Sprite });

  const [assetAliasIndex, assetAliasIndexSet] = useState(0);

  const [texture, textureSet] = useState(Texture.EMPTY);

  useEffect(() => {
    Assets.add(
      assetAliasCollection.map((alias) => ({
        alias,
        src: `/asset/image/${alias}.png`
      }))
    );

    Assets.backgroundLoad(assetAliasCollection);
  }, [assetAliasCollection]);

  useEffect(() => {
    Assets.load(assetAliasCollection[assetAliasIndex]).then(textureSet);
  }, [assetAliasIndex, assetAliasCollection]);

  const onPointerTapHandle = () =>
    assetAliasIndexSet((assetAliasIndex) => Number(!assetAliasIndex));

  return (
    <pixiContainer
      position={Object.values(displayDimension).reduce(
        (memo, value, index) => ({
          ...memo,
          [!index ? 'x' : 'y']: value * 0.5
        }),
        /** @type {{ x: number; y: number }} */ ({})
      )}
      eventMode='static'
      cursor='pointer'
      onPointerTap={onPointerTapHandle}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .rect(
              ...(() => {
                const { width, height } = texture;

                const padding = 10;

                return /** @type {const} */ ([
                  -(width * 0.5 + padding),
                  -(height * 0.5 + padding),
                  width + padding * 2,
                  height + padding * 2
                ]);
              })()
            )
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
              0,
              0,
              .../** @type {[number, number]} */ (
                Object.values(displayDimension)
              )
            )
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Entity displayDimension={displayDimension} />
    </pixiContainer>
  );
};

export default Home;
