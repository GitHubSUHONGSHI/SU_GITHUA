import type { RepositoryTarget } from '../data/repositories'

export interface GitHubRepository {
  name: string
  fullName: string
  description: string | null
  htmlUrl: string
  homepage: string | null
  language: string | null
  topics: string[]
  stars: number
  forks: number
  updatedAt: string
}

interface GitHubRepositoryResponse {
  name: string
  full_name: string
  description: string | null
  html_url: string
  homepage: string | null
  language: string | null
  topics?: string[]
  stargazers_count: number
  forks_count: number
  updated_at: string
  message?: string
}

export class GitHubApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message)
    this.name = 'GitHubApiError'
  }
}

export async function fetchRepository(target: RepositoryTarget): Promise<GitHubRepository> {
  const response = await fetch(`https://api.github.com/repos/${target.owner}/${target.repo}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  })

  const data = (await response.json().catch(() => null)) as GitHubRepositoryResponse | null

  if (!response.ok) {
    const fallbackMessage =
      response.status === 403
        ? 'GitHub 公共 API 访问频率受限，请稍后再试。'
        : `无法加载 ${target.owner}/${target.repo}。`

    throw new GitHubApiError(data?.message ?? fallbackMessage, response.status)
  }

  if (!data) {
    throw new GitHubApiError(`GitHub 返回了无法解析的数据：${target.owner}/${target.repo}`)
  }

  return {
    name: data.name,
    fullName: data.full_name,
    description: data.description,
    htmlUrl: data.html_url,
    homepage: data.homepage,
    language: data.language,
    topics: data.topics ?? [],
    stars: data.stargazers_count,
    forks: data.forks_count,
    updatedAt: data.updated_at,
  }
}
