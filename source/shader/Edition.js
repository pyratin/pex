import { Filter, GlProgram, Ticker } from 'pixi.js';

/**
 * @import {
 *   FilterSystem,
 *   RenderSurface,
 *   Texture
 * } from 'pixi.js'
 */

const vertex = /* glsl */ `
precision highp float;

in vec2 aPosition;
out vec2 vTextureCoord;
out vec2 vLocalCoord;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

vec4 filterVertexPosition(void) {
  vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
  position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
  position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
  return vec4(position, 0.0, 1.0);
}

vec2 filterTextureCoord(void) {
  return aPosition * (uOutputFrame.zw * uInputSize.zw);
}

void main(void) {
  gl_Position = filterVertexPosition();
  vTextureCoord = filterTextureCoord();
  vLocalCoord = aPosition;
}
`;

const folioFragment = /* glsl */ `
precision highp float;

in vec2 vTextureCoord;
in vec2 vLocalCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uTime;
uniform vec2 uEffectVector;
uniform float uHover;
uniform vec4 uInputSize;
uniform vec4 uOutputFrame;

void main(void) {
  vec4 texel = texture(uTexture, vTextureCoord);
  if (texel.a == 0.0) {
    discard;
  }

  vec4 textureColor = vec4(texel.rgb / texel.a, texel.a);
  vec2 adjustedUv = vLocalCoord - vec2(0.5, 0.5);
  adjustedUv.x = adjustedUv.x * (uOutputFrame.z / uOutputFrame.w);

  float low = min(textureColor.r, min(textureColor.g, textureColor.b));
  float high = max(textureColor.r, max(textureColor.g, textureColor.b));
  float delta = min(high, max(0.5, 1.0 - low));

  vec2 foil = uEffectVector;

  float factor1 = max(min(2.0 * sin((length(90.0 * adjustedUv) + foil.x * 2.0) + 3.0 * (1.0 + 0.8 * cos(length(113.1121 * adjustedUv) - foil.x * 3.121))) - 1.0 - max(5.0 - length(90.0 * adjustedUv), 0.0), 1.0), 0.0);
  vec2 rotator = vec2(cos(foil.x * 0.1221), sin(foil.x * 0.3512));
  float angle = dot(rotator, adjustedUv) / (length(rotator) * length(adjustedUv) + 0.0001);
  float factor2 = max(min(5.0 * cos(foil.y * 0.3 + angle * 3.14159 * (2.2 + 0.9 * sin(foil.x * 1.65 + 0.2 * foil.y))) - 4.0 - max(2.0 - length(20.0 * adjustedUv), 0.0), 1.0), 0.0);
  float factor3 = 0.3 * max(min(2.0 * sin(foil.x * 5.0 + vLocalCoord.x * 3.0 + 3.0 * (1.0 + 0.5 * cos(foil.x * 7.0))) - 1.0, 1.0), -1.0);
  float factor4 = 0.3 * max(min(2.0 * sin(foil.x * 6.66 + vLocalCoord.y * 3.8 + 3.0 * (1.0 + 0.5 * cos(foil.x * 3.414))) - 1.0, 1.0), -1.0);

  float maxFactor = max(max(factor1, max(factor2, max(factor3, max(factor4, 0.0)))) + 2.2 * (factor1 + factor2 + factor3 + factor4), 0.0);

  vec3 foilRgb;
  foilRgb.r = clamp(textureColor.r - delta + delta * maxFactor * 0.3, 0.0, 1.0);
  foilRgb.g = clamp(textureColor.g - delta + delta * maxFactor * 0.3, 0.0, 1.0);
  foilRgb.b = clamp(textureColor.b + delta * maxFactor * 1.9, 0.0, 1.0);

  float blendAlpha = clamp(min(textureColor.a, 0.3 * textureColor.a + 0.9 * min(0.5, maxFactor * 0.1)), 0.0, 1.0);
  vec3 finalRgb = mix(textureColor.rgb, foilRgb, blendAlpha);

  finalColor = vec4(finalRgb * textureColor.a, textureColor.a);
}
`;

const holographicFragment = /* glsl */ `
precision highp float;

in vec2 vTextureCoord;
in vec2 vLocalCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uTime;
uniform vec2 uEffectVector;
uniform float uHover;
uniform vec4 uInputSize;
uniform vec4 uOutputFrame;

float hue(float s, float t, float h) {
  float hs = mod(h, 1.0) * 6.0;
  if (hs < 1.0) return (t - s) * hs + s;
  if (hs < 3.0) return t;
  if (hs < 4.0) return (t - s) * (4.0 - hs) + s;
  return s;
}

vec4 toRgb(vec4 hslColor) {
  if (hslColor.y < 0.0001) {
    return vec4(vec3(hslColor.z), hslColor.a);
  }
  float t = (hslColor.z < 0.5) ? hslColor.y * hslColor.z + hslColor.z : -hslColor.y * hslColor.z + (hslColor.y + hslColor.z);
  float s = 2.0 * hslColor.z - t;
  return vec4(hue(s, t, hslColor.x + 1.0 / 3.0), hue(s, t, hslColor.x), hue(s, t, hslColor.x - 1.0 / 3.0), hslColor.a);
}

vec4 toHsl(vec4 rgbaColor) {
  float low = min(rgbaColor.r, min(rgbaColor.g, rgbaColor.b));
  float high = max(rgbaColor.r, max(rgbaColor.g, rgbaColor.b));
  float delta = high - low;
  float sum = high + low;

  vec4 hsl = vec4(0.0, 0.0, 0.5 * sum, rgbaColor.a);
  if (delta == 0.0) {
    return hsl;
  }

  hsl.y = (hsl.z < 0.5) ? delta / sum : delta / (2.0 - sum);

  if (high == rgbaColor.r) {
    hsl.x = (rgbaColor.g - rgbaColor.b) / delta;
  } else if (high == rgbaColor.g) {
    hsl.x = (rgbaColor.b - rgbaColor.r) / delta + 2.0;
  } else {
    hsl.x = (rgbaColor.r - rgbaColor.g) / delta + 4.0;
  }

  hsl.x = mod(hsl.x / 6.0, 1.0);
  return hsl;
}

void main(void) {
  vec4 texel = texture(uTexture, vTextureCoord);
  if (texel.a == 0.0) {
    discard;
  }

  vec4 textureColor = vec4(texel.rgb / texel.a, texel.a);
  vec2 cardSize = vec2(71.0, 95.0);
  vec2 flooredUv = floor(vLocalCoord * cardSize) / cardSize;
  vec2 uvScaledCentered = (flooredUv - vec2(0.5, 0.5)) * 250.0;

  vec4 hsl = toHsl(0.5 * textureColor + 0.5 * vec4(0.0, 0.0, 1.0, textureColor.a));

  vec2 holographic = uEffectVector;
  float timeValue = holographic.y * 7.221 + uTime;

  vec2 fieldPart1 = uvScaledCentered + 50.0 * vec2(sin(-timeValue / 143.6340), cos(-timeValue / 99.4324));
  vec2 fieldPart2 = uvScaledCentered + 50.0 * vec2(cos(timeValue / 53.1532), cos(timeValue / 61.4532));
  vec2 fieldPart3 = uvScaledCentered + 50.0 * vec2(sin(-timeValue / 87.53218), sin(-timeValue / 49.0000));

  float field = (1.0 + (
    cos(length(fieldPart1) / 19.483) +
    sin(length(fieldPart2) / 33.155) * cos(fieldPart2.y / 15.73) +
    cos(length(fieldPart3) / 27.193) * sin(fieldPart3.x / 21.92)
  )) / 2.0;

  float result = 0.5 + 0.5 * cos(holographic.x * 2.612 + (field - 0.5) * 3.14159);

  float low = min(textureColor.r, min(textureColor.g, textureColor.b));
  float high = max(textureColor.r, max(textureColor.g, textureColor.b));
  float delta = 0.2 + 0.3 * (high - low) + 0.1 * high;

  float gridSize = 0.79;
  float gridFactor = 0.5 * max(
    max(
      max(0.0, 7.0 * abs(cos(vLocalCoord.x * gridSize * 20.0)) - 6.0),
      max(0.0, 7.0 * cos(vLocalCoord.y * gridSize * 45.0 + vLocalCoord.x * gridSize * 20.0) - 6.0)
    ),
    max(0.0, 7.0 * cos(vLocalCoord.y * gridSize * 45.0 - vLocalCoord.x * gridSize * 20.0) - 6.0)
  );

  hsl.x = hsl.x + result + gridFactor;
  hsl.y = hsl.y * 1.3;
  hsl.z = hsl.z * 0.6 + 0.4;

  vec4 holographicColor = toRgb(hsl) * vec4(0.9, 0.8, 1.2, textureColor.a);
  vec4 finalTexture = (1.0 - delta) * textureColor + delta * holographicColor;

  finalColor = vec4(finalTexture.rgb * textureColor.a, textureColor.a);
}
`;

const polychromeFragment = /* glsl */ `
precision highp float;

in vec2 vTextureCoord;
in vec2 vLocalCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uTime;
uniform vec2 uEffectVector;
uniform float uHover;
uniform vec4 uInputSize;
uniform vec4 uOutputFrame;

float hue(float s, float t, float h) {
  float hs = mod(h, 1.0) * 6.0;
  if (hs < 1.0) return (t - s) * hs + s;
  if (hs < 3.0) return t;
  if (hs < 4.0) return (t - s) * (4.0 - hs) + s;
  return s;
}

vec4 toRgb(vec4 hslColor) {
  if (hslColor.y < 0.0001) {
    return vec4(vec3(hslColor.z), hslColor.a);
  }
  float t = (hslColor.z < 0.5) ? hslColor.y * hslColor.z + hslColor.z : -hslColor.y * hslColor.z + (hslColor.y + hslColor.z);
  float s = 2.0 * hslColor.z - t;
  return vec4(hue(s, t, hslColor.x + 1.0 / 3.0), hue(s, t, hslColor.x), hue(s, t, hslColor.x - 1.0 / 3.0), hslColor.a);
}

vec4 toHsl(vec4 rgbaColor) {
  float low = min(rgbaColor.r, min(rgbaColor.g, rgbaColor.b));
  float high = max(rgbaColor.r, max(rgbaColor.g, rgbaColor.b));
  float delta = high - low;
  float sum = high + low;

  vec4 hsl = vec4(0.0, 0.0, 0.5 * sum, rgbaColor.a);
  if (delta == 0.0) {
    return hsl;
  }

  hsl.y = (hsl.z < 0.5) ? delta / sum : delta / (2.0 - sum);

  if (high == rgbaColor.r) {
    hsl.x = (rgbaColor.g - rgbaColor.b) / delta;
  } else if (high == rgbaColor.g) {
    hsl.x = (rgbaColor.b - rgbaColor.r) / delta + 2.0;
  } else {
    hsl.x = (rgbaColor.r - rgbaColor.g) / delta + 4.0;
  }

  hsl.x = mod(hsl.x / 6.0, 1.0);
  return hsl;
}

void main(void) {
  vec4 texel = texture(uTexture, vTextureCoord);
  if (texel.a == 0.0) {
    discard;
  }

  vec4 textureColor = vec4(texel.rgb / texel.a, texel.a);
  vec2 cardSize = vec2(71.0, 95.0);
  vec2 flooredUv = floor(vLocalCoord * cardSize) / cardSize;
  vec2 uvScaledCentered = (flooredUv - vec2(0.5, 0.5)) * 50.0;

  float low = min(textureColor.r, min(textureColor.g, textureColor.b));
  float high = max(textureColor.r, max(textureColor.g, textureColor.b));
  float delta = high - low;

  float saturationFactor = 1.0 - max(0.0, 0.05 * (1.1 - delta));

  vec4 hsl = toHsl(vec4(textureColor.r * saturationFactor, textureColor.g * saturationFactor, textureColor.b, textureColor.a));

  vec2 polychrome = uEffectVector;
  float timeValue = polychrome.y * 2.221 + uTime;

  vec2 fieldPart1 = uvScaledCentered + 50.0 * vec2(sin(-timeValue / 143.6340), cos(-timeValue / 99.4324));
  vec2 fieldPart2 = uvScaledCentered + 50.0 * vec2(cos(timeValue / 53.1532), cos(timeValue / 61.4532));
  vec2 fieldPart3 = uvScaledCentered + 50.0 * vec2(sin(-timeValue / 87.53218), sin(-timeValue / 49.0000));

  float field = (1.0 + (
    cos(length(fieldPart1) / 19.483) +
    sin(length(fieldPart2) / 33.155) * cos(fieldPart2.y / 15.73) +
    cos(length(fieldPart3) / 27.193) * sin(fieldPart3.x / 21.92)
  )) / 2.0;

  float result = 0.5 + 0.5 * cos(polychrome.x * 2.612 + (field - 0.5) * 3.14159);

  hsl.x = hsl.x + result + polychrome.y * 0.04;
  hsl.y = min(0.6, hsl.y + 0.5);

  textureColor.rgb = toRgb(hsl).rgb;

  finalColor = vec4(textureColor.rgb * textureColor.a, textureColor.a);
}
`;

const negativeFragment = /* glsl */ `
precision highp float;

in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uHover;

void main(void) {
  vec4 texel = texture(uTexture, vTextureCoord);
  if (texel.a == 0.0) {
    discard;
  }

  vec3 rgb = texel.rgb / texel.a;
  vec3 inverted = 1.0 - rgb;
  vec3 purpleTint = vec3(0.18, 0.05, 0.32);
  vec3 finalRgb = mix(inverted, purpleTint, 0.5);

  float targetAlpha = 0.6;
  float activeAlpha = texel.a * targetAlpha;

  finalColor = vec4(finalRgb * activeAlpha, activeAlpha);
}
`;

export const EDITION = {
  FOLIO: 0,
  HOLOGRAPHIC: 1,
  POLYCHROME: 2,
  NEGATIVE: 3
};

const fragments = [
  folioFragment,
  holographicFragment,
  polychromeFragment,
  negativeFragment
];

/** Balatro-style card edition filter (`0`: Folio, `1`: Holographic, `2`: Polychrome, `3`: Negative). */
class Edition extends Filter {
  /** @param {number} [edition] - Edition index (`0` to `3`). */
  constructor(edition = EDITION.FOLIO) {
    const fragment = fragments[edition] ?? fragments[EDITION.FOLIO];

    super({
      glProgram: GlProgram.from({
        vertex,
        fragment,
        preferredVertexPrecision: 'highp',
        preferredFragmentPrecision: 'highp'
      }),
      resources: {
        editionUniform: {
          uTime: { value: Math.random() * 1000, type: 'f32' },
          uEffectVector: { value: new Float32Array([0, 0]), type: 'vec2<f32>' },
          uHover: { value: 0, type: 'f32' }
        }
      }
    });

    this._tiltAmount = 0;
  }

  /** @returns {number} Elapsed shader time in seconds. */
  get time() {
    return this.resources.editionUniform.uniforms.uTime;
  }

  /** @param {number} value - Elapsed shader time in seconds. */
  set time(value) {
    this.resources.editionUniform.uniforms.uTime = value;
  }

  /** @returns {number} Hover intensity (`0` to `1`). */
  get hover() {
    return this.resources.editionUniform.uniforms.uHover;
  }

  /** @param {number} value - Hover intensity (`0` to `1`). */
  set hover(value) {
    this.resources.editionUniform.uniforms.uHover = value;
  }

  /** @returns {number} Extra tilt offset applied to the effect vector. */
  get tiltAmount() {
    return this._tiltAmount;
  }

  /** @param {number} value - Extra tilt offset applied to the effect vector. */
  set tiltAmount(value) {
    this._tiltAmount = value;
  }

  /**
   * Advances time and updates the effect vector each rendered frame.
   * @param {FilterSystem} filterManager - Active PixiJS filter system.
   * @param {Texture} input - Input render texture.
   * @param {RenderSurface} output - Output render surface.
   * @param {boolean} clearMode - Whether to clear the output surface.
   */
  apply(filterManager, input, output, clearMode) {
    const uniforms = this.resources.editionUniform.uniforms;

    uniforms.uTime += Ticker.shared.deltaMS * 0.001;
    uniforms.uEffectVector[0] =
      uniforms.uTime / 28 + uniforms.uHover * 0.15 + this._tiltAmount * 0.5;
    uniforms.uEffectVector[1] = uniforms.uTime;

    filterManager.applyFilter(this, input, output, clearMode);
  }
}

export default Edition;
