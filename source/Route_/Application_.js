import { Application, useExtend, useApplication } from '@pixi/react';
import * as pixiLayout from '@pixi/layout';
import * as pixiLayoutComponents from '@pixi/layout/components';
import { LayoutContainer } from '@pixi/layout/components';
import { useShallow } from 'zustand/react/shallow';
import { useState, useEffect } from 'react';

import useStore from '#/store/useStore';
import Stats_ from './Stats_';

const stageLayoutFragment = /** @type {pixiLayout.LayoutOptions} */ ({
  justifyContent: 'center'
});

const LayoutContainer_ = ({ children }) => {
  useExtend({ LayoutContainer });

  const {
    app: { stage }
  } = useApplication();

  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { widthMaximum, dimension } }) => ({
      displayWidthMaximum: widthMaximum,
      displayDimension: dimension
    }))
  );

  useEffect(() => {
    Object.assign(
      stage,
      /** @type {pixiLayoutComponents.LayoutContainerOptions} */ ({
        layout: /** @type {pixiLayout.LayoutOptions} */ ({
          ...displayDimension,
          ...stageLayoutFragment
        })
      })
    );
  }, [displayDimension, stage]);

  return (
    <pixiLayoutContainer
      layout={{
        flex: 1,
        borderWidth: 0,
        borderColor: 0xff0000
      }}
    >
      {children}
    </pixiLayoutContainer>
  );
};

const Application_ = ({ children }) => {
  const { displayDimension } = useStore(
    useShallow(({ displayDefinition: { dimension } }) => ({
      displayDimension: dimension
    }))
  );

  const [initialized, initializedSet] = useState(false);

  return (
    <Application
      resizeTo={window}
      useBackBuffer
      antialias
      onInit={({ stage }) => {
        Object.assign(
          stage,
          /** @type {pixiLayoutComponents.LayoutContainerOptions} */ ({
            layout: /** @type {pixiLayout.LayoutOptions} */ ({
              ...displayDimension,
              ...stageLayoutFragment
            })
          })
        );

        initializedSet(true);
      }}
    >
      {initialized && (
        <>
          <Stats_ />

          <LayoutContainer_>{children}</LayoutContainer_>
        </>
      )}
    </Application>
  );
};

export default Application_;
