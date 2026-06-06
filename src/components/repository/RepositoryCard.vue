<script setup lang="ts">
import { ref } from 'vue'
import { ArrowUpRight, Check, Code2, Copy, Eye, GitBranch, GitFork, RefreshCw, Sparkles, Star } from '@lucide/vue'
import type { RepositoryState } from '../../types/repository'
import { formatDate, formatNumber, isValidExternalUrl } from '../../utils/formatters'

defineProps<{
  index: number
  selected: boolean
  state: RepositoryState
}>()

defineEmits<{
  retry: []
}>()

const copiedUrl = ref(false)
let copyResetTimer: ReturnType<typeof setTimeout> | undefined

async function copyRepositoryUrl(url: string) {
  await navigator.clipboard.writeText(url)

  copiedUrl.value = true
  window.clearTimeout(copyResetTimer)
  copyResetTimer = window.setTimeout(() => {
    copiedUrl.value = false
  }, 1800)
}
</script>

<template>
  <article
    class="project-card"
    :class="{ 'is-loading': state.status === 'loading', 'is-error': state.status === 'error', 'is-selected': selected }"
    :data-repository-key="`${state.target.owner}/${state.target.repo}`"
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
      <div class="card-actions error-actions">
        <button class="secondary-action" type="button" @click="$emit('retry')">
          <RefreshCw :size="17" aria-hidden="true" />
          <span>重试</span>
        </button>
      </div>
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

      <div class="repo-url">
        <button
          class="copy-url-button"
          type="button"
          :aria-label="`复制 ${state.repository.fullName} 的 GitHub 地址`"
          @click="copyRepositoryUrl(state.repository.htmlUrl)"
        >
          <Check v-if="copiedUrl" :size="15" aria-hidden="true" />
          <Copy v-else :size="15" aria-hidden="true" />
        </button>
        <a :href="state.repository.htmlUrl" target="_blank" rel="noreferrer">
          {{ state.repository.htmlUrl }}
        </a>
        <span v-if="copiedUrl" class="copy-feedback" role="status">已复制</span>
      </div>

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
          <span>查看仓库</span>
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
  min-height: 390px;
  padding: 24px;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--border) 88%, transparent);
  border-radius: 8px;
  background:
    linear-gradient(135deg, color-mix(in srgb, var(--accent) 5%, transparent), transparent 36%),
    linear-gradient(180deg, color-mix(in srgb, var(--panel) 96%, transparent), var(--panel)),
    var(--panel);
  box-shadow: 0 18px 50px color-mix(in srgb, var(--text) 8%, transparent);
  scroll-margin-block: 120px;
  animation: card-in 520ms ease both;
  animation-delay: var(--delay);
  transition:
    transform 260ms ease,
    border-color 220ms ease,
    background 220ms ease,
    box-shadow 220ms ease;
}

.project-card:hover {
  border-color: color-mix(in srgb, var(--accent) 58%, var(--border));
  box-shadow:
    0 24px 58px color-mix(in srgb, var(--text) 12%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--accent) 18%, transparent);
  transform: translateY(-6px);
}

.project-card.is-selected {
  border-color: color-mix(in srgb, #19a974 78%, var(--border));
  box-shadow:
    0 26px 70px color-mix(in srgb, #19a974 18%, transparent),
    inset 0 0 0 1px color-mix(in srgb, #19a974 52%, transparent);
  animation:
    card-in 520ms ease both,
    selected-pulse 1300ms ease 2;
  animation-delay: var(--delay), 0ms;
}

.project-card::before {
  position: absolute;
  inset: 0 auto 0 0;
  width: 3px;
  background: linear-gradient(180deg, var(--accent), color-mix(in srgb, var(--accent) 14%, transparent));
  content: '';
  pointer-events: none;
}

.project-card.is-selected::before {
  width: 5px;
  background: linear-gradient(180deg, #19a974, color-mix(in srgb, #19a974 18%, transparent));
}

.project-card::after {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(115deg, transparent 8%, color-mix(in srgb, var(--accent) 9%, transparent) 42%, transparent 62%),
    radial-gradient(circle at 82% 10%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 34%);
  content: '';
  opacity: 0.42;
  pointer-events: none;
  transform: translateX(-18%);
  transition:
    opacity 220ms ease,
    transform 360ms ease;
}

.project-card:hover::after {
  opacity: 0.78;
  transform: translateX(0);
}

.project-card > * {
  position: relative;
  z-index: 1;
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
  margin-bottom: 28px;
}

.repo-index {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: color-mix(in srgb, var(--muted) 76%, var(--text));
  font-size: 0.84rem;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.repo-index::after {
  display: block;
  width: 34px;
  height: 1px;
  background: color-mix(in srgb, var(--accent) 42%, transparent);
  content: '';
}

.status-chip,
.topic {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: color-mix(in srgb, var(--chip) 74%, transparent);
  font-size: 0.78rem;
  font-weight: 700;
  backdrop-filter: blur(12px);
}

.status-chip {
  gap: 6px;
  padding: 0 10px;
}

.status-chip.error {
  color: var(--danger);
  border-color: color-mix(in srgb, var(--danger) 46%, var(--border));
  background: color-mix(in srgb, var(--danger) 8%, var(--panel));
}

h3 {
  margin: 0;
  font-family: 'Archivo', 'Arial Black', sans-serif;
  font-size: clamp(1.78rem, 3vw, 2.65rem);
  line-height: 1.02;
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
  margin: 24px 0 0;
  color: var(--text);
  font-size: 1.02rem;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.repo-url {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 8px;
  margin-top: 18px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--muted);
  background: color-mix(in srgb, var(--panel-strong) 76%, transparent);
  font-size: 0.82rem;
  font-weight: 700;
}

.copy-url-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  flex: 0 0 auto;
  padding: 0;
  border: 0;
  border-radius: 6px;
  color: var(--muted);
  background: transparent;
  cursor: pointer;
  transition:
    background 160ms ease,
    color 160ms ease,
    transform 160ms ease;
}

.copy-url-button:hover {
  color: var(--text);
  background: color-mix(in srgb, var(--accent) 10%, transparent);
  transform: translateY(-1px);
}

.repo-url a {
  min-width: 0;
  flex: 1;
  color: inherit;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.repo-url:hover {
  color: var(--text);
  border-color: var(--accent);
}

.copy-feedback {
  position: absolute;
  left: 12px;
  bottom: calc(100% + 8px);
  padding: 5px 8px;
  border: 1px solid color-mix(in srgb, var(--accent) 46%, var(--border));
  border-radius: 6px;
  color: var(--text);
  background: color-mix(in srgb, var(--panel) 94%, transparent);
  box-shadow: 0 10px 24px color-mix(in srgb, var(--text) 12%, transparent);
  font-size: 0.76rem;
  white-space: nowrap;
  animation: copy-pop 180ms ease both;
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
  gap: 8px;
  margin: auto 0 18px;
  padding-top: 28px;
}

.repo-metrics div {
  min-width: 0;
  padding: 12px;
  border: 1px solid color-mix(in srgb, var(--border) 78%, transparent);
  border-radius: 8px;
  background: color-mix(in srgb, var(--panel) 72%, transparent);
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

.error-actions {
  justify-content: flex-start;
  margin-top: 26px;
}

.error-actions .secondary-action {
  flex: 0 0 auto;
  min-width: 128px;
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
  border-radius: 8px;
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
  background: color-mix(in srgb, var(--panel) 70%, transparent);
}

.primary-action:hover,
.secondary-action:hover {
  transform: translateY(-2px);
}

.project-card.is-error .description {
  color: var(--danger);
}

.project-card.is-error {
  min-height: 330px;
}

.project-card.is-error::before {
  background: linear-gradient(180deg, var(--danger), color-mix(in srgb, var(--danger) 12%, transparent));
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
    min-height: 330px;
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
    flex: 1 1 auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .project-card,
  .project-card:hover {
    transform: none;
  }
}

@keyframes copy-pop {
  from {
    opacity: 0;
    transform: translateY(4px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes selected-pulse {
  0%,
  100% {
    outline: 0 solid color-mix(in srgb, #19a974 0%, transparent);
  }

  45% {
    outline: 8px solid color-mix(in srgb, #19a974 15%, transparent);
  }
}
</style>
