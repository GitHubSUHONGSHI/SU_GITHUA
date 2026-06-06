<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  commitTypeLabels,
  commitTypes,
  type CommitTrendPoint,
} from '../../composables/useCommitTrends'
import type { CommitType } from '../../services/github'

const props = defineProps<{
  points: CommitTrendPoint[]
}>()

const activeType = ref<CommitType | null>(null)
const hoveredPoint = ref<{ type: CommitType; point: CommitTrendPoint } | null>(null)

const chartWidth = 760
const chartHeight = 300
const padding = {
  top: 26,
  right: 28,
  bottom: 42,
  left: 42,
}

const typeColors: Record<CommitType, string> = {
  feat: '#19a974',
  fix: '#f05d5e',
  docs: '#3b82f6',
  style: '#f59e0b',
  refactor: '#8b5cf6',
  test: '#14b8a6',
  chore: '#64748b',
  other: '#111827',
}

const visibleTypes = computed(() => (activeType.value ? [activeType.value] : commitTypes))

const maxCount = computed(() => {
  const peak = props.points.reduce(
    (max, point) => Math.max(max, ...commitTypes.map((type) => point.counts[type])),
    0,
  )

  return Math.max(peak, 1)
})

function xFor(index: number) {
  if (props.points.length <= 1) {
    return chartWidth / 2
  }

  const plotWidth = chartWidth - padding.left - padding.right
  return padding.left + (plotWidth * index) / (props.points.length - 1)
}

function yFor(value: number) {
  const plotHeight = chartHeight - padding.top - padding.bottom
  return padding.top + plotHeight - (plotHeight * value) / maxCount.value
}

function linePath(type: CommitType) {
  if (!props.points.length) {
    return ''
  }

  return props.points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${xFor(index)} ${yFor(point.counts[type])}`)
    .join(' ')
}

function gridY(index: number) {
  return padding.top + ((chartHeight - padding.top - padding.bottom) * index) / 4
}
</script>

<template>
  <div class="chart-shell">
    <div class="chart-stage" :class="{ 'has-focus': activeType }">
      <svg
        class="trend-chart"
        :viewBox="`0 0 ${chartWidth} ${chartHeight}`"
        role="img"
        aria-label="最近提交类型动态折线图"
      >
        <defs>
          <linearGradient id="chartSurface" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0.13" />
            <stop offset="100%" stop-color="currentColor" stop-opacity="0.02" />
          </linearGradient>
        </defs>

        <rect class="chart-plane" x="8" y="8" width="744" height="276" rx="8" />

        <g class="grid-lines">
          <line
            v-for="index in 5"
            :key="index"
            :x1="padding.left"
            :x2="chartWidth - padding.right"
            :y1="gridY(index - 1)"
            :y2="gridY(index - 1)"
          />
        </g>

        <g class="x-labels">
          <text v-for="(point, index) in points" :key="point.date" :x="xFor(index)" y="282">
            {{ point.label }}
          </text>
        </g>

        <g class="series">
          <g v-for="type in visibleTypes" :key="type">
            <path
              class="trend-line"
              :d="linePath(type)"
              :style="{ '--line-color': typeColors[type] }"
              pathLength="1"
            />
            <circle
              v-for="(point, index) in points"
              :key="`${type}-${point.date}`"
              class="trend-dot"
              :cx="xFor(index)"
              :cy="yFor(point.counts[type])"
              r="5"
              :style="{ '--line-color': typeColors[type] }"
              tabindex="0"
              @mouseenter="hoveredPoint = { type, point }"
              @mouseleave="hoveredPoint = null"
              @focus="hoveredPoint = { type, point }"
              @blur="hoveredPoint = null"
            />
          </g>
        </g>
      </svg>

      <div v-if="hoveredPoint" class="chart-tooltip" role="status">
        <span>{{ hoveredPoint.point.label }}</span>
        <strong>{{ commitTypeLabels[hoveredPoint.type] }} {{ hoveredPoint.point.counts[hoveredPoint.type] }}</strong>
      </div>
    </div>

    <div class="legend" aria-label="提交类型图例">
      <button
        v-for="type in commitTypes"
        :key="type"
        class="legend-item"
        type="button"
        :class="{ active: activeType === type }"
        :aria-pressed="activeType === type"
        :style="{ '--line-color': typeColors[type] }"
        @click="activeType = activeType === type ? null : type"
      >
        <span class="legend-swatch"></span>
        <span>{{ commitTypeLabels[type] }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.chart-shell {
  min-width: 0;
}

.chart-stage {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 8px;
  background:
    linear-gradient(135deg, color-mix(in srgb, var(--panel) 96%, transparent), transparent),
    repeating-linear-gradient(
      90deg,
      transparent 0 52px,
      color-mix(in srgb, var(--border) 38%, transparent) 53px,
      transparent 54px 104px
    ),
    var(--panel);
  box-shadow: var(--shadow);
  transform: rotateX(3deg) rotateY(-2deg);
  transform-origin: center;
}

.chart-stage::before {
  position: absolute;
  inset: 12px;
  border: 1px solid color-mix(in srgb, var(--accent) 24%, transparent);
  border-radius: 8px;
  content: '';
  pointer-events: none;
  transform: translate3d(10px, -10px, 24px);
}

.trend-chart {
  display: block;
  width: 100%;
  min-height: 280px;
  color: var(--accent);
}

.chart-plane {
  fill: url('#chartSurface');
  stroke: color-mix(in srgb, var(--border) 75%, transparent);
}

.grid-lines line {
  stroke: color-mix(in srgb, var(--border) 72%, transparent);
  stroke-dasharray: 4 8;
}

.x-labels text {
  fill: var(--muted);
  font-size: 13px;
  font-weight: 700;
  text-anchor: middle;
}

.trend-line {
  fill: none;
  stroke: var(--line-color);
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  filter: drop-shadow(0 12px 16px color-mix(in srgb, var(--line-color) 24%, transparent));
  animation: draw-line 900ms ease forwards;
}

.trend-dot {
  fill: var(--panel);
  stroke: var(--line-color);
  stroke-width: 4;
  transition:
    r 180ms ease,
    fill 180ms ease;
}

.trend-dot:hover,
.trend-dot:focus {
  r: 8;
  fill: var(--line-color);
  outline: none;
}

.chart-tooltip {
  position: absolute;
  top: 18px;
  right: 18px;
  display: grid;
  gap: 2px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: color-mix(in srgb, var(--panel) 94%, transparent);
  box-shadow: var(--shadow);
  font-size: 0.82rem;
}

.chart-tooltip span {
  color: var(--muted);
  font-weight: 700;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  min-height: 34px;
  gap: 8px;
  padding: 0 11px;
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 999px;
  background: color-mix(in srgb, var(--panel) 88%, transparent);
  font-size: 0.8rem;
  font-weight: 700;
  transition:
    transform 180ms ease,
    border-color 180ms ease,
    background 180ms ease;
}

.legend-item:hover,
.legend-item.active {
  border-color: var(--line-color);
  background: color-mix(in srgb, var(--line-color) 14%, var(--panel));
  transform: translateY(-2px);
}

.legend-swatch {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--line-color);
}

@keyframes draw-line {
  to {
    stroke-dashoffset: 0;
  }
}

@media (max-width: 760px) {
  .chart-stage {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .trend-line {
    stroke-dashoffset: 0;
    animation: none;
  }
}
</style>
