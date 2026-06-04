/**
 * Available square timber cross-sections.
 * Extend with new variants as new section sizes are introduced.
 */
export enum CrossSection {
  Square100 = 'square100',
  Square150 = 'square150',
}

/** Edge length (meters) of each supported cross-section. */
export const CROSS_SECTION_SIZES: Record<CrossSection, number> = {
  [CrossSection.Square100]: 0.10,
  [CrossSection.Square150]: 0.15,
}

export const CROSS_SECTION_LABELS: Record<CrossSection, string> = {
  [CrossSection.Square100]: '10 × 10 см',
  [CrossSection.Square150]: '15 × 15 см',
}

export const CROSS_SECTIONS = Object.values(CrossSection) as CrossSection[]

/** Edge length of the timber cross-section currently in use. */
export function pillarSizeOf(crossSection: CrossSection): number {
  return CROSS_SECTION_SIZES[crossSection]
}

/** Light pine-wood tone used for all timber members (pillars and beams). */
export const TIMBER_COLOR = '#e6c280'

/** Palette of timber finishes available to the user (label + color). */
export interface TimberSwatch {
  id: string
  label: string
  color: string
}

export const TIMBER_SWATCHES: TimberSwatch[] = [
  { id: 'pine', label: 'Сосна', color: '#e6c280' },
  { id: 'oak', label: 'Дуб', color: '#c79a6b' },
  { id: 'teak', label: 'Тик', color: '#9b6a3f' },
  { id: 'walnut', label: 'Орех', color: '#6b4423' },
  { id: 'ebony', label: 'Венге', color: '#2f2420' },
  { id: 'white', label: 'Белый', color: '#f4f4f4' },
  { id: 'graphite', label: 'Графит', color: '#3a3f48' },
  { id: 'olive', label: 'Олива', color: '#7a8b5a' },
]

/** Max center-to-center distance between adjacent pillars along an axis (meters). */
export const MAX_PILLAR_SPACING = 2.5

/** Foundation slab parameters. */
export const FOUNDATION_MARGIN = 0.5
export const FOUNDATION_HEIGHT = 0.2

/**
 * Configurable base of the structure.
 * Extend with new variants as new base kinds are introduced.
 */
export enum BaseType {
  /** Concrete-style slab under the whole footprint + base anchors. */
  Slab = 'slab',
  /** Mirror of the top: perimeter beams + corner / intermediate joints. */
  Perimeter = 'perimeter',
}

export const BASE_TYPE_LABELS: Record<BaseType, string> = {
  [BaseType.Slab]: 'Плита',
  [BaseType.Perimeter]: 'Периметр',
}

export const BASE_TYPES = Object.values(BaseType) as BaseType[]

export const BASE_TYPE_PREVIEW_IMAGES: Record<BaseType, string> = {
  [BaseType.Slab]: '/assets/quiz/base-slab.svg',
  [BaseType.Perimeter]: '/assets/quiz/base-perimeter.svg',
}

export const CROSS_SECTION_PREVIEW_IMAGES: Record<CrossSection, string> = {
  [CrossSection.Square100]: '/assets/quiz/timber-100.svg',
  [CrossSection.Square150]: '/assets/quiz/timber-150.svg',
}

/**
 * Top-level structure variant.
 * Extend as new construction types are introduced.
 */
export enum ConstructionType {
  Canopy = 'canopy',
}

export const CONSTRUCTION_TYPE_LABELS: Record<ConstructionType, string> = {
  [ConstructionType.Canopy]: 'Навес',
}

export const CONSTRUCTION_TYPES = Object.values(ConstructionType) as ConstructionType[]

/**
 * Evenly spaced pillar centers along a span so adjacent gaps are <= maxSpacing.
 * Always includes both ends of the span.
 */
export function pillarCentersAlongSpan(span: number, maxSpacing = MAX_PILLAR_SPACING): number[] {
  if (span <= 0)
    return [0]

  const count = Math.max(2, Math.ceil(span / maxSpacing) + 1)
  const half = span / 2

  return Array.from({ length: count }, (_, index) => -half + (index * span) / (count - 1))
}

export interface BeamSpec {
  args: [number, number, number]
  position: [number, number, number]
}

/** Horizontal perimeter beams at a given Y level (same cross-section as pillars). */
export function computePerimeterBeams(
  width: number,
  depth: number,
  centerY: number,
  pillarSize: number,
): BeamSpec[] {
  const xOffset = width / 2 - pillarSize / 2
  const depthSpan = depth - pillarSize
  const zCenters = pillarCentersAlongSpan(depthSpan)
  const beams: BeamSpec[] = []

  for (let i = 0; i < zCenters.length - 1; i++) {
    const z1 = zCenters[i]!
    const z2 = zCenters[i + 1]!
    const length = Math.abs(z2 - z1) - pillarSize
    if (length <= 0)
      continue

    const zMid = (z1 + z2) / 2
    beams.push(
      { args: [pillarSize, pillarSize, length], position: [-xOffset, centerY, zMid] },
      { args: [pillarSize, pillarSize, length], position: [xOffset, centerY, zMid] },
    )
  }

  const lengthX = width - 2 * pillarSize
  if (lengthX > 0 && zCenters.length >= 2) {
    beams.push(
      { args: [lengthX, pillarSize, pillarSize], position: [0, centerY, zCenters[0]!] },
      { args: [lengthX, pillarSize, pillarSize], position: [0, centerY, zCenters[zCenters.length - 1]!] },
    )
  }

  return beams
}

/** Y center of perimeter beams flush with the top of the pillars. */
export function topBeamCenterY(pillarHeight: number, pillarSize: number): number {
  return pillarHeight - pillarSize / 2
}

/** Y center of perimeter beams flush with the ground (bottom of the pillars). */
export function bottomBeamCenterY(pillarSize: number): number {
  return pillarSize / 2
}

/**
 * Joint type at a pillar-to-beam connection.
 * Extend this enum with new variants as more joint kinds are introduced.
 */
export enum JointType {
  /** Outer corner of the structure (2 beams meeting an end pillar). */
  ExternalCorner = 'externalCorner',
  /** Intermediate pillar splitting a depth span (2 beams in line + 1 pillar). */
  IntermediateDepth = 'intermediateDepth',
  /** Foot of a vertical pillar (ground anchor). */
  PillarBase = 'pillarBase',
}

/** Dark, near-black metallic tone shared by every connector type. */
export const JOINT_COLOR = '#1f2937'

export const JOINT_COLORS: Record<JointType, string> = {
  [JointType.ExternalCorner]: JOINT_COLOR,
  [JointType.IntermediateDepth]: JOINT_COLOR,
  [JointType.PillarBase]: JOINT_COLOR,
}

export const JOINT_LABELS: Record<JointType, string> = {
  [JointType.ExternalCorner]: 'Внешний угол',
  [JointType.IntermediateDepth]: 'Промежуточный',
  [JointType.PillarBase]: 'Основание стойки',
}

/** Extra clearance added on top of the timber cross-section for the socket. */
export const JOINT_SOCKET_CLEARANCE = 0.004
/** How far each socket collar protrudes outward from the hub face. */
export const JOINT_SOCKET_LENGTH = 0.08
/** Extra margin around the timber cross-section for the PillarBase foot-plate. */
export const JOINT_PLATE_MARGIN = 0.03
export const JOINT_PLATE_THICKNESS = 0.02

interface JointDims {
  /** Outer cross-section of a socket collar sliding over the timber end. */
  socketCross: number
  /** Edge of the central hub cube. */
  hubSize: number
  /** Edge of the foot-plate (square in plan). */
  plateSize: number
}

/** Derive every connector dimension from the timber cross-section. */
export function computeJointDims(pillarSize: number): JointDims {
  const socketCross = pillarSize + JOINT_SOCKET_CLEARANCE
  return {
    socketCross,
    hubSize: socketCross,
    plateSize: pillarSize + JOINT_PLATE_MARGIN * 2,
  }
}

/** A sub-volume of a connector rendered as its own Three.js mesh. */
export interface JointPart {
  args: [number, number, number]
  position: [number, number, number]
}

export interface JointSpec {
  type: JointType
  /** Edge length of the central hub cube. */
  args: [number, number, number]
  /** World-space position of the central hub. */
  position: [number, number, number]
  /** Collars that wrap around each piece of timber at the joint. */
  sockets: JointPart[]
  /** Optional foot-plate (currently only PillarBase). */
  plate?: JointPart
}

type Axis = 'x' | 'y' | 'z'

/** Build a socket collar that starts at a hub face and extends outward along an axis. */
function makeSocket(axis: Axis, sign: 1 | -1, dims: JointDims): JointPart {
  const w = dims.socketCross
  const l = JOINT_SOCKET_LENGTH
  const offset = sign * (dims.hubSize + l) / 2

  if (axis === 'x')
    return { args: [l, w, w], position: [offset, 0, 0] }
  if (axis === 'y')
    return { args: [w, l, w], position: [0, offset, 0] }
  return { args: [w, w, l], position: [0, 0, offset] }
}

/** Joint cubes placed at every pillar end, with sockets for each attached timber. */
export function computeJoints(
  width: number,
  depth: number,
  pillarHeight: number,
  baseType: BaseType,
  pillarSize: number,
): JointSpec[] {
  const dims = computeJointDims(pillarSize)
  const xOffset = width / 2 - pillarSize / 2
  const depthSpan = depth - pillarSize
  const zCenters = pillarCentersAlongSpan(depthSpan)
  // Top/bottom perimeter hubs sit centered on the beams they connect to
  // (shifted half a timber cross-section up/down from the pillar end).
  const yTop = topBeamCenterY(pillarHeight, pillarSize)
  const yBottomBeam = bottomBeamCenterY(pillarSize)
  // PillarBase: plate sits on the slab, hub stacked on top of the plate.
  const yPillarBase = JOINT_PLATE_THICKNESS + dims.hubSize / 2
  const hubArgs: [number, number, number] = [dims.hubSize, dims.hubSize, dims.hubSize]
  const plate: JointPart = {
    args: [dims.plateSize, JOINT_PLATE_THICKNESS, dims.plateSize],
    position: [0, -(dims.hubSize + JOINT_PLATE_THICKNESS) / 2, 0],
  }

  const results: JointSpec[] = []

  zCenters.forEach((z, index) => {
    const isFirstZ = index === 0
    const isLastZ = index === zCenters.length - 1
    const isEndZ = isFirstZ || isLastZ
    const topType = isEndZ ? JointType.ExternalCorner : JointType.IntermediateDepth
    const bottomType = baseType === BaseType.Perimeter ? topType : JointType.PillarBase

    const zSocketSigns: Array<1 | -1> = isEndZ
      ? [isFirstZ ? 1 : -1] // single inward socket at the depth-axis ends
      : [1, -1] // collinear sockets at intermediate joints

    for (const xSide of [1, -1] as const) {
      const x = xOffset * xSide
      const xInward = -xSide as 1 | -1

      const horizontalSockets: JointPart[] = topType === JointType.ExternalCorner
        ? [makeSocket('x', xInward, dims), makeSocket('z', zSocketSigns[0]!, dims)]
        : zSocketSigns.map(sign => makeSocket('z', sign, dims))

      results.push({
        type: topType,
        args: hubArgs,
        position: [x, yTop, z],
        // Top joint: pillar comes up from below (-Y) + perimeter beams.
        sockets: [makeSocket('y', -1, dims), ...horizontalSockets],
      })

      if (bottomType === JointType.PillarBase) {
        results.push({
          type: JointType.PillarBase,
          args: hubArgs,
          position: [x, yPillarBase, z],
          // Pillar foot: single cube sitting on a small foot-plate, no extra socket.
          sockets: [],
          plate,
        })
        continue
      }

      results.push({
        type: bottomType,
        args: hubArgs,
        position: [x, yBottomBeam, z],
        // Bottom perimeter joint: pillar comes down from above (+Y) + perimeter beams.
        sockets: [makeSocket('y', 1, dims), ...horizontalSockets],
      })
    }
  })

  return results
}

/** Linear length of a beam (longer of the two horizontal dimensions). */
function beamLength(beam: BeamSpec): number {
  return Math.max(beam.args[0], beam.args[2])
}

export interface CanopyBom {
  /** Joint counts grouped by JointType (zero entries are present too). */
  jointsByType: Record<JointType, number>
  /** Total running meters of timber (pillars + all beams). */
  timberLengthMeters: number
}

/** Bill of materials derived from the current configuration. */
export function computeBom(
  width: number,
  depth: number,
  pillarHeight: number,
  baseType: BaseType,
  pillarSize: number,
): CanopyBom {
  const joints = computeJoints(width, depth, pillarHeight, baseType, pillarSize)
  const jointsByType = Object.values(JointType).reduce(
    (acc, type) => {
      acc[type] = 0
      return acc
    },
    {} as Record<JointType, number>,
  )
  for (const joint of joints)
    jointsByType[joint.type] += 1

  const depthSpan = depth - pillarSize
  const pillarCount = pillarCentersAlongSpan(depthSpan).length * 2
  const pillarLength = pillarCount * pillarHeight

  const topBeams = computePerimeterBeams(width, depth, topBeamCenterY(pillarHeight, pillarSize), pillarSize)
  let beamLengthTotal = topBeams.reduce((sum, b) => sum + beamLength(b), 0)

  if (baseType === BaseType.Perimeter) {
    const bottomBeams = computePerimeterBeams(width, depth, bottomBeamCenterY(pillarSize), pillarSize)
    beamLengthTotal += bottomBeams.reduce((sum, b) => sum + beamLength(b), 0)
  }

  return {
    jointsByType,
    timberLengthMeters: pillarLength + beamLengthTotal,
  }
}
