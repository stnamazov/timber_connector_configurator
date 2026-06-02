<script setup lang="ts">
import { Location, LOCATION_ORDER, LOCATIONS } from '../constants/locations'

const location = defineModel<Location>('location', { required: true })

function select(next: Location) {
  location.value = next
}
</script>

<template>
  <aside class="w-[min(15rem,calc(100vw-2rem))] px-4 py-3.5">
    <h2 class="ui-panel-title-spaced">
      Окружение
    </h2>
    <ul
      class="m-0 flex list-none flex-col gap-0.5 p-0"
      role="listbox"
    >
      <li
        v-for="loc in LOCATION_ORDER"
        :key="loc"
      >
        <button
          type="button"
          class="ui-option-btn"
          :class="{ 'ui-option-btn-active': loc === location }"
          role="option"
          :aria-selected="loc === location"
          @click="select(loc)"
        >
          <span class="ui-option-btn-inner">
            <span
              class="text-xl leading-none"
              aria-hidden="true"
            >{{ LOCATIONS[loc].icon }}</span>
            <span class="flex-1">{{ LOCATIONS[loc].label }}</span>
          </span>
        </button>
      </li>
    </ul>
  </aside>
</template>
