<script setup lang="ts">
const props = defineProps<{
  min: number
  max: number
}>()

const distance = defineModel<number>('distance', { required: true })

const emit = defineEmits<{
  interactionStart: []
  interactionEnd: []
}>()

function clampDistance(value: number) {
  return Math.min(props.max, Math.max(props.min, value))
}

function onInput(event: Event) {
  distance.value = clampDistance(Number((event.target as HTMLInputElement).value))
}

function onInteractionStart() {
  emit('interactionStart')
}

function onInteractionEnd() {
  emit('interactionEnd')
}
</script>

<template>
  <div
    class="ui-zoom-slider"
    aria-label="Масштаб камеры"
  >
    <input
      :value="distance"
      type="range"
      class="ui-zoom-slider-input"
      :min="min"
      :max="max"
      step="0.01"
      aria-label="Масштаб"
      @input="onInput"
      @pointerdown="onInteractionStart"
      @pointerup="onInteractionEnd"
      @pointercancel="onInteractionEnd"
      @blur="onInteractionEnd"
    >
  </div>
</template>
