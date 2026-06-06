<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import CommitTrendShowcase from '../components/commit/CommitTrendShowcase.vue'
import AppTopbar from '../components/layout/AppTopbar.vue'
import HeroSection from '../components/hero/HeroSection.vue'
import RepositoryGallery from '../components/repository/RepositoryGallery.vue'
import { useCommitTrends } from '../composables/useCommitTrends'
import { useRepositories } from '../composables/useRepositories'
import type { RepositoryTarget } from '../data/repositories'
import type { ThemeId, ThemeOption } from '../types/theme'

defineProps<{
  currentTheme: ThemeId
  themes: ThemeOption[]
}>()

defineEmits<{
  themeChange: [theme: ThemeId]
}>()

const {
  hasFailures,
  isLoading,
  loadRepositories,
  repositoryStates,
  repositoryTargets,
  successfulCount,
} = useRepositories()

const {
  hasFailures: hasTrendFailures,
  isLoading: isTrendLoading,
  loadCommitTrends,
  mergedPoints,
  successfulCount: trendSuccessfulCount,
  totalCommits,
  trendStates,
} = useCommitTrends()

const selectedRepositoryKey = ref<string | null>(null)
let selectionResetTimer: ReturnType<typeof setTimeout> | undefined

function refreshAll() {
  void loadRepositories()
  void loadCommitTrends()
}

function repositoryKey(target: RepositoryTarget) {
  return `${target.owner}/${target.repo}`
}

async function focusRepositoryView(target: RepositoryTarget) {
  const key = repositoryKey(target)
  selectedRepositoryKey.value = key
  window.clearTimeout(selectionResetTimer)

  await nextTick()

  document.querySelectorAll('.project-card.is-selected').forEach((element) => {
    element.classList.remove('is-selected')
  })

  const targetElement = document.querySelector<HTMLElement>(
    `[data-repository-key="${CSS.escape(key)}"]`,
  )

  targetElement?.classList.add('is-selected')
  targetElement?.scrollIntoView({ behavior: 'smooth', block: 'center' })

  selectionResetTimer = window.setTimeout(() => {
    selectedRepositoryKey.value = null
    targetElement?.classList.remove('is-selected')
  }, 2600)
}

onMounted(() => {
  refreshAll()
})
</script>

<template>
  <HeroSection
    :is-loading="isLoading || isTrendLoading"
    :repository-count="repositoryTargets.length"
    :successful-count="successfulCount"
    :total-commits="totalCommits"
    @refresh="refreshAll"
  >
    <template #topbar>
      <AppTopbar :current-theme="currentTheme" :themes="themes" @theme-change="$emit('themeChange', $event)" />
    </template>
  </HeroSection>

  <CommitTrendShowcase
    :has-failures="hasTrendFailures"
    :is-loading="isTrendLoading"
    :points="mergedPoints"
    :successful-count="trendSuccessfulCount"
    :total-commits="totalCommits"
    :trend-states="trendStates"
    @repository-select="focusRepositoryView"
  />

  <RepositoryGallery
    :has-failures="hasFailures"
    :repository-states="repositoryStates"
    :selected-repository-key="selectedRepositoryKey"
    @retry="refreshAll"
  />
</template>
