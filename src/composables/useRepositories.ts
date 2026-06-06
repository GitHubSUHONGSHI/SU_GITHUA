import { computed, ref } from 'vue'
import { repositoryTargets, type RepositoryTarget } from '../data/repositories'
import { fetchRepository, GitHubApiError } from '../services/github'
import type { RepositoryState } from '../types/repository'

function createLoadingStates(): RepositoryState[] {
  return repositoryTargets.map((target) => ({ status: 'loading', target }))
}

export function githubErrorMessage(error: unknown, target: RepositoryTarget, resource = '仓库信息') {
  if (error instanceof GitHubApiError) {
    if (error.status === 403) {
      return 'GitHub 公共 API 访问频率受限，请稍后再试。'
    }

    if (error.status === 404) {
      return `${target.owner}/${target.repo} 的${resource}不存在或当前不可公开访问。`
    }

    return error.message
  }

  return `网络连接异常，暂时无法加载 ${target.owner}/${target.repo} 的${resource}。`
}

export function useRepositories() {
  const repositoryStates = ref<RepositoryState[]>(createLoadingStates())

  const successfulCount = computed(
    () => repositoryStates.value.filter((state) => state.status === 'success').length,
  )

  const hasFailures = computed(() => repositoryStates.value.some((state) => state.status === 'error'))

  const isLoading = computed(() =>
    repositoryStates.value.some((state) => state.status === 'loading'),
  )

  async function loadRepositories() {
    repositoryStates.value = createLoadingStates()

    const results = await Promise.allSettled(
      repositoryTargets.map(async (target) => ({
        target,
        repository: await fetchRepository(target),
      })),
    )

    repositoryStates.value = results.map((result, index) => {
      const target = repositoryTargets[index]

      if (result.status === 'fulfilled') {
        return {
          status: 'success',
          target,
          repository: result.value.repository,
        }
      }

      return {
        status: 'error',
        target,
        message: githubErrorMessage(result.reason, target),
        statusCode: result.reason instanceof GitHubApiError ? result.reason.status : undefined,
      }
    })
  }

  return {
    hasFailures,
    isLoading,
    loadRepositories,
    repositoryStates,
    repositoryTargets,
    successfulCount,
  }
}
