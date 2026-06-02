import { useLoop } from '@tresjs/core'
import type { Group } from 'three'
import { Vector3 } from 'three'
import { ref, type Ref } from 'vue'

type Vec3 = [number, number, number]

function smoothstep(x: number): number {
  return x * x * (3 - 2 * x)
}

const cameraWorldPos = new Vector3()
const groupWorldPos = new Vector3()

export interface OcclusionFadeOptions {
  groupRef: Ref<Group | undefined>
  fadeTarget: () => Vec3 | undefined
  fadeRadius: () => number
  fadeOpacity: () => number
}

/** Fades a world-space object when it occludes `fadeTarget` from the camera (XZ plane). */
export function useOcclusionFade(options: OcclusionFadeOptions) {
  const opacity = ref(1)

  useLoop().onBeforeRender(({ camera }) => {
    const group = options.groupRef.value
    const cam = camera.value
    if (!group || !cam) {
      return
    }

    cam.getWorldPosition(cameraWorldPos)
    group.getWorldPosition(groupWorldPos)

    const target = options.fadeTarget()
    if (!target) {
      if (opacity.value !== 1)
        opacity.value = 1
      return
    }

    const fadeRadius = options.fadeRadius()
    const fadeOpacity = options.fadeOpacity()

    const ctX = target[0] - cameraWorldPos.x
    const ctZ = target[2] - cameraWorldPos.z
    const segLen = Math.hypot(ctX, ctZ)
    if (segLen < 1e-4) {
      opacity.value = 1
      return
    }
    const uX = ctX / segLen
    const uZ = ctZ / segLen

    const csX = groupWorldPos.x - cameraWorldPos.x
    const csZ = groupWorldPos.z - cameraWorldPos.z
    const along = csX * uX + csZ * uZ
    if (along <= 0 || along >= segLen) {
      opacity.value = 1
      return
    }

    const perp = Math.hypot(csX - along * uX, csZ - along * uZ)
    if (perp >= fadeRadius) {
      opacity.value = 1
      return
    }

    const occlusion = smoothstep(1 - perp / fadeRadius)
    opacity.value = 1 - occlusion * (1 - fadeOpacity)
  })

  return { opacity }
}
