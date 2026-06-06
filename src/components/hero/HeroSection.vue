<script setup lang="ts">
import { GitCommitHorizontal, LoaderCircle, RefreshCw } from '@lucide/vue'

defineProps<{
  isLoading: boolean
  repositoryCount: number
  successfulCount: number
  totalCommits: number
}>()

defineEmits<{
  refresh: []
}>()
</script>

<template>
  <header class="hero" aria-labelledby="page-title">
    <slot name="topbar"></slot>

    <div class="hero-grid">
      <div class="hero-copy">
        <div class="profile-row">
          <img
            class="profile-avatar"
            src="https://github.com/GitHubSUHONGSHI.png"
            alt="GitHubSUHONGSHI 的 GitHub 头像"
            width="88"
            height="88"
          />
          <div>
            <p class="profile-label">AIJack Creator</p>
            <p class="profile-name">GitHubSUHONGSHI</p>
          </div>
        </div>
        <p class="eyebrow">GitHubSUHONGSHI / curated repositories</p>
        <h1 id="page-title">欢迎进入 AIJack 网站</h1>
        <p class="hero-summary">
          集中展示公开仓库的项目状态、技术标签、提交节奏和访问入口，用真实 GitHub 数据构成一个会呼吸的作品集门户。
        </p>
      </div>

      <aside class="hero-stat" aria-label="项目加载概况">
        <div class="stat-card">
          <span class="stat-value">{{ successfulCount }}/{{ repositoryCount }}</span>
          <span class="stat-label">Repositories Ready</span>
          <button class="refresh-button" type="button" :disabled="isLoading" @click="$emit('refresh')">
            <LoaderCircle v-if="isLoading" class="spin" :size="16" aria-hidden="true" />
            <RefreshCw v-else :size="16" aria-hidden="true" />
            <span>{{ isLoading ? '加载中' : '刷新' }}</span>
          </button>
        </div>

        <div class="commit-orbit" aria-hidden="true">
          <div class="orbit-row">
            <GitCommitHorizontal :size="18" />
            <span>commit feed</span>
            <strong>{{ totalCommits }}</strong>
          </div>
          <div class="orbit-line orbit-line-one"></div>
          <div class="orbit-line orbit-line-two"></div>
          <div class="orbit-line orbit-line-three"></div>
        </div>
      </aside>
    </div>
  </header>
</template>

<style scoped>
.hero {
  position: relative;
  z-index: 1;
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
  padding: 26px 0 58px;
  perspective: 1200px;
}

.hero-grid,
.profile-row {
  display: flex;
}

.hero-grid {
  align-items: flex-end;
  justify-content: space-between;
  gap: 42px;
}

.hero-copy {
  max-width: 820px;
}

.profile-row {
  align-items: center;
  gap: 16px;
  margin-bottom: 34px;
}

.profile-avatar {
  width: 88px;
  height: 88px;
  flex: 0 0 auto;
  border: 3px solid var(--accent);
  border-radius: 50%;
  background: var(--panel);
  box-shadow: var(--shadow);
  object-fit: cover;
}

.profile-label,
.profile-name {
  margin: 0;
}

.profile-label {
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
}

.profile-name {
  margin-top: 4px;
  font-family: 'Archivo', sans-serif;
  font-size: 1.35rem;
  font-weight: 700;
}

.eyebrow {
  margin: 0 0 14px;
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
}

h1 {
  max-width: 850px;
  margin: 0;
  font-family: 'Archivo', 'Arial Black', sans-serif;
  font-size: clamp(3.2rem, 12vw, 8.8rem);
  font-weight: 700;
  line-height: 0.88;
  letter-spacing: 0;
  overflow-wrap: anywhere;
}

.hero-summary {
  max-width: 680px;
  margin: 26px 0 0;
  color: var(--muted);
  font-size: clamp(1rem, 2vw, 1.28rem);
  line-height: 1.75;
  overflow-wrap: anywhere;
}

.hero-stat {
  position: relative;
  min-width: min(100%, 284px);
  transform-style: preserve-3d;
}

.stat-card {
  position: relative;
  z-index: 2;
  padding: 22px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: color-mix(in srgb, var(--panel) 90%, transparent);
  box-shadow: var(--shadow);
  transform: rotateY(-8deg) rotateX(4deg);
  transition: transform 240ms ease;
}

.hero-stat:hover .stat-card {
  transform: rotateY(-4deg) rotateX(2deg) translateY(-4px);
}

.stat-value {
  display: block;
  font-family: 'Archivo', sans-serif;
  font-size: 3rem;
  font-weight: 700;
  line-height: 1;
}

.stat-label {
  display: block;
  margin: 8px 0 18px;
  color: var(--muted);
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
}

.refresh-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 42px;
  gap: 8px;
  padding: 0 16px;
  color: var(--accent-text);
  border: 1px solid var(--accent);
  border-radius: 999px;
  background: var(--accent);
  transition:
    transform 180ms ease,
    background 180ms ease,
    color 180ms ease,
    border-color 180ms ease;
}

.refresh-button:hover {
  transform: translateY(-2px);
}

.commit-orbit {
  position: absolute;
  right: -24px;
  bottom: -72px;
  z-index: 1;
  width: 220px;
  min-height: 138px;
  padding: 16px;
  border: 1px solid color-mix(in srgb, var(--accent) 42%, var(--border));
  border-radius: 8px;
  background: color-mix(in srgb, var(--panel) 62%, transparent);
  box-shadow: var(--shadow);
  transform: translateZ(-40px) rotateY(-20deg) rotateX(12deg);
}

.orbit-row {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--muted);
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: uppercase;
}

.orbit-row strong {
  margin-left: auto;
  color: var(--text);
}

.orbit-line {
  position: absolute;
  left: 18px;
  right: 18px;
  height: 2px;
  background: var(--accent);
  transform-origin: left;
  animation: orbit-pulse 2.6s ease-in-out infinite alternate;
}

.orbit-line-one {
  top: 58px;
  width: 66%;
}

.orbit-line-two {
  top: 86px;
  width: 84%;
  animation-delay: 220ms;
}

.orbit-line-three {
  top: 114px;
  width: 48%;
  animation-delay: 420ms;
}

.spin {
  animation: spin 900ms linear infinite;
}

@keyframes orbit-pulse {
  from {
    opacity: 0.38;
    transform: scaleX(0.54);
  }
  to {
    opacity: 1;
    transform: scaleX(1);
  }
}

@media (max-width: 980px) {
  .hero-grid {
    align-items: stretch;
    flex-direction: column;
  }

  .hero-stat {
    max-width: 360px;
  }
}

@media (max-width: 680px) {
  .hero {
    width: min(100% - 22px, 1180px);
    padding-top: 16px;
  }

  .profile-row {
    gap: 12px;
    margin-bottom: 28px;
  }

  .profile-avatar {
    width: 68px;
    height: 68px;
  }

  .stat-card {
    transform: none;
  }

  .commit-orbit {
    position: relative;
    right: auto;
    bottom: auto;
    width: 100%;
    margin-top: 12px;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .orbit-line {
    animation: none;
    transform: none;
  }
}
</style>
