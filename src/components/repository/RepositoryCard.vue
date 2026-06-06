<script setup lang="ts">
import { ArrowUpRight, Code2, Eye, GitBranch, GitFork, RefreshCw, Sparkles, Star } from '@lucide/vue'
import type { RepositoryState } from '../../types/repository'
import { formatDate, formatNumber, isValidExternalUrl } from '../../utils/formatters'

defineProps<{
  index: number
  state: RepositoryState
}>()

defineEmits<{
  retry: []
}>()
</script>

<template>
  <article
    class="project-card"
    :class="{ 'is-loading': state.status === 'loading', 'is-error': state.status === 'error' }"
    :style="{ '--delay': `${index * 90}ms` }"
  >
    <template v-if="state.status === 'loading'">
      <div class="skeleton skeleton-kicker" />
      <div class="skeleton skeleton-title" />
      <div class="skeleton skeleton-line" />
      <div class="skeleton skeleton-line short" />
      <div class="skeleton-row">
        <div class="skeleton skeleton-pill" />
        <div class="skeleton skeleton-pill" />
      </div>
    </template>

    <template v-else-if="state.status === 'error'">
      <div class="card-topline">
        <span class="repo-index">0{{ index + 1 }}</span>
        <span class="status-chip error">加载失败</span>
      </div>
      <h3>{{ state.target.repo }}</h3>
      <p class="repo-full-name">{{ state.target.owner }}/{{ state.target.repo }}</p>
      <p class="description">{{ state.message }}</p>
      <button class="secondary-action" type="button" @click="$emit('retry')">
        <RefreshCw :size="17" aria-hidden="true" />
        <span>重试</span>
      </button>
    </template>

    <template v-else>
      <div class="card-topline">
        <span class="repo-index">0{{ index + 1 }}</span>
        <span class="status-chip">
          <Code2 :size="14" aria-hidden="true" />
          {{ state.repository.language ?? '未标注语言' }}
        </span>
      </div>

      <h3>{{ state.repository.name }}</h3>
      <p class="repo-full-name">{{ state.repository.fullName }}</p>
      <p class="description">{{ state.repository.description ?? '暂无项目描述' }}</p>

      <div v-if="state.repository.topics.length" class="topic-list" aria-label="项目标签">
        <span v-for="topic in state.repository.topics.slice(0, 5)" :key="topic" class="topic">
          {{ topic }}
        </span>
      </div>

      <dl class="repo-metrics" aria-label="仓库数据">
        <div>
          <dt><Star :size="15" aria-hidden="true" />Star</dt>
          <dd>{{ formatNumber(state.repository.stars) }}</dd>
        </div>
        <div>
          <dt><GitFork :size="15" aria-hidden="true" />Fork</dt>
          <dd>{{ formatNumber(state.repository.forks) }}</dd>
        </div>
        <div>
          <dt><Sparkles :size="15" aria-hidden="true" />Updated</dt>
          <dd>{{ formatDate(state.repository.updatedAt) }}</dd>
        </div>
      </dl>

      <div class="card-actions">
        <a class="primary-action" :href="state.repository.htmlUrl" target="_blank" rel="noreferrer">
          <GitBranch :size="18" aria-hidden="true" />
          <span>GitHub</span>
          <ArrowUpRight :size="16" aria-hidden="true" />
        </a>
        <a
          v-if="isValidExternalUrl(state.repository.homepage)"
          class="secondary-action"
          :href="state.repository.homepage!"
          target="_blank"
          rel="noreferrer"
        >
          <Eye :size="18" aria-hidden="true" />
          <span>Demo</span>
        </a>
      </div>
    </template>
  </article>
</template>

<style scoped>
.project-card {
  position: relative;
  display: flex;
  min-height: 460px;
  padding: 26px;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: 8px;
  background:
    linear-gradient(145deg, color-mix(in srgb, var(--panel) 96%, transparent), transparent),
    var(--panel);
  box-shadow: var(--shadow);
  animation: card-in 520ms ease both;
  animation-delay: var(--delay);
  transform-style: preserve-3d;
  transition:
    transform 260ms ease,
    border-color 220ms ease,
    background 220ms ease,
    box-shadow 220ms ease;
}

.project-card:hover {
  border-color: var(--accent);
  box-shadow:
    var(--shadow),
    0 22px 0 color-mix(in srgb, var(--accent) 10%, transparent);
  transform: translateY(-7px) rotateX(3deg) rotateY(-3deg);
}

.project-card::before {
  position: absolute;
  inset: 0;
  border-top: 6px solid var(--accent);
  border-radius: 8px;
  content: '';
  pointer-events: none;
  transform: translateZ(18px);
}

.project-card::after {
  position: absolute;
  right: 18px;
  bottom: 18px;
  width: 44%;
  height: 34%;
  border: 1px solid color-mix(in srgb, var(--accent) 18%, transparent);
  border-radius: 8px;
  content: '';
  opacity: 0;
  pointer-events: none;
  transform: translateZ(-18px) translate(16px, 16px);
  transition: opacity 220ms ease;
}

.project-card:hover::after {
  opacity: 1;
}

.card-topline,
.card-actions,
.repo-metrics,
.topic-list,
.skeleton-row {
  display: flex;
}

.card-topline {
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 26px;
}

.repo-index {
  color: var(--muted);
  font-weight: 700;
}

.status-chip,
.topic {
  display: inline-flex;
  align-items: center;
  min-height: 30px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--chip);
  font-size: 0.78rem;
  font-weight: 700;
}

.status-chip {
  gap: 6px;
  padding: 0 10px;
}

.status-chip.error {
  color: var(--danger);
  border-color: color-mix(in srgb, var(--danger) 60%, var(--border));
}

h3 {
  margin: 0;
  font-family: 'Archivo', 'Arial Black', sans-serif;
  font-size: clamp(2rem, 4vw, 3.4rem);
  line-height: 0.95;
  letter-spacing: 0;
  overflow-wrap: anywhere;
}

.repo-full-name {
  margin: 10px 0 0;
  color: var(--muted);
  font-weight: 700;
  overflow-wrap: anywhere;
}

.description {
  margin: 28px 0 0;
  color: var(--text);
  font-size: 1.02rem;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.topic-list {
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 24px;
}

.topic {
  padding: 0 11px;
}

.repo-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin: auto 0 24px;
  padding-top: 32px;
}

.repo-metrics div {
  min-width: 0;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

.repo-metrics dt {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
}

.repo-metrics dd {
  margin: 6px 0 0;
  font-weight: 700;
}

.card-actions {
  flex-wrap: wrap;
  gap: 10px;
  margin-top: auto;
}

.primary-action,
.secondary-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  gap: 8px;
  padding: 0 16px;
  border: 1px solid var(--border);
  border-radius: 999px;
  font-weight: 700;
  transition:
    transform 180ms ease,
    background 180ms ease,
    color 180ms ease,
    border-color 180ms ease;
}

.primary-action {
  color: var(--accent-text);
  background: var(--accent);
  border-color: var(--accent);
}

.secondary-action {
  color: var(--text);
  background: transparent;
}

.primary-action:hover,
.secondary-action:hover {
  transform: translateY(-2px);
}

.project-card.is-error .description {
  color: var(--danger);
}

.project-card.is-loading {
  justify-content: flex-start;
}

.skeleton {
  position: relative;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--panel-strong) 82%, var(--border));
}

.skeleton::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--panel) 70%, transparent), transparent);
  animation: shimmer 1.2s infinite;
  content: '';
}

.skeleton-kicker {
  width: 40%;
  height: 18px;
}

.skeleton-title {
  width: 78%;
  height: 70px;
  margin-top: 46px;
  border-radius: 8px;
}

.skeleton-line {
  width: 100%;
  height: 18px;
  margin-top: 26px;
}

.skeleton-line.short {
  width: 64%;
  margin-top: 12px;
}

.skeleton-row {
  gap: 10px;
  margin-top: auto;
}

.skeleton-pill {
  width: 110px;
  height: 42px;
}

@media (max-width: 680px) {
  .project-card {
    min-height: 430px;
    padding: 22px;
  }

  .project-card:hover {
    transform: translateY(-5px);
  }

  .repo-metrics {
    grid-template-columns: 1fr;
  }

  .primary-action,
  .secondary-action {
    flex: 1 1 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .project-card,
  .project-card:hover {
    transform: none;
  }
}
</style>
