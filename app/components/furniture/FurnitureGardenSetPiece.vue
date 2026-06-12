<script setup lang="ts">
import { GARDEN_SET_CUBE_COLOR } from '../../constants/furniture'
import FurniturePrimitives, { type FurniturePieceSpec } from './FurniturePrimitives.vue'

defineProps<{
  /** Y верхней плоскости основания. */
  anchorY: number
}>()

/** Тестовый куб комплекта садовой мебели. */
const pieces: FurniturePieceSpec[] = [
  { position: [0.55, 0.35, -0.35], size: [0.7, 0.7, 0.7], color: GARDEN_SET_CUBE_COLOR },
]
</script>

<template>
  <FurniturePrimitives
    :anchor-y="anchorY"
    :pieces="pieces"
  />
</template>
