import type { JointType } from '../constants/canopy'

/**
 * Anything the user can click on in the 3D scene.
 * Extend with new kinds as more interactive elements appear.
 */
export type SceneElement =
  | { kind: 'pillar', index: number }
  | { kind: 'beam', index: number }
  | { kind: 'joint', index: number, jointType: JointType }

export interface SceneElementClickPayload {
  element: SceneElement
  clientX: number
  clientY: number
}
