<script setup lang="ts">
import { Activity, AlertTriangle, GitCommitHorizontal, LoaderCircle } from '@lucide/vue'
import CommitTrendChart from './CommitTrendChart.vue'
import type { CommitTrendPoint, CommitTrendState } from '../../composables/useCommitTrends'
import type { RepositoryTarget } from '../../data/repositories'

defineProps<{
  hasFailures: boolean
  isLoading: boolean
  points: CommitTrendPoint[]
  successfulCount: number
  totalCommits: number
  trendStates: CommitTrendState[]
}>()

defineEmits<{
  repositorySelect: [target: RepositoryTarget]
}>()
</script>

<template>
  <section class="commit-showcase" aria-labelledby="commit-title">
    <div class="commit-copy">
      <p class="eyebrow">Commit Intelligence</p>
      <h2 id="commit-title">GITHUA曲线图</h2>
      <p class="commit-summary">
        读取最近 100 条公开提交，按功能、修复、文档、样式、重构、测试和维护类型聚合，让作品集不只展示项目，还展示项目的演进节奏。
      </p>

      <div class="commit-metrics" aria-label="提交趋势状态">
        <div>
          <span>{{ totalCommits }}</span>
          <strong>最近提交</strong>
        </div>
        <div>
          <span>{{ successfulCount }}/{{ trendStates.length }}</span>
          <strong>仓库可读</strong>
        </div>
      </div>
    </div>

    <div class="commit-panel">
      <div v-if="isLoading" class="trend-state">
        <LoaderCircle class="spin" :size="24" aria-hidden="true" />
        <span>正在读取 GitHub 提交记录</span>
      </div>

      <div v-else-if="!points.length" class="trend-state">
        <GitCommitHorizontal :size="24" aria-hidden="true" />
        <span>最近提交数据为空，趋势图暂时无法生成。</span>
      </div>

      <CommitTrendChart v-else :points="points" />

      <div v-if="hasFailures" class="trend-alert" role="status">
        <AlertTriangle :size="17" aria-hidden="true" />
        <span>部分仓库提交记录暂时不可读，图表已使用可访问仓库继续生成。</span>
      </div>

      <div class="repo-strips" aria-label="仓库提交数据加载状态">
        <button
          v-for="state in trendStates"
          :key="`${state.target.owner}/${state.target.repo}`"
          class="repo-strip"
          type="button"
          :class="`is-${state.status}`"
          :aria-label="`查看 ${state.target.repo} 项目视图`"
          @click="$emit('repositorySelect', state.target)"
        >
          <Activity v-if="state.status === 'success'" :size="15" aria-hidden="true" />
          <LoaderCircle v-else-if="state.status === 'loading'" class="spin" :size="15" aria-hidden="true" />
          <AlertTriangle v-else :size="15" aria-hidden="true" />
          <span>{{ state.target.repo }}</span>
          <strong v-if="state.status === 'success'">{{ state.total }}</strong>
          <strong v-else-if="state.status === 'loading'">...</strong>
          <strong v-else>失败</strong>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.commit-showcase {
  position: relative;
  z-index: 1;
  display: grid;
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
  padding: 0 0 72px;
  grid-template-columns: minmax(240px, 0.74fr) minmax(0, 1.26fr);
  gap: 34px;
  perspective: 1400px;
}

.commit-copy {
  align-self: center;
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
  font-size: clamp(2.2rem, 6vw, 4.6rem);
  line-height: 0.92;
  letter-spacing: 0;
  overflow-wrap: anywhere;
}

.commit-summary {
  margin: 22px 0 0;
  color: var(--muted);
  font-size: 1.02rem;
  line-height: 1.75;
}

.commit-metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 28px;
}

.commit-metrics div {
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: color-mix(in srgb, var(--panel) 88%, transparent);
  box-shadow: var(--shadow);
}

.commit-metrics span {
  display: block;
  font-family: 'Archivo', sans-serif;
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
}

.commit-metrics strong {
  display: block;
  margin-top: 8px;
  color: var(--muted);
  font-size: 0.76rem;
  text-transform: uppercase;
}

.commit-panel {
  min-width: 0;
  transform-style: preserve-3d;
}

.trend-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 340px;
  gap: 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: color-mix(in srgb, var(--panel) 94%, transparent);
  box-shadow: var(--shadow);
  color: var(--muted);
  font-weight: 700;
  text-align: center;
}

.trend-alert {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  color: var(--danger);
  font-size: 0.9rem;
  font-weight: 700;
}

.repo-strips {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}

.repo-strip {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 0;
  min-height: 40px;
  gap: 8px;
  padding: 0 12px 0 38px;
  border: 1px solid color-mix(in srgb, var(--border) 82%, transparent);
  border-radius: 8px;
  background:
    linear-gradient(90deg, color-mix(in srgb, #19a974 8%, transparent), transparent 58%),
    color-mix(in srgb, var(--panel) 88%, transparent);
  color: var(--text);
  font-weight: 800;
  text-align: left;
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 68%, transparent);
  cursor: pointer;
  transition:
    border-color 180ms ease,
    box-shadow 180ms ease,
    transform 180ms ease;
}

.repo-strip:hover,
.repo-strip:focus-visible {
  border-color: color-mix(in srgb, #19a974 72%, var(--border));
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, white 68%, transparent),
    0 12px 26px color-mix(in srgb, #19a974 14%, transparent);
  transform: translateY(-1px);
}

.repo-strip::before,
.repo-strip::after {
  position: absolute;
  content: '';
}

.repo-strip::before {
  left: 18px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: color-mix(in srgb, #19a974 48%, var(--border));
}

.repo-strip::after {
  left: 13px;
  top: 50%;
  width: 12px;
  height: 12px;
  border: 2px solid #19a974;
  border-radius: 50%;
  background: var(--panel);
  transform: translateY(-50%);
}

.repo-strip svg {
  color: color-mix(in srgb, var(--text) 78%, transparent);
}

.repo-strip span {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.repo-strip strong {
  min-width: 28px;
  padding: 2px 6px;
  border-radius: 999px;
  color: #107a4f;
  background: color-mix(in srgb, #19a974 12%, transparent);
  text-align: center;
}

.repo-strip.is-error {
  color: var(--danger);
  border-color: color-mix(in srgb, var(--danger) 58%, var(--border));
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--danger) 8%, transparent), transparent 58%),
    color-mix(in srgb, var(--panel) 88%, transparent);
}

.repo-strip.is-error::before {
  background: color-mix(in srgb, var(--danger) 58%, var(--border));
}

.repo-strip.is-error::after {
  border-color: var(--danger);
}

.repo-strip.is-error strong {
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 12%, transparent);
}

.spin {
  animation: spin 900ms linear infinite;
}

@media (max-width: 980px) {
  .commit-showcase {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .commit-showcase {
    width: min(100% - 22px, 1180px);
  }

  .commit-metrics,
  .repo-strips {
    grid-template-columns: 1fr;
  }
}
</style>
