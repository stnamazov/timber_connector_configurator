import {
  pillarCentersAlongSpan,
  topBeamCenterY,
} from '../constants/canopy'
import type { GarlandPoint } from '../constants/garland'
import { GARLAND_CROSS_SECOND_SAG, GARLAND_SAG } from '../constants/garland'
import { GarlandLayout } from '../constants/lighting'

export interface GarlandSpec {
  start: GarlandPoint
  end: GarlandPoint
  sag?: number
}

export interface GarlandLayoutOptions {
  sag: number
  wireSegments: number
  bulbSpacing: number
  bulbDrop: number
  lightCount: number
}

export interface GarlandWireLayout {
  wirePoints: GarlandPoint[]
  bulbPositions: GarlandPoint[]
  lightPositions: GarlandPoint[]
  chordLength: number
}

/**
 * Точка провисающей гирлянды: хорда A→B + параболическое провисание вниз (−Y).
 * sag — максимальный провис в середине пролёта.
 */
function garlandPointAt(
  start: GarlandPoint,
  end: GarlandPoint,
  t: number,
  sag: number,
): GarlandPoint {
  const u = Math.max(0, Math.min(1, t))
  const droop = sag * 4 * u * (1 - u)
  return [
    start[0] + (end[0] - start[0]) * u,
    start[1] + (end[1] - start[1]) * u - droop,
    start[2] + (end[2] - start[2]) * u,
  ]
}

function chordLength(start: GarlandPoint, end: GarlandPoint): number {
  const dx = end[0] - start[0]
  const dy = end[1] - start[1]
  const dz = end[2] - start[2]
  return Math.hypot(dx, dy, dz)
}

/** Равномерная выборка лампочек по параметру t с учётом шага вдоль хорды. */
function sampleBulbParams(start: GarlandPoint, end: GarlandPoint, spacing: number): number[] {
  const length = chordLength(start, end)
  const count = Math.max(2, Math.round(length / spacing) + 1)
  return Array.from({ length: count }, (_, index) => index / (count - 1))
}

export function buildGarlandLayout(
  start: GarlandPoint,
  end: GarlandPoint,
  options: GarlandLayoutOptions,
): GarlandWireLayout {
  const { sag, wireSegments, bulbSpacing, bulbDrop, lightCount } = options

  const wirePoints: GarlandPoint[] = []
  for (let index = 0; index <= wireSegments; index++)
    wirePoints.push(garlandPointAt(start, end, index / wireSegments, sag))

  const bulbParams = sampleBulbParams(start, end, bulbSpacing)
  const bulbPositions = bulbParams.map((t) => {
    const onWire = garlandPointAt(start, end, t, sag)
    return [onWire[0], onWire[1] - bulbDrop, onWire[2]] as GarlandPoint
  })

  const lightPositions: GarlandPoint[] = []
  if (lightCount > 0) {
    for (let index = 0; index < lightCount; index++) {
      const t = lightCount === 1 ? 0.5 : index / (lightCount - 1)
      const onWire = garlandPointAt(start, end, t, sag)
      lightPositions.push([onWire[0], onWire[1] - bulbDrop, onWire[2]])
    }
  }

  return {
    wirePoints,
    bulbPositions,
    lightPositions,
    chordLength: chordLength(start, end),
  }
}

function canopyGarlandGeometry(
  width: number,
  depth: number,
  height: number,
  pillarSize: number,
) {
  const xOffset = width / 2 - pillarSize / 2
  const zCenters = pillarCentersAlongSpan(depth - pillarSize)
  const zFront = zCenters[0]!
  const zBack = zCenters[zCenters.length - 1]!
  const anchorY = topBeamCenterY(height, pillarSize) - pillarSize

  return { xOffset, zFront, zBack, anchorY }
}

/** Все гирлянды для выбранного варианта освещения. */
export function computeCanopyGarlandSpecs(
  width: number,
  depth: number,
  height: number,
  pillarSize: number,
  layout: GarlandLayout,
): GarlandSpec[] {
  if (layout === GarlandLayout.None || layout === GarlandLayout.Ozon || layout === GarlandLayout.Wildberries || layout === GarlandLayout.Marketplaces)
    return []

  const { xOffset, zFront, zBack, anchorY } = canopyGarlandGeometry(width, depth, height, pillarSize)

  if (layout === GarlandLayout.Cross) {
    return [
      {
        start: [-xOffset, anchorY, zFront],
        end: [xOffset, anchorY, zBack],
        sag: GARLAND_SAG,
      },
      {
        start: [xOffset, anchorY, zFront],
        end: [-xOffset, anchorY, zBack],
        sag: GARLAND_CROSS_SECOND_SAG,
      },
    ]
  }

  return [
    { start: [-xOffset, anchorY, zFront], end: [xOffset, anchorY, zFront] },
    { start: [xOffset, anchorY, zFront], end: [xOffset, anchorY, zBack] },
    { start: [xOffset, anchorY, zBack], end: [-xOffset, anchorY, zBack] },
    { start: [-xOffset, anchorY, zBack], end: [-xOffset, anchorY, zFront] },
  ]
}
