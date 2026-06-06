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
const visibleTypeSet = computed(() => new Set(visibleTypes.value))
const totalCount = computed(() => props.points.reduce((sum, point) => sum + point.total, 0))
const peakPoint = computed(() =>
  props.points.reduce<CommitTrendPoint | null>(
    (peak, point) => (!peak || point.total > peak.total ? point : peak),
    null,
  ),
)
const dominantType = computed(() =>
  commitTypes.reduce(
    (winner, type) => {
      const value = props.points.reduce((sum, point) => sum + point.counts[type], 0)
      return value > winner.value ? { type, value } : winner
    },
    { type: 'other' as CommitType, value: -1 },
  ),
)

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

function coordinatesFor(type: CommitType) {
  return props.points.map((point, index) => ({
    x: xFor(index),
    y: yFor(point.counts[type]),
  }))
}

function linePath(type: CommitType) {
  const points = coordinatesFor(type)

  if (!points.length) {
    return ''
  }

  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`
  }

  const commands = [`M ${points[0].x} ${points[0].y}`]

  points.slice(1).forEach((point, index) => {
    const previous = points[index]
    const beforePrevious = points[index - 1] ?? previous
    const next = points[index + 2] ?? point
    const tension = 0.18
    const controlOneX = previous.x + (point.x - beforePrevious.x) * tension
    const controlOneY = previous.y + (point.y - beforePrevious.y) * tension
    const controlTwoX = point.x - (next.x - previous.x) * tension
    const controlTwoY = point.y - (next.y - previous.y) * tension

    commands.push(
      `C ${controlOneX} ${controlOneY}, ${controlTwoX} ${controlTwoY}, ${point.x} ${point.y}`,
    )
  })

  return commands.join(' ')
}

function areaPath(type: CommitType) {
  const points = coordinatesFor(type)

  if (!points.length) {
    return ''
  }

  const baseline = chartHeight - padding.bottom
  return `${linePath(type)} L ${points.at(-1)!.x} ${baseline} L ${points[0].x} ${baseline} Z`
}

function gridY(index: number) {
  return padding.top + ((chartHeight - padding.top - padding.bottom) * index) / 4
}

function gridX(index: number) {
  return xFor(index)
}

function seriesStyle(type: CommitType, index: number) {
  return {
    '--line-color': typeColors[type],
    '--series-delay': `${index * 90}ms`,
  }
}

function commitHash(index: number) {
  return `${props.points[index]?.date.replaceAll('-', '').slice(2) ?? '000000'}${index + 1}`.slice(0, 7)
}
</script>

<template>
  <div class="chart-shell">
    <div class="chart-console" aria-label="Git 提交趋势摘要">
      <div class="console-window">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <div class="console-branch">
        <span class="branch-mark"></span>
        <strong>main</strong>
        <span>{{ points.length }} commits</span>
      </div>
      <div class="console-diff">
        <span>+{{ totalCount }}</span>
        <span>peak {{ peakPoint?.label ?? '--' }}</span>
        <span>{{ commitTypeLabels[dominantType.type] }}</span>
      </div>
    </div>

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
          <linearGradient
            v-for="type in commitTypes"
            :id="`area-${type}`"
            :key="`area-${type}`"
            x1="0"
            x2="0"
            y1="0"
            y2="1"
          >
            <stop offset="0%" :stop-color="typeColors[type]" stop-opacity="0.24" />
            <stop offset="62%" :stop-color="typeColors[type]" stop-opacity="0.07" />
            <stop offset="100%" :stop-color="typeColors[type]" stop-opacity="0" />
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

        <g class="commit-lanes">
          <line
            v-for="(point, index) in points"
            :key="`lane-${point.date}`"
            :x1="gridX(index)"
            :x2="gridX(index)"
            :y1="padding.top"
            :y2="chartHeight - padding.bottom"
          />
        </g>

        <g class="x-labels">
          <text v-for="(point, index) in points" :key="point.date" :x="xFor(index)" y="282">
            {{ point.label }}
          </text>
        </g>

        <g class="commit-hashes">
          <text v-for="(point, index) in points" :key="`hash-${point.date}`" :x="xFor(index)" y="247">
            {{ commitHash(index) }}
          </text>
        </g>

        <g class="series">
          <g
            v-for="(type, typeIndex) in commitTypes"
            :key="type"
            class="series-track"
            :class="{ 'is-muted': !visibleTypeSet.has(type) }"
            :style="seriesStyle(type, typeIndex)"
          >
            <path class="trend-area" :d="areaPath(type)" :fill="`url(#area-${type})`" pathLength="1" />
            <path class="trend-glow" :d="linePath(type)" pathLength="1" />
            <path
              :id="`trend-path-${type}`"
              class="trend-line"
              :d="linePath(type)"
              pathLength="1"
            />
            <circle class="trend-runner" r="4">
              <animateMotion dur="4.2s" repeatCount="indefinite" rotate="auto">
                <mpath :href="`#trend-path-${type}`" />
              </animateMotion>
            </circle>
            <circle
              v-for="(point, index) in points"
              :key="`${type}-${point.date}`"
              class="trend-dot"
              :cx="xFor(index)"
              :cy="yFor(point.counts[type])"
              r="5"
              :style="{ '--dot-delay': `${420 + typeIndex * 70 + index * 35}ms` }"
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
  padding: 10px;
  border: 1px solid color-mix(in srgb, var(--border) 82%, transparent);
  border-radius: 8px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--panel) 98%, transparent), color-mix(in srgb, var(--panel-strong) 54%, transparent)),
    var(--panel);
  box-shadow: var(--shadow);
}

.chart-console {
  display: grid;
  align-items: center;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 12px;
  min-height: 42px;
  padding: 0 12px;
  border: 1px solid color-mix(in srgb, var(--border) 74%, transparent);
  border-bottom: 0;
  border-radius: 8px 8px 0 0;
  background:
    linear-gradient(90deg, color-mix(in srgb, #19a974 8%, transparent), transparent 38%),
    color-mix(in srgb, var(--panel-strong) 82%, var(--panel));
}

.console-window,
.console-branch,
.console-diff {
  display: inline-flex;
  align-items: center;
  min-width: 0;
}

.console-window {
  gap: 6px;
}

.console-window span {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #f05d5e;
  box-shadow: 15px 0 0 #f59e0b, 30px 0 0 #19a974;
}

.console-window span:not(:first-child) {
  display: none;
}

.console-branch {
  gap: 8px;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0;
}

.console-branch strong {
  color: var(--text);
}

.console-branch span:last-child {
  min-width: 0;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.branch-mark {
  position: relative;
  width: 28px;
  height: 16px;
}

.branch-mark::before,
.branch-mark::after {
  position: absolute;
  content: '';
}

.branch-mark::before {
  top: 7px;
  left: 4px;
  width: 20px;
  height: 2px;
  background: #19a974;
}

.branch-mark::after {
  top: 3px;
  left: 0;
  width: 8px;
  height: 8px;
  border: 2px solid #19a974;
  border-radius: 50%;
  background: var(--panel);
  box-shadow: 20px 0 0 -2px var(--panel), 20px 0 0 0 #19a974;
}

.console-diff {
  gap: 8px;
  justify-content: flex-end;
}

.console-diff span {
  padding: 4px 8px;
  border: 1px solid color-mix(in srgb, var(--border) 64%, transparent);
  border-radius: 999px;
  color: var(--muted);
  background: color-mix(in srgb, var(--panel) 76%, transparent);
  font-size: 0.72rem;
  font-weight: 800;
  white-space: nowrap;
}

.console-diff span:first-child {
  color: #107a4f;
  border-color: color-mix(in srgb, #19a974 44%, var(--border));
  background: color-mix(in srgb, #19a974 13%, var(--panel));
}

.chart-stage {
  position: relative;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--border) 78%, transparent);
  border-radius: 0 0 8px 8px;
  background:
    radial-gradient(circle at 12% 22%, color-mix(in srgb, #19a974 10%, transparent), transparent 24%),
    linear-gradient(135deg, color-mix(in srgb, var(--panel) 98%, transparent), transparent),
    repeating-linear-gradient(
      90deg,
      transparent 0 68px,
      color-mix(in srgb, var(--border) 30%, transparent) 69px,
      transparent 70px 136px
    ),
    var(--panel);
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 72%, transparent);
  transform: none;
  transform-origin: center;
}

.chart-stage::before {
  position: absolute;
  inset: 0 auto 0 28px;
  width: 3px;
  background:
    linear-gradient(#19a974, #19a974) 0 16% / 100% 34% no-repeat,
    linear-gradient(#3b82f6, #3b82f6) 0 60% / 100% 24% no-repeat,
    color-mix(in srgb, var(--border) 64%, transparent);
  content: '';
  pointer-events: none;
}

.chart-stage::after {
  position: absolute;
  inset: 14px 14px auto auto;
  width: 84px;
  height: 20px;
  border: 1px solid color-mix(in srgb, #19a974 42%, var(--border));
  border-radius: 999px;
  background: color-mix(in srgb, #19a974 11%, var(--panel));
  color: #107a4f;
  content: 'git log --stat';
  font-size: 0.64rem;
  font-weight: 900;
  line-height: 19px;
  text-align: center;
  pointer-events: none;
}

.trend-chart {
  display: block;
  width: 100%;
  min-height: 280px;
  color: var(--accent);
}

.series-track {
  opacity: 1;
  transition: opacity 220ms ease;
}

.series-track.is-muted {
  opacity: 0;
  pointer-events: none;
}

.chart-plane {
  fill: url('#chartSurface');
  stroke: color-mix(in srgb, var(--border) 62%, transparent);
}

.grid-lines line {
  stroke: color-mix(in srgb, var(--border) 48%, transparent);
  stroke-dasharray: 4 8;
}

.commit-lanes line {
  stroke: color-mix(in srgb, var(--border) 42%, transparent);
  stroke-width: 1;
}

.x-labels text {
  fill: var(--muted);
  font-size: 12px;
  font-weight: 800;
  text-anchor: middle;
}

.commit-hashes text {
  fill: color-mix(in srgb, var(--muted) 74%, transparent);
  font-family: 'Archivo', 'Arial Black', sans-serif;
  font-size: 9px;
  font-weight: 700;
  text-anchor: middle;
  text-transform: uppercase;
}

.trend-area {
  opacity: 0;
  stroke: none;
  transform-origin: center bottom;
  animation: raise-area 960ms cubic-bezier(0.2, 0.72, 0.18, 1) forwards;
  animation-delay: var(--series-delay);
}

.trend-glow,
.trend-line {
  fill: none;
  stroke: var(--line-color);
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw-line 1160ms cubic-bezier(0.2, 0.78, 0.16, 1) forwards;
  animation-delay: var(--series-delay);
}

.trend-glow {
  stroke-width: 12;
  stroke-opacity: 0.1;
  filter: blur(3px);
}

.trend-line {
  stroke-width: 3.2;
  filter:
    drop-shadow(0 8px 12px color-mix(in srgb, var(--line-color) 18%, transparent))
    drop-shadow(0 1px 3px color-mix(in srgb, var(--line-color) 18%, transparent));
}

.trend-runner {
  fill: var(--line-color);
  opacity: 0;
  filter: drop-shadow(0 0 10px color-mix(in srgb, var(--line-color) 70%, transparent));
  animation: runner-appear 500ms ease forwards;
  animation-delay: calc(var(--series-delay) + 900ms);
}

.trend-dot {
  fill: color-mix(in srgb, var(--panel) 88%, white);
  stroke: var(--line-color);
  stroke-width: 3;
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: dot-rise 520ms cubic-bezier(0.2, 0.78, 0.18, 1.18) forwards;
  animation-delay: var(--dot-delay);
  transition:
    r 180ms ease,
    fill 180ms ease,
    stroke-width 180ms ease;
}

.trend-dot:hover,
.trend-dot:focus {
  r: 8;
  fill: var(--line-color);
  stroke-width: 2;
  outline: none;
}

.chart-tooltip {
  position: absolute;
  top: 46px;
  right: 16px;
  display: grid;
  gap: 2px;
  padding: 9px 11px;
  border: 1px solid color-mix(in srgb, var(--border) 78%, transparent);
  border-radius: 8px;
  background: color-mix(in srgb, var(--panel) 96%, transparent);
  box-shadow: 0 14px 34px rgba(15, 23, 42, 0.13);
  font-size: 0.82rem;
  backdrop-filter: blur(14px);
}

.chart-tooltip span {
  color: var(--muted);
  font-weight: 700;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  gap: 8px;
  padding: 0 10px;
  color: var(--text);
  border: 1px solid color-mix(in srgb, var(--border) 84%, transparent);
  border-radius: 8px;
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--line-color) 8%, transparent), transparent 70%),
    color-mix(in srgb, var(--panel) 88%, transparent);
  font-size: 0.78rem;
  font-weight: 800;
  transition:
    transform 180ms ease,
    border-color 180ms ease,
    background 180ms ease;
}

.legend-item:hover,
.legend-item.active {
  border-color: var(--line-color);
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--line-color) 17%, transparent), transparent 82%),
    color-mix(in srgb, var(--panel) 92%, transparent);
  transform: translateY(-1px);
}

.legend-swatch {
  position: relative;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--line-color);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--line-color) 13%, transparent);
}

.legend-swatch::after {
  position: absolute;
  top: 5px;
  left: 10px;
  width: 14px;
  height: 2px;
  background: color-mix(in srgb, var(--line-color) 62%, transparent);
  content: '';
}

@keyframes draw-line {
  to {
    stroke-dashoffset: 0;
  }
}

@keyframes raise-area {
  from {
    opacity: 0;
    transform: scaleY(0.72);
  }

  to {
    opacity: 1;
    transform: scaleY(1);
  }
}

@keyframes dot-rise {
  from {
    opacity: 0;
    transform: scale(0.36);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes runner-appear {
  to {
    opacity: 0.86;
  }
}

@media (max-width: 760px) {
  .chart-shell {
    padding: 8px;
  }

  .chart-console {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .console-diff {
    grid-column: 1 / -1;
    justify-content: flex-start;
    padding-bottom: 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .trend-line {
    stroke-dashoffset: 0;
    animation: none;
  }

  .trend-area,
  .trend-dot,
  .trend-runner {
    opacity: 1;
    animation: none;
  }

  .trend-runner {
    display: none;
  }
}
</style>
