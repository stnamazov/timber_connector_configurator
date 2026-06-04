import { Color, MeshStandardMaterial } from 'three'
import {
  FOUNDATION_PLANK_LINE_COLOR,
  FOUNDATION_PLANK_LINE_FADE_END,
  FOUNDATION_PLANK_LINE_FADE_START,
  FOUNDATION_PLANK_LINE_MIN_PX,
  FOUNDATION_PLANK_LINE_OPACITY,
  FOUNDATION_PLANK_LINE_WIDTH,
  FOUNDATION_PLANK_OPACITY,
  TILE_FOUNDATION_COLOR,
  TILE_FOUNDATION_TILE_DEPTH,
  TILE_FOUNDATION_TILE_WIDTH,
} from '../constants/foundation'

const TILE_SHADER_KEY = 'foundation-tile-v2'

const TILE_GLSL = /* glsl */ `
float foundationTileGroutMask1D(float norm, float halfGrout, float fw) {
  float dist = min(norm, 1.0 - norm);
  return 1.0 - smoothstep(halfGrout, halfGrout + fw, dist);
}

float foundationTileTopGroutMask(
  float localX,
  float localZ,
  float tileWidth,
  float tileDepth,
  float groutWidth,
  float minPxHalf,
  float fadeStart,
  float fadeEnd
) {
  float row = floor(localZ / tileDepth);
  float rowOffset = mod(row, 2.0) * tileWidth * 0.5;

  float gridX = (localX + rowOffset) / tileWidth;
  float gridZ = localZ / tileDepth;
  float normX = fract(gridX);
  float normZ = fract(gridZ);

  float fwX = max(fwidth(gridX), 1e-6);
  float fwZ = max(fwidth(gridZ), 1e-6);
  float halfGroutX = max(groutWidth / tileWidth * 0.5, fwX * minPxHalf);
  float halfGroutZ = max(groutWidth / tileDepth * 0.5, fwZ * minPxHalf);

  float lineX = foundationTileGroutMask1D(normX, halfGroutX, fwX);
  float lineZ = foundationTileGroutMask1D(normZ, halfGroutZ, fwZ);
  float line = max(lineX, lineZ);

  float fw = max(fwX, fwZ);
  float fade = 1.0 - smoothstep(fadeStart, fadeEnd, fw);

  return line * fade;
}
`

/** MeshStandardMaterial с кирпичной кладкой на верхней грани. */
export function createFoundationTileMaterial(): MeshStandardMaterial {
  const material = new MeshStandardMaterial({
    color: TILE_FOUNDATION_COLOR,
    roughness: 0.85,
    metalness: 0,
    transparent: true,
    opacity: 1,
    depthWrite: true,
  })

  const groutColorUniform = { value: new Color(FOUNDATION_PLANK_LINE_COLOR) }

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTileWidth = { value: TILE_FOUNDATION_TILE_WIDTH }
    shader.uniforms.uTileDepth = { value: TILE_FOUNDATION_TILE_DEPTH }
    shader.uniforms.uGroutWidth = { value: FOUNDATION_PLANK_LINE_WIDTH }
    shader.uniforms.uGroutMinPx = { value: FOUNDATION_PLANK_LINE_MIN_PX }
    shader.uniforms.uGroutFadeStart = { value: FOUNDATION_PLANK_LINE_FADE_START }
    shader.uniforms.uGroutFadeEnd = { value: FOUNDATION_PLANK_LINE_FADE_END }
    shader.uniforms.uTileOpacity = { value: FOUNDATION_PLANK_OPACITY }
    shader.uniforms.uGroutOpacity = { value: FOUNDATION_PLANK_LINE_OPACITY }
    shader.uniforms.uGroutColor = groutColorUniform

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vFoundationLocalPos;
        varying vec3 vFoundationNormal;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vFoundationLocalPos = position;
        vFoundationNormal = normal;`,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vFoundationLocalPos;
        varying vec3 vFoundationNormal;
        uniform float uTileWidth;
        uniform float uTileDepth;
        uniform float uGroutWidth;
        uniform float uGroutMinPx;
        uniform float uGroutFadeStart;
        uniform float uGroutFadeEnd;
        uniform float uTileOpacity;
        uniform float uGroutOpacity;
        uniform vec3 uGroutColor;
        ${TILE_GLSL}`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        {
          vec3 fn = normalize(vFoundationNormal);
          float lineMask = 0.0;
          if (fn.y > 0.5) {
            lineMask = foundationTileTopGroutMask(
              vFoundationLocalPos.x,
              vFoundationLocalPos.z,
              uTileWidth,
              uTileDepth,
              uGroutWidth,
              uGroutMinPx,
              uGroutFadeStart,
              uGroutFadeEnd
            );
          }
          diffuseColor.rgb = mix(diffuseColor.rgb, uGroutColor, lineMask);
          diffuseColor.a = mix(uTileOpacity, uGroutOpacity, lineMask);
        }`,
      )
  }

  material.customProgramCacheKey = () => TILE_SHADER_KEY

  return material
}
