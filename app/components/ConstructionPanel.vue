<script setup lang="ts">
import {
  CONSTRUCTION_TYPES,
  CONSTRUCTION_TYPE_LABELS,
  type ConstructionType,
} from '../constants/canopy'

const constructionType = defineModel<ConstructionType>('constructionType', { required: true })
</script>

<template>
  <div class="px-1 py-2">
    <ul
      class="m-0 flex list-none flex-col gap-0.5 p-0"
      role="listbox"
      aria-label="Тип конструкции"
    >
      <li
        v-for="type in CONSTRUCTION_TYPES"
        :key="type"
      >
        <button
          type="button"
          class="ui-option-btn"
          :class="{ 'ui-option-btn-active': type === constructionType }"
          role="option"
          :aria-selected="type === constructionType"
          @click="constructionType = type"
        >
          <span class="ui-option-btn-inner">
            {{ CONSTRUCTION_TYPE_LABELS[type] }}
          </span>
        </button>
      </li>
    </ul>
  </div>
</template>
