<script setup lang="ts">
import type { MeshStandardMaterial } from 'three'
import { computed, onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { WOOD_STEP_HEIGHT, WOOD_STEP_WIDTH } from '../constants/foundation'
import { computeWoodFoundationSteps } from '../utils/computeFoundationBorderStones'
import { createFoundationPlankMaterial, plankVerticalBaseY } from '../utils/foundationPlankMaterial'

const props = defineProps<{
  footprintWidth: number
  footprintDepth: number
  foundationHeight: number
}>()

const materialSeamX = shallowRef<MeshStandardMaterial | null>(null)
const materialSeamZ = shallowRef<MeshStandardMaterial | null>(null)

const steps = computed(() =>
  computeWoodFoundationSteps(
    props.footprintWidth,
    props.footprintDepth,
    WOOD_STEP_WIDTH,
    WOOD_STEP_HEIGHT,
    props.foundationHeight,
  ),
)

function materialForStep(plankSeamAxis: 'x' | 'z') {
  return plankSeamAxis === 'x' ? materialSeamX.value : materialSeamZ.value
}

onMounted(() => {
  const stepBaseY = plankVerticalBaseY(WOOD_STEP_HEIGHT)
  materialSeamX.value = createFoundationPlankMaterial('x', stepBaseY)
  materialSeamZ.value = createFoundationPlankMaterial('z', stepBaseY)
})

onBeforeUnmount(() => {
  materialSeamX.value?.dispose()
  materialSeamZ.value?.dispose()
  materialSeamX.value = null
  materialSeamZ.value = null
})
</script>

<template>
  <template v-if="materialSeamX && materialSeamZ">
    <TresMesh
      v-for="(step, index) in steps"
      :key="`wood-step-${index}`"
      :position="step.position"
      :material="materialForStep(step.plankSeamAxis)!"
    >
      <TresBoxGeometry :args="step.args" />
      <SketchEdges :deps="step.args" />
    </TresMesh>
  </template>
</template>
