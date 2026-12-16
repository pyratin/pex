import { Filter, GlProgram, defaultFilterVert } from 'pixi.js';

const fragment = /* glsl */ `
in vec2 vTextureCoord;

uniform sampler2D uTexture;
uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec2 uTilt;
uniform float uFocal;

void main(void)
{
  vec2 frameSize = uOutputFrame.zw;
  vec2 screenPos = vTextureCoord * uInputSize.xy - frameSize * 0.5;

  float cosX = cos(uTilt.x);
  float sinX = sin(uTilt.x);
  float cosY = cos(uTilt.y);
  float sinY = sin(uTilt.y);

  // Card basis vectors and normal after R_x(uTilt.x) * R_y(uTilt.y)
  vec3 uAxis = vec3(cosY, -sinX * sinY, cosX * sinY);
  vec3 vAxis = vec3(0.0, cosX, sinX);
  vec3 normal = vec3(-sinY, -cosY * sinX, cosX * cosY);

  vec3 ray = vec3(screenPos, uFocal);
  float denom = dot(ray, normal);

  if (abs(denom) < 0.0001)
  {
    gl_FragColor = vec4(0.0);
    return;
  }

  float t = (uFocal * normal.z) / denom;

  if (t <= 0.0)
  {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 hit = vec3(t * screenPos, -uFocal + t * uFocal);
  vec2 localPos = vec2(dot(hit, uAxis), dot(hit, vAxis));
  vec2 cardUv = (localPos + frameSize * 0.5) / frameSize;

  if (cardUv.x < 0.0 || cardUv.x > 1.0 || cardUv.y < 0.0 || cardUv.y > 1.0)
  {
    gl_FragColor = vec4(0.0);
    return;
  }

  gl_FragColor = texture(uTexture, cardUv * (frameSize * uInputSize.zw));
}
`;

/** Perspective 3D tilt filter for a PixiJS `Container`. */
class PerspectiveMesh extends Filter {
  /**
   * @param {{
   *   angleX?: number;
   *   angleY?: number;
   *   focal?: number;
   *   padding?: number;
   * }} [options]
   *   - Filter configuration options.
   */
  constructor({ angleX = 0, angleY = 0, focal = 400, padding = 48 } = {}) {
    super({
      glProgram: GlProgram.from({
        vertex: defaultFilterVert,
        fragment,
        preferredFragmentPrecision: 'highp'
      }),
      resources: {
        perspectiveUniform: {
          uTilt: {
            value: new Float32Array([angleX, angleY]),
            type: 'vec2<f32>'
          },
          uFocal: { value: focal, type: 'f32' }
        }
      },
      padding
    });
  }

  /** @returns {number} X-axis tilt angle in radians. */
  get angleX() {
    return this.resources.perspectiveUniform.uniforms.uTilt[0];
  }

  /** @param {number} value - X-axis tilt angle in radians. */
  set angleX(value) {
    this.resources.perspectiveUniform.uniforms.uTilt[0] = value;
  }

  /** @returns {number} Y-axis tilt angle in radians. */
  get angleY() {
    return this.resources.perspectiveUniform.uniforms.uTilt[1];
  }

  /** @param {number} value - Y-axis tilt angle in radians. */
  set angleY(value) {
    this.resources.perspectiveUniform.uniforms.uTilt[1] = value;
  }

  /** @returns {number} Perspective focal length in pixels. */
  get focal() {
    return this.resources.perspectiveUniform.uniforms.uFocal;
  }

  /** @param {number} value - Perspective focal length in pixels. */
  set focal(value) {
    this.resources.perspectiveUniform.uniforms.uFocal = value;
  }
}

export default PerspectiveMesh;
