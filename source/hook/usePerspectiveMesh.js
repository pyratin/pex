import gsap from 'gsap';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import PerspectiveMesh from '#/shader/PerspectiveMesh';

/** @import {FederatedPointerEvent} from 'pixi.js' */

/**
 * @typedef {{
 *   width: number;
 *   height: number;
 *   maxAngle?: number;
 *   idle?: boolean;
 *   idleAngle?: number;
 *   focal?: number;
 *   padding?: number;
 *   duration?: number;
 * }} UsePerspectiveMeshOptions
 */

/**
 * @param {UsePerspectiveMeshOptions} options - Card dimensions and tilt
 *   configuration.
 * @returns {{
 *   eventMode: 'static';
 *   filters: PerspectiveMesh[];
 *   onPointerMove: (event: FederatedPointerEvent) => void;
 *   onPointerLeave: () => void;
 * }}
 *   Props to spread onto a `<pixiContainer>`.
 */
const usePerspectiveMesh = ({
  width,
  height,
  maxAngle = 0.25,
  idle = true,
  idleAngle = 0.06,
  focal = 400,
  padding = 48,
  duration = 0.25
}) => {
  const hoveredRef = useRef(false);
  const [idleParams] = useState(() => ({
    speed: 1.56 + Math.random(),
    phase: Math.random() * Math.PI * 2
  }));

  const filter = useMemo(
    () => new PerspectiveMesh({ focal, padding }),
    [focal, padding]
  );

  useEffect(() => {
    if (!idle || idleAngle <= 0) {
      if (!hoveredRef.current) {
        gsap.to(filter, {
          angleX: 0,
          angleY: 0,
          duration: duration * 1.6,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      }
      return undefined;
    }

    /** @param {number} time - GSAP ticker elapsed time in seconds. */
    const updateIdle = (time) => {
      if (hoveredRef.current) return;

      const { speed, phase } = idleParams;
      const tiltAngle = time * speed + phase;
      const targetX = -Math.sin(tiltAngle) * idleAngle;
      const targetY = Math.cos(tiltAngle) * idleAngle;

      // Smoothly converge from hover/rest into the continuous circular sway
      filter.angleX += (targetX - filter.angleX) * 0.1;
      filter.angleY += (targetY - filter.angleY) * 0.1;
    };

    gsap.ticker.add(updateIdle);

    return () => {
      gsap.ticker.remove(updateIdle);
    };
  }, [filter, idle, idleAngle, duration, idleParams]);

  useEffect(
    () => () => {
      gsap.killTweensOf(filter);
    },
    [filter]
  );

  const onPointerMove = useCallback(
    /** @param {FederatedPointerEvent} event - Pixi pointer event. */
    (event) => {
      const halfW = width * 0.5;
      const halfH = height * 0.5;

      if (!halfW || !halfH) return;

      hoveredRef.current = true;

      const local = event.getLocalPosition(event.currentTarget);
      const nx = Math.max(-1, Math.min(1, local.x / halfW));
      const ny = Math.max(-1, Math.min(1, local.y / halfH));

      gsap.to(filter, {
        angleX: -ny * maxAngle,
        angleY: nx * maxAngle,
        duration,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    },
    [filter, width, height, maxAngle, duration]
  );

  const onPointerLeave = useCallback(() => {
    hoveredRef.current = false;

    if (idle && idleAngle > 0) {
      gsap.killTweensOf(filter);
      return;
    }

    gsap.to(filter, {
      angleX: 0,
      angleY: 0,
      duration: duration * 1.6,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }, [filter, idle, idleAngle, duration]);

  return useMemo(
    () => ({
      eventMode: /** @type {const} */ ('static'),
      filters: [filter],
      onPointerMove,
      onPointerLeave
    }),
    [filter, onPointerMove, onPointerLeave]
  );
};

export default usePerspectiveMesh;
