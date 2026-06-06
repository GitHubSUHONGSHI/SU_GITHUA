<script setup lang="ts">
import AmbientBackground from './components/layout/AmbientBackground.vue'
import DraggableSprite from './components/layout/DraggableSprite.vue'
import { useTheme } from './composables/useTheme'
import HomePage from './pages/HomePage.vue'

const { currentTheme, setTheme, themes } = useTheme()
</script>

<template>
  <div class="app-shell" :data-theme="currentTheme">
    <AmbientBackground />
    <HomePage :current-theme="currentTheme" :themes="themes" @theme-change="setTheme" />
    <DraggableSprite />
  </div>
</template>
