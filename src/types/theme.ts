export type ThemeId = 'light' | 'dark' | 'contrast'

export interface ThemeOption {
  id: ThemeId
  label: string
  description: string
}
