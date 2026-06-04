import type { PlankTopSeamAxis } from './foundationPlankMaterial'

export interface PerimeterSegmentSpec {
  args: [number, number, number]
  position: [number, number, number]
}

export interface WoodStepSpec extends PerimeterSegmentSpec {
  /** 'x' — доски вдоль Z (боковые ступени), 'z' — доски вдоль X (передняя/задняя). */
  plankSeamAxis: PlankTopSeamAxis
}

function computePerimeterSegments(
  footprintWidth: number,
  footprintDepth: number,
  segmentWidth: number,
  segmentHeight: number,
  centerY: number,
): PerimeterSegmentSpec[] {
  const halfW = footprintWidth / 2
  const halfD = footprintDepth / 2
  const sideDepth = footprintDepth + segmentWidth * 2

  return [
    {
      args: [segmentWidth, segmentHeight, sideDepth],
      position: [-(halfW + segmentWidth / 2), centerY, 0],
    },
    {
      args: [segmentWidth, segmentHeight, sideDepth],
      position: [halfW + segmentWidth / 2, centerY, 0],
    },
    {
      args: [footprintWidth, segmentHeight, segmentWidth],
      position: [0, centerY, halfD + segmentWidth / 2],
    },
    {
      args: [footprintWidth, segmentHeight, segmentWidth],
      position: [0, centerY, -(halfD + segmentWidth / 2)],
    },
  ]
}

/** Бордюр вокруг плитки: почти вровень, торчит на aboveTop. */
export function computeTileBorderStones(
  footprintWidth: number,
  footprintDepth: number,
  foundationHeight: number,
  borderWidth: number,
  aboveTop: number,
): PerimeterSegmentSpec[] {
  const height = foundationHeight + aboveTop
  const centerY = (-foundationHeight + aboveTop) / 2
  return computePerimeterSegments(footprintWidth, footprintDepth, borderWidth, height, centerY)
}

/** Ступеньки вокруг деревянного основания: нижний край на земле (низ настила). */
export function computeWoodFoundationSteps(
  footprintWidth: number,
  footprintDepth: number,
  stepWidth: number,
  stepHeight: number,
  foundationHeight: number,
): WoodStepSpec[] {
  const bottomY = -foundationHeight
  const centerY = bottomY + stepHeight / 2
  const segments = computePerimeterSegments(
    footprintWidth,
    footprintDepth,
    stepWidth,
    stepHeight,
    centerY,
  )

  return segments.map((segment, index) => ({
    ...segment,
    plankSeamAxis: index < 2 ? 'x' : 'z',
  }))
}
