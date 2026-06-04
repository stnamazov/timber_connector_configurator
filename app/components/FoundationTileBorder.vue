<script setup lang="ts">
import { computed } from 'vue'
import {
  TILE_BORDER_STONE_ABOVE_TOP,
  TILE_BORDER_STONE_ROUGHNESS,
  TILE_BORDER_STONE_WIDTH,
  TILE_FOUNDATION_COLOR,
} from '../constants/foundation'
import { computeTileBorderStones } from '../utils/computeFoundationBorderStones'

const props = defineProps<{
  footprintWidth: number
  footprintDepth: number
  foundationHeight: number
}>()

const stones = computed(() =>
  computeTileBorderStones(
    props.footprintWidth,
    props.footprintDepth,
    props.foundationHeight,
    TILE_BORDER_STONE_WIDTH,
    TILE_BORDER_STONE_ABOVE_TOP,
  ),
)
</script>

<template>
  <TresMesh
    v-for="(stone, index) in stones"
    :key="`tile-border-${index}`"
    :position="stone.position"
  >
    <TresBoxGeometry :args="stone.args" />
    <TresMeshStandardMaterial
      :color="TILE_FOUNDATION_COLOR"
      :roughness="TILE_BORDER_STONE_ROUGHNESS"
    />
    <SketchEdges :deps="stone.args" />
  </TresMesh>
</template>
