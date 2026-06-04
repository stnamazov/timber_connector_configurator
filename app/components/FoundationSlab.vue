<script setup lang="ts">
import type { MeshStandardMaterial } from 'three'
import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { createFoundationPlankMaterial, plankVerticalBaseY } from '../utils/foundationPlankMaterial'
import { createFoundationTileMaterial } from '../utils/foundationTileMaterial'

const props = withDefaults(
  defineProps<{
    args: [number, number, number]
    position: [number, number, number]
    variant?: 'plank' | 'tile'
  }>(),
  { variant: 'plank' },
)

const material = shallowRef<MeshStandardMaterial | null>(null)

onMounted(() => {
  material.value = props.variant === 'tile'
    ? createFoundationTileMaterial()
    : createFoundationPlankMaterial('x', plankVerticalBaseY(props.args[1]))
})

onBeforeUnmount(() => {
  material.value?.dispose()
  material.value = null
})
</script>

<template>
  <TresMesh v-if="material" :position="position" :material="material">
    <TresBoxGeometry :args="args" />
    <SketchEdges :deps="args" />
  </TresMesh>
</template>
