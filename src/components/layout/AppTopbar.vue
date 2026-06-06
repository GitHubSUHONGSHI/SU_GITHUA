<script setup lang="ts">
import { GitBranch, Moon, Palette, Sun } from '@lucide/vue'
import type { ThemeId, ThemeOption } from '../../types/theme'

defineProps<{
  currentTheme: ThemeId
  themes: ThemeOption[]
}>()

const emit = defineEmits<{
  themeChange: [theme: ThemeId]
}>()
</script>

<template>
  <nav class="topbar" aria-label="门户状态">
    <a class="brand-mark" href="/" aria-label="GitHub 项目预览门户首页">
      <GitBranch :size="22" aria-hidden="true" />
      <span>Project Portal</span>
    </a>

    <div class="theme-switcher" role="group" aria-label="切换网站主题">
      <button
        v-for="theme in themes"
        :key="theme.id"
        class="theme-button"
        type="button"
        :aria-pressed="currentTheme === theme.id"
        :title="theme.description"
        @click="emit('themeChange', theme.id)"
      >
        <Sun v-if="theme.id === 'light'" :size="16" aria-hidden="true" />
        <Moon v-else-if="theme.id === 'dark'" :size="16" aria-hidden="true" />
        <Palette v-else :size="16" aria-hidden="true" />
        <span>{{ theme.label }}</span>
      </button>
    </div>
  </nav>
</template>

<style scoped>
.topbar,
.theme-switcher {
  display: flex;
}

.topbar {
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 78px;
}

.brand-mark,
.theme-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.brand-mark {
  gap: 10px;
  min-height: 42px;
  color: var(--text);
  font-weight: 700;
}

.theme-switcher {
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.theme-button {
  min-height: 42px;
  gap: 8px;
  padding: 0 14px;
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 999px;
  background: color-mix(in srgb, var(--panel) 88%, transparent);
  transition:
    transform 180ms ease,
    background 180ms ease,
    color 180ms ease,
    border-color 180ms ease;
}

.theme-button[aria-pressed='true'] {
  color: var(--accent-text);
  background: var(--accent);
  border-color: var(--accent);
}

.theme-button:hover {
  transform: translateY(-2px);
}

@media (max-width: 680px) {
  .topbar {
    align-items: stretch;
    flex-direction: column;
    margin-bottom: 48px;
  }

  .theme-switcher {
    justify-content: flex-start;
  }

  .theme-button {
    flex: 1 1 30%;
    padding: 0 10px;
  }
}
</style>
