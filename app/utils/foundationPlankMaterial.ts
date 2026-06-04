import { Color, MeshStandardMaterial } from 'three'
import {
  FOUNDATION_PLANK_COLOR,
  FOUNDATION_PLANK_LINE_COLOR,
  FOUNDATION_PLANK_LINE_FADE_END,
  FOUNDATION_PLANK_LINE_FADE_START,
  FOUNDATION_PLANK_LINE_MIN_PX,
  FOUNDATION_PLANK_LINE_OPACITY,
  FOUNDATION_PLANK_LINE_WIDTH,
  FOUNDATION_PLANK_OPACITY,
  FOUNDATION_PLANK_PITCH,
} from '../constants/foundation'

export type PlankTopSeamAxis = 'x' | 'z'

/** Нижний Y бокса (локальные координаты) для выравнивания швов торца. */
export function plankVerticalBaseY(boxHeight: number): number {
  return -boxHeight / 2
}

const PLANK_SHADER_KEY = 'foundation-planks-v7'

const PLANK_LINE_GLSL = /* glsl */ `
float foundationPlankLineMask(
  float coord,
  float pitch,
  float lineWidth,
  float minPxHalf,
  float fadeStart,
  float fadeEnd
) {
  float g = coord / pitch;
  float f = fract(g);
  float dist = min(f, 1.0 - f);
  float fw = max(fwidth(g), 1e-6);
  float halfW = max(lineWidth / pitch * 0.5, fw * minPxHalf);
  float line = 1.0 - smoothstep(halfW, halfW + fw, dist);
  float fade = 1.0 - smoothstep(fadeStart, fadeEnd, fw);
  return line * fade;
}

float foundationPlankCoord(vec3 fn, vec3 pos, float topSeamAlongX, float verticalBaseY) {
  if (abs(fn.y) > 0.5)
    return topSeamAlongX > 0.5 ? pos.x : pos.z;
  return pos.y - verticalBaseY;
}
`

/**
 * MeshStandardMaterial с процедурной разметкой досок.
 * verticalBaseY — нижний край меша по Y, чтобы швы ложились на грани, а не через центр.
 */
export function createFoundationPlankMaterial(
  topSeamAxis: PlankTopSeamAxis = 'x',
  verticalBaseY = plankVerticalBaseY(0.2),
): MeshStandardMaterial {
  const material = new MeshStandardMaterial({
    color: FOUNDATION_PLANK_COLOR,
    roughness: 0.72,
    metalness: 0,
    transparent: true,
    opacity: 1,
    depthWrite: true,
  })

  const lineColorUniform = { value: new Color(FOUNDATION_PLANK_LINE_COLOR) }
  const topSeamAlongX = topSeamAxis === 'x' ? 1.0 : 0.0

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPlankPitch = { value: FOUNDATION_PLANK_PITCH }
    shader.uniforms.uLineWidth = { value: FOUNDATION_PLANK_LINE_WIDTH }
    shader.uniforms.uLineMinPx = { value: FOUNDATION_PLANK_LINE_MIN_PX }
    shader.uniforms.uLineFadeStart = { value: FOUNDATION_PLANK_LINE_FADE_START }
    shader.uniforms.uLineFadeEnd = { value: FOUNDATION_PLANK_LINE_FADE_END }
    shader.uniforms.uPlankOpacity = { value: FOUNDATION_PLANK_OPACITY }
    shader.uniforms.uLineOpacity = { value: FOUNDATION_PLANK_LINE_OPACITY }
    shader.uniforms.uLineColor = lineColorUniform
    shader.uniforms.uTopSeamAlongX = { value: topSeamAlongX }
    shader.uniforms.uVerticalBaseY = { value: verticalBaseY }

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
        uniform float uPlankPitch;
        uniform float uLineWidth;
        uniform float uLineMinPx;
        uniform float uLineFadeStart;
        uniform float uLineFadeEnd;
        uniform float uPlankOpacity;
        uniform float uLineOpacity;
        uniform vec3 uLineColor;
        uniform float uTopSeamAlongX;
        uniform float uVerticalBaseY;
        ${PLANK_LINE_GLSL}`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        {
          vec3 fn = normalize(vFoundationNormal);
          float coord = foundationPlankCoord(
            fn,
            vFoundationLocalPos,
            uTopSeamAlongX,
            uVerticalBaseY
          );
          float lineMask = foundationPlankLineMask(
            coord,
            uPlankPitch,
            uLineWidth,
            uLineMinPx,
            uLineFadeStart,
            uLineFadeEnd
          );
          diffuseColor.rgb = mix(diffuseColor.rgb, uLineColor, lineMask);
          diffuseColor.a = mix(uPlankOpacity, uLineOpacity, lineMask);
        }`,
      )
  }

  material.customProgramCacheKey = () => `${PLANK_SHADER_KEY}-${topSeamAxis}-${verticalBaseY}`

  return material
}
