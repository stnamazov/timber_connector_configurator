import { Bone, type Object3D, SkinnedMesh } from 'three'
import {
  SWING_BONE_BOTTOM_NAME,
  SWING_BONE_TOP_NAME,
  SWING_BOTTOM_CLEARANCE,
  SWING_REST_CHAIN_LENGTH,
} from '../constants/furniture'

export interface SwingBoneRigParams {
  /** Y точки крепления (Bone_Top) в системе structure group. */
  anchorY: number
  /** Y пола в системе structure group. */
  floorY: number
}

const RIG_INIT_KEY = 'swingRigInitialized'
const SKINNED_MESH_KEY = 'swingSkinnedMesh'
const LAST_BOTTOM_Y_KEY = 'swingLastBottomLocalY'

/**
 * Локальная Y Bone_Bottom относительно Bone_Top (top в 0).
 * Низ на floorY + 50 см: смещение вниз от rest на
 * (anchorY − floor − 50 см − SWING_REST_CHAIN_LENGTH).
 */
export function computeSwingBottomBoneLocalY(params: SwingBoneRigParams): number {
  const targetBottomY = params.floorY + SWING_BOTTOM_CLEARANCE
  const constructionHeight = params.anchorY - params.floorY
  const extraDown = constructionHeight - SWING_BOTTOM_CLEARANCE - SWING_REST_CHAIN_LENGTH

  return -SWING_REST_CHAIN_LENGTH - extraDown
    // = targetBottomY - anchorY
}

function findSwingSkinnedMesh(root: Object3D): SkinnedMesh | null {
  const cached = root.userData[SKINNED_MESH_KEY] as SkinnedMesh | undefined
  if (cached)
    return cached

  let mesh: SkinnedMesh | null = null
  root.traverse((child) => {
    if (!mesh && child instanceof SkinnedMesh)
      mesh = child
  })

  if (mesh)
    root.userData[SKINNED_MESH_KEY] = mesh

  return mesh
}

export function applySwingBoneRig(root: Object3D, params: SwingBoneRigParams): boolean {
  if (!Number.isFinite(params.anchorY) || !Number.isFinite(params.floorY))
    return false

  const boneTop = root.getObjectByName(SWING_BONE_TOP_NAME) as Bone | undefined
  const boneBottom = root.getObjectByName(SWING_BONE_BOTTOM_NAME) as Bone | undefined

  if (!boneTop || !boneBottom)
    return false

  const bottomLocalY = computeSwingBottomBoneLocalY(params)
  const initialized = Boolean(root.userData[RIG_INIT_KEY])
  const lastBottomY = root.userData[LAST_BOTTOM_Y_KEY] as number | undefined

  if (initialized && lastBottomY === bottomLocalY)
    return true

  if (!initialized) {
    boneTop.position.set(0, 0, 0)
    boneTop.rotation.set(0, 0, 0)
    boneTop.scale.set(1, 1, 1)

    if (boneBottom.parent !== boneTop)
      boneTop.add(boneBottom)

    root.userData[RIG_INIT_KEY] = true
  }

  boneBottom.position.set(0, bottomLocalY, 0)
  root.userData[LAST_BOTTOM_Y_KEY] = bottomLocalY

  boneTop.updateMatrixWorld(true)

  const skinnedMesh = findSwingSkinnedMesh(root)
  skinnedMesh?.skeleton.update()

  return true
}
