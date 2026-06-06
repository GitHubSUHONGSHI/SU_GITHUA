import { computed, ref } from 'vue'
import { staticGithubRepositories } from '../data/github-static'
import { repositoryTargets, type RepositoryTarget } from '../data/repositories'
import { GitHubApiError } from '../services/github'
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

  function loadRepositories() {
    repositoryStates.value = repositoryTargets.map((target) => {
      const snapshot = staticGithubRepositories.find(
        (item) => item.target.owner === target.owner && item.target.repo === target.repo,
      )

      if (snapshot) {
        return {
          status: 'success',
          target,
          repository: snapshot.repository,
        }
      }

      return {
        status: 'error',
        target,
        message: `${target.owner}/${target.repo} 没有可用的构建时快照，请重新生成仓库数据。`,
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
