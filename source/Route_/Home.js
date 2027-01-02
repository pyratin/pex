import { useExtend } from '@pixi/react';
import { useShallow } from 'zustand/react/shallow';
import * as pixiJs from 'pixi.js';
import { Container, Graphics } from 'pixi.js';
import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { PixiPlugin } from 'gsap/PixiPlugin';
import Physics2DPlugin from 'gsap/Physics2DPlugin';

import useStore from '#/store/useStore';

/** @import {Tuple as TupleType} from '#/type/tuple' */

gsap.registerPlugin(useGSAP, PixiPlugin, Physics2DPlugin);
PixiPlugin.registerPIXI(pixiJs);

const ParticleEntity = ({
  particleEntity: { index, radius, position, color }
}) => {
  useExtend({ Graphics });

  const ref = useRef(/** @type {pixiJs.Graphics} */ (undefined));

  useGSAP(
    () => {
      gsap.to(ref.current, {
        pixi: { scale: 0.1, alpha: 0 },
        physics2D: {
          velocity: 'random(100, 300)',
          angle: 'random(-80, -100)',
          gravity: 100
        },
        duration: 'random(2, 6)',
        repeat: -1,
        delay: index * -0.2
      });
    },
    { dependencies: [] }
  );

  return (
    <pixiGraphics
      ref={ref}
      draw={(graphics) =>
        graphics
          .clear()
          .circle(
            .../** @type {TupleType<number, 2>} */ (Array(2).fill(0)),
            radius
          )
          .stroke({ width: 2, color })
      }
      position={position}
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

  const particleEntityCollection = useMemo(() => {
    return Array.from({ length: 160 }).map((_, index, collection) => {
      const indexNormalized = index / (collection.length - 1);

      const position = (() => {
        const { width, height } = displayDimension;

        return { x: width * indexNormalized, y: height + 10 };
      })();

      const color = `hsl(${indexNormalized * 300}, 100%, 50%)`;

      return {
        index,
        radius: gsap.utils.random(5, 40),
        position,
        color
      };
    });
  }, [displayDimension]);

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
            .stroke({ width: 1, color: 0xff0000, alignment: 1 })
        }
      />

      {particleEntityCollection.map((particleEntity) => (
        <ParticleEntity
          key={particleEntity.index}
          particleEntity={particleEntity}
        />
      ))}
    </pixiContainer>
  );
};

export default Home;
