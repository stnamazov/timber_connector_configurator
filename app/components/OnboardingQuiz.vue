<script setup lang="ts">
import { computed } from 'vue'
import { ONBOARDING_QUIZ_STEPS, type QuizStepOption } from '../constants/onboardingQuiz'

const props = defineProps<{
  stepIndex: number
  selectedOptionId: string | null
}>()

const emit = defineEmits<{
  select: [option: QuizStepOption]
  next: []
  back: []
}>()

const totalSteps = ONBOARDING_QUIZ_STEPS.length
const currentStep = computed(() => ONBOARDING_QUIZ_STEPS[props.stepIndex]!)
const isGridTextLayout = computed(() => currentStep.value.layout === 'grid-text')
const isLastStep = computed(() => props.stepIndex >= totalSteps - 1)
const canGoNext = computed(() => props.selectedOptionId !== null)

function optionButtonClass(optionId: string): string {
  return props.selectedOptionId === optionId
    ? 'border-slate-900'
    : 'border-slate-200 hover:border-slate-400 hover:shadow-sm'
}

function onSelect(option: QuizStepOption) {
  emit('select', option)
}
</script>

<template>
  <div class="pointer-events-auto w-full p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))]">
    <div class="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur-sm">
      <div class="mb-3">
        <h3 class="m-0 text-sm font-semibold text-slate-900">
          {{ currentStep.question }}
        </h3>
        <p
          v-if="currentStep.hint"
          class="m-0 mt-1 text-xs leading-snug text-slate-500"
        >
          {{ currentStep.hint }}
        </p>
      </div>

      <div
        v-if="isGridTextLayout"
        class="grid grid-cols-2 gap-2"
      >
        <button
          v-for="option in currentStep.options"
          :key="option.id"
          type="button"
          class="flex min-h-[5.5rem] flex-col items-center justify-center rounded-xl border bg-white px-2 py-3 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/40"
          :class="optionButtonClass(option.id)"
          :aria-pressed="selectedOptionId === option.id"
          @click="onSelect(option)"
        >
          <p class="m-0 text-sm font-semibold text-slate-900">
            {{ option.title }}
          </p>
          <p class="m-0 mt-1 text-[0.6875rem] leading-snug text-slate-600">
            {{ option.subtitle }}
          </p>
        </button>
      </div>

      <div
        v-else
        class="flex flex-col gap-2"
      >
        <button
          v-for="option in currentStep.options"
          :key="option.id"
          type="button"
          class="group flex items-center gap-3 rounded-xl border bg-white p-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/40"
          :class="optionButtonClass(option.id)"
          :aria-pressed="selectedOptionId === option.id"
          @click="onSelect(option)"
        >
          <div class="ui-catalog-image-frame">
            <img
              :src="option.image"
              :alt="option.title"
              class="ui-catalog-image"
            >
          </div>
          <div class="min-w-0 flex-1">
            <p class="m-0 text-sm font-semibold text-slate-900">
              {{ option.title }}
            </p>
            <p class="m-0 mt-0.5 text-xs leading-snug text-slate-600">
              {{ option.subtitle }}
            </p>
          </div>
        </button>
      </div>

      <div class="mt-3 flex justify-center gap-1.5">
        <span
          v-for="(_, index) in totalSteps"
          :key="index"
          class="h-1.5 w-6 rounded-full transition"
          :class="index === stepIndex ? 'bg-slate-900' : index < stepIndex ? 'bg-slate-400' : 'bg-slate-200'"
        />
      </div>

      <div class="mt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          class="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="stepIndex === 0"
          @click="emit('back')"
        >
          Назад
        </button>
        <button
          type="button"
          class="rounded-full border border-slate-200 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="!canGoNext"
          @click="emit('next')"
        >
          {{ isLastStep ? 'Готово' : 'Далее' }}
        </button>
      </div>
    </div>
  </div>
</template>
