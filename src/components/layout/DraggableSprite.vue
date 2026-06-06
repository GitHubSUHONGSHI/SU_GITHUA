<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

const STORAGE_KEY = 'project-portal-sprite-position'
const DESKTOP_GAP = 24
const MOBILE_GAP = 16
const MOBILE_QUERY = '(max-width: 680px)'
const MOVE_THRESHOLD = 6

type SavedPosition = {
  x: number
  y: number
}

const position = reactive<SavedPosition>({
  x: typeof window === 'undefined' ? 0 : window.innerWidth - 88 - DESKTOP_GAP,
  y: typeof window === 'undefined' ? 0 : window.innerHeight - 96 - DESKTOP_GAP,
})

const spriteRef = ref<HTMLButtonElement | null>(null)
const isReady = ref(false)
const isDragging = ref(false)
const isCheering = ref(false)
const showBubble = ref(false)
const prefersMobile = ref(false)

let cheerTimer: ReturnType<typeof window.setTimeout> | undefined
let bubbleTimer: ReturnType<typeof window.setTimeout> | undefined
let mediaQuery: MediaQueryList | undefined

const dragState = {
  pointerId: -1,
  startX: 0,
  startY: 0,
  offsetX: 0,
  offsetY: 0,
  moved: false,
}

const spriteStyle = computed(() => ({
  transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
}))

function gap() {
  return prefersMobile.value ? MOBILE_GAP : DESKTOP_GAP
}

function dimensions() {
  const sprite = spriteRef.value

  return {
    width: sprite?.offsetWidth || (prefersMobile.value ? 74 : 88),
    height: sprite?.offsetHeight || (prefersMobile.value ? 82 : 96),
  }
}

function clampPosition(nextX: number, nextY: number) {
  const { width, height } = dimensions()
  const inset = gap()
  const maxX = Math.max(inset, window.innerWidth - width - inset)
  const maxY = Math.max(inset, window.innerHeight - height - inset)

  position.x = Math.min(Math.max(nextX, inset), maxX)
  position.y = Math.min(Math.max(nextY, inset), maxY)
}

function setDefaultPosition() {
  const { width, height } = dimensions()
  const inset = gap()

  clampPosition(window.innerWidth - width - inset, window.innerHeight - height - inset)
}

function restorePosition() {
  try {
    const savedPosition = window.localStorage.getItem(STORAGE_KEY)

    if (!savedPosition) {
      setDefaultPosition()
      return
    }

    const parsed = JSON.parse(savedPosition) as Partial<SavedPosition>

    if (typeof parsed.x !== 'number' || typeof parsed.y !== 'number') {
      setDefaultPosition()
      return
    }

    clampPosition(parsed.x, parsed.y)
  } catch {
    setDefaultPosition()
  }
}

function savePosition() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ x: position.x, y: position.y }))
  } catch {
    // Position persistence is a nicety; dragging should still work if storage is unavailable.
  }
}

function onPointerDown(event: PointerEvent) {
  const sprite = spriteRef.value

  if (!sprite) {
    return
  }

  window.clearTimeout(cheerTimer)
  isCheering.value = false
  isDragging.value = true
  dragState.pointerId = event.pointerId
  dragState.startX = event.clientX
  dragState.startY = event.clientY
  dragState.offsetX = event.clientX - position.x
  dragState.offsetY = event.clientY - position.y
  dragState.moved = false

  sprite.setPointerCapture(event.pointerId)
}

function onPointerMove(event: PointerEvent) {
  if (!isDragging.value || event.pointerId !== dragState.pointerId) {
    return
  }

  const movedX = event.clientX - dragState.startX
  const movedY = event.clientY - dragState.startY

  if (Math.hypot(movedX, movedY) > MOVE_THRESHOLD) {
    dragState.moved = true
  }

  clampPosition(event.clientX - dragState.offsetX, event.clientY - dragState.offsetY)
}

function onPointerUp(event: PointerEvent) {
  if (!isDragging.value || event.pointerId !== dragState.pointerId) {
    return
  }

  if (spriteRef.value?.hasPointerCapture(event.pointerId)) {
    spriteRef.value.releasePointerCapture(event.pointerId)
  }

  isDragging.value = false
  dragState.pointerId = -1
  savePosition()

  if (!dragState.moved) {
    cheer()
  }
}

function cheer() {
  window.clearTimeout(cheerTimer)
  window.clearTimeout(bubbleTimer)
  isCheering.value = true
  showBubble.value = true

  cheerTimer = window.setTimeout(() => {
    isCheering.value = false
  }, 540)

  bubbleTimer = window.setTimeout(() => {
    showBubble.value = false
  }, 1400)
}

function onKeyboardCheer() {
  if (!isDragging.value) {
    cheer()
  }
}

function onResize() {
  clampPosition(position.x, position.y)
}

function onMobilePreferenceChange(event: MediaQueryListEvent) {
  prefersMobile.value = event.matches
  onResize()
}

onMounted(() => {
  mediaQuery = window.matchMedia(MOBILE_QUERY)
  prefersMobile.value = mediaQuery.matches
  mediaQuery.addEventListener('change', onMobilePreferenceChange)

  window.requestAnimationFrame(() => {
    restorePosition()
    isReady.value = true
  })

  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.clearTimeout(cheerTimer)
  window.clearTimeout(bubbleTimer)
  window.removeEventListener('resize', onResize)
  mediaQuery?.removeEventListener('change', onMobilePreferenceChange)
})
</script>

<template>
  <button
    ref="spriteRef"
    class="draggable-sprite"
    :class="{
      'is-ready': isReady,
      'is-dragging': isDragging,
      'is-cheering': isCheering,
    }"
    :style="spriteStyle"
    type="button"
    aria-label="可拖拽像素小精灵"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
    @keydown.enter.prevent="onKeyboardCheer"
    @keydown.space.prevent="onKeyboardCheer"
  >
    <span class="sprite-bubble" :class="{ 'is-visible': showBubble }" aria-hidden="true">Hi</span>
    <span class="sprite-sprout" aria-hidden="true">
      <span class="sprout-shadow"></span>
      <span class="sprout-leg sprout-leg-left"></span>
      <span class="sprout-leg sprout-leg-right"></span>
      <span class="sprout-body"></span>
      <span class="sprout-arm sprout-arm-left"></span>
      <span class="sprout-arm sprout-arm-right"></span>
      <span class="sprout-shell"></span>
      <span class="sprout-screen">
        <span class="sprout-eye sprout-eye-left"></span>
        <span class="sprout-eye sprout-eye-right"></span>
        <span class="sprout-cheek sprout-cheek-left"></span>
        <span class="sprout-cheek sprout-cheek-right"></span>
        <span class="sprout-mouth"></span>
        <span class="sprout-shine"></span>
      </span>
      <span class="sprout-stem"></span>
      <span class="sprout-leaf sprout-leaf-left"></span>
      <span class="sprout-leaf sprout-leaf-right"></span>
    </span>
  </button>
</template>

<style scoped>
.draggable-sprite {
  --sprite-scale: 1;
  --sprite-ink: #4a3b24;
  --sprite-outline: #2f2a1f;
  --sprite-shell: #d8c986;
  --sprite-shell-dark: #9f8d4c;
  --sprite-screen: #ffe9bf;
  --sprite-screen-shadow: #c99f67;
  --sprite-green: #94bd3f;
  --sprite-green-dark: #536f2c;
  --sprite-cheek: #ff8a70;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 30;
  width: 88px;
  height: 96px;
  padding: 0;
  color: var(--text);
  border: 0;
  background: transparent;
  opacity: 1;
  overflow: visible;
  touch-action: none;
  user-select: none;
  transition:
    opacity 180ms ease,
    filter 180ms ease;
}

.app-shell[data-theme='dark'] .draggable-sprite {
  --sprite-ink: #3b301f;
  --sprite-outline: #f4e5b9;
  --sprite-shell: #cdb76d;
  --sprite-shell-dark: #806b36;
  --sprite-screen: #fff0ca;
  --sprite-screen-shadow: #b98555;
  --sprite-green: #9fca46;
  --sprite-green-dark: #607b2f;
  --sprite-cheek: #ff927b;
}

.app-shell[data-theme='contrast'] .draggable-sprite {
  --sprite-outline: #050505;
  --sprite-shell: #fff27b;
  --sprite-shell-dark: #050505;
  --sprite-screen: #fffef2;
  --sprite-screen-shadow: #050505;
  --sprite-green: #5dcc00;
  --sprite-green-dark: #050505;
  --sprite-cheek: #ff4b4b;
}

.draggable-sprite:hover,
.draggable-sprite:focus-visible {
  filter: drop-shadow(0 14px 24px color-mix(in srgb, var(--accent) 18%, transparent));
}

.draggable-sprite.is-dragging {
  cursor: grabbing;
  filter: drop-shadow(0 18px 28px color-mix(in srgb, var(--accent) 24%, transparent));
}

.sprite-sprout {
  position: absolute;
  right: 7px;
  bottom: 5px;
  display: block;
  width: 74px;
  height: 88px;
  image-rendering: pixelated;
  overflow: visible;
  animation: sprout-float 2.2s steps(2, end) infinite;
}

.sprite-sprout *,
.sprite-sprout *::before,
.sprite-sprout *::after {
  image-rendering: pixelated;
}

.sprout-shadow,
.sprout-leg,
.sprout-body,
.sprout-arm,
.sprout-shell,
.sprout-screen,
.sprout-stem,
.sprout-leaf,
.sprout-eye,
.sprout-cheek,
.sprout-mouth,
.sprout-shine {
  position: absolute;
  display: block;
}

.sprout-shadow {
  right: 11px;
  bottom: 0;
  width: 42px;
  height: 6px;
  background: color-mix(in srgb, var(--accent) 20%, transparent);
  border-radius: 999px;
  filter: blur(0.2px);
  animation: sprout-shadow 2.2s ease-in-out infinite;
}

.sprout-leg {
  bottom: 8px;
  width: 10px;
  height: 11px;
  background: var(--sprite-shell-dark);
  border: 3px solid var(--sprite-outline);
  border-radius: 3px 3px 7px 7px;
}

.sprout-leg-left {
  left: 27px;
}

.sprout-leg-right {
  right: 25px;
}

.sprout-body {
  left: 22px;
  bottom: 12px;
  width: 30px;
  height: 28px;
  background:
    linear-gradient(var(--sprite-green), var(--sprite-green)) 8px 9px / 8px 8px no-repeat,
    linear-gradient(var(--sprite-screen), var(--sprite-screen)) 16px 7px / 6px 10px no-repeat,
    var(--sprite-shell-dark);
  border: 4px solid var(--sprite-outline);
  border-radius: 13px 13px 15px 15px;
  box-shadow:
    inset -5px -5px 0 color-mix(in srgb, var(--sprite-outline) 18%, transparent),
    4px 4px 0 color-mix(in srgb, var(--sprite-outline) 22%, transparent);
}

.sprout-body::after {
  position: absolute;
  left: 10px;
  bottom: 3px;
  width: 6px;
  height: 6px;
  background: var(--sprite-screen);
  content: '';
}

.sprout-arm {
  bottom: 31px;
  width: 9px;
  height: 13px;
  background: var(--sprite-shell-dark);
  border: 3px solid var(--sprite-outline);
  border-radius: 8px;
}

.sprout-arm-left {
  left: 15px;
  animation: sprout-arm-left 2.2s ease-in-out infinite;
}

.sprout-arm-right {
  right: 14px;
  animation: sprout-arm-right 2.2s ease-in-out infinite;
}

.sprout-shell {
  left: 13px;
  top: 25px;
  width: 48px;
  height: 40px;
  background:
    linear-gradient(var(--sprite-shell), var(--sprite-shell)) 4px 0 / 40px 4px no-repeat,
    linear-gradient(var(--sprite-shell), var(--sprite-shell)) 0 4px / 48px 32px no-repeat,
    linear-gradient(var(--sprite-shell-dark), var(--sprite-shell-dark)) 6px 34px / 36px 6px no-repeat;
  border: 4px solid var(--sprite-outline);
  border-radius: 12px 12px 13px 13px;
  box-shadow:
    inset -5px -5px 0 color-mix(in srgb, var(--sprite-shell-dark) 72%, transparent),
    4px 4px 0 color-mix(in srgb, var(--sprite-outline) 20%, transparent);
}

.sprout-shell::before,
.sprout-shell::after {
  position: absolute;
  top: 10px;
  width: 8px;
  height: 10px;
  background: var(--sprite-shell-dark);
  border: 3px solid var(--sprite-outline);
  border-radius: 7px;
  content: '';
}

.sprout-shell::before {
  left: -10px;
}

.sprout-shell::after {
  right: -10px;
}

.sprout-screen {
  left: 19px;
  top: 32px;
  width: 36px;
  height: 25px;
  background: var(--sprite-screen);
  border: 3px solid var(--sprite-outline);
  border-radius: 9px;
  box-shadow: inset -3px -3px 0 var(--sprite-screen-shadow);
}

.sprout-eye {
  top: 9px;
  width: 5px;
  height: 6px;
  background: #29415a;
  border-radius: 2px;
  animation: sprout-blink 5.2s steps(1, end) infinite;
}

.sprout-eye-left {
  left: 8px;
}

.sprout-eye-right {
  right: 8px;
}

.sprout-cheek {
  bottom: 4px;
  width: 5px;
  height: 5px;
  background: var(--sprite-cheek);
  border-radius: 50%;
  opacity: 0.9;
}

.sprout-cheek-left {
  left: -9px;
}

.sprout-cheek-right {
  right: -9px;
}

.sprout-mouth {
  left: 15px;
  bottom: 5px;
  width: 6px;
  height: 3px;
  border-bottom: 2px solid color-mix(in srgb, var(--sprite-outline) 70%, #29415a);
  border-radius: 0 0 999px 999px;
}

.sprout-shine {
  left: 6px;
  top: 4px;
  width: 8px;
  height: 5px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 999px;
}

.sprout-stem {
  left: 35px;
  top: 13px;
  width: 7px;
  height: 19px;
  background: var(--sprite-ink);
  border-radius: 999px;
  transform: rotate(9deg);
  transform-origin: 50% 100%;
}

.sprout-stem::before {
  position: absolute;
  left: -4px;
  top: 3px;
  width: 7px;
  height: 7px;
  background: var(--sprite-ink);
  border-radius: 50%;
  content: '';
}

.sprout-leaf {
  top: 6px;
  width: 22px;
  height: 13px;
  background: var(--sprite-green);
  border: 3px solid var(--sprite-green-dark);
  border-radius: 80% 35% 75% 35%;
  box-shadow:
    inset -4px -3px 0 color-mix(in srgb, var(--sprite-green-dark) 34%, transparent),
    3px 3px 0 color-mix(in srgb, var(--sprite-outline) 18%, transparent);
  transform-origin: 90% 80%;
  animation: sprout-leaf-sway-left 2.1s ease-in-out infinite;
}

.sprout-leaf-left {
  left: 13px;
  transform: rotate(-20deg);
}

.sprout-leaf-right {
  right: 12px;
  top: 1px;
  width: 24px;
  transform: rotate(-24deg) scaleX(-1);
  transform-origin: 12% 80%;
  animation-name: sprout-leaf-sway-right;
  animation-delay: 120ms;
}

.sprite-bubble {
  position: absolute;
  right: 56px;
  bottom: 69px;
  min-width: 36px;
  padding: 5px 8px 6px;
  color: var(--accent-text);
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  border: 2px solid var(--accent);
  background: var(--accent);
  box-shadow: 4px 4px 0 color-mix(in srgb, var(--accent) 32%, transparent);
  opacity: 0;
  transform: translateY(6px) scale(0.92);
  transition:
    opacity 160ms ease,
    transform 160ms ease;
  pointer-events: none;
}

.sprite-bubble::after {
  position: absolute;
  right: 8px;
  bottom: -8px;
  width: 8px;
  height: 8px;
  background: var(--accent);
  content: '';
}

.sprite-bubble.is-visible {
  opacity: 1;
  transform: translateY(0) scale(1);
}

.draggable-sprite.is-dragging .sprite-sprout {
  animation: none;
  transform: scale(calc(var(--sprite-scale) * 1.04));
}

.draggable-sprite.is-dragging .sprout-leaf,
.draggable-sprite.is-dragging .sprout-arm,
.draggable-sprite.is-dragging .sprout-shadow {
  animation-play-state: paused;
}

.draggable-sprite.is-cheering .sprite-sprout {
  animation: sprout-hop 540ms steps(3, end);
}

.draggable-sprite.is-cheering .sprout-eye {
  height: 3px;
  transform: translateY(2px);
  animation: none;
}

.draggable-sprite.is-cheering .sprout-leaf-left {
  animation: sprout-leaf-pop-left 540ms steps(3, end);
}

.draggable-sprite.is-cheering .sprout-leaf-right {
  animation: sprout-leaf-pop-right 540ms steps(3, end);
}

@keyframes sprout-float {
  0%,
  100% {
    transform: translateY(0) scale(var(--sprite-scale));
  }

  50% {
    transform: translateY(-4px) scale(var(--sprite-scale));
  }
}

@keyframes sprout-arm-left {
  0%,
  100% {
    transform: rotate(-16deg) translateY(0);
  }

  50% {
    transform: rotate(-4deg) translateY(2px);
  }
}

@keyframes sprout-arm-right {
  0%,
  100% {
    transform: rotate(16deg) translateY(0);
  }

  50% {
    transform: rotate(4deg) translateY(2px);
  }
}

@keyframes sprout-shadow {
  0%,
  100% {
    transform: scaleX(1);
  }

  50% {
    transform: scaleX(0.78);
  }
}

@keyframes sprout-leaf-sway-left {
  0%,
  100% {
    transform: rotate(-20deg) translate(0, 0);
  }

  50% {
    transform: rotate(-28deg) translate(1px, -2px);
  }
}

@keyframes sprout-leaf-sway-right {
  0%,
  100% {
    transform: rotate(-24deg) scaleX(-1) translate(0, 0);
  }

  50% {
    transform: rotate(-14deg) scaleX(-1) translate(-1px, -2px);
  }
}

@keyframes sprout-hop {
  0%,
  100% {
    transform: translateY(0) scale(var(--sprite-scale));
  }

  42% {
    transform: translateY(-10px) scale(calc(var(--sprite-scale) * 1.04));
  }

  72% {
    transform: translateY(2px) scale(calc(var(--sprite-scale) * 0.98));
  }
}

@keyframes sprout-leaf-pop-left {
  0%,
  100% {
    transform: rotate(-20deg);
  }

  50% {
    transform: translateY(-5px) rotate(-34deg);
  }
}

@keyframes sprout-leaf-pop-right {
  0%,
  100% {
    transform: rotate(-24deg) scaleX(-1);
  }

  50% {
    transform: translateY(-5px) rotate(-8deg) scaleX(-1);
  }
}

@keyframes sprout-blink {
  0%,
  88%,
  100% {
    height: 6px;
    transform: translateY(0);
  }

  92% {
    height: 3px;
    transform: translateY(2px);
  }
}

@media (max-width: 680px) {
  .draggable-sprite {
    --sprite-scale: 0.84;
    width: 74px;
    height: 82px;
  }

  .sprite-sprout {
    right: 0;
    bottom: -1px;
    transform-origin: bottom right;
  }

  .sprite-bubble {
    right: 46px;
    bottom: 58px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sprite-sprout,
  .draggable-sprite.is-cheering .sprite-sprout,
  .sprout-leaf,
  .sprout-arm,
  .sprout-shadow,
  .sprout-eye,
  .draggable-sprite.is-cheering .sprout-leaf-left,
  .draggable-sprite.is-cheering .sprout-leaf-right {
    animation: none;
  }

  .sprite-bubble {
    transition: none;
  }
}
</style>
