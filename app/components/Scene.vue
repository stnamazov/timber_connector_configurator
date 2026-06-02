<script setup lang="ts">
import type { TresPointerEvent } from '@tresjs/core'
import { DoubleSide, type ExtrudeGeometry } from 'three'
import { computed, defineAsyncComponent, onBeforeUnmount, provide, shallowRef, watchEffect } from 'vue'
import type { PrimitiveDimensions } from '../composables/usePrimitiveDimensions'
import { CAMERA_POSITION, ORBIT_TARGET } from '../constants/camera'
import {
  BaseType,
  bottomBeamCenterY,
  computeJoints,
  computePerimeterBeams,
  type CrossSection,
  FOUNDATION_HEIGHT,
  FOUNDATION_MARGIN,
  JOINT_COLORS,
  pillarCentersAlongSpan,
  pillarSizeOf,
  topBeamCenterY,
} from '../constants/canopy'
import {
  buildRoundedGroundGeometry,
  GROUND_POSITION,
} from '../constants/ground'
import {
  SKETCH_EDGE_COLOR_DAY,
  SKETCH_EDGE_COLOR_NIGHT,
} from '../constants/sketchEdges'
import {
  buildCornerFences,
  type Location,
  LOCATIONS,
  offsetWorldPosition,
} from '../constants/locations'
const BillboardSprite = defineAsyncComponent(() => import('./BillboardSprite.vue'))
const SplitBillboardSprite = defineAsyncComponent(() => import('./SplitBillboardSprite.vue'))
import type { SceneElement, SceneElementClickPayload } from '../types/scene-element'


const props = defineProps<{
  dimensions: PrimitiveDimensions
  baseType: BaseType
  crossSection: CrossSection
  location: Location
  isNight: boolean
  timberColor: string
}>()

const ambientIntensity = computed(() => (props.isNight ? 0.06 : 1))
const directionalIntensity = computed(() => (props.isNight ? 0.08 : 1))

const sketchEdgeColor = computed(() =>
  props.isNight ? SKETCH_EDGE_COLOR_NIGHT : SKETCH_EDGE_COLOR_DAY,
)

provide('sketchEdgeColor', sketchEdgeColor)

const locationConfig = computed(() => LOCATIONS[props.location])

const pillarSize = computed(() => pillarSizeOf(props.crossSection))

const emit = defineEmits<{
  'element-click': [payload: SceneElementClickPayload]
}>()

/** Temporarily disabled: flip to `true` to re-enable element click menus. */
const ELEMENTS_CLICKABLE = false

function emitElementClick(event: TresPointerEvent, element: SceneElement) {
  if (!ELEMENTS_CLICKABLE)
    return
  event.stopPropagation()
  emit('element-click', {
    element,
    clientX: event.nativeEvent.clientX,
    clientY: event.nativeEvent.clientY,
  })
}

const pillarArgs = computed(() => [
  pillarSize.value,
  props.dimensions.height,
  pillarSize.value,
] as [number, number, number])

const pillarPositions = computed(() => {
  const { width, height, depth } = props.dimensions
  const size = pillarSize.value
  const xOffset = width / 2 - size / 2
  const y = height / 2
  const depthSpan = depth - size
  const zCenters = pillarCentersAlongSpan(depthSpan)

  const positions: [number, number, number][] = []

  for (const z of zCenters) {
    positions.push([xOffset, y, z], [-xOffset, y, z])
  }

  return positions
})

const beams = computed(() => {
  const { width, height, depth } = props.dimensions
  const size = pillarSize.value
  const top = computePerimeterBeams(width, depth, topBeamCenterY(height, size), size)
  if (props.baseType !== BaseType.Perimeter)
    return top

  const bottom = computePerimeterBeams(width, depth, bottomBeamCenterY(size), size)
  return [...top, ...bottom]
})

const joints = computed(() => {
  const { width, height, depth } = props.dimensions
  return computeJoints(width, depth, height, props.baseType, pillarSize.value)
})

const showFoundation = computed(() => props.baseType === BaseType.Slab)

const foundationArgs = computed(() => [
  props.dimensions.width + FOUNDATION_MARGIN * 2,
  FOUNDATION_HEIGHT,
  props.dimensions.depth + FOUNDATION_MARGIN * 2,
] as [number, number, number])

const foundationPosition: [number, number, number] = [0, -FOUNDATION_HEIGHT / 2, 0]

const structureBaseY = computed(() => (props.baseType === BaseType.Slab ? FOUNDATION_HEIGHT : 0))
const structureGroupPosition = computed<[number, number, number]>(() => [0, structureBaseY.value, 0])

/** Dim warm window at the center of the location (night only). */
const nightWindowPosition = computed<[number, number, number]>(() => [
  0,
  props.dimensions.height * 0.55 + structureBaseY.value,
  0,
])

const groundGeometry = shallowRef<ExtrudeGeometry | null>(null)

watchEffect(() => {
  const { margin, cornerRadius } = locationConfig.value.ground
  const previous = groundGeometry.value
  groundGeometry.value = buildRoundedGroundGeometry(
    props.dimensions.width + margin * 2,
    props.dimensions.depth + margin * 2,
    undefined,
    cornerRadius,
  )
  previous?.dispose()
})

onBeforeUnmount(() => {
  groundGeometry.value?.dispose()
})

const structureCenter = computed<[number, number, number]>(() => [
  0,
  props.dimensions.height / 2 + structureBaseY.value,
  0,
])

interface RenderedSprite {
  key: string
  src: string
  height: number
  position: [number, number, number]
  variant?: 'single' | 'split'
  faceCamera?: boolean
  rotationY?: number
  fadeTarget?: [number, number, number]
}

const sprites = computed<RenderedSprite[]>(() => {
  const { width, depth } = props.dimensions
  return locationConfig.value.sprites.map((sprite, index) => {
    const shouldFade = sprite.fadeWhenOccluding !== false
    const faceCamera = sprite.faceCamera ?? (sprite.rotationY === undefined)
    return {
      key: `sprite-${props.location}-${index}`,
      src: sprite.src,
      height: sprite.height,
      position: offsetWorldPosition(sprite, width, depth),
      variant: sprite.variant,
      faceCamera,
      rotationY: sprite.rotationY,
      fadeTarget: shouldFade ? structureCenter.value : undefined,
    }
  })
})

interface RenderedFence {
  key: string
  position: [number, number, number]
  height: number
  width: number
  rotationY: number
  color: string
  textureSrc?: string
  fadeTarget?: [number, number, number]
}

const fences = computed<RenderedFence[]>(() => {
  const layout = locationConfig.value.fenceLayout
  if (!layout)
    return []

  const { margin } = locationConfig.value.ground
  const locationWidth = props.dimensions.width + margin * 2
  const locationDepth = props.dimensions.depth + margin * 2
  const shouldFade = layout.fadeWhenOccluding !== false

  return buildCornerFences(locationWidth, locationDepth, layout).map((segment, index) => ({
    key: `fence-${props.location}-${index}`,
    position: segment.position,
    height: segment.height,
    width: segment.span,
    rotationY: segment.rotationY,
    color: segment.color,
    textureSrc: segment.texture,
    fadeTarget: shouldFade ? structureCenter.value : undefined,
  }))
})
</script>

<template>
  <TresPerspectiveCamera
    :position="CAMERA_POSITION"
    :look-at="ORBIT_TARGET"
  />

  <TresAmbientLight :intensity="ambientIntensity" />
  <TresDirectionalLight
    :position="[5, 8, 5]"
    :intensity="directionalIntensity"
  />

  <TresGroup
    v-if="isNight"
    :position="nightWindowPosition"
  >
    <TresPointLight
      color="#ffcc88"
      :intensity="18"
      :distance="10"
      :decay="2"
    />
    <TresMesh :position="[0, 0, 0.02]">
      <TresPlaneGeometry :args="[0.32, 0.42]" />
      <TresMeshStandardMaterial
        color="#ffe8b8"
        emissive="#ffaa55"
        :emissive-intensity="1.2"
        :side="DoubleSide"
        :tone-mapped="false"
      />
    </TresMesh>
  </TresGroup>

  <TresMesh
    v-if="groundGeometry"
    :position="GROUND_POSITION"
    :geometry="groundGeometry"
    :receive-shadow="true"
  >
    <TresMeshStandardMaterial :color="locationConfig.ground.color" />
    <SketchEdges :deps="groundGeometry" />
  </TresMesh>

  <component
    :is="sprite.variant === 'split' ? SplitBillboardSprite : BillboardSprite"
    v-for="sprite in sprites"
    :key="sprite.key"
    :position="sprite.position"
    :src="sprite.src"
    :height="sprite.height"
    :face-camera="sprite.faceCamera"
    :rotation-y="sprite.rotationY"
    :fade-target="sprite.fadeTarget"
    :fade-radius="2"
    :fade-opacity="0.15"
  />

  <OccludingPlane
    v-for="fence in fences"
    :key="fence.key"
    :position="fence.position"
    :width="fence.width"
    :height="fence.height"
    :rotation-y="fence.rotationY"
    :color="fence.color"
    :texture-src="fence.textureSrc"
    :fade-target="fence.fadeTarget"
    :fade-radius="2"
    :fade-opacity="0.15"
  />

  <TresGroup :position="structureGroupPosition">
    <TresMesh
      v-if="showFoundation"
      :position="foundationPosition"
    >
      <TresBoxGeometry :args="foundationArgs" />
      <TresMeshStandardMaterial color="#94a3b8" />
      <SketchEdges :deps="foundationArgs" />
    </TresMesh>

    <TresMesh
      v-for="(position, index) in pillarPositions"
      :key="`pillar-${position[0]}-${position[2]}`"
      :position="position"
      @click="emitElementClick($event, { kind: 'pillar', index })"
    >
      <TresBoxGeometry :args="pillarArgs" />
      <TresMeshStandardMaterial :color="timberColor" />
      <SketchEdges :deps="pillarArgs" />
    </TresMesh>

    <TresMesh
      v-for="(beam, index) in beams"
      :key="`beam-${index}-${beam.position.join(',')}`"
      :position="beam.position"
      @click="emitElementClick($event, { kind: 'beam', index })"
    >
      <TresBoxGeometry :args="beam.args" />
      <TresMeshStandardMaterial :color="timberColor" />
      <SketchEdges :deps="beam.args" />
    </TresMesh>

    <TresGroup
      v-for="(joint, index) in joints"
      :key="`joint-${index}-${joint.position.join(',')}`"
      :position="joint.position"
    >
      <TresMesh
        @click="emitElementClick($event, { kind: 'joint', index, jointType: joint.type })"
      >
        <TresBoxGeometry :args="joint.args" />
        <TresMeshStandardMaterial :color="JOINT_COLORS[joint.type]" />
        <SketchEdges />
      </TresMesh>

      <TresMesh
        v-for="(socket, socketIndex) in joint.sockets"
        :key="`socket-${socketIndex}`"
        :position="socket.position"
        @click="emitElementClick($event, { kind: 'joint', index, jointType: joint.type })"
      >
        <TresBoxGeometry :args="socket.args" />
        <TresMeshStandardMaterial :color="JOINT_COLORS[joint.type]" />
        <SketchEdges />
      </TresMesh>

      <TresMesh
        v-if="joint.plate"
        :position="joint.plate.position"
        @click="emitElementClick($event, { kind: 'joint', index, jointType: joint.type })"
      >
        <TresBoxGeometry :args="joint.plate.args" />
        <TresMeshStandardMaterial :color="JOINT_COLORS[joint.type]" />
        <SketchEdges />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>
