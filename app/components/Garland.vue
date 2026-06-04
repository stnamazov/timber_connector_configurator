<script setup lang="ts">
import { BufferGeometry, IcosahedronGeometry, Vector3 } from 'three'
import { computed, onBeforeUnmount, onMounted, shallowRef, watchEffect } from 'vue'
import type { GarlandPoint } from '../constants/garland'
import {
  GARLAND_BULB_COLOR,
  GARLAND_BULB_DROP,
  GARLAND_BULB_EMISSIVE,
  GARLAND_BULB_RADIUS,
  GARLAND_BULB_SPACING,
  GARLAND_LIGHT_COLOR,
  GARLAND_LIGHT_COUNT,
  GARLAND_LIGHT_DECAY,
  GARLAND_LIGHT_DISTANCE,
  GARLAND_LIGHT_INTENSITY,
  GARLAND_SAG,
  GARLAND_WIRE_COLOR,
  GARLAND_WIRE_SEGMENTS,
} from '../constants/garland'
import { buildGarlandLayout } from '../utils/computeGarlandCurve'

const props = withDefaults(
  defineProps<{
    start: GarlandPoint
    end: GarlandPoint
    sag?: number
    bulbSpacing?: number
    bulbDrop?: number
    lightCount?: number
    lightsEnabled?: boolean
  }>(),
  {
    sag: GARLAND_SAG,
    bulbSpacing: GARLAND_BULB_SPACING,
    bulbDrop: GARLAND_BULB_DROP,
    lightCount: GARLAND_LIGHT_COUNT,
    lightsEnabled: false,
  },
)

const layout = computed(() =>
  buildGarlandLayout(props.start, props.end, {
    sag: props.sag,
    wireSegments: GARLAND_WIRE_SEGMENTS,
    bulbSpacing: props.bulbSpacing,
    bulbDrop: props.bulbDrop,
    lightCount: props.lightCount,
  }),
)

const wireGeometry = shallowRef<BufferGeometry | null>(null)
const bulbGeometry = shallowRef<IcosahedronGeometry | null>(null)

watchEffect(() => {
  const previousWire = wireGeometry.value
  wireGeometry.value = new BufferGeometry().setFromPoints(
    layout.value.wirePoints.map(point => new Vector3(...point)),
  )
  previousWire?.dispose()
})

onMounted(() => {
  bulbGeometry.value = new IcosahedronGeometry(GARLAND_BULB_RADIUS, 0)
})

onBeforeUnmount(() => {
  wireGeometry.value?.dispose()
  bulbGeometry.value?.dispose()
})
</script>

<template>
  <TresGroup>
    <TresLine v-if="wireGeometry" :geometry="wireGeometry">
      <TresLineBasicMaterial :color="GARLAND_WIRE_COLOR" />
    </TresLine>

    <TresMesh
      v-for="(position, index) in layout.bulbPositions"
      :key="`garland-bulb-${index}`"
      :position="position"
      :geometry="bulbGeometry!"
    >
      <TresMeshStandardMaterial
        :color="GARLAND_BULB_COLOR"
        :emissive="GARLAND_BULB_EMISSIVE"
        :emissive-intensity="0.85"
        :tone-mapped="false"
      />
    </TresMesh>

    <TresPointLight
      v-for="(position, index) in layout.lightPositions"
      :key="`garland-light-${index}`"
      :position="position"
      :color="GARLAND_LIGHT_COLOR"
      :intensity="lightsEnabled ? GARLAND_LIGHT_INTENSITY : 0"
      :distance="GARLAND_LIGHT_DISTANCE"
      :decay="GARLAND_LIGHT_DECAY"
    />
  </TresGroup>
</template>
