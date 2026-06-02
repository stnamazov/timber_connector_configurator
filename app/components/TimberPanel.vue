<script setup lang="ts">
import {
  CROSS_SECTION_LABELS,
  CROSS_SECTIONS,
  CROSS_SECTION_SIZES,
  CrossSection,
  TIMBER_SWATCHES,
} from '../constants/canopy'

const crossSection = defineModel<CrossSection>('crossSection', { required: true })
const timberColor = defineModel<string>('timberColor', { required: true })
</script>

<template>
  <aside class="flex w-[min(20rem,calc(100vw-2rem))] flex-col gap-4 px-4 py-3.5">
    <section class="flex flex-col">
      <h2 class="ui-panel-title">
        Сечение бруса
      </h2>
      <ul
        class="m-0 flex list-none flex-wrap gap-2 p-0"
        role="listbox"
        aria-label="Сечение бруса"
      >
        <li
          v-for="section in CROSS_SECTIONS"
          :key="section"
        >
          <button
            type="button"
            class="ui-card-btn"
            :class="{ 'ui-card-btn-active': section === crossSection }"
            role="option"
            :aria-selected="section === crossSection"
            :aria-label="CROSS_SECTION_LABELS[section]"
            @click="crossSection = section"
          >
            <span class="ui-card-btn-inner">
              <span
                class="block rounded-sm border border-slate-400/40"
                :style="{
                  width: `${CROSS_SECTION_SIZES[section] * 20}rem`,
                  height: `${CROSS_SECTION_SIZES[section] * 20}rem`,
                  backgroundColor: timberColor,
                }"
                aria-hidden="true"
              />
              <span class="whitespace-nowrap text-[0.8125rem] text-slate-300">
                {{ CROSS_SECTION_LABELS[section] }}
              </span>
            </span>
          </button>
        </li>
      </ul>
    </section>

    <section class="flex flex-col">
      <h2 class="ui-panel-title">
        Цвет дерева
      </h2>
      <ul class="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(2.25rem,1fr))] gap-2 p-0">
        <li
          v-for="swatch in TIMBER_SWATCHES"
          :key="swatch.id"
        >
          <button
            type="button"
            class="ui-swatch-btn"
            :class="{ 'ui-swatch-btn-active': swatch.color === timberColor }"
            :title="swatch.label"
            :aria-label="swatch.label"
            :aria-pressed="swatch.color === timberColor"
            @click="timberColor = swatch.color"
          >
            <span
              class="ui-swatch-btn-inner"
              :style="{ backgroundColor: swatch.color }"
              aria-hidden="true"
            />
          </button>
        </li>
      </ul>
    </section>
  </aside>
</template>
