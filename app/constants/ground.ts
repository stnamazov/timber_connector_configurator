import * as THREE from 'three'

/** Vertical thickness of the ground slab. */
export const GROUND_HEIGHT = 0.2

/** Island slab around the structure footprint. */
export const GROUND_ISLAND = {
  color: '#B7C46A',
  /** Distance the ground extends past every structure edge (meters). */
  margin: 1.5,
  /** Rounded-rectangle corner radius (meters). */
  cornerRadius: 1,
} as const

/** Tiny offset to keep the foundation slab from z-fighting with the ground top. */
const GROUND_TOP_OFFSET = 0.001

/** Mesh position so the ground top sits just below y = 0 to avoid z-fighting. */
export const GROUND_POSITION: [number, number, number] = [0, -GROUND_TOP_OFFSET, 0]

/**
 * Builds a flat slab geometry with a rounded rectangle outline.
 * The top face lies at y = 0 and the slab extrudes downward by GROUND_HEIGHT.
 */
export function buildRoundedGroundGeometry(
  width: number,
  depth: number,
  height = GROUND_HEIGHT,
  cornerRadius = 1,
): THREE.ExtrudeGeometry {
  const radius = Math.max(0, Math.min(cornerRadius, width / 2, depth / 2))
  const halfW = width / 2
  const halfD = depth / 2

  const shape = new THREE.Shape()
  shape.moveTo(-halfW + radius, -halfD)
  shape.lineTo(halfW - radius, -halfD)
  shape.quadraticCurveTo(halfW, -halfD, halfW, -halfD + radius)
  shape.lineTo(halfW, halfD - radius)
  shape.quadraticCurveTo(halfW, halfD, halfW - radius, halfD)
  shape.lineTo(-halfW + radius, halfD)
  shape.quadraticCurveTo(-halfW, halfD, -halfW, halfD - radius)
  shape.lineTo(-halfW, -halfD + radius)
  shape.quadraticCurveTo(-halfW, -halfD, -halfW + radius, -halfD)

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 24,
  })

  // Lay the shape on the XZ plane with extrusion going into -Y (downward).
  geometry.rotateX(Math.PI / 2)
  geometry.computeVertexNormals()

  return geometry
}
