import { useState, useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Application, useExtend, useApplication } from '@pixi/react';
import * as pixiLayout from '@pixi/layout';
import { LayoutContainer } from '@pixi/layout/components';
import * as pixiJs from 'pixi.js';

import useStore from '#/component/useStore';
import Stats_ from './Stats_';

const LayoutContainer_ = ({ displayDimension, children }) => {
  useExtend({ LayoutContainer });

  const {
    app: { stage }
  } = useApplication();

  useEffect(() => {
    Object.assign(
      stage,
      /** @type {pixiJs.ContainerOptions} */ ({
        layout: /** @type {pixiLayout.LayoutOptions} */ (displayDimension)
      })
    );
  }, [displayDimension, stage]);

  return (
    <pixiLayoutContainer
      layout={{
        flex: 1,
        borderWidth: 1,
        borderColor: 0xff0000
      }}
    >
      {children}
    </pixiLayoutContainer>
  );
};

const Application_ = ({ children }) => {
  const [initialized, initializedSet] = useState(false);

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  return (
    <Application
      resizeTo={window}
      useBackBuffer
      antialias
      onInit={({ stage }) => {
        Object.assign(
          stage,
          /** @type {pixiJs.ContainerOptions} */ ({
            layout: /** @type {pixiLayout.LayoutOptions} */ (displayDimension)
          })
        );

        initializedSet(true);
      }}
    >
      {initialized && (
        <>
          <Stats_ />

          <LayoutContainer_ displayDimension={displayDimension}>
            {children}
          </LayoutContainer_>
        </>
      )}
    </Application>
  );
};

export default Application_;
