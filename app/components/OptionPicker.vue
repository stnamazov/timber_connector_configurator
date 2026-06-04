<script setup lang="ts" generic="T extends string">
const model = defineModel<T>({ required: true })

defineProps<{
  options: ReadonlyArray<{ value: T, label: string }>
  ariaLabel: string
}>()
</script>

<template>
  <HorizontalOptionScroller :aria-label="ariaLabel">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="ui-choice-tile"
      :class="{ 'ui-choice-tile-active': model === option.value }"
      role="option"
      :aria-selected="model === option.value"
      :aria-label="option.label"
      @click="model = option.value"
    >
      <span class="ui-choice-tile-visual">
        <slot
          name="visual"
          :option="option"
          :selected="model === option.value"
        />
      </span>
      <span class="ui-choice-tile-label">{{ option.label }}</span>
    </button>
  </HorizontalOptionScroller>
</template>
