<script setup lang="ts">
import { onMounted } from 'vue'
import CommitTrendShowcase from '../components/commit/CommitTrendShowcase.vue'
import AppTopbar from '../components/layout/AppTopbar.vue'
import HeroSection from '../components/hero/HeroSection.vue'
import RepositoryGallery from '../components/repository/RepositoryGallery.vue'
import { useCommitTrends } from '../composables/useCommitTrends'
import { useRepositories } from '../composables/useRepositories'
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

function refreshAll() {
  void loadRepositories()
  void loadCommitTrends()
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
  />

  <RepositoryGallery :has-failures="hasFailures" :repository-states="repositoryStates" @retry="refreshAll" />
</template>
