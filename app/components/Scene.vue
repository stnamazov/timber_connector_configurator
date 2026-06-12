<script setup lang="ts">
import type { ExtrudeGeometry } from 'three'
import { computed, onBeforeUnmount, provide, shallowRef, watchEffect } from 'vue'
import type { AppMode } from '../constants/modes'
import type { CanopyDimensions } from '../constants/canopyConfig'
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
  GROUND_ISLAND,
  GROUND_POSITION,
} from '../constants/ground'
import { TILE_FOUNDATION_HEIGHT } from '../constants/foundation'
import { GarlandLayout, isMarketplaceGarlandLayout, computeMarketplaceSignPlacements } from '../constants/lighting'
import type { FurnitureLayout } from '../constants/furniture'
import { computeFurnitureAnchors } from '../constants/furniture'
import { computeCanopyGarlandSpecs } from '../utils/computeGarlandCurve'
import {
  SKETCH_EDGE_COLOR_DAY,
  SKETCH_EDGE_COLOR_NIGHT,
} from '../constants/sketchEdges'

const props = defineProps<{
  dimensions: CanopyDimensions
  baseType: BaseType
  crossSection: CrossSection
  isNight: boolean
  timberColor: string
  garlandLayout: GarlandLayout
  furnitureLayouts: FurnitureLayout[]
  sceneMode: AppMode
}>()

const ambientIntensity = computed(() => (props.isNight ? 0.06 : 1))
const directionalIntensity = computed(() => (props.isNight ? 0.08 : 1))

const sketchEdgeColor = computed(() =>
  props.isNight ? SKETCH_EDGE_COLOR_NIGHT : SKETCH_EDGE_COLOR_DAY,
)

provide('sketchEdgeColor', sketchEdgeColor)

const pillarSize = computed(() => pillarSizeOf(props.crossSection))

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

const showWoodFoundation = computed(() => props.baseType === BaseType.Slab)
const showTileFoundation = computed(() => props.baseType === BaseType.Perimeter)

const foundationFootprint = computed(() => [
  props.dimensions.width + FOUNDATION_MARGIN * 2,
  props.dimensions.depth + FOUNDATION_MARGIN * 2,
] as const)

const woodFoundationArgs = computed(() => [
  foundationFootprint.value[0],
  FOUNDATION_HEIGHT,
  foundationFootprint.value[1],
] as [number, number, number])

const tileFoundationArgs = computed(() => [
  foundationFootprint.value[0],
  TILE_FOUNDATION_HEIGHT,
  foundationFootprint.value[1],
] as [number, number, number])

const woodFoundationPosition: [number, number, number] = [0, -FOUNDATION_HEIGHT / 2, 0]
const tileFoundationPosition: [number, number, number] = [0, -TILE_FOUNDATION_HEIGHT / 2, 0]

const activeFoundationHeight = computed(() =>
  props.baseType === BaseType.Slab ? FOUNDATION_HEIGHT : TILE_FOUNDATION_HEIGHT,
)

const structureBaseY = computed(() => (props.baseType === BaseType.Slab ? FOUNDATION_HEIGHT : 0))
const structureGroupPosition = computed<[number, number, number]>(() => [0, structureBaseY.value, 0])

/** Точки крепления мебели внутри structure group. */
const furnitureAnchors = computed(() =>
  computeFurnitureAnchors(
    props.dimensions.height,
    pillarSize.value,
    0,
  ),
)

const garlandSpecs = computed(() => {
  if (props.garlandLayout === GarlandLayout.None || isMarketplaceGarlandLayout(props.garlandLayout))
    return []

  return computeCanopyGarlandSpecs(
    props.dimensions.width,
    props.dimensions.depth,
    props.dimensions.height,
    pillarSize.value,
    props.garlandLayout,
  )
})

const marketplaceSignPlacements = computed(() =>
  computeMarketplaceSignPlacements(
    props.garlandLayout,
    props.dimensions.width,
    props.dimensions.depth,
    props.dimensions.height,
    pillarSize.value,
  ),
)

const groundGeometry = shallowRef<ExtrudeGeometry | null>(null)

watchEffect(() => {
  const { margin, cornerRadius } = GROUND_ISLAND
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

  <TresMesh
    v-if="groundGeometry"
    :position="GROUND_POSITION"
    :geometry="groundGeometry"
    :receive-shadow="true"
  >
    <TresMeshStandardMaterial :color="GROUND_ISLAND.color" />
    <SketchEdges :deps="groundGeometry" />
  </TresMesh>

  <DimensionAnnotations
    v-if="sceneMode === 'foundation'"
    :dimensions="dimensions"
    :base-type="baseType"
  />

  <TresGroup :position="structureGroupPosition">
    <FoundationSlab
      v-if="showWoodFoundation"
      :args="woodFoundationArgs"
      :position="woodFoundationPosition"
      variant="plank"
    />

    <FoundationWoodSteps
      v-if="showWoodFoundation"
      :footprint-width="foundationFootprint[0]"
      :footprint-depth="foundationFootprint[1]"
      :foundation-height="FOUNDATION_HEIGHT"
    />

    <FoundationSlab
      v-if="showTileFoundation"
      :args="tileFoundationArgs"
      :position="tileFoundationPosition"
      variant="tile"
    />

    <FoundationTileBorder
      v-if="showTileFoundation"
      :footprint-width="foundationFootprint[0]"
      :footprint-depth="foundationFootprint[1]"
      :foundation-height="activeFoundationHeight"
    />

    <TresMesh
      v-for="(position, index) in pillarPositions"
      :key="`pillar-${position[0]}-${position[2]}`"
      :position="position"
    >
      <TresBoxGeometry :args="pillarArgs" />
      <TresMeshStandardMaterial :color="timberColor" />
      <SketchEdges :deps="pillarArgs" />
    </TresMesh>

    <TresMesh
      v-for="(beam, index) in beams"
      :key="`beam-${index}-${beam.position.join(',')}`"
      :position="beam.position"
    >
      <TresBoxGeometry :args="beam.args" />
      <TresMeshStandardMaterial :color="timberColor" />
      <SketchEdges :deps="beam.args" />
    </TresMesh>

    <LightingKit
      :layout="garlandLayout"
      :garland-specs="garlandSpecs"
      :marketplace-placements="marketplaceSignPlacements"
      :lights-enabled="isNight"
    />

    <FurnitureKit
      :layouts="furnitureLayouts"
      :anchors="furnitureAnchors"
      :width="dimensions.width"
      :depth="dimensions.depth"
      :pillar-size="pillarSize"
    />

    <TresGroup
      v-for="(joint, index) in joints"
      :key="`joint-${index}-${joint.position.join(',')}`"
      :position="joint.position"
    >
      <TresMesh>
        <TresBoxGeometry :args="joint.args" />
        <TresMeshStandardMaterial :color="JOINT_COLORS[joint.type]" />
        <SketchEdges />
      </TresMesh>

      <TresMesh
        v-for="(socket, socketIndex) in joint.sockets"
        :key="`socket-${socketIndex}`"
        :position="socket.position"
      >
        <TresBoxGeometry :args="socket.args" />
        <TresMeshStandardMaterial :color="JOINT_COLORS[joint.type]" />
        <SketchEdges />
      </TresMesh>

      <TresMesh
        v-if="joint.plate"
        :position="joint.plate.position"
      >
        <TresBoxGeometry :args="joint.plate.args" />
        <TresMeshStandardMaterial :color="JOINT_COLORS[joint.type]" />
        <SketchEdges />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>
