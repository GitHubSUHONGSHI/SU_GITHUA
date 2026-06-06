import { computed, ref } from 'vue'
import { repositoryTargets, type RepositoryTarget } from '../data/repositories'
import {
  type CommitType,
  fetchRepositoryCommits,
  GitHubApiError,
  type GitHubCommit,
} from '../services/github'
import { githubErrorMessage } from './useRepositories'

export const commitTypes: CommitType[] = [
  'feat',
  'fix',
  'docs',
  'style',
  'refactor',
  'test',
  'chore',
  'other',
]

export const commitTypeLabels: Record<CommitType, string> = {
  feat: '功能',
  fix: '修复',
  docs: '文档',
  style: '样式',
  refactor: '重构',
  test: '测试',
  chore: '维护',
  other: '其他',
}

export interface CommitTrendPoint {
  date: string
  label: string
  counts: Record<CommitType, number>
  total: number
}

export type CommitTrendState =
  | { status: 'loading'; target: RepositoryTarget }
  | {
      status: 'success'
      target: RepositoryTarget
      commits: GitHubCommit[]
      points: CommitTrendPoint[]
      total: number
    }
  | { status: 'error'; target: RepositoryTarget; message: string; statusCode?: number }

function createLoadingStates(): CommitTrendState[] {
  return repositoryTargets.map((target) => ({ status: 'loading', target }))
}

function emptyCounts(): Record<CommitType, number> {
  return commitTypes.reduce(
    (counts, type) => ({
      ...counts,
      [type]: 0,
    }),
    {} as Record<CommitType, number>,
  )
}

function classifyCommit(message: string): CommitType {
  const firstLine = message.split('\n')[0].trim().toLowerCase()
  const match = firstLine.match(/^([a-z]+)(\(.+\))?!?:/)
  const type = match?.[1] as CommitType | undefined

  return type && commitTypes.includes(type) ? type : 'other'
}

function toDateKey(value: string) {
  return value.slice(0, 10)
}

function formatShortDate(dateKey: string) {
  const date = new Date(`${dateKey}T00:00:00`)

  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function buildTrendPoints(commits: GitHubCommit[]): CommitTrendPoint[] {
  const grouped = new Map<string, Record<CommitType, number>>()

  commits.forEach((commit) => {
    const date = toDateKey(commit.committedAt)

    if (!grouped.has(date)) {
      grouped.set(date, emptyCounts())
    }

    grouped.get(date)![classifyCommit(commit.message)] += 1
  })

  return [...grouped.entries()]
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .slice(-7)
    .map(([date, counts]) => ({
      date,
      label: formatShortDate(date),
      counts,
      total: commitTypes.reduce((sum, type) => sum + counts[type], 0),
    }))
}

export function mergeTrendPoints(states: CommitTrendState[]) {
  const grouped = new Map<string, Record<CommitType, number>>()

  states.forEach((state) => {
    if (state.status !== 'success') {
      return
    }

    state.points.forEach((point) => {
      if (!grouped.has(point.date)) {
        grouped.set(point.date, emptyCounts())
      }

      commitTypes.forEach((type) => {
        grouped.get(point.date)![type] += point.counts[type]
      })
    })
  })

  return [...grouped.entries()]
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .slice(-7)
    .map(([date, counts]) => ({
      date,
      label: formatShortDate(date),
      counts,
      total: commitTypes.reduce((sum, type) => sum + counts[type], 0),
    }))
}

export function useCommitTrends() {
  const trendStates = ref<CommitTrendState[]>(createLoadingStates())

  const isLoading = computed(() => trendStates.value.some((state) => state.status === 'loading'))
  const hasFailures = computed(() => trendStates.value.some((state) => state.status === 'error'))
  const successfulCount = computed(
    () => trendStates.value.filter((state) => state.status === 'success').length,
  )
  const mergedPoints = computed(() => mergeTrendPoints(trendStates.value))
  const totalCommits = computed(() =>
    trendStates.value.reduce((sum, state) => (state.status === 'success' ? sum + state.total : sum), 0),
  )

  async function loadCommitTrends() {
    trendStates.value = createLoadingStates()

    const results = await Promise.allSettled(
      repositoryTargets.map(async (target) => {
        const commits = await fetchRepositoryCommits(target)

        return {
          target,
          commits,
          points: buildTrendPoints(commits),
          total: commits.length,
        }
      }),
    )

    trendStates.value = results.map((result, index) => {
      const target = repositoryTargets[index]

      if (result.status === 'fulfilled') {
        return {
          status: 'success',
          target,
          commits: result.value.commits,
          points: result.value.points,
          total: result.value.total,
        }
      }

      return {
        status: 'error',
        target,
        message: githubErrorMessage(result.reason, target, '提交记录'),
        statusCode: result.reason instanceof GitHubApiError ? result.reason.status : undefined,
      }
    })
  }

  return {
    hasFailures,
    isLoading,
    loadCommitTrends,
    mergedPoints,
    successfulCount,
    totalCommits,
    trendStates,
  }
}
