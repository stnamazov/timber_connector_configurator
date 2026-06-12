<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{
  ariaLabel?: string
}>()

const trackRef = ref<HTMLElement | null>(null)
const canScrollStart = ref(false)
const canScrollEnd = ref(false)

const SCROLL_STEP = 168

function updateScrollState() {
  const el = trackRef.value
  if (!el) {
    canScrollStart.value = false
    canScrollEnd.value = false
    return
  }

  const maxScroll = el.scrollWidth - el.clientWidth
  canScrollStart.value = el.scrollLeft > 2
  canScrollEnd.value = el.scrollLeft < maxScroll - 2
}

function scrollBy(direction: -1 | 1) {
  trackRef.value?.scrollBy({ left: direction * SCROLL_STEP, behavior: 'smooth' })
}

let resizeObserver: ResizeObserver | undefined

onMounted(() => {
  const el = trackRef.value
  if (!el)
    return

  el.addEventListener('scroll', updateScrollState, { passive: true })
  resizeObserver = new ResizeObserver(() => {
    nextTick(updateScrollState)
  })
  resizeObserver.observe(el)
  nextTick(updateScrollState)
})

onBeforeUnmount(() => {
  const el = trackRef.value
  if (el)
    el.removeEventListener('scroll', updateScrollState)
  resizeObserver?.disconnect()
})
</script>

<template>
  <div class="ui-choice-scroller">
    <button
      type="button"
      class="ui-choice-scroller-arrow"
      :disabled="!canScrollStart"
      aria-label="Прокрутить влево"
      @click="scrollBy(-1)"
    >
      <svg viewBox="0 0 20 20" class="size-5" aria-hidden="true">
        <path
          d="M12.5 15 7.5 10l5-5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <div
      ref="trackRef"
      class="ui-choice-scroller-track"
      :aria-label="props.ariaLabel"
      role="listbox"
    >
      <div class="ui-scroll-x-center-track gap-2.5 px-0.5 py-1">
        <slot />
      </div>
    </div>

    <button
      type="button"
      class="ui-choice-scroller-arrow"
      :disabled="!canScrollEnd"
      aria-label="Прокрутить вправо"
      @click="scrollBy(1)"
    >
      <svg viewBox="0 0 20 20" class="size-5" aria-hidden="true">
        <path
          d="m7.5 15 5-5-5-5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
  </div>
</template>
