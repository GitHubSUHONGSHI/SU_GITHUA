import { ref } from 'vue'
import type { ThemeId, ThemeOption } from '../types/theme'

export const themes: ThemeOption[] = [
  { id: 'light', label: '浅色', description: '白底黑字，留白突出项目内容' },
  { id: 'dark', label: '深色', description: '低亮度浏览环境' },
  { id: 'contrast', label: '高对比', description: '作品集展示强化模式' },
]

export function useTheme() {
  const currentTheme = ref<ThemeId>('light')

  function setTheme(theme: ThemeId) {
    currentTheme.value = theme
  }

  return {
    currentTheme,
    setTheme,
    themes,
  }
}
