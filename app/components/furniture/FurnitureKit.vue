<script setup lang="ts">
import { computed } from 'vue'
import {
  FurnitureLayout,
  furnitureAnchorY,
  type FurnitureAnchors,
} from '../../constants/furniture'
import FurnitureSwingPiece from './FurnitureSwingPiece.vue'
import FurnitureTestPiece from './FurnitureTestPiece.vue'

const props = defineProps<{
  layout: FurnitureLayout
  anchors: FurnitureAnchors
}>()

const anchorY = computed(() => furnitureAnchorY(props.layout, props.anchors))
</script>

<template>
  <FurnitureTestPiece
    v-if="layout === FurnitureLayout.Test && anchorY != null"
    :anchor-y="anchorY"
  />
  <FurnitureSwingPiece
    v-else-if="layout === FurnitureLayout.Swing && anchorY != null"
    :anchor-y="anchorY"
  />
</template>
