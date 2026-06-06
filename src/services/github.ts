import type { RepositoryTarget } from '../data/repositories'

export interface GitHubRepository {
  name: string
  fullName: string
  description: string | null
  htmlUrl: string
  cloneUrl: string
  sshUrl: string
  homepage: string | null
  language: string | null
  topics: string[]
  stars: number
  forks: number
  updatedAt: string
}

export type CommitType = 'feat' | 'fix' | 'docs' | 'style' | 'refactor' | 'test' | 'chore' | 'other'

export interface GitHubCommit {
  sha: string
  message: string
  committedAt: string
}

interface GitHubRepositoryResponse {
  name: string
  full_name: string
  description: string | null
  html_url: string
  clone_url: string
  ssh_url: string
  homepage: string | null
  language: string | null
  topics?: string[]
  stargazers_count: number
  forks_count: number
  updated_at: string
  message?: string
}

interface GitHubCommitResponse {
  sha: string
  commit: {
    message: string
    author: {
      date: string
    } | null
    committer: {
      date: string
    } | null
  }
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

const githubHeaders = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
}

async function fetchGitHubJson<T>(url: string, fallbackMessage: string): Promise<T> {
  const response = await fetch(url, {
    headers: githubHeaders,
  })

  const data = (await response.json().catch(() => null)) as (T & { message?: string }) | null

  if (!response.ok) {
    const rateLimitMessage =
      response.status === 403 ? 'GitHub 公共 API 访问频率受限，请稍后再试。' : fallbackMessage

    throw new GitHubApiError(data?.message ?? rateLimitMessage, response.status)
  }

  if (!data) {
    throw new GitHubApiError('GitHub 返回了无法解析的数据。')
  }

  return data
}

export async function fetchRepository(target: RepositoryTarget): Promise<GitHubRepository> {
  const data = await fetchGitHubJson<GitHubRepositoryResponse>(
    `https://api.github.com/repos/${target.owner}/${target.repo}`,
    `无法加载 ${target.owner}/${target.repo}。`,
  )

  return {
    name: data.name,
    fullName: data.full_name,
    description: data.description,
    htmlUrl: data.html_url,
    cloneUrl: data.clone_url,
    sshUrl: data.ssh_url,
    homepage: data.homepage,
    language: data.language,
    topics: data.topics ?? [],
    stars: data.stargazers_count,
    forks: data.forks_count,
    updatedAt: data.updated_at,
  }
}

export async function fetchRepositoryCommits(target: RepositoryTarget): Promise<GitHubCommit[]> {
  const data = await fetchGitHubJson<GitHubCommitResponse[]>(
    `https://api.github.com/repos/${target.owner}/${target.repo}/commits?per_page=100`,
    `无法加载 ${target.owner}/${target.repo} 的提交记录。`,
  )

  return data
    .map((item) => ({
      sha: item.sha,
      message: item.commit.message,
      committedAt: item.commit.author?.date ?? item.commit.committer?.date ?? '',
    }))
    .filter((commit) => commit.committedAt)
}
