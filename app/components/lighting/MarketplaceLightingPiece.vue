<script setup lang="ts">
import { computed } from 'vue'
import {
  MARKETPLACE_LIGHTING_PRESETS,
  type MarketplaceLightingVariant,
} from '../../constants/lighting'
import SignboardGltfModel from './SignboardGltfModel.vue'

const props = withDefaults(
  defineProps<{
    variant: MarketplaceLightingVariant
    position?: [number, number, number]
    lightsEnabled?: boolean
  }>(),
  {
    position: () => [0, 2, 0],
    lightsEnabled: true,
  },
)

const preset = computed(() => MARKETPLACE_LIGHTING_PRESETS[props.variant])
const lightPosition = computed<[number, number, number]>(() =>
  preset.value.lightOffset ?? [0, 0, 0],
)
</script>

<template>
  <TresGroup :position="position">
    <TresPointLight
      v-if="lightsEnabled"
      :position="lightPosition"
      :color="preset.lightColor"
      :intensity="preset.lightIntensity"
      :distance="preset.lightDistance"
      :decay="2"
    />

    <SignboardGltfModel
      v-if="preset.modelPath"
      :key="preset.modelPath"
      :path="preset.modelPath"
      :signboard-texture-path="preset.signboardTexturePath"
      :signboard-texture-options="preset.signboardTextureOptions"
      :signboard-mesh-name="preset.signboardMeshName"
      cast-shadow
      receive-shadow
    />

    <TresMesh v-else>
      <TresBoxGeometry :args="[0.45, 0.45, 0.45]" />
      <TresMeshStandardMaterial :color="preset.placeholderColor" />
      <SketchEdges :deps="[0.45, 0.45, 0.45]" />
    </TresMesh>
  </TresGroup>
</template>
