<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import {
  DoubleSide,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector3,
} from 'three'
import { computed, onBeforeUnmount, shallowRef } from 'vue'
import { loadingManager } from '../composables/useAppLoading'
import { useOcclusionFade } from '../composables/useOcclusionFade'

type Vec3 = [number, number, number]

const props = withDefaults(
  defineProps<{
    /** World position of the sprite base. */
    position: Vec3
    /** Texture URL (relative to /public). */
    src: string
    /** Sprite plane height in world units. */
    height?: number
    /**
     * When true (default), the sprite rotates to face the camera (billboarding).
     * When false, it keeps a fixed `rotationY` and does not face the camera.
     */
    faceCamera?: boolean
    /**
     * Fixed Y rotation in radians used when `faceCamera === false`.
     * (Ignored in billboard mode.)
     */
    rotationY?: number
    /** Discard fragments with alpha below this threshold (keep silhouette crisp). */
    alphaTest?: number
    /**
     * When set, the sprite smoothly fades whenever it sits between the camera
     * and this target point. Unset = sprite never fades.
     */
    fadeTarget?: Vec3
    /** Perpendicular distance (m) from the camera-target line at which fade ends. */
    fadeRadius?: number
    /** Opacity at full occlusion (0..1). */
    fadeOpacity?: number
  }>(),
  {
    height: 4,
    faceCamera: true,
    rotationY: 0,
    alphaTest: 0.7,
    fadeTarget: undefined,
    fadeRadius: 2,
    fadeOpacity: 0.15,
  },
)

const texture = shallowRef<Texture | null>(null)
const aspect = shallowRef(1)
const groupRef = shallowRef()

new TextureLoader(loadingManager).load(props.src, (tex) => {
  tex.colorSpace = SRGBColorSpace
  const image = tex.image as { width: number, height: number } | undefined
  if (image && image.width && image.height)
    aspect.value = image.width / image.height
  texture.value = tex
})

const planeArgs = computed<[number, number]>(() => [props.height * aspect.value, props.height])
const planePosition = computed<Vec3>(() => [0, props.height / 2, 0])

const { opacity } = useOcclusionFade({
  groupRef,
  fadeTarget: () => props.fadeTarget,
  fadeRadius: () => props.fadeRadius,
  fadeOpacity: () => props.fadeOpacity,
})

const cameraWorldPos = new Vector3()
const groupWorldPos = new Vector3()

useLoop().onBeforeRender(({ camera }) => {
  const group = groupRef.value
  if (!group)
    return

  // Static mode: do not face camera.
  if (!props.faceCamera) {
    group.rotation.y = props.rotationY
    return
  }

  const cam = camera.value
  if (!cam)
    return

  cam.getWorldPosition(cameraWorldPos)
  group.getWorldPosition(groupWorldPos)

  group.rotation.y = Math.atan2(
    cameraWorldPos.x - groupWorldPos.x,
    cameraWorldPos.z - groupWorldPos.z,
  )
})

onBeforeUnmount(() => {
  texture.value?.dispose()
  texture.value = null
})
</script>

<template>
  <TresGroup
    v-if="texture"
    ref="groupRef"
    :position="position"
  >
    <TresMesh :position="planePosition">
      <TresPlaneGeometry :args="planeArgs" />
      <TresMeshStandardMaterial
        :map="texture"
        :metalness="0"
        :roughness="1"
        :transparent="true"
        :opacity="opacity"
        :alpha-test="alphaTest"
        :side="DoubleSide"
      />
    </TresMesh>
  </TresGroup>
</template>
