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

type ChartStyleId = 'editorial' | 'terminal' | 'glass' | 'ink'

const activeType = ref<CommitType | null>(null)
const hoveredPoint = ref<{ type: CommitType; point: CommitTrendPoint } | null>(null)
const chartStyle = ref<ChartStyleId>('editorial')

const chartStyles: { id: ChartStyleId; label: string; tone: string }[] = [
  { id: 'editorial', label: '极简杂志', tone: 'white space' },
  { id: 'terminal', label: '金融终端', tone: 'market grid' },
  { id: 'glass', label: '玻璃分析', tone: 'soft glow' },
  { id: 'ink', label: '墨线手稿', tone: 'ink draft' },
]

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

const styleTypeColors: Record<ChartStyleId, Partial<Record<CommitType, string>>> = {
  editorial: {
    feat: '#16835f',
    fix: '#be5a57',
    docs: '#416f9f',
    style: '#b98524',
    refactor: '#7460a8',
    test: '#168b8a',
    chore: '#6b7280',
    other: '#24211d',
  },
  terminal: {
    feat: '#5df2a6',
    fix: '#ff7a7a',
    docs: '#75b7ff',
    style: '#ffd166',
    refactor: '#b8a1ff',
    test: '#55e6d5',
    chore: '#a8b8b1',
    other: '#f5fff9',
  },
  glass: {
    feat: '#13a876',
    fix: '#e65f6b',
    docs: '#2f80ed',
    style: '#d8a026',
    refactor: '#7d68e8',
    test: '#0eb6b8',
    chore: '#6c8294',
    other: '#24445a',
  },
  ink: {
    feat: '#11110f',
    fix: '#4b4b45',
    docs: '#2c2c28',
    style: '#68685f',
    refactor: '#3d3d38',
    test: '#56564f',
    chore: '#77776e',
    other: '#11110f',
  },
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
    '--line-color': colorFor(type),
    '--series-delay': `${index * 90}ms`,
  }
}

function colorFor(type: CommitType) {
  return styleTypeColors[chartStyle.value][type] ?? typeColors[type]
}

function commitHash(index: number) {
  return `${props.points[index]?.date.replaceAll('-', '').slice(2) ?? '000000'}${index + 1}`.slice(0, 7)
}
</script>

<template>
  <div class="chart-shell" :data-chart-style="chartStyle">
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

    <div class="style-switcher" aria-label="图表风格切换">
      <button
        v-for="style in chartStyles"
        :key="style.id"
        class="style-option"
        type="button"
        :class="{ active: chartStyle === style.id }"
        :aria-pressed="chartStyle === style.id"
        @click="chartStyle = style.id"
      >
        <span>{{ style.label }}</span>
        <small>{{ style.tone }}</small>
      </button>
    </div>

    <div class="chart-stage" :class="{ 'has-focus': activeType }">
      <div class="chart-sheen" aria-hidden="true"></div>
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
            <stop offset="0%" :stop-color="colorFor(type)" stop-opacity="0.24" />
            <stop offset="62%" :stop-color="colorFor(type)" stop-opacity="0.07" />
            <stop offset="100%" :stop-color="colorFor(type)" stop-opacity="0" />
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
        :style="{ '--line-color': colorFor(type) }"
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
  position: relative;
  overflow: hidden;
  min-width: 0;
  padding: 12px;
  border: 1px solid color-mix(in srgb, var(--border) 72%, transparent);
  border-radius: 8px;
  background:
    linear-gradient(135deg, color-mix(in srgb, white 72%, transparent), transparent 34%),
    linear-gradient(180deg, color-mix(in srgb, var(--panel) 96%, transparent), color-mix(in srgb, var(--panel-strong) 62%, transparent)),
    var(--panel);
  box-shadow:
    0 26px 70px rgba(15, 23, 42, 0.12),
    inset 0 1px 0 color-mix(in srgb, white 78%, transparent);
}

.chart-shell::before {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, color-mix(in srgb, #19a974 12%, transparent), transparent 34%),
    repeating-linear-gradient(
      -32deg,
      transparent 0 18px,
      color-mix(in srgb, var(--border) 20%, transparent) 19px,
      transparent 20px 46px
    );
  opacity: 0.48;
  content: '';
  pointer-events: none;
}

.chart-shell > * {
  position: relative;
  z-index: 1;
}

.style-switcher {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  padding: 8px;
  border-inline: 1px solid color-mix(in srgb, var(--border) 66%, transparent);
  background:
    linear-gradient(180deg, color-mix(in srgb, white 52%, transparent), transparent),
    color-mix(in srgb, var(--panel) 80%, transparent);
}

.style-option {
  display: grid;
  min-width: 0;
  min-height: 42px;
  align-content: center;
  gap: 1px;
  padding: 5px 9px;
  border: 1px solid color-mix(in srgb, var(--border) 58%, transparent);
  border-radius: 8px;
  color: color-mix(in srgb, var(--text) 86%, transparent);
  background: color-mix(in srgb, var(--panel) 76%, transparent);
  text-align: left;
  transition:
    transform 180ms ease,
    border-color 180ms ease,
    background 180ms ease,
    box-shadow 180ms ease;
}

.style-option span,
.style-option small {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.style-option span {
  font-size: 0.74rem;
  font-weight: 900;
}

.style-option small {
  color: var(--muted);
  font-size: 0.56rem;
  font-weight: 800;
  text-transform: uppercase;
}

.style-option:hover,
.style-option.active {
  border-color: color-mix(in srgb, #19a974 54%, var(--border));
  background:
    linear-gradient(90deg, color-mix(in srgb, #19a974 13%, transparent), transparent 72%),
    color-mix(in srgb, var(--panel) 94%, transparent);
  box-shadow: 0 9px 22px color-mix(in srgb, #19a974 10%, transparent);
  transform: translateY(-1px);
}

.chart-console {
  display: grid;
  align-items: center;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 12px;
  min-height: 48px;
  padding: 0 14px;
  border: 1px solid color-mix(in srgb, var(--border) 70%, transparent);
  border-bottom: 0;
  border-radius: 8px 8px 0 0;
  background:
    linear-gradient(90deg, color-mix(in srgb, #19a974 13%, transparent), transparent 42%),
    linear-gradient(180deg, color-mix(in srgb, var(--panel) 94%, transparent), color-mix(in srgb, var(--panel-strong) 78%, transparent));
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 72%, transparent);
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
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #f05d5e;
  box-shadow:
    16px 0 0 #f59e0b,
    32px 0 0 #19a974,
    48px 0 0 color-mix(in srgb, #14b8a6 86%, white);
}

.console-window span:not(:first-child) {
  display: none;
}

.console-branch {
  gap: 8px;
  font-size: 0.8rem;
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
  padding: 5px 9px;
  border: 1px solid color-mix(in srgb, var(--border) 58%, transparent);
  border-radius: 999px;
  color: var(--muted);
  background:
    linear-gradient(180deg, color-mix(in srgb, white 52%, transparent), transparent),
    color-mix(in srgb, var(--panel) 80%, transparent);
  font-size: 0.72rem;
  font-weight: 800;
  white-space: nowrap;
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, white 72%, transparent),
    0 7px 18px rgba(15, 23, 42, 0.06);
}

.console-diff span:first-child {
  color: #107a4f;
  border-color: color-mix(in srgb, #19a974 44%, var(--border));
  background: color-mix(in srgb, #19a974 13%, var(--panel));
}

.chart-stage {
  position: relative;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--border) 66%, transparent);
  border-radius: 0 0 8px 8px;
  background:
    linear-gradient(180deg, color-mix(in srgb, white 56%, transparent), transparent 18%),
    linear-gradient(125deg, color-mix(in srgb, #19a974 12%, transparent), transparent 32%),
    linear-gradient(315deg, color-mix(in srgb, #3b82f6 9%, transparent), transparent 34%),
    repeating-linear-gradient(
      90deg,
      transparent 0 70px,
      color-mix(in srgb, var(--border) 24%, transparent) 71px,
      transparent 72px 140px
    ),
    var(--panel);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, white 78%, transparent),
    inset 0 -24px 54px color-mix(in srgb, #0f172a 7%, transparent);
  transform: none;
  transform-origin: center;
}

.chart-sheen {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(112deg, transparent 0 18%, color-mix(in srgb, white 38%, transparent) 30%, transparent 43%),
    radial-gradient(ellipse at 52% 100%, color-mix(in srgb, #0f172a 10%, transparent), transparent 42%);
  mix-blend-mode: soft-light;
  opacity: 0.8;
  pointer-events: none;
}

.chart-stage::before {
  position: absolute;
  inset: 0 auto 0 28px;
  width: 4px;
  background:
    linear-gradient(#19a974, #19a974) 0 14% / 100% 36% no-repeat,
    linear-gradient(#3b82f6, #3b82f6) 0 58% / 100% 25% no-repeat,
    color-mix(in srgb, var(--border) 64%, transparent);
  content: '';
  pointer-events: none;
  box-shadow:
    0 0 18px color-mix(in srgb, #19a974 30%, transparent),
    0 0 28px color-mix(in srgb, #3b82f6 18%, transparent);
}

.chart-stage::after {
  position: absolute;
  inset: 14px 14px auto auto;
  width: 92px;
  height: 24px;
  border: 1px solid color-mix(in srgb, #19a974 42%, var(--border));
  border-radius: 999px;
  background:
    linear-gradient(180deg, color-mix(in srgb, white 54%, transparent), transparent),
    color-mix(in srgb, #19a974 13%, var(--panel));
  color: #107a4f;
  content: 'git log --stat';
  font-size: 0.64rem;
  font-weight: 900;
  line-height: 23px;
  text-align: center;
  pointer-events: none;
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, white 74%, transparent),
    0 10px 22px color-mix(in srgb, #19a974 12%, transparent);
}

.trend-chart {
  position: relative;
  z-index: 1;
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
  stroke: color-mix(in srgb, var(--border) 50%, transparent);
  filter: drop-shadow(0 22px 34px rgba(15, 23, 42, 0.1));
}

.grid-lines line {
  stroke: color-mix(in srgb, var(--border) 38%, transparent);
  stroke-dasharray: 2 10;
}

.commit-lanes line {
  stroke: color-mix(in srgb, var(--border) 30%, transparent);
  stroke-width: 1;
}

.x-labels text {
  fill: color-mix(in srgb, var(--muted) 86%, var(--text));
  font-size: 12px;
  font-weight: 800;
  text-anchor: middle;
}

.commit-hashes text {
  fill: color-mix(in srgb, var(--muted) 58%, transparent);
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
  stroke-width: 16;
  stroke-opacity: 0.13;
  filter: blur(4px);
}

.trend-line {
  stroke-width: 3.4;
  filter:
    drop-shadow(0 12px 18px color-mix(in srgb, var(--line-color) 24%, transparent))
    drop-shadow(0 1px 4px color-mix(in srgb, var(--line-color) 24%, transparent));
}

.trend-runner {
  fill: var(--line-color);
  opacity: 0;
  filter: drop-shadow(0 0 10px color-mix(in srgb, var(--line-color) 70%, transparent));
  animation: runner-appear 500ms ease forwards;
  animation-delay: calc(var(--series-delay) + 900ms);
}

.trend-dot {
  fill: color-mix(in srgb, var(--panel) 82%, white);
  stroke: var(--line-color);
  stroke-width: 3.2;
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: dot-rise 520ms cubic-bezier(0.2, 0.78, 0.18, 1.18) forwards;
  animation-delay: var(--dot-delay);
  transition:
    r 180ms ease,
    fill 180ms ease,
    stroke-width 180ms ease,
    filter 180ms ease;
  filter:
    drop-shadow(0 4px 8px rgba(15, 23, 42, 0.16))
    drop-shadow(0 0 8px color-mix(in srgb, var(--line-color) 16%, transparent));
}

.trend-dot:hover,
.trend-dot:focus {
  r: 8;
  fill: var(--line-color);
  stroke-width: 2;
  outline: none;
  filter:
    drop-shadow(0 9px 16px rgba(15, 23, 42, 0.22))
    drop-shadow(0 0 14px color-mix(in srgb, var(--line-color) 38%, transparent));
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
  gap: 7px;
  margin-top: 12px;
  padding: 8px;
  border: 1px solid color-mix(in srgb, var(--border) 62%, transparent);
  border-radius: 8px;
  background:
    linear-gradient(180deg, color-mix(in srgb, white 56%, transparent), transparent),
    color-mix(in srgb, var(--panel) 72%, transparent);
  box-shadow: inset 0 1px 0 color-mix(in srgb, white 70%, transparent);
}

.legend-item {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  gap: 8px;
  padding: 0 11px;
  color: var(--text);
  border: 1px solid color-mix(in srgb, var(--border) 68%, transparent);
  border-radius: 8px;
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--line-color) 10%, transparent), transparent 70%),
    color-mix(in srgb, var(--panel) 84%, transparent);
  font-size: 0.78rem;
  font-weight: 800;
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, white 64%, transparent),
    0 8px 20px rgba(15, 23, 42, 0.04);
  transition:
    transform 180ms ease,
    border-color 180ms ease,
    background 180ms ease;
}

.legend-item:hover,
.legend-item.active {
  border-color: var(--line-color);
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--line-color) 21%, transparent), transparent 82%),
    color-mix(in srgb, var(--panel) 94%, transparent);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, white 70%, transparent),
    0 12px 24px color-mix(in srgb, var(--line-color) 12%, transparent);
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

.chart-shell[data-chart-style='editorial'] {
  --panel: #fffefb;
  --panel-strong: #f4f1ea;
  --border: #ddd8cc;
  --text: #171510;
  --muted: #6f6a60;
  --accent: #171510;
  padding: 14px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.88), rgba(250, 247, 239, 0.78)),
    var(--panel);
  box-shadow:
    0 18px 48px rgba(35, 31, 24, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.82);
}

.chart-shell[data-chart-style='editorial']::before {
  background:
    linear-gradient(90deg, rgba(20, 20, 20, 0.04), transparent 28%),
    repeating-linear-gradient(0deg, transparent 0 23px, rgba(20, 20, 20, 0.025) 24px, transparent 25px);
  opacity: 1;
}

.chart-shell[data-chart-style='editorial'] .chart-console,
.chart-shell[data-chart-style='editorial'] .style-switcher,
.chart-shell[data-chart-style='editorial'] .legend {
  background: rgba(255, 254, 251, 0.78);
}

.chart-shell[data-chart-style='editorial'] .chart-stage {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.6), transparent 22%),
    repeating-linear-gradient(90deg, transparent 0 96px, rgba(21, 21, 21, 0.035) 97px, transparent 98px),
    #fffdf7;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.8),
    inset 0 -18px 38px rgba(35, 31, 24, 0.04);
}

.chart-shell[data-chart-style='editorial'] .chart-sheen {
  opacity: 0.24;
  mix-blend-mode: normal;
}

.chart-shell[data-chart-style='editorial'] .chart-stage::before {
  width: 2px;
  background:
    linear-gradient(#151515, #151515) 0 16% / 100% 32% no-repeat,
    linear-gradient(#8f887a, #8f887a) 0 62% / 100% 20% no-repeat,
    rgba(21, 21, 21, 0.12);
  box-shadow: none;
}

.chart-shell[data-chart-style='editorial'] .chart-stage::after {
  border-color: rgba(21, 21, 21, 0.14);
  background: rgba(255, 254, 251, 0.82);
  color: #2a2722;
  box-shadow: none;
}

.chart-shell[data-chart-style='editorial'] .trend-glow,
.chart-shell[data-chart-style='editorial'] .trend-runner {
  display: none;
}

.chart-shell[data-chart-style='editorial'] .trend-line {
  stroke-width: 2.15;
  filter: drop-shadow(0 7px 13px color-mix(in srgb, var(--line-color) 12%, transparent));
}

.chart-shell[data-chart-style='editorial'] .trend-area {
  animation: none;
  opacity: 0.54;
}

.chart-shell[data-chart-style='editorial'] .trend-dot {
  stroke-width: 2;
  filter: none;
}

.chart-shell[data-chart-style='terminal'] {
  --panel: #07110d;
  --panel-strong: #0d1e17;
  --border: #245544;
  --text: #e9fff5;
  --muted: #95b8aa;
  color: var(--text);
  background:
    linear-gradient(135deg, rgba(25, 169, 116, 0.18), transparent 34%),
    linear-gradient(180deg, #0b1712, #050b09);
  box-shadow:
    0 24px 62px rgba(0, 0, 0, 0.32),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.chart-shell[data-chart-style='terminal']::before {
  background:
    linear-gradient(90deg, rgba(25, 169, 116, 0.12), transparent 32%),
    repeating-linear-gradient(90deg, transparent 0 18px, rgba(25, 169, 116, 0.05) 19px, transparent 20px 54px);
  opacity: 1;
}

.chart-shell[data-chart-style='terminal'] .chart-console,
.chart-shell[data-chart-style='terminal'] .style-switcher,
.chart-shell[data-chart-style='terminal'] .legend {
  background:
    linear-gradient(180deg, rgba(16, 39, 30, 0.92), rgba(7, 17, 13, 0.92));
}

.chart-shell[data-chart-style='terminal'] .chart-stage {
  background:
    linear-gradient(180deg, rgba(25, 169, 116, 0.07), transparent 18%),
    repeating-linear-gradient(0deg, transparent 0 31px, rgba(25, 169, 116, 0.08) 32px, transparent 33px),
    repeating-linear-gradient(90deg, transparent 0 68px, rgba(25, 169, 116, 0.1) 69px, transparent 70px),
    #07110d;
  box-shadow:
    inset 0 0 0 1px rgba(25, 169, 116, 0.08),
    inset 0 -28px 58px rgba(0, 0, 0, 0.24);
}

.chart-shell[data-chart-style='terminal'] .chart-sheen {
  opacity: 0.42;
  mix-blend-mode: screen;
}

.chart-shell[data-chart-style='terminal'] .grid-lines line {
  stroke: rgba(25, 169, 116, 0.22);
  stroke-dasharray: 1 7;
}

.chart-shell[data-chart-style='terminal'] .commit-lanes line {
  stroke: rgba(25, 169, 116, 0.18);
}

.chart-shell[data-chart-style='terminal'] .trend-line {
  stroke-width: 2.8;
}

.chart-shell[data-chart-style='terminal'] .trend-area {
  opacity: 0.82;
}

.chart-shell[data-chart-style='glass'] {
  --panel: rgba(250, 253, 255, 0.72);
  --panel-strong: rgba(225, 241, 246, 0.72);
  --border: #b9d5dc;
  --text: #10232c;
  --muted: #536c75;
  --accent: #10232c;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.76), rgba(218, 242, 246, 0.38)),
    linear-gradient(315deg, rgba(20, 184, 166, 0.18), transparent 46%),
    rgba(255, 255, 255, 0.56);
  box-shadow:
    0 30px 74px rgba(31, 79, 91, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(18px);
}

.chart-shell[data-chart-style='glass']::before {
  background:
    linear-gradient(112deg, transparent 0 22%, rgba(255, 255, 255, 0.42) 34%, transparent 48%),
    linear-gradient(90deg, rgba(20, 184, 166, 0.1), transparent 52%);
  opacity: 1;
}

.chart-shell[data-chart-style='glass'] .chart-console,
.chart-shell[data-chart-style='glass'] .style-switcher,
.chart-shell[data-chart-style='glass'] .legend {
  background: rgba(255, 255, 255, 0.42);
  backdrop-filter: blur(14px);
}

.chart-shell[data-chart-style='glass'] .chart-stage {
  background:
    linear-gradient(145deg, rgba(255, 255, 255, 0.52), transparent 32%),
    linear-gradient(320deg, rgba(59, 130, 246, 0.1), transparent 34%),
    repeating-linear-gradient(90deg, transparent 0 72px, rgba(45, 95, 105, 0.07) 73px, transparent 74px),
    rgba(245, 253, 255, 0.54);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.9),
    inset 0 -26px 60px rgba(20, 184, 166, 0.08);
}

.chart-shell[data-chart-style='glass'] .chart-sheen {
  opacity: 1;
  mix-blend-mode: screen;
}

.chart-shell[data-chart-style='glass'] .trend-glow {
  stroke-width: 20;
  stroke-opacity: 0.16;
  filter: blur(6px);
}

.chart-shell[data-chart-style='glass'] .trend-line {
  stroke-width: 3;
}

.chart-shell[data-chart-style='ink'] {
  --panel: #fbfbf8;
  --panel-strong: #eeeeea;
  --border: #22221f;
  --text: #11110f;
  --muted: #55554d;
  color: var(--text);
  background:
    repeating-linear-gradient(-4deg, transparent 0 11px, rgba(17, 17, 15, 0.025) 12px, transparent 13px),
    #fbfbf8;
  box-shadow: 10px 10px 0 rgba(17, 17, 15, 0.12);
}

.chart-shell[data-chart-style='ink']::before {
  background:
    linear-gradient(90deg, rgba(17, 17, 15, 0.08), transparent 30%),
    repeating-linear-gradient(90deg, transparent 0 58px, rgba(17, 17, 15, 0.045) 59px, transparent 60px);
  opacity: 1;
}

.chart-shell[data-chart-style='ink'] .chart-console,
.chart-shell[data-chart-style='ink'] .style-switcher,
.chart-shell[data-chart-style='ink'] .legend {
  border-color: rgba(17, 17, 15, 0.72);
  background: #fbfbf8;
  box-shadow: none;
}

.chart-shell[data-chart-style='ink'] .chart-stage {
  border-color: rgba(17, 17, 15, 0.72);
  background:
    repeating-linear-gradient(0deg, transparent 0 45px, rgba(17, 17, 15, 0.07) 46px, transparent 47px),
    #fbfbf8;
  box-shadow: none;
}

.chart-shell[data-chart-style='ink'] .chart-sheen,
.chart-shell[data-chart-style='ink'] .trend-glow,
.chart-shell[data-chart-style='ink'] .trend-runner {
  display: none;
}

.chart-shell[data-chart-style='ink'] .chart-stage::before,
.chart-shell[data-chart-style='ink'] .chart-stage::after {
  box-shadow: none;
}

.chart-shell[data-chart-style='ink'] .trend-line {
  stroke-width: 2.4;
  filter: none;
}

.chart-shell[data-chart-style='ink'] .trend-area {
  animation: none;
  opacity: 0.34;
}

.chart-shell[data-chart-style='ink'] .trend-dot {
  fill: #fbfbf8;
  stroke-width: 2.4;
  filter: none;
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

  .style-switcher {
    grid-template-columns: repeat(2, minmax(0, 1fr));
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

@media (max-width: 430px) {
  .style-switcher {
    grid-template-columns: 1fr;
  }

  .style-option {
    min-height: 36px;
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
