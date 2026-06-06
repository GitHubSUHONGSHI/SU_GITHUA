<script setup lang="ts">
import { onMounted } from 'vue'
import AppTopbar from '../components/layout/AppTopbar.vue'
import HeroSection from '../components/hero/HeroSection.vue'
import RepositoryGallery from '../components/repository/RepositoryGallery.vue'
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

onMounted(() => {
  void loadRepositories()
})
</script>

<template>
  <HeroSection
    :is-loading="isLoading"
    :repository-count="repositoryTargets.length"
    :successful-count="successfulCount"
    @refresh="loadRepositories"
  >
    <template #topbar>
      <AppTopbar :current-theme="currentTheme" :themes="themes" @theme-change="$emit('themeChange', $event)" />
    </template>
  </HeroSection>

  <RepositoryGallery :has-failures="hasFailures" :repository-states="repositoryStates" @retry="loadRepositories" />
</template>
