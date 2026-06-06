<script setup lang="ts">
import RepositoryCard from './RepositoryCard.vue'
import type { RepositoryState } from '../../types/repository'

defineProps<{
  hasFailures: boolean
  repositoryStates: RepositoryState[]
  selectedRepositoryKey: string | null
}>()

defineEmits<{
  retry: []
}>()
</script>

<template>
  <main class="gallery" aria-labelledby="gallery-title">
    <div class="section-heading">
      <div>
        <p class="eyebrow">Portfolio Grid</p>
        <h2 id="gallery-title">项目画廊</h2>
      </div>
      <p v-if="hasFailures" class="inline-alert" role="status">
        部分仓库暂时不可用，其他项目仍可继续浏览。
      </p>
    </div>

    <div class="project-grid" aria-live="polite">
      <RepositoryCard
        v-for="(state, index) in repositoryStates"
        :key="`${state.target.owner}/${state.target.repo}`"
        :index="index"
        :selected="selectedRepositoryKey === `${state.target.owner}/${state.target.repo}`"
        :state="state"
        @retry="$emit('retry')"
      />
    </div>
  </main>
</template>

<style scoped>
.gallery {
  position: relative;
  z-index: 1;
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
  padding: 0 0 72px;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 22px;
  margin-bottom: 22px;
}

.eyebrow {
  margin: 0 0 14px;
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
}

h2 {
  margin: 0;
  font-family: 'Archivo', 'Arial Black', sans-serif;
  font-size: clamp(2rem, 6vw, 4rem);
  line-height: 0.95;
  letter-spacing: 0;
  overflow-wrap: anywhere;
}

.inline-alert {
  max-width: 360px;
  margin: 0;
  color: var(--danger);
  font-weight: 700;
  text-align: right;
  overflow-wrap: anywhere;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  perspective: 1400px;
}

@media (max-width: 980px) {
  .section-heading {
    align-items: stretch;
    flex-direction: column;
  }

  .inline-alert {
    text-align: left;
  }

  .project-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .gallery {
    width: min(100% - 22px, 1180px);
  }

  .project-grid {
    grid-template-columns: 1fr;
  }
}
</style>
