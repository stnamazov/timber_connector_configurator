/**
 * Pre-baked locations a structure can be placed in.
 * Each location bundles its own ground style + decorative sprite layout.
 * Extend with new variants as more locations are introduced.
 */
export enum Location {
  Dacha = 'dacha',
  Beach = 'beach'
}

export interface LocationGround {
  /** Solid color of the ground island. */
  color: string
  /** Distance the ground extends past every structure edge (meters). */
  margin: number
  /** Rounded-rectangle corner radius (meters). */
  cornerRadius: number
}

export interface LocationOffset {
  /**
   * Signed offset from the structure's half-extent on X.
   *   pastX < 0  -> world x = -(width / 2) + pastX  (past the -X edge)
   *   pastX > 0  -> world x =  (width / 2) + pastX  (past the +X edge)
   *   pastX == 0 -> world x = 0
   */
  pastX: number
  /**
   * Signed offset from the structure's half-extent on Z.
   * Same sign rules as pastX.
   */
  pastZ?: number
}

export interface LocationSprite extends LocationOffset {
  src: string
  /** Sprite plane height in world units (meters). */
  height: number
  /**
   * Sprite render variant.
   * - 'single': regular billboard (whole texture on both sides)
   * - 'split': two planes, texture split horizontally: left=front, right=back
   */
  variant?: 'single' | 'split'
  /**
   * Optional fixed Y rotation (radians) for the sprite in the static mode.
   * When set, the sprite will default to `faceCamera: false` unless you
   * explicitly override it.
   */
  rotationY?: number
  /**
   * When true, the sprite automatically rotates to face the camera
   * (billboard behavior). Default: true.
   */
  faceCamera?: boolean
  /** Fade when the sprite occludes the structure from the camera. Default true. */
  fadeWhenOccluding?: boolean
}

/** L-shaped fence along the far and right sides of the location (from the default camera). */
export interface LocationFenceLayout {
  height: number
  /** Inset inside the location perimeter (meters). Default 0.5. */
  inset?: number
  color?: string
  /** Optional texture URL tiled horizontally along the fence. */
  texture?: string
  fadeWhenOccluding?: boolean
}

export interface LocationFenceSegment {
  position: [number, number, number]
  span: number
  rotationY: number
  height: number
  color: string
  texture?: string
}

export interface LocationConfig {
  label: string
  /** Short emoji/text label rendered in the location switcher. */
  icon: string
  ground: LocationGround
  sprites: LocationSprite[]
  fenceLayout?: LocationFenceLayout
}

export const LOCATIONS: Record<Location, LocationConfig> = {
  [Location.Dacha]: {
    label: 'Дача',
    icon: '🏡',
    ground: {
      color: '#FFFFFF',
      margin: 2,
      cornerRadius: 1,
    },
    sprites: [
      { src: '/assets/tree.webp', height: 3, pastX: -0.7, pastZ: -0.7 },
      { src: '/assets/granny.webp', height: 1.6, pastX: -1.6, pastZ: 0.4, variant: 'split', rotationY: 1.5 },
    ],
    fenceLayout: {
      height: 1,
      inset: 0.5,
      texture: '/assets/fence.webp',
    },
  },
  [Location.Beach]: {
    label: 'Пляж',
    icon: '🏖️',
    ground: {
      color: '#FFFFFF',
      margin: 2,
      cornerRadius: 1,
    },
    sprites: [
      { src: '/assets/tree.webp', height: 5, pastX: -3.5, pastZ: -3 },
      { src: '/assets/tree.webp', height: 4, pastX: 4, pastZ: -2.2 },
    ],
  }
}

/** Iteration order for the location switcher UI. */
export const LOCATION_ORDER: Location[] = [
  Location.Dacha,
  Location.Beach,
]

/** Compute the world position of a location offset given the current structure footprint. */
export function offsetWorldPosition(
  offset: LocationOffset,
  structureWidth: number,
  structureDepth: number,
): [number, number, number] {
  const pastZ = offset.pastZ ?? 0
  const baseX = offset.pastX === 0 ? 0 : Math.sign(offset.pastX) * (structureWidth / 2)
  const baseZ = pastZ === 0 ? 0 : Math.sign(pastZ) * (structureDepth / 2)
  return [baseX + offset.pastX, 0, baseZ + pastZ]
}

/** Two fence panels forming an L on the −Z (far) and +X (right) sides of the location island. */
export function buildCornerFences(
  locationWidth: number,
  locationDepth: number,
  layout: LocationFenceLayout,
): LocationFenceSegment[] {
  const inset = layout.inset ?? 0.5
  const halfWidth = locationWidth / 2
  const halfDepth = locationDepth / 2
  const color = layout.color ?? (layout.texture ? '#ffffff' : '#8B7355')

  return [
    {
      position: [0, 0, -halfDepth + inset],
      span: locationWidth - inset * 2,
      rotationY: 0,
      height: layout.height,
      color,
      texture: layout.texture,
    },
    {
      position: [halfWidth * -1 + inset, 0, 0],
      span: locationDepth - inset * 2,
      rotationY: Math.PI / 2,
      height: layout.height,
      color,
      texture: layout.texture,
    },
  ]
}

