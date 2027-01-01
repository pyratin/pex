import 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      /** Registered at runtime via `@pixi/react` useExtend */
      // @ts-expect-error -- missing dependencies
      pixiLayoutContainer: import('@pixi/react').PixiReactElementProps<
        typeof import('@pixi/layout/components').LayoutContainer
      > & {
        // @ts-expect-error -- missing dependencies
        layout?: Partial<import('@pixi/layout').LayoutStyles> | boolean;
        onLayout?: (layout: import('@pixi/layout').Layout) => void;
      };
      /** Registered at runtime via `@pixi/react` useExtend */
      pixiText: Omit<
        import('@pixi/react').PixiReactElementProps<
          typeof import('pixi.js').Text
        >,
        'anchor'
      > &
        import('pixi.js').CanvasTextOptions;
      /** Registered at runtime via `@pixi/react` useExtend */
      pixiHTMLText: Omit<
        import('@pixi/react').PixiReactElementProps<
          typeof import('pixi.js').HTMLText
        > &
          import('pixi.js').HTMLTextOptions,
        'style'
      > & {
        style?:
          | import('pixi.js').HTMLTextStyle
          | import('pixi.js').HTMLTextStyleOptions;
      };
      /** Registered at runtime via `@pixi/react` useExtend */
      pixiBitmapText: Omit<
        import('@pixi/react').PixiReactElementProps<
          typeof import('pixi.js').BitmapText
        >,
        'anchor'
      > &
        import('pixi.js').TextOptions;
      /** Registered at runtime via `@pixi/react` useExtend */
      pixiView3D: import('@pixi/react').PixiReactElementProps<
        typeof import('@pixi/3d').View3D
      >;
    }
  }
}

declare module 'pixi-filters' {
  export interface DropShadowFilterOptions {
    antialias?: boolean;
  }
}
