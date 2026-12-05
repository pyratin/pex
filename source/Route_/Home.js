import { Container, Graphics, Assets, Text } from 'pixi.js';
import * as pixiJs from 'pixi.js';
import { useExtend } from '@pixi/react';
import { DropShadowFilter } from 'pixi-filters';
import { useShallow } from 'zustand/react/shallow';
import { World } from 'miniplex';
import { useEntities } from 'miniplex-react';
import { uid } from 'uid';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PixiPlugin } from 'gsap/PixiPlugin';
import Physics2DPlugin from 'gsap/Physics2DPlugin';
import { useGSAP } from '@gsap/react';
import niceColorPalettes from 'nice-color-palettes';

import useStore from '#/component/useStore';

gsap.registerPlugin(PixiPlugin, Physics2DPlugin, useGSAP);
PixiPlugin.registerPIXI(pixiJs);

/** @typedef {{ x: number; y: number }} vectorType */

/**
 * @typedef {{
 *   key: string;
 *   radius: number;
 *   position: vectorType;
 * }} particleEntityType
 */

/** @type {World<particleEntityType>} */
const world = new World();

const palette = niceColorPalettes[0];

const filters = [
  new DropShadowFilter({
    offset: { x: 0, y: 5 },
    blur: 2,
    alpha: 0.25,
    antialias: true
  })
];

const Text_ = ({ displayDimension }) => {
  useExtend({ Text });

  return (
    <pixiText
      text='Click to create confetti'
      anchor={0.5}
      position={Object.values(displayDimension).reduce((memo, value, index) => {
        const key = !index ? 'x' : 'y';

        return {
          ...memo,
          [key]: value * 0.5
        };
      }, /** @type {{ x: number; y: number }} */ ({}))}
      style={{
        fontFamily: 'Grandstander',
        fontSize: 56,
        fontWeight: 'bolder',
        fill: 0xffffff
      }}
      filters={filters}
    />
  );
};

const ParticleEntity = ({ particleEntity }) => {
  const { radius, position } = particleEntity;

  useExtend({ Graphics });

  const ref = useRef(/** @type {pixiJs.Graphics} */ (undefined));

  useGSAP(
    () => {
      gsap.to(ref.current, {
        keyframes: [
          {
            pixi: { scale: 'random(0.3, 1)' },
            duration: 0.02,
            ease: 'power3.out'
          },
          {
            physics2D: {
              velocity: 'random(500, 1000)',
              angle: 'random(0, 360)',
              gravity: 1500
            },
            duration: 2,
            ease: 'none'
          }
        ],
        onComplete: () => world.remove(particleEntity)
      });
    },
    { dependencies: [] }
  );

  return (
    <pixiGraphics
      ref={ref}
      draw={(graphics) =>
        graphics.clear().circle(0, 0, radius).fill({ color: 0xffffff })
      }
      position={position}
      scale={0}
      filters={filters}
    />
  );
};

const Home = () => {
  useExtend({ Container, Graphics });

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  const particleSystem = useEntities(world.with('key'));

  const [fontLoadedFlag, fontLoadedFlagSet] = useState(false);

  useEffect(() => {
    Assets.load({
      alias: 'Grandstander',
      src: '/asset/font/Grandstander-VariableFont_wght.ttf',
      data: { family: 'Grandstander' }
    }).then(() => fontLoadedFlagSet(true));
  }, []);

  /** @type {(event: pixiJs.FederatedPointerEvent) => void} */
  const onPointerTapHandle = ({ client }) => {
    Array.from({ length: gsap.utils.random(15, 30) }).map(() => {
      world.add({
        key: uid(),
        radius: gsap.utils.random(20, 40),
        position: { ...client }
      });
    });
  };

  return (
    fontLoadedFlag && (
      <pixiContainer
        eventMode='static'
        cursor='pointer'
        onPointerTap={onPointerTapHandle}
      >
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

        <Text_ displayDimension={displayDimension} />

        {particleSystem.entities.map((particleEntity) => (
          <ParticleEntity
            key={particleEntity.key}
            particleEntity={particleEntity}
          />
        ))}
      </pixiContainer>
    )
  );
};

export default Home;
