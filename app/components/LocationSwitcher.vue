<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { type Location, LOCATIONS } from '../constants/locations'

const location = defineModel<Location>('location', { required: true })

const isOpen = ref(false)
const rootRef = ref<HTMLElement>()

const current = computed(() => LOCATIONS[location.value])

function toggle() {
  isOpen.value = !isOpen.value
}

function close() {
  isOpen.value = false
}

watch(location, () => {
  if (isOpen.value)
    close()
})

function onDocumentMouseDown(event: MouseEvent) {
  if (!isOpen.value)
    return
  const target = event.target as Node | null
  if (rootRef.value && target && !rootRef.value.contains(target))
    close()
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value)
    close()
}

onMounted(() => {
  document.addEventListener('mousedown', onDocumentMouseDown)
  document.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocumentMouseDown)
  document.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <div
    ref="rootRef"
    class="relative"
  >
    <button
      type="button"
      class="ui-icon-btn-round"
      :class="{ 'ui-icon-btn-round-active': isOpen }"
      :title="current.label"
      :aria-expanded="isOpen"
      :aria-label="`Окружение: ${current.label}`"
      @click="toggle"
    >
      <span class="ui-icon-btn-round-inner">
        <span
          class="text-2xl leading-none"
          aria-hidden="true"
        >{{ current.icon }}</span>
      </span>
    </button>

    <Transition name="dropdown">
      <div
        v-if="isOpen"
        class="ui-glass-dropdown absolute left-0 top-[calc(100%+0.5rem)] max-h-[min(70vh,22rem)] overflow-y-auto"
      >
        <LocationPanel v-model:location="location" />
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  @apply transition-[opacity,transform] duration-150 ease-out;
}

.dropdown-enter-from,
.dropdown-leave-to {
  @apply -translate-y-1.5 opacity-0;
}
</style>
