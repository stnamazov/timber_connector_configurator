<script setup lang="ts">
import { computed } from 'vue'
import {
  type GarlandLayout,
  type MarketplaceSignPlacement,
  isMarketplaceGarlandLayout,
  computeMarketplaceSignPlacements,
} from '../../constants/lighting'
import type { GarlandSpec } from '../../utils/computeGarlandCurve'
import MarketplaceLightingPiece from './MarketplaceLightingPiece.vue'

const props = defineProps<{
  layout: GarlandLayout
  garlandSpecs: GarlandSpec[]
  marketplacePlacements: MarketplaceSignPlacement[]
  lightsEnabled: boolean
}>()

const showMarketplaceSigns = computed(() =>
  isMarketplaceGarlandLayout(props.layout) && props.marketplacePlacements.length > 0,
)
</script>

<template>
  <Garland
    v-for="(spec, index) in garlandSpecs"
    :key="`garland-${index}-${spec.start.join('-')}-${spec.end.join('-')}`"
    :start="spec.start"
    :end="spec.end"
    :sag="spec.sag"
    :lights-enabled="lightsEnabled"
  />

  <template v-if="showMarketplaceSigns">
    <MarketplaceLightingPiece
      v-for="placement in marketplacePlacements"
      :key="placement.variant"
      :variant="placement.variant"
      :position="placement.position"
      :lights-enabled="lightsEnabled"
    />
  </template>
</template>
