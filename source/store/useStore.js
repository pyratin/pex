import { create } from 'zustand';
import { combine, subscribeWithSelector, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { current, produce } from 'immer';

/** @typedef {(state: object) => object} setType */

const displayDimensionGet = () => {
  const { innerWidth, innerHeight } = window;

  return { width: innerWidth, height: innerHeight };
};

const displayDefinitionGet = () => {
  return {
    widthMaximum: 707,
    dimension: displayDimensionGet()
  };
};

const stateInitializedGet = () => {
  return {
    displayDefinition: displayDefinitionGet()
  };
};

const onWindowResizeHandle = (/** @type {setType} */ set) =>
  set((/** @type {ReturnType<typeof stateInitializedGet>} */ state) => {
    const { displayDefinition, ...rest } = current(state);

    return /** @type {ReturnType<typeof stateInitializedGet>} */ ({
      ...rest,
      displayDefinition: produce((displayDefinition) => {
        const rest = /** @type {ReturnType<typeof displayDefinitionGet>} */ (
          current(displayDefinition)
        );

        return /** @type {ReturnType<typeof displayDefinitionGet>} */ ({
          ...rest,
          dimension: displayDimensionGet()
        });
      })(displayDefinition)
    });
  });

const useStore = create(
  persist(
    subscribeWithSelector(
      immer(
        combine(stateInitializedGet(), (set) => ({
          onWindowResizeHandle: () => onWindowResizeHandle(set)
        }))
      )
    ),
    {
      name: 'PEX',
      partialize: ({ displayDefinition, ...rest }) => rest
    }
  )
);

const _onWindowResizeHandle = () => {
  const { getState } = useStore;

  const { onWindowResizeHandle } = getState();

  onWindowResizeHandle();
};

useStore.subscribe(() => {}, _onWindowResizeHandle, { fireImmediately: true });

window.removeEventListener('resize', _onWindowResizeHandle);

window.addEventListener('resize', _onWindowResizeHandle);

export default useStore;
