<script setup lang="ts">
import { useLoop } from '@tresjs/core'
import {
  FrontSide,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector3,
} from 'three'
import { computed, onBeforeUnmount, shallowRef } from 'vue'
import { loadingManager } from '../composables/useAppLoading'
import { useOcclusionFade } from '../composables/useOcclusionFade'

type Vec3 = [number, number, number]

/**
 * A two-sided billboard sprite where a single texture contains:
 * - left half: front face
 * - right half: back face
 *
 * Implemented as two co-located planes to avoid per-face UV tricks.
 */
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
    fadeTarget?: Vec3
    fadeRadius?: number
    fadeOpacity?: number
  }>(),
  {
    height: 4,
    faceCamera: true,
    rotationY: 0,
    alphaTest: 0.5,
    fadeTarget: undefined,
    fadeRadius: 2,
    fadeOpacity: 0.15,
  },
)

const frontTexture = shallowRef<Texture | null>(null)
const backTexture = shallowRef<Texture | null>(null)
const halfAspect = shallowRef(0.5)
const groupRef = shallowRef()

new TextureLoader(loadingManager).load(props.src, (tex) => {
  tex.colorSpace = SRGBColorSpace

  const image = tex.image as { width: number, height: number } | undefined
  if (image?.width && image?.height)
    halfAspect.value = (image.width / image.height) / 2

  const front = tex.clone()
  front.colorSpace = SRGBColorSpace
  front.repeat.set(0.5, 1)
  front.offset.set(0, 0)
  front.needsUpdate = true

  const back = tex.clone()
  back.colorSpace = SRGBColorSpace
  back.repeat.set(0.5, 1)
  back.offset.set(0.5, 0)
  back.needsUpdate = true

  frontTexture.value?.dispose()
  backTexture.value?.dispose()
  frontTexture.value = front
  backTexture.value = back

  tex.dispose()
})

const planeArgs = computed<[number, number]>(() => [props.height * halfAspect.value, props.height])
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
  frontTexture.value?.dispose()
  backTexture.value?.dispose()
  frontTexture.value = null
  backTexture.value = null
})
</script>

<template>
  <TresGroup
    v-if="frontTexture && backTexture"
    ref="groupRef"
    :position="position"
  >
    <!-- Front: left half of the texture -->
    <TresMesh :position="planePosition">
      <TresPlaneGeometry :args="planeArgs" />
      <TresMeshStandardMaterial
        :map="frontTexture"
        :metalness="0"
        :roughness="1"
        :transparent="true"
        :opacity="opacity"
        :alpha-test="alphaTest"
        :side="FrontSide"
      />
    </TresMesh>

    <!-- Back: right half of the texture -->
    <TresMesh
      :position="planePosition"
      :rotation-y="Math.PI"
    >
      <TresPlaneGeometry :args="planeArgs" />
      <TresMeshStandardMaterial
        :map="backTexture"
        :metalness="0"
        :roughness="1"
        :transparent="true"
        :opacity="opacity"
        :alpha-test="alphaTest"
        :side="FrontSide"
      />
    </TresMesh>
  </TresGroup>
</template>
