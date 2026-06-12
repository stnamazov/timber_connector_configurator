import { Box3, Vector3 } from 'three'
import type { Object3D } from 'three'

/** Центрирует модель по X/Z и опускает нижнюю грань bounding box на y = 0. */
export function alignModelToFloorPlane(root: Object3D): boolean {
  root.updateMatrixWorld(true)

  const box = new Box3().setFromObject(root)
  if (box.isEmpty())
    return false

  const center = box.getCenter(new Vector3())
  root.position.x -= center.x
  root.position.y -= box.min.y
  root.position.z -= center.z

  return true
}
