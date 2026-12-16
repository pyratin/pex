import { Container, Graphics, Texture, Assets, Sprite } from 'pixi.js';
import { useExtend } from '@pixi/react';
import { DropShadowFilter } from 'pixi-filters';
import { useShallow } from 'zustand/react/shallow';
import { useMemo, useState, useEffect } from 'react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/store/useStore';
import usePerspectiveMesh from '#/hook/usePerspectiveMesh';
import Edition, { EDITION } from '#/shader/Edition';

/** @import {Tuple as TupleType} from '#/type/tuple' */

const palette = niceColorPalettes[0];

const Entity = ({ displayDimension }) => {
  const padding = 20;

  useExtend({ Container, Graphics, Sprite });

  const [texture, textureSet] = useState(Texture.EMPTY);

  const textureDimension = useMemo(() => {
    const { width, height } = texture;

    return { width, height };
  }, [texture]);

  const perspectiveMesh = usePerspectiveMesh(
    /** @type {{ width: number; height: number }} */ (
      Object.fromEntries(
        Object.entries(textureDimension).map(([key, value]) => [
          key,
          value + padding * 2
        ])
      )
    )
  );

  const filters = useMemo(
    () => [
      new Edition(EDITION.FOLIO),
      ...perspectiveMesh.filters,
      new DropShadowFilter({
        offset: { x: 5, y: 10 },
        blur: 2,
        alpha: 0.5
      })
    ],
    [perspectiveMesh]
  );

  useEffect(() => {
    Assets.load('/asset/image/eggHead.png').then(textureSet);
  }, []);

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
      {...perspectiveMesh}
      filters={filters}
    >
      <pixiGraphics
        draw={(graphics) =>
          graphics
            .clear()
            .roundRect(
              .../** @type {TupleType<number, 2>} */ (
                Object.values(textureDimension).map(
                  (value) => -value * 0.5 - padding
                )
              ),
              .../** @type {TupleType<number, 2>} */ (
                Object.values(textureDimension).map(
                  (value) => value + padding * 2
                )
              ),
              8
            )
            .fill({ color: 0xffffff })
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
              .../** @type {TupleType<number, 2>} */ (Array(2).fill(0)),
              .../** @type {TupleType<number, 2>} */ (
                Object.values(displayDimension)
              )
            )
            .fill({ color: palette[0] })
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      <Entity displayDimension={displayDimension} />
    </pixiContainer>
  );
};

export default Home;
