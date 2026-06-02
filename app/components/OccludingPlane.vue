<script setup lang="ts">
import {
  ClampToEdgeWrapping,
  DoubleSide,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
} from 'three'
import { computed, onBeforeUnmount, shallowRef, watch, watchEffect } from 'vue'
import { loadingManager } from '../composables/useAppLoading'
import { useOcclusionFade } from '../composables/useOcclusionFade'

type Vec3 = [number, number, number]

const props = withDefaults(
  defineProps<{
    position: Vec3
    /** Plane width in world units (runs along local X before rotation). */
    width: number
    /** Plane height in world units. */
    height: number
    /** Fixed Y rotation in radians (no billboard). */
    rotationY?: number
    color?: string
    /** Optional texture URL tiled horizontally along the plane width. */
    textureSrc?: string
    fadeTarget?: Vec3
    fadeRadius?: number
    fadeOpacity?: number
  }>(),
  {
    rotationY: 0,
    color: '#8B7355',
    textureSrc: undefined,
    fadeTarget: undefined,
    fadeRadius: 2,
    fadeOpacity: 0.15,
  },
)

const groupRef = shallowRef()
const texture = shallowRef<Texture | null>(null)
const textureAspect = shallowRef(1)

watch(
  () => props.textureSrc,
  (src) => {
    texture.value?.dispose()
    texture.value = null
    if (!src)
      return
    new TextureLoader(loadingManager).load(src, (tex) => {
      tex.colorSpace = SRGBColorSpace
      tex.wrapS = RepeatWrapping
      tex.wrapT = ClampToEdgeWrapping
      const image = tex.image as { width: number, height: number } | undefined
      if (image?.width && image?.height)
        textureAspect.value = image.width / image.height
      texture.value = tex
    })
  },
  { immediate: true },
)

watchEffect(() => {
  const tex = texture.value
  if (!tex)
    return
  const tileWorldWidth = props.height * textureAspect.value
  tex.repeat.x = tileWorldWidth > 0 ? props.width / tileWorldWidth : 1
  tex.repeat.y = 1
  tex.needsUpdate = true
})

const planeArgs = computed<[number, number]>(() => [props.width, props.height])
const planePosition = computed<Vec3>(() => [0, props.height / 2, 0])

const { opacity } = useOcclusionFade({
  groupRef,
  fadeTarget: () => props.fadeTarget,
  fadeRadius: () => props.fadeRadius,
  fadeOpacity: () => props.fadeOpacity,
})

onBeforeUnmount(() => {
  texture.value?.dispose()
  texture.value = null
})
</script>

<template>
  <TresGroup
    ref="groupRef"
    :position="position"
    :rotation-y="rotationY"
  >
    <TresMesh :position="planePosition">
      <TresPlaneGeometry :args="planeArgs" />
      <TresMeshStandardMaterial
        :color="color"
        :map="texture ?? undefined"
        :metalness="0"
        :roughness="1"
        :transparent="true"
        :opacity="opacity"
        :alpha-test="0.5"
        :side="DoubleSide"
      />
    </TresMesh>
  </TresGroup>
</template>
