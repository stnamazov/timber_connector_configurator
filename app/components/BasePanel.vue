<script setup lang="ts">
import { BASE_TYPE_LABELS, BASE_TYPES, BaseType } from '../constants/canopy'

const baseType = defineModel<BaseType>('baseType', { required: true })
</script>

<template>
  <div class="px-1 py-2">
    <ul
      class="m-0 flex list-none flex-col gap-0.5 p-0"
      role="listbox"
      aria-label="Тип основания"
    >
      <li
        v-for="type in BASE_TYPES"
        :key="type"
      >
        <button
          type="button"
          class="ui-option-btn"
          :class="{ 'ui-option-btn-active': type === baseType }"
          role="option"
          :aria-selected="type === baseType"
          @click="baseType = type"
        >
          <span class="ui-option-btn-inner">
            {{ BASE_TYPE_LABELS[type] }}
          </span>
        </button>
      </li>
    </ul>
  </div>
</template>
