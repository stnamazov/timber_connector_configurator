<script setup lang="ts">
const isNight = defineModel<boolean>('isNight', { required: true })

function toggle() {
  isNight.value = !isNight.value
}
</script>

<template>
  <button
    type="button"
    class="rounded-full overflow-hidden bg-white p-[2px]"
    :class="{ 'ui-icon-btn-round-active': isNight }"
    :title="isNight ? 'Ночь' : 'День'"
    :aria-label="isNight ? 'Переключить на день' : 'Переключить на ночь'"
    :aria-pressed="isNight"
    @click="toggle"
  >
    <img v-if="isNight" src="/assets/icons/night.png" alt="" class="h-10 w-10 rounded-full border" />
    <img v-else src="/assets/icons/day.png" alt="" class="h-10 w-10 rounded-full border" />
  </button>
</template>

<style scoped>

</style>
