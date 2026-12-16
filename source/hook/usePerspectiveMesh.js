import gsap from 'gsap';
import { useCallback, useEffect, useMemo } from 'react';

import PerspectiveMesh from '#/shader/PerspectiveMesh';

/**
 * @import { FederatedPointerEvent } from 'pixi.js';
 */

/**
 * Creates a memoized `PerspectiveMesh` filter and pointer handlers for hover tilt.
 * @param {{
 *   width: number;
 *   height: number;
 *   maxAngle?: number;
 *   focal?: number;
 *   padding?: number;
 *   duration?: number;
 * }} options - Card dimensions and tilt configuration.
 * @returns {{
 *   eventMode: 'static';
 *   filters: PerspectiveMesh[];
 *   onPointerMove: (event: FederatedPointerEvent) => void;
 *   onPointerLeave: () => void;
 * }} Props to spread onto a `<pixiContainer>`.
 */
const usePerspectiveMesh = ({
  width,
  height,
  maxAngle = 0.25,
  focal = 400,
  padding = 48,
  duration = 0.25
}) => {
  const filter = useMemo(
    () => new PerspectiveMesh({ focal, padding }),
    [focal, padding]
  );

  useEffect(() => () => gsap.killTweensOf(filter), [filter]);

  const onPointerMove = useCallback(
    /** @param {FederatedPointerEvent} event - Pixi pointer event. */
    (event) => {
      const halfW = width * 0.5;
      const halfH = height * 0.5;

      if (!halfW || !halfH) return;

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
    gsap.to(filter, {
      angleX: 0,
      angleY: 0,
      duration: duration * 1.6,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }, [filter, duration]);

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
