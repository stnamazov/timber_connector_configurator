import { LoadingManager } from 'three'
import { computed, ref } from 'vue'

const loadingManager = new LoadingManager()
const managedLoaded = ref(0)
const managedTotal = ref(0)
const manualLoaded = ref(0)
const manualTotal = ref(0)

function updateManagedProgress(loaded: number, total: number) {
  managedLoaded.value = loaded
  managedTotal.value = total
}

loadingManager.onStart = (_url, itemsLoaded, itemsTotal) => {
  updateManagedProgress(itemsLoaded, itemsTotal)
}

loadingManager.onProgress = (_url, itemsLoaded, itemsTotal) => {
  updateManagedProgress(itemsLoaded, itemsTotal)
}

loadingManager.onLoad = () => {
  updateManagedProgress(managedTotal.value, managedTotal.value)
}

loadingManager.onError = (url) => {
  console.warn('Asset failed to load:', url)
}

function updateManualProgress(count = 1) {
  manualLoaded.value = Math.min(manualTotal.value, manualLoaded.value + count)
}

function registerTasks(count = 1) {
  manualTotal.value += count
}

function completeTasks(count = 1) {
  updateManualProgress(count)
}

const percent = computed(() => {
  const total = manualTotal.value + managedTotal.value
  if (total === 0)
    return 0

  return Math.round(((manualLoaded.value + managedLoaded.value) / total) * 100)
})

const isLoading = computed(() => {
  const total = manualTotal.value + managedTotal.value
  return total > 0 ? manualLoaded.value + managedLoaded.value < total : true
})

export function useAppLoading() {
  return {
    loadingManager,
    registerTasks,
    completeTasks,
    percent,
    isLoading,
  }
}
export { loadingManager }
